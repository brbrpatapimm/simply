import concurrent.futures
import json
import os
import re
import statistics
import subprocess
import sys
import urllib.error
import urllib.request
from collections import Counter

UA = "simply-research-script/1.0"
HERE = os.path.dirname(os.path.abspath(__file__))


def gh_auth_token():
    try:
        r = subprocess.run(["gh", "auth", "token"], capture_output=True, text=True, timeout=5)
        if r.returncode == 0 and r.stdout.strip():
            return r.stdout.strip()
    except Exception:
        pass
    return None


TOKEN = gh_auth_token()
print(f"gh_auth: {'yes' if TOKEN else 'no'}", flush=True)


def http_get(url, headers=None, timeout=12):
    h = {"User-Agent": UA}
    if headers:
        h.update(headers)
    req = urllib.request.Request(url, headers=h)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception:
        return 0, ""


api_headers = {"Accept": "application/vnd.github+json"}
if TOKEN:
    api_headers["Authorization"] = f"Bearer {TOKEN}"

status, body = http_get(
    "https://api.github.com/search/repositories?q=stars:>50000&sort=stars&order=desc&per_page=50",
    api_headers,
    timeout=20,
)
if status != 200:
    print(f"ERROR: GitHub search failed with status {status}", flush=True)
    sys.exit(1)

data = json.loads(body)
repos = data.get("items", [])
print(f"fetched_repos: {len(repos)}", flush=True)

EMOJI_RE = re.compile(
    "[\U0001F300-\U0001F6FF\U0001F700-\U0001F77F\U0001F780-\U0001F7FF"
    "\U0001F800-\U0001F8FF\U0001F900-\U0001F9FF\U0001FA00-\U0001FAFF"
    "\U00002600-\U000026FF\U00002700-\U000027BF\U00002B50\U00002B55\U0000FE0F]"
)
SHORTCODE_EMOJI_RE = re.compile(r":[a-z0-9_+-]{2,30}:")

SLOP_WORDS = [
    "seamless", "seamlessly", "robust", "leverage", "leveraging", "delve", "harness",
    "elevate", "unlock", "empower", "empowering", "game-changer", "game changer",
    "revolutionary", "cutting-edge", "cutting edge", "groundbreaking", "effortless",
    "effortlessly", "transformative", "streamline", "supercharge", "unleash",
    "state-of-the-art", "next-generation", "next-gen", "blazingly", "blazing fast",
    "innovative", "synergy", "holistic", "comprehensive", "paradigm", "bespoke",
    "unmatched", "unparalleled", "ultimate", "magic", "magical", "best-in-class",
]
SLOP_RE = re.compile(r"\b(" + "|".join(re.escape(w) for w in SLOP_WORDS) + r")\b", re.I)

HYPE_ABOUT_RE = re.compile(
    r"\b(ultimate|best|powerful|revolutionary|seamless|blazing|modern|cutting-edge|next-gen|effortless|supercharge|awesome|magic|amazing|incredible|world's|most popular)\b",
    re.I,
)

INSTALL_CMD_RE = re.compile(
    r"\b(npm\s+(i|install)|pnpm\s+add|yarn\s+add|bun\s+(i|add|install)|pip3?\s+install|pipx\s+install|uv\s+(pip\s+install|add|tool)|cargo\s+install|brew\s+install|apt(-get)?\s+install|go\s+install|git\s+clone|curl\s+-[a-zA-Z]*[sSfL]|wget\s+|docker\s+(run|pull)|winget\s+install|choco\s+install|scoop\s+install|npx\s+)\b",
    re.I,
)

BADGE_URL_RE = re.compile(
    r"(img\.shields\.io|badgen\.net|badge\.fury\.io|actions/workflows/.+/badge\.svg|codecov\.io|coveralls\.io|david-dm\.org|circleci\.com|travis-ci\.(org|com)|pepy\.tech/badge|vercel\.com/button|repology\.org/badge|star-history|trendshift\.io|ossf/best-practices|appveyor\.com)",
    re.I,
)

AUDIENCE_RE = re.compile(
    r"\b(built for|designed for|made for|for (developers|engineers|teams|beginners|users|data scientists|researchers|designers|builders|students|companies)|if you (are|maintain|build|run|use|want to)|who want to|target audience)\b",
    re.I,
)

CONV_COMMIT_RE = re.compile(
    r"^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([^)]+\))?!?: .+",
    re.I,
)


def count_words(text):
    return len(re.findall(r"[A-Za-z0-9]+", text))


def first_prose_offset(md):
    s = re.sub(r"<!--.*?-->", "", md, flags=re.S)
    pos = 0
    for line in s.splitlines(keepends=True):
        raw = line.strip()
        if not raw:
            pos += len(line)
            continue
        if re.match(
            r"^([-*_]{3,}|<p[^>]*>|</p>|<div[^>]*>|</div>|<h[1-6][^>]*>.*</h[1-6]>|<a[^>]*>\s*<img[^>]*>\s*</a>|<img[^>]*>|<br\s*/?>|!\[.*\]\(.*\)|\[!\[.*\]\(.*\)\]\(.*\)|\|.*\|)$",
            raw,
            re.I,
        ):
            pos += len(line)
            continue
        cleaned = re.sub(r"\[!\[.*?\]\(.*?\)\]\(.*?\)", "", raw)
        cleaned = re.sub(r"!\[.*?\]\(.*?\)", "", cleaned)
        cleaned = re.sub(r"<[^>]+>", "", cleaned)
        cleaned = re.sub(r"[#>*_`|~\-\[\]\(\)]", "", cleaned).strip()
        words = re.findall(r"[A-Za-z0-9]{2,}", cleaned)
        if len(words) >= 6:
            return pos
        pos += len(line)
    return pos


def analyze_repo(repo):
    full = repo["full_name"]
    branch = repo.get("default_branch") or "main"
    base = f"https://raw.githubusercontent.com/{full}/{branch}"

    desc = (repo.get("description") or "").strip()
    desc_clean_emoji = EMOJI_RE.sub("", SHORTCODE_EMOJI_RE.sub("", desc)).strip()

    readme = ""
    readme_name = ""
    for cand in ["README.md", "readme.md", "README.MD", "Readme.md", "README.rst", "README.markdown", "README"]:
        st, txt = http_get(f"{base}/{cand}", timeout=10)
        if st == 200 and len(txt.strip()) > 30:
            readme = txt
            readme_name = cand
            break

    def exists_any(paths):
        for p in paths:
            st, txt = http_get(f"{base}/{p}", timeout=7)
            if st == 200 and len(txt.strip()) > 0:
                return p
        return None

    contrib_path = exists_any(["CONTRIBUTING.md", ".github/CONTRIBUTING.md", "docs/CONTRIBUTING.md"])
    pr_tpl_path = exists_any([
        ".github/PULL_REQUEST_TEMPLATE.md",
        ".github/pull_request_template.md",
        "PULL_REQUEST_TEMPLATE.md",
        ".github/PULL_REQUEST_TEMPLATE/default.md",
    ])
    coc_path = exists_any(["CODE_OF_CONDUCT.md", ".github/CODE_OF_CONDUCT.md"])
    sec_path = exists_any(["SECURITY.md", ".github/SECURITY.md"])
    chg_path = exists_any(["CHANGELOG.md", "CHANGES.md", "HISTORY.md"])
    agents_path = exists_any(["AGENTS.md", "CLAUDE.md", ".github/copilot-instructions.md"])

    topics = repo.get("topics") or []
    topic_set = set(t.lower() for t in topics)
    is_list_or_edu = bool(
        (topic_set & {"awesome", "awesome-list", "list", "books", "roadmap", "interview", "cheatsheet", "tutorials", "education", "learning"})
        or re.search(r"\b(awesome list|curated list|collection of|free books|interview|roadmap|learn to code|tutorials?|study plan|university|30 days of|algorithms?)\b", desc, re.I)
        or (repo.get("language") in (None, "Markdown", "HTML") and re.search(r"(awesome|roadmap|books|interview|public-apis|system-design|developer-roadmap|freeCodeCamp|build-your-own|coding-interview)", full, re.I))
    )
    if re.search(r"(awesome|public-apis|build-your-own-x|free-programming-books|coding-interview-university|developer-roadmap|system-design-primer|computer-science|project-based-learning|CS-Notes|JavaGuide|HelloGitHub|freeCodeCamp|the-art-of-command-line|30-seconds-of-code|gitignore|papers-we-love|EveryProgrammerShouldKnow|tech-interview-handbook|javascript-algorithms|TheAlgorithms|Python-100-Days|996\.ICU|openclaw|awesome-)", full, re.I):
        if not re.search(r"openclaw", full, re.I):
            is_list_or_edu = True

    rec = {
        "full_name": full,
        "stars": repo["stargazers_count"],
        "language": repo.get("language") or "None",
        "license": (repo.get("license") or {}).get("spdx_id") or "None",
        "homepage": bool((repo.get("homepage") or "").strip()),
        "topics_count": len(topics),
        "type": "list/edu" if is_list_or_edu else "software",
        "desc": desc,
        "desc_chars": len(desc),
        "desc_words": count_words(desc_clean_emoji),
        "desc_has_emoji": bool(EMOJI_RE.search(desc) or SHORTCODE_EMOJI_RE.search(desc)),
        "desc_hype_hits": HYPE_ABOUT_RE.findall(desc),
        "desc_ends_period": desc.endswith("."),
        "readme_found": bool(readme),
        "readme_name": readme_name,
        "has_contributing": bool(contrib_path),
        "has_pr_template": bool(pr_tpl_path),
        "has_coc": bool(coc_path),
        "has_security": bool(sec_path),
        "has_changelog": bool(chg_path),
        "has_agents_md": bool(agents_path),
        "agents_file": agents_path or "",
    }

    if readme:
        rm_nc = re.sub(r"<!--.*?-->", "", readme, flags=re.S)
        no_code = re.sub(r"```.*?```", " ", rm_nc, flags=re.S)
        prose_only = re.sub(r"<[^>]+>", " ", no_code)
        prose_only_nourl = re.sub(r"https?://\S+", " ", prose_only)
        prose_no_badges = re.sub(r"\[!\[.*?\]\(.*?\)\]\(.*?\)", " ", prose_only_nourl)
        prose_no_badges = re.sub(r"!\[.*?\]\(.*?\)", " ", prose_no_badges)

        img_urls = re.findall(r"!\[[^\]]*\]\(([^)\s]+)", rm_nc) + re.findall(r'<img[^>]+src=["\']([^"\']+)["\']', rm_nc, re.I)
        badges = [u for u in img_urls if BADGE_URL_RE.search(u) or ("badge" in u.lower() and not u.lower().endswith((".png", ".jpg", ".gif", ".webp")))]
        non_badges = [u for u in img_urls if u not in badges]
        has_gif_or_video = any(
            re.search(r"\.(gif|mp4|webm|mov)(\?|$)|asciinema\.org|user-images\.githubusercontent\.com/.+\.(gif|mp4)|github\.com/user-attachments/assets/", u, re.I)
            for u in img_urls
        ) or ("<video" in rm_nc.lower())

        headings = [h.strip() for h in re.findall(r"^#{1,6}\s+(.+)$", no_code, re.M)]
        heading_text = " | ".join(headings)
        emoji_in_headings = sum(len(EMOJI_RE.findall(h)) + len(SHORTCODE_EMOJI_RE.findall(h)) for h in headings)
        emoji_in_prose = len(EMOJI_RE.findall(prose_no_badges))
        em_dashes = prose_no_badges.count("\u2014")
        en_dashes = prose_no_badges.count("\u2013")
        slop_hits = [m.group(0).lower() for m in SLOP_RE.finditer(prose_no_badges)]

        w_code = None
        w_install = None
        acc = 0
        in_code = False
        for line in rm_nc.splitlines():
            st_line = line.strip()
            if st_line.startswith("```"):
                if not in_code:
                    if w_code is None:
                        w_code = acc
                    in_code = True
                else:
                    in_code = False
                continue
            if w_install is None and INSTALL_CMD_RE.search(line):
                w_install = acc
            if not in_code:
                c = re.sub(r"<[^>]+>", " ", line)
                c = re.sub(r"\[!\[.*?\]\(.*?\)\]\(.*?\)", " ", c)
                c = re.sub(r"!\[.*?\]\(.*?\)", " ", c)
                c = re.sub(r"https?://\S+", " ", c)
                acc += count_words(c)

        rec.update({
            "readme_words": count_words(prose_no_badges),
            "readme_lines": len(readme.splitlines()),
            "badge_count": len(badges),
            "visual_count": len(non_badges),
            "has_gif_or_video": has_gif_or_video,
            "centered_header": bool(re.search(r'align\s*=\s*["\']?center["\']?', rm_nc[:1500], re.I)),
            "first_prose_char": first_prose_offset(readme),
            "words_before_code": w_code,
            "words_before_install": w_install,
            "headings_count": len(headings),
            "has_h_install": bool(re.search(r"\b(install|installation|getting started|quick\s*start|setup|set up)\b", heading_text, re.I)),
            "has_h_usage": bool(re.search(r"\b(usage|examples?|tutorial|how to use|demo)\b", heading_text, re.I)),
            "has_h_docs": bool(re.search(r"\b(doc|docs|documentation|guide|reference|manual|wiki)\b", heading_text, re.I)),
            "has_h_contrib": bool(re.search(r"\b(contribut|develop|hacking)\b", heading_text, re.I)),
            "has_h_license": bool(re.search(r"\b(licen[cs]e)\b", heading_text, re.I)),
            "has_toc": bool(re.search(r"\b(table of contents|contents)\b", heading_text, re.I)),
            "has_h_bench": bool(re.search(r"\b(benchmark|performance)\b", heading_text, re.I)),
            "mentions_audience": bool(AUDIENCE_RE.search(prose_no_badges[:2500])),
            "emoji_headings": emoji_in_headings,
            "emoji_prose": emoji_in_prose,
            "em_dash_count": em_dashes,
            "en_dash_count": en_dashes,
            "slop_count": len(slop_hits),
            "slop_terms": sorted(set(slop_hits)),
        })
    return rec


with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
    results = list(ex.map(analyze_repo, repos))

commit_stats = None
if TOKEN:
    def fetch_commits(full):
        st, txt = http_get(f"https://api.github.com/repos/{full}/commits?per_page=10", api_headers, timeout=10)
        if st != 200:
            return []
        try:
            items = json.loads(txt)
            return [c["commit"]["message"] for c in items if "commit" in c]
        except Exception:
            return []

    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        all_commits = list(ex.map(lambda r: (r["full_name"], fetch_commits(r["full_name"])), repos))

    total_c = conv_c = emoji_c = ai_trailer_c = 0
    subj_lens = []
    for full, msgs in all_commits:
        for m in msgs:
            total_c += 1
            first = m.splitlines()[0].strip()
            subj_lens.append(len(first))
            if CONV_COMMIT_RE.match(first):
                conv_c += 1
            if EMOJI_RE.search(first) or SHORTCODE_EMOJI_RE.match(first):
                emoji_c += 1
            if re.search(r"(Co-Authored-By:.*(Claude|Copilot|GPT|Cursor|Codex|Gemini|AI|bot)|Generated (with|by) (Claude|Copilot|AI|Cursor))", m, re.I):
                ai_trailer_c += 1
    commit_stats = {
        "total_commits": total_c,
        "conventional_pct": round(100 * conv_c / max(total_c, 1), 1),
        "emoji_subject_pct": round(100 * emoji_c / max(total_c, 1), 1),
        "ai_trailer_count": ai_trailer_c,
        "ai_trailer_pct": round(100 * ai_trailer_c / max(total_c, 1), 1),
        "median_subject_chars": statistics.median(subj_lens) if subj_lens else 0,
    }

out_path = os.path.join(HERE, "top50_analysis.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump({"repos": results, "commit_stats": commit_stats}, f, indent=2, ensure_ascii=False)


def summarize(subset, label):
    n = len(subset)
    rm = [r for r in subset if r["readme_found"]]
    rn = len(rm)

    def pct(cond_list):
        return f"{sum(1 for x in cond_list if x)}/{len(cond_list)} ({round(100*sum(1 for x in cond_list if x)/max(len(cond_list),1),1)}%)"

    def med(vals):
        v = [x for x in vals if x is not None]
        return round(statistics.median(v), 1) if v else None

    print(f"\n=== {label} (n={n}, README={rn}) ===")
    print(f"About filled: {pct([r['desc_chars']>0 for r in subset])} | median words: {med([r['desc_words'] for r in subset if r['desc_chars']>0])} | median chars: {med([r['desc_chars'] for r in subset if r['desc_chars']>0])}")
    print(f"About has emoji: {pct([r['desc_has_emoji'] for r in subset])} | ends period: {pct([r['desc_ends_period'] for r in subset])} | hype word: {pct([len(r['desc_hype_hits'])>0 for r in subset])}")
    print(f"Homepage filled: {pct([r['homepage'] for r in subset])} | median topics: {med([r['topics_count'] for r in subset])}")
    print(f"README median words: {med([r['readme_words'] for r in rm])} | median lines: {med([r['readme_lines'] for r in rm])}")
    print(f"Badges median: {med([r['badge_count'] for r in rm])} | 0 badges: {pct([r['badge_count']==0 for r in rm])} | >=5 badges: {pct([r['badge_count']>=5 for r in rm])}")
    print(f"Non-badge visuals: {pct([r['visual_count']>0 for r in rm])} | GIF/video: {pct([r['has_gif_or_video'] for r in rm])} | centered header: {pct([r['centered_header'] for r in rm])}")
    print(f"Median char offset to first prose: {med([r['first_prose_char'] for r in rm])} | clear <=400c: {pct([r['first_prose_char']<=400 for r in rm])}")
    wc = [r["words_before_code"] for r in rm if r["words_before_code"] is not None]
    wi = [r["words_before_install"] for r in rm if r["words_before_install"] is not None]
    print(f"Has code block: {len(wc)}/{rn} (median words before: {med(wc)}) | Has install cmd: {len(wi)}/{rn} (median words before: {med(wi)})")
    print(f"Headings: Install {pct([r['has_h_install'] for r in rm])} | Usage {pct([r['has_h_usage'] for r in rm])} | Docs {pct([r['has_h_docs'] for r in rm])} | Contrib {pct([r['has_h_contrib'] for r in rm])} | License {pct([r['has_h_license'] for r in rm])} | TOC {pct([r['has_toc'] for r in rm])}")
    print(f"Mentions target audience (first 2500c): {pct([r['mentions_audience'] for r in rm])}")
    print(f"Zero emoji in headings: {pct([r['emoji_headings']==0 for r in rm])} | uses em-dash: {pct([r['em_dash_count']>0 for r in rm])}")
    print(f"Uses >=1 slop/hype word: {pct([r['slop_count']>0 for r in rm])} | median slop hits: {med([r['slop_count'] for r in rm])}")
    print(f"Gov: CONTRIBUTING {pct([r['has_contributing'] for r in subset])} | PR_TPL {pct([r['has_pr_template'] for r in subset])} | CoC {pct([r['has_coc'] for r in subset])} | SECURITY {pct([r['has_security'] for r in subset])} | CHANGELOG {pct([r['has_changelog'] for r in subset])} | AGENTS/CLAUDE/copilot {pct([r['has_agents_md'] for r in subset])}")


summarize(results, "ALL TOP 50")
sw = [r for r in results if r["type"] == "software"]
le = [r for r in results if r["type"] == "list/edu"]
summarize(sw, "SOFTWARE/TOOL/FRAMEWORK")
summarize(le, "LIST/EDU/RESOURCE")

slop_ctr = Counter()
for r in results:
    for t in r.get("slop_terms", []):
        slop_ctr[t] += 1
print("\nTop slop/hype words (unique repo count):", slop_ctr.most_common(12))

print("\nAll 50 repos (rank, name, stars, type, words, badges, offset, inst_w, slop, emdash, agents):")
for i, r in enumerate(results, 1):
    if r["readme_found"]:
        print(f"{i:2d}. {r['full_name']} ({r['stars']//1000}k, {r['type'][:2]}) | w={r['readme_words']} b={r['badge_count']} off={r['first_prose_char']}c inst={r['words_before_install']} slop={r['slop_count']} em={r['em_dash_count']} ag={r['agents_file'] or '-'}")
    else:
        print(f"{i:2d}. {r['full_name']} ({r['stars']//1000}k, {r['type'][:2]}) | NO README")

if commit_stats:
    print("\nCommit stats:", commit_stats)

print(f"\nSaved JSON: {out_path}")