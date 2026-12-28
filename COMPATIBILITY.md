# Compatibility

Records local verification results from 2026-12-28 on Windows NT 10.0.26200.0 (Node v26.13.1, npm 11.20.0, Python 3.12.10, PyYAML 6.0.2, Git 2.48.1.windows.1, Git Bash 5.2.37(1)-release).

## Client profiles and paths with spaces

Tests used disposable profile directories containing spaces and separate project folders.

- **Gemini CLI 0.71.1**: `gemini skills install`, `gemini skills list`, reinstall/update, `gemini skills link`, and `gemini skills uninstall` all exited with status `0` under a `GEMINI_CLI_HOME` path with spaces. `simply [Enabled]` appeared before removal and disappeared after removal.
- **Codex CLI 0.172.0**: Copy install, file update hash check, and removal worked in a profile directory with spaces (`14` skill files). Running `scripts/lint.mjs` from a separate project directory exited with status `0`. Headless CLI login status reports ChatGPT auth active.
- **Claude Code 2.1.335**: Copy install, file update hash check, and removal worked in a profile directory with spaces. `claude auth status` reported `loggedIn: false`, so live task execution was not run.

## Action shell checks (local Git Bash)

The shell logic from `action.yml` was run against a disposable consumer directory with spaces:

- Valid file, `strict: 'false'` exited `0`.
- Warning file, `strict: 'false'` exited `0`.
- Warning file, `strict: 'true'` exited `1`.
- Missing file exited `1`.
- Invalid `strict: 'maybe'` exited `1`.

## Local npm package checks (Windows)

`npm pack --dry-run` listed `15` files (`22.9 kB` packed, `63.3 kB` unpacked) with MIT license metadata and no local research or evaluation data. Offline install, CLI execution, reinstall, rejection of `--type constructor` (exit `1`), and uninstall all passed in a consumer directory with spaces. After uninstall, `.bin/simply.cmd` was removed.

## Remaining external verification

- Run live About, README, and commit editing tasks across Codex, Gemini CLI, and an authenticated Claude Code session (9 tasks total) and verify template selection and untouched files.
- Pin `brbrpatapimm/simply@<commit-sha>` from a separate GitHub consumer repository once pushed.
- Confirm npm scope ownership, sign in to npm (`npm whoami` returned `ENEEDAUTH`), and get release approval before publishing (`@brbrpatapimm/simply` returned `404` on npm).
- Complete the 120-output model run, two-reader blind review, and 100-example human-labelled holdout set before claiming M3 pass gates.
