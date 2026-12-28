# simply

Helps AI coding tools and maintainers write clear, plain-language READMEs, commits, PRs, and repo docs without hype or filler. Ships as routed Markdown templates plus a zero-dependency Node.js linter.

[![CI](https://github.com/brbrpatapimm/simply/actions/workflows/ci.yml/badge.svg)](https://github.com/brbrpatapimm/simply/actions/workflows/ci.yml)

```text
Before   Supercharge your workflow with a cutting-edge data solution.
After    Compare two CSV files to find missing invoices by ID.
```

## Quick Start

Clone the repository and copy it into your agent's skill directory, then point the agent at `SKILL.md`:

```bash
git clone https://github.com/brbrpatapimm/simply.git
mkdir -p ~/.agents/skills
cp -r simply ~/.agents/skills/simply
# or for Claude Code
mkdir -p ~/.claude/skills
cp -r simply ~/.claude/skills/simply
```

Run the linter from the repository root (Node.js 18+, zero external dependencies):

```bash
node scripts/lint.mjs --type readme README.md
# or via the packaged CLI from a local checkout
npm exec --package=. -- simply --type readme README.md
```

```text
OK: 0 errors, 0 warnings.
```

Check a commit message from stdin or run the tests and benchmark:

```bash
printf '%s\n' 'fix(auth): redirect expired sessions back to /login' | node scripts/lint.mjs --type commit --stdin
node --test scripts/lint.test.mjs
npm run benchmark
```

Exit code `0` means no errors; exit code `1` means at least one error failed (or a warning with `--strict`).

### GitHub Actions

After checkout and Node setup, run the composite action in [action.yml](action.yml). For external repositories, replace `./` with `brbrpatapimm/simply@` followed by a reviewed commit SHA containing `action.yml`. The action takes one workspace file per step and requires Bash.

```yaml
- uses: ./
  with:
    file: README.md
    type: readme
    strict: 'true'
```

## What It Includes

`SKILL.md` is a short router that tells agents to load only the template matching the task:

- **Meta** ([templates/meta.md](templates/meta.md)): GitHub About, topics, package descriptions, OG blurbs (`--type about`, `meta`).
- **README** ([templates/readme.md](templates/readme.md)): opening order, skeletons by project type, length and docs-split guidance (`--type readme`).
- **Git and PRs** ([templates/git-and-prs.md](templates/git-and-prs.md)): commit styles matched to repo history, PR titles/bodies, line-anchored reviews (`--type commit`, `pr-title`, `pr`, `review`).
- **Releases and Docs** ([templates/releases-and-docs.md](templates/releases-and-docs.md)): changelogs, release notes, migration guides, ADRs, governance docs (`--type changelog`, `release`, `docs`).
- **Issues and Code** ([templates/issues-and-code.md](templates/issues-and-code.md)): issue forms, triage replies, docstrings, comments, CLI help and errors (`--type issue`, `comment`, `cli`).
- **Launch and Notice** ([templates/launch-and-social.md](templates/launch-and-social.md)): Show HN, Reddit, Discord, X posts, funding blurbs, deprecation notices (`--type post`, `notice`).

Supporting files live in [rules/anti-slop.md](rules/anti-slop.md), [rules/grounding.md](rules/grounding.md), [rules/banned-terms.json](rules/banned-terms.json), [examples/before-after.md](examples/before-after.md), [eval/README.md](eval/README.md), [research/README.md](research/README.md), [ROADMAP.md](ROADMAP.md), [COMPATIBILITY.md](COMPATIBILITY.md), [CHANGELOG.md](CHANGELOG.md), [CONTRIBUTING.md](CONTRIBUTING.md), and `scripts/validate_skill.py`.

## Linter Checks

Flags for `scripts/lint.mjs`: `--type <type>`, `--stdin`, `--json`, `--strict`, `--conventional`, `--no-ai-trailers`, and `--help`.

- **Style and hype:** catches banned phrases, filler openers, placeholders, heading emojis, exclamation marks, and em-dash density.
- **Commits:** follows repository style by default (`--conventional` is opt-in), warns past 52 characters, errors past 60 characters, caps subjects at 9 words, blocks trailing periods and ellipsis (`...` / `…`), and warns on AI trailers (error with `--no-ai-trailers`).
- **README hygiene:** soft warnings past 1,200 words (`readme-word-budget`), over 6 badges (`badge-clutter`), and first prose past 500 characters (`first-prose-offset`).

Put each ignore directive on its own line. Examples inside fenced code blocks do not change ignore state:

```markdown
<!-- simply-lint: ignore-start -->
Example text containing banned phrases.
<!-- simply-lint: ignore-end -->
```

## Limitations

- The linter checks style, limits, and structure only; it cannot verify claims against code or judge natural tone. Follow [rules/grounding.md](rules/grounding.md) and [rules/anti-slop.md](rules/anti-slop.md) for judgment calls.
- Rule lists target English repository text only.
- In a [fresh sample of 100 GitHub repositories](research/README.md), the median About length was 78.5 characters and 49 descriptions exceeded 80. These are observations across project types, not writing targets. The historical top-50 commit study remains a separate dataset.

## License

MIT. See [LICENSE](LICENSE).
