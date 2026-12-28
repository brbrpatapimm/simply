# Git and PR Templates

Write commits and pull requests so a reviewer understands *what changed* and *why* without reading every diff line twice.

## Commit Message

Check `git log -n 10 --oneline` first and **follow the repository's existing style**. In our top-50 sample (500 commits), median subject length was 57 characters, only 36.8% used Conventional Commits, 0% used subject emojis, and 23.4% carried AI trailers.

Common styles across top repositories:

- **Conventional Commits** (`type(scope): summary`): `fix(desktop): cap /btw panel tab title width (#76827)`
- **Area prefix** (`area: summary` or `[area] summary`): `envconfig: keep proxy credentials out of the log` or `[DOM] Remove the IE9 fallback (#38916)`
- **Plain imperative** (`Summary`): `Roll pub packages (#199393)`

Rules across all styles:

- Subject line: aim for <=60 characters so GitHub file lists do not truncate with `...` (warning over 60, error over 72). Use one concrete imperative verb (`keep`, `leave`, `cap`, `remove`, `move`, `add`), no trailing period, zero emojis.
- Avoid empty subjects like `Updated files` or `Fix bug`.
- Body (when non-trivial): explain *why* the change was needed and any trade-off or breaking impact. Wrap at ~72 characters.
- Enforce Conventional Commits only when the repository uses it: `node scripts/lint.mjs --type commit --conventional`.
- Breaking change (Conventional mode): append `!` (`feat!:`) or add a `BREAKING CHANGE:` footer explaining the migration.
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