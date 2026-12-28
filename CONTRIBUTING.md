# Contributing

## Local checks

Run the test suite and checks before opening a pull request:

```bash
node --test scripts/lint.test.mjs
npm run benchmark
node eval/test_holdout.mjs
python eval/test_review.py
python research/about.py
```

Install PyYAML in a development environment to validate `SKILL.md` frontmatter, resource links, and routing coverage:

```bash
python scripts/validate_skill.py
```

Self-lint documentation edits with the same rules CI runs:

```bash
node scripts/lint.mjs --type readme --strict README.md
node scripts/lint.mjs --type docs --strict CHANGELOG.md CONTRIBUTING.md COMPATIBILITY.md
```

## Reporting and fixing rule bugs

Include a minimal text example, the `--type` value, expected findings, and actual output. Add a failing test in `scripts/lint.test.mjs` before changing a rule in `scripts/lint.mjs` or `rules/banned-terms.json`.

Keep the CLI dependency-free. Changes to rules or templates that affect writing guidance should be evaluated against fresh examples outside the fixture set.

## Versioning, upgrades, and rollback

- Patch (`x.y.Z`): bug fixes and false-positive fixes that keep the CLI contract.
- Minor (`x.Y.0`): new optional flags, rules, or fixtures.
- Major (`X.0.0`): breaking CLI flags, exit codes, or removed artifact types.

### Upgrading

For a local tarball install:

```bash
npm install --offline --ignore-scripts ./brbrpatapimm-simply-<version>.tgz
```

For GitHub Actions, pin `uses: brbrpatapimm/simply@<commit-sha>` and update the SHA after reviewing the changelog. For copied skill directories, replace the `simply` folder with the updated checkout and verify `scripts/lint.mjs` runs.

### Rollback

If a published release breaks consumers, deprecate the affected npm version with a note pointing to the previous working pin, publish a tested patch release, and leave existing Git tags intact.

## Unsupported Markdown syntax

The linter scans line-based Markdown without a full AST parser. The following constructs are out of scope:

- Setext headings (`===` / `---` underline headings) are not classified as Markdown headings.
- Indented code blocks (four leading spaces without fences) are treated as prose lines.
- Fenced code blocks or ignore directives nested inside blockquotes or indented list items are not tracked as separate blocks.
- Multi-line inline code spans and HTML tags outside standalone ignore comments are not parsed.
