# Git and PR Templates

Write commits and pull requests so a reviewer understands *what changed* and *why* without reading every diff line twice.

## Commit Message

- Format: `type(scope): imperative summary` (scope optional)
- Subject line: max 72 characters, lowercase type, no trailing period, zero emojis.
- Body (when non-trivial): explain why the change was needed and any trade-off or breaking impact. Wrap at ~72 characters.
- Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Breaking change: append `!` (`feat!:`) or add a `BREAKING CHANGE:` footer explaining the migration.
- AI trailers (`Co-authored-by: Claude...`, `Generated with...`): omit when repository policy forbids them; check with `node scripts/lint.mjs --no-ai-trailers --type commit`.

```text
fix(parser): reject empty config files with line context

Previously an empty file triggered an unhandled TypeError inside merge().
Return a descriptive error pointing to the config path instead.
```

## PR Title

- Max 72 characters, no trailing period, zero emojis.
- Describe the user-visible or maintainer-visible change, not "update files" or "fix stuff".

## PR Body

```markdown
## Summary

- <1-3 concrete bullets describing what changed and why.>

## Verification

- `<exact command run>` -> <actual outcome>
- Not run: <manual browser/OS/service check if any>
```

## PR Review Comment

- Anchor to the exact line or symbol.
- State the concrete issue (bug, edge case, clarity, performance) and a direct fix suggestion.
- Skip filler praise and softening fluff.
- One clear point per comment.

## Squash / Merge Summary

- Keep the PR title concise and include only changes actually in the squash diff.
- Drop intermediate trial-and-error commits.