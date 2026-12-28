# Simply roadmap

The goal is to help maintainers publish accurate English repository text with fewer edits. Track adoption and editorial quality separately from lint results. The milestones below are proposed release gates. Dates are relative to acceptance of the first change.

## M1 · Reliability and reproducibility · current branch

Owner — maintainer. Verify from a clean checkout before merging.

- [x] Parse YAML, verify skill links and compare the routing table to all 15 CLI types.
- [x] Reject inherited property names in CLI and API calls. Test both paths.
- [x] Keep examples in fenced and inline code from suppressing later checks. Test CRLF, nested markers, longer closers and a leading horizontal rule.
- [x] Add an opening example, local npm usage and a one-file GitHub Action.
- [x] Replace the unavailable 63-project summary with a dated, reproducible [100-project analysis](research/README.md). Keep the historical commit study separate.
- [x] Add [30 controls, 30 seeded examples and a blinded review tool](eval/README.md).
- [x] Check discovery in isolated Codex and Gemini CLI directories.
- [x] [CI passed on Node 18, 22 and 24](https://github.com/brbrpatapimm/simply/actions/runs/52287552187). The tarball installed on Linux in CI and Windows locally.

Local verification uses `npm test`, `npm run benchmark`, `python eval/test_review.py` and `python research/about.py`. Install PyYAML in a development environment to run `python scripts/validate_skill.py`. The linter has no runtime package dependencies.

## M2 · Agent compatibility · week 1

Owner — integration maintainer. Depends on M1.

- [ ] Test fresh installs, updates and removal in disposable Codex, Gemini CLI and Claude Code profiles. Record client versions, OS, paths with spaces and discovery logs.
- [ ] Ask each client to edit an About, a README and a commit in a different project directory. Verify correct template selection, resolution of the skill's script and preservation of unrelated files.
- [ ] Cover every artifact type with one accepted and one rejected fixture. Add Markdown edge cases for lists, quotations and unmatched delimiters. Document unsupported syntax.
- [ ] Test the action from another repository pinned to a commit. Cover a missing file, warnings in strict mode and paths with spaces.

Exit when all nine agent tasks and the external action checks work, or document excluded clients before narrowing support. Block release for silent skipped checks or unexpected file edits.

## M3 · Independent writing evaluation · weeks 2–3

Owners — evaluation maintainer and two independent readers. Depends on M2. Agree on model budget before running.

- [ ] Freeze a commit and two model versions. Generate 30 pairs per model, 120 outputs total. Log model settings, costs, errors and retries.
- [ ] Run the [blind review](eval/README.md). Each reviewer scores all 60 pairs. Report raw counts, per-model differences, ties and disagreements. Investigate any unsupported claim before release.
- [ ] Reserve a separate untouched set of at least 100 human-labelled examples, split evenly between acceptable and problematic text. Include specialist vocabulary and counterexamples. Report error-level precision, recall and warning volume by artifact type.
- [ ] Publish methodology and aggregate results after checking redistribution rights. Keep model credentials and reviewer identities private.

Proposed gates for each model are mean clarity gain of at least 0.3 on a five-point scale, no decline in voice or usefulness and zero confirmed invented claims. Target at least 95% precision and 90% recall on the separate set. Report uncertainty and expand the sample if results are marginal. If a gate fails, fix the responsible rule or template and evaluate on fresh cases.

## M4 · Distribution · week 4

Owner — release maintainer. Depends on M2 and M3.

- [ ] Verify registry scope ownership, package name and license. Review `npm pack --dry-run` contents and exclude local data.
- [ ] Add a changelog, versioning policy, contribution guide and tested upgrade instructions. Link each supported entry point from the README.
- [ ] With release approval, publish the reviewed tarball, tag the same commit and document pinned npm and Action usage. Verify both from clean consumer projects.
- [ ] If a release breaks consumers, deprecate the affected version, recommend the previous working pin and publish a tested patch. Preserve existing tags.

Exit when a new user can install, run, interpret a failure and uninstall with the published instructions on Windows and Linux.

## M5 · Maintenance · monthly and per release

Owner — maintainer. Start after the first public package.

- [ ] Triage reports with minimal reproducible examples. Add a failing test before each rule fix.
- [ ] Compare false positives, warning counts, scoring drift and runtime against the last release. Repeat the writing comparison after major rule changes.
- [ ] Refresh the research sample in a new dated file when revisiting length guidance. Preserve older snapshots and explain sampling changes.
- [ ] Review optional editor integration only after repeated user requests. Keep the CLI dependency-free.

A 9.5/10 review should require evidence for reliability, cross-client behavior, independent writing quality and distribution. Completing a checklist alone does not establish that score.
