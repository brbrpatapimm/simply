# Issues, Replies, and Code Text Templates

Keep operational text short, calm, and actionable so people know what happened and what to do next.

## Issue Templates

- **Bug report**: ask for version/OS, exact steps to reproduce, expected behavior, actual behavior, and trimmed error output.
- **Feature request**: ask for the real problem first, not just the proposed UI or flag.
- **Question**: point to existing docs if present; keep fields minimal.

## Triage and Closing Replies

- State the status directly (`reproduced`, `fixed in <commit>`, `duplicate of #<id>`, `out of scope`).
- Give the reason or next step in 1-3 plain sentences.
- Skip canned apologies, `great question!`, and `happy coding!`.

## Docstrings and Inline Comments

- Explain **why**, invariants, edge cases, or units. Do not repeat what the function name already says.
- Keep public docstrings concise: summary line, non-obvious parameters/returns, thrown errors.
- Avoid stale ticket numbers or commented-out code blocks.

## CLI `--help` and Error Messages

- `--help`: one-line summary, exact `Usage:` line, grouped flags with defaults.
- Errors: state (1) what failed, (2) why or which value was invalid, and (3) how to fix it.
- Zero emojis, zero `!` in errors, no stack trace jargon for expected user mistakes.

```text
Error: unknown --type "blog".
Expected one of: about, meta, commit, pr-title, pr, review, readme, changelog, release, docs, issue, comment, cli, post, notice.
```