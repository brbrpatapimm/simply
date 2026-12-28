# Releases and Docs Templates

Document changes and decisions with exact facts, upgrade steps, and real limits.

## Changelog (`CHANGELOG.md`)

Follow Keep a Changelog order (`Added`, `Changed`, `Deprecated`, `Removed`, `Fixed`, `Security`). Skip empty groups.

```markdown
## [1.2.0] - 2026-05-14

### Added
- `--no-ai-trailers` flag to flag AI co-author trailers in commit messages.

### Fixed
- Ignore HTML comment blocks inside fenced code blocks properly.
```

## Release Notes

- Lead with the 1-3 changes users will notice first.
- Put breaking changes and exact migration commands near the top.
- List only verified fixes and link issue/PR numbers when known.
- Zero emojis, zero exclamation-heavy celebration lines.

## Migration Guide

1. Who is affected (exact version range or config key).
2. Before / after snippet or command.
3. How to verify the migration succeeded.
4. Rollback note if reversible.

## ADR (Architecture Decision Record)

```markdown
# ADR-<num>: <short decision title>

- Status: accepted | proposed | superseded
- Date: YYYY-MM-DD

## Context
<Constraint or problem that forced a choice.>

## Decision
<Chosen approach in 2-5 plain sentences.>

## Consequences
- Gains: <measurable benefit>
- Trade-offs: <added complexity or limit>
```

## Governance Docs

- **`CONTRIBUTING.md`**: prerequisites, test/lint commands copied from repo scripts, PR expectations, how to report bugs.
- **`SECURITY.md`**: supported versions, private reporting channel (never guess an email address), expected response behavior.
- **API and troubleshooting docs**: exact signatures, real error strings, reproducible fix commands.