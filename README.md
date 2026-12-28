# simply

Helps AI coding tools and maintainers write clear, plain-language READMEs, commits, PRs, and repo docs without hype or filler. Ships as routed Markdown templates plus a zero-dependency Node.js linter.

[![CI](https://github.com/brbrpatapimm/simply/actions/workflows/ci.yml/badge.svg)](https://github.com/brbrpatapimm/simply/actions/workflows/ci.yml)

## Quick Start

Copy this repository into your agent's skill folder and point the agent at `SKILL.md`:

```bash
cp -r simply ~/.agents/skills/simply
# or for Claude Code
cp -r simply ~/.claude/skills/simply
```

Run the linter (requires Node.js 18+, zero external dependencies):

```bash
node scripts/lint.mjs --type readme README.md
```

```text
OK: 0 errors, 0 warnings.
```

Check a commit message from stdin or run the test suite:

```bash
printf '%s\n' 'fix(auth): redirect expired sessions back to /login' | node scripts/lint.mjs --type commit --stdin
node --test scripts/lint.test.mjs
```

Exit code `0` means no errors; exit code `1` means at least one error failed (or a warning with `--strict`).

## What It Includes

`SKILL.md` is a short router that tells agents to load only the template matching the task:

- **Meta** ([templates/meta.md](templates/meta.md)): GitHub About, topics, package descriptions, OG blurbs (`--type about`, `meta`).
- **README** ([templates/readme.md](templates/readme.md)): opening order, skeletons by project type, length and docs-split guidance (`--type readme`).
- **Git and PRs** ([templates/git-and-prs.md](templates/git-and-prs.md)): commit styles matched to repo history, PR titles/bodies, line-anchored reviews (`--type commit`, `pr-title`, `pr`, `review`).
- **Releases and Docs** ([templates/releases-and-docs.md](templates/releases-and-docs.md)): changelogs, release notes, migration guides, ADRs, governance docs (`--type changelog`, `release`, `docs`).
- **Issues and Code** ([templates/issues-and-code.md](templates/issues-and-code.md)): issue forms, triage replies, docstrings, comments, CLI help and errors (`--type issue`, `comment`, `cli`).
- **Launch and Notice** ([templates/launch-and-social.md](templates/launch-and-social.md)): Show HN, Reddit, Discord, X posts, funding blurbs, deprecation notices (`--type post`, `notice`).

Supporting files live in [rules/anti-slop.md](rules/anti-slop.md), [rules/grounding.md](rules/grounding.md), [rules/banned-terms.json](rules/banned-terms.json), [examples/before-after.md](examples/before-after.md), and `research/` (`analyze_top50.py`, `top50_analysis.json`).

## Linter Checks

Flags for `scripts/lint.mjs`: `--type <type>`, `--stdin`, `--json`, `--strict`, `--conventional`, `--no-ai-trailers`, and `--help`.

- **Style and hype:** catches banned phrases, filler openers, placeholders, heading emojis, exclamation marks, and em-dash density.
- **Commits:** follows repository style by default (`--conventional` is opt-in), warns past 52 characters, errors past 60 characters, caps subjects at 9 words, blocks trailing periods and ellipsis (`...` / `…`), and warns on AI trailers (error with `--no-ai-trailers`).
- **README hygiene:** soft warnings past 1,200 words (`readme-word-budget`), over 6 badges (`badge-clutter`), and first prose past 500 characters (`first-prose-offset`).

Wrap intentional counter-examples in ignore comments so the linter skips them:

```markdown
<!-- simply-lint: ignore-start -->
Example text containing banned phrases.
<!-- simply-lint: ignore-end -->
```

## Limitations

- The linter checks style, limits, and structure only; it cannot verify claims against code or judge natural tone. Follow [rules/grounding.md](rules/grounding.md) and [rules/anti-slop.md](rules/anti-slop.md) for judgment calls.
- Rule lists target English repository text only.
- `research/` holds the initial top-50 dataset; follow-up top-100 summary figures are cited in [rules/anti-slop.md](rules/anti-slop.md).

## License

MIT. See [LICENSE](LICENSE).