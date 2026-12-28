# simply

An agent skill and zero-dependency linter for repository text that reads clearly to real people: plain on first read, honest about scope, and alive to a project's own voice.

Built for maintainers and coding agents writing READMEs, GitHub metadata, commits, pull requests, release notes, docs, issues, code comments, and launch posts in English.

## Why simply

Strict anti-slop rules often create a second kind of AI slop: every project gets squeezed into the same 70-character feature list packed with insider jargon. In a sample of top-100 GitHub software repositories (63 software repos), About descriptions had a median of 101 characters (IQR 52-147), over half exceeded 80 characters, and one in three used two or more sentences.

`simply` cuts filler and fabricated claims while keeping four things intact:

- **Clarity**: explain what the tool does in everyday words a newcomer understands in 3 seconds.
- **Voice**: a terse systems tool and a community shell framework should not sound identical.
- **Purpose**: why a reader should care comes before a list of flags or modules.
- **Restraint**: if the existing copy is already sharp, clear, and grounded, leave it alone.

## Quick Start

### Use as an AI Agent Skill

Point your agent at `SKILL.md`, or copy this repository into your agent's skill directory:

```bash
# Generic agent skills directory
cp -r simply ~/.agents/skills/simply

# Claude Code
cp -r simply ~/.claude/skills/simply
```

`SKILL.md` is a small router. Agents load only the template matching the artifact they are writing.

### Run the Linter

Requires Node.js 18+ (zero external dependencies).

```bash
node scripts/lint.mjs --type readme README.md
node scripts/lint.mjs --type commit --stdin < commit.txt
node scripts/lint.mjs --type about --stdin <<< "Helps AI coding tools write clear, human-sounding READMEs, commits, and repo docs without hype or jargon."
node scripts/lint.mjs --json --strict --type pr pr.md
node scripts/lint.mjs --conventional --no-ai-trailers --type commit commit.txt
```

Exit code `0` means no errors. Exit code `1` means at least one error-level rule failed.

Run the test suite:

```bash
node --test scripts/lint.test.mjs
```

## Covered Artifacts

- **Meta**: GitHub About, topics, taglines, `package.json` / `pyproject.toml` / `Cargo.toml` descriptions, OG blurbs.
- **README**: CLI, library, app/API, agent skill, and monorepo layouts, plus badge and Mermaid rules.
- **Git and PRs**: Conventional Commits, PR titles, PR bodies, line-anchored reviews, reply comments, squash summaries, optional AI trailer blocking.
- **Releases and Docs**: changelogs, release notes, migration guides, ADRs, API docs, troubleshooting, `CONTRIBUTING.md`, `SECURITY.md`.
- **Issues and Code**: bug/feature/question issue forms, triage and closing replies, docstrings, inline comments, CLI `--help` and error text.
- **Launch and Notice**: Show HN, Reddit, Discord, X posts, funding blurbs, deprecation and archival notices.

## Structure

```text
SKILL.md                         # Lean agent entrypoint and artifact router
rules/
  anti-slop.md                   # Plain language, voice, identity, selective editing, punctuation
  banned-terms.json              # Machine-readable rules, allowlist, and platform limits
  grounding.md                   # Evidence-first rules (no fabricated claims)
templates/
  meta.md                        # About, topics, package descriptions, OG blurb
  readme.md                      # README skeletons and visual/badge rules
  git-and-prs.md                 # Commits, PRs, reviews, merge summaries
  releases-and-docs.md           # Changelogs, releases, ADRs, governance docs
  issues-and-code.md             # Issue forms, triage, docstrings, CLI text
  launch-and-social.md           # Launch posts, funding, deprecation notices
examples/
  before-after.md                # 10 top-repo About evolutions and cross-artifact rewrites
scripts/
  lint.mjs                       # Zero-dependency anti-slop and constraint linter
  lint.test.mjs                  # Built-in node:test suite
research/
  analyze_top50.py               # GitHub top-50 collection and analysis script
  top50_analysis.json            # Raw top-50 dataset and commit stats
.github/workflows/
  ci.yml                         # Runs linter tests and self-lint on push/PR
```

## Ignore Directives

Wrap intentional counter-examples in HTML comments so the linter skips them:

```markdown
<!-- simply-lint: ignore-start -->
Example text containing banned phrases.
<!-- simply-lint: ignore-end -->
```

## Limitations

- The linter checks style, platform limits, filler, banned phrases, and structural patterns. It cannot verify whether claims match your code or judge whether a sentence reads naturally; follow `rules/grounding.md` and `rules/anti-slop.md` for that.
- Rule lists target English repository text only.
- `research/` stores the initial top-50 dataset; summary figures from the combined top-100 follow-up analysis are cited in `rules/anti-slop.md`.

## License

MIT