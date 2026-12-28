# Changelog

Changes follow [Semantic Versioning](https://semver.org/). Pre-release development builds use `0.x.y-dev.z` until the first approved public release.

## Unreleased

### Added

- Accepted and rejected fixtures covering all 15 artifact types in `eval/fixtures.json`.
- Markdown edge-case tests in `scripts/lint.test.mjs` for lists, blockquotes, multi-backtick spans, and unmatched delimiters.
- Warnings for unclosed fenced code blocks (`unclosed-fence`), unclosed ignore blocks (`unclosed-ignore`), and stray `ignore-end` directives (`unmatched-ignore-end`).
- Holdout evaluator (`eval/holdout.mjs`) and synthetic check (`eval/test_holdout.mjs`) reporting precision, recall, F1, warning volume, and per-type counts.
- Paired deltas, clarity win/tie/loss counts, reader disagreement counts, and grounding failure counts in `eval/review.py`.
- `CHANGELOG.md`, `CONTRIBUTING.md`, and `COMPATIBILITY.md` documenting versioning, upgrades, rollbacks, compatibility checks, and unsupported syntax.

### Fixed

- Updated `stripInlineCode` in `scripts/lint.mjs` to match opening and closing backtick runs of equal length.
- Kept ignore directives inside fenced examples and inline code from changing state for later prose.

## 0.1.0-dev.0

- Initial routed skill (`SKILL.md`), six Markdown templates, anti-slop and grounding rules, and zero-dependency Node.js linter (`scripts/lint.mjs`).
- Local npm CLI (`simply`), composite GitHub Action (`action.yml`), and CI checks on Node 18, 22, and 24.
- Reproducible 100-project About length snapshot (`research/README.md`) and 30/30 seeded benchmark (`eval/benchmark.mjs`).
