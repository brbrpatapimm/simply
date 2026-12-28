---
name: simply
description: >-
  Write and edit clear, plain-language, grounded repository text in English: GitHub About blurbs, topics, package metadata, READMEs, commit messages, PR titles/descriptions/reviews, changelogs, release notes, migration guides, ADRs, governance docs, issue templates, triage replies, docstrings, CLI help/errors, and launch posts. Use whenever drafting, rewriting, or reviewing project text.
---

# simply

Edit repository text like a human editor who knows the product, its readers, and its voice. Cut AI hype and unexplained jargon without flattening identity into a sterile feature list.

## Core Principles

1. **English only** unless the caller explicitly asks for another language.
2. **Ground every claim** in inspected code, diffs, manifests, tests, or CLI output. Never invent flags, env vars, benchmarks, badges, or roadmap items. See [rules/grounding.md](rules/grounding.md).
3. **Plain language first.** Pass the 3-second friend test: explain what the project does in everyday words before reaching for insider jargon. Use specialist terms only when the reader genuinely needs them.
4. **Preserve what works (selective editing).** If existing copy is clear, grounded, and memorable, keep it or make the smallest fix. Never rewrite strong copy just to fit a template.
5. **Identity and purpose before feature lists.** Show why someone would care before listing modules or flags. Let concrete details prove the point instead of replacing it.
6. **Natural rhythm over rigid caps.** Vary sentence length and structure. Do not force unrelated projects into the same character count or `X with A, B, and C` mold.
7. **Cut real AI slop, not personality.** Remove banned hype, filler openers, generic sign-offs, and fake warmth while keeping genuine brand voice. See [rules/anti-slop.md](rules/anti-slop.md).
8. **Self-check before finishing.** When Node.js is available, resolve the script relative to this SKILL.md and run `node <skill-dir>/scripts/lint.mjs --type <type> <file>` (or pipe text via `--stdin`). Fix every error and review warnings with judgment.

## Workflow

1. **Inspect**: Read manifests, entrypoints, existing copy, tests, or `git diff` relevant to the artifact.
2. **Decide**: Keep existing text as-is if it already communicates identity, value, and facts cleanly. Otherwise note what is unclear, bloated, or generic before rewriting.
3. **Select**: Open only the single template matching the requested artifact.
4. **Draft**: Match the reader's level and the project's voice (plain-spoken tool, terse CLI, playful community project, serious library). Delete unused sections instead of adding placeholders.
5. **Edit**: Swap unexplained jargon and idioms for plain words. Cut filler and unverified claims. Keep memorable hooks and concrete benefits intact.
6. **Lint**: Run `scripts/lint.mjs` (exit `0` = no errors, `1` = errors). Report any unverified claim explicitly.

## Routing

| Artifact | Template | Lint `--type` |
| --- | --- | --- |
| GitHub About, topics, tagline, package description, OG blurb | [templates/meta.md](templates/meta.md) | `about`, `meta` |
| README (CLI, library, app/API, skill, monorepo), badges, diagrams | [templates/readme.md](templates/readme.md) | `readme` |
| Commit message, PR title, PR body, PR review comment, merge summary | [templates/git-and-prs.md](templates/git-and-prs.md) | `commit`, `pr-title`, `pr`, `review` |
| Changelog, release notes, migration guide, ADR, docs, CONTRIBUTING, SECURITY | [templates/releases-and-docs.md](templates/releases-and-docs.md) | `changelog`, `release`, `docs` |
| Issue templates, triage/closing replies, docstrings, inline comments, CLI help/errors | [templates/issues-and-code.md](templates/issues-and-code.md) | `issue`, `comment`, `cli` |
| Show HN, Reddit, Discord, X launch posts, funding blurb, deprecation notice | [templates/launch-and-social.md](templates/launch-and-social.md) | `post`, `notice` |

## Reference

- [rules/anti-slop.md](rules/anti-slop.md): plain language, voice, identity, selective editing, banned vocabulary, punctuation, emoji policy
- [rules/banned-terms.json](rules/banned-terms.json): machine-readable rules and allowlist used by `scripts/lint.mjs`
- [rules/grounding.md](rules/grounding.md): evidence rules for code, diffs, metrics, and unknowns
- [examples/before-after.md](examples/before-after.md): 10 top-repo About evolutions and cross-artifact rewrites
- [scripts/lint.mjs](scripts/lint.mjs): zero-dependency CLI linter (`--type`, `--json`, `--strict`, `--stdin`, `--conventional`, `--no-ai-trailers`)