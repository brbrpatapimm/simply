# README Template

Lead with plain language and fast utility so a visitor knows what the project does, who it is for, and how to try it before hitting a wall of badges or backstory.

## Opening Order

1. Project name (`# Name`)
2. Plain 1-2 sentence summary (what it does and who needs it)
3. Minimal badges only if backed by real files or published registries (0-4 badges, never above the summary if they push prose off screen)
4. First runnable command or short example within the first ~200 words

## Skeleton (Delete Unused Sections)

```markdown
# <name>

<Plain 1-2 sentence summary of what it does and who it helps.>

## Quick Start

<Install command only if published, or clone/run-from-source steps.>

<Smallest working example showing real output.>

## What It Does / Usage

<Key commands, options, or examples verified from code.>

## Limitations

<Honest scope boundaries, platform limits, or unimplemented pieces.>

## License

<Actual license from LICENSE file.>
```

## Layout Notes by Project Type

- **CLI**: show install, one copy-paste command with real output, and `--help` summary.
- **Library**: show install, minimal import/call snippet, and link to API docs if they exist.
- **App / API**: state runtime requirements, env vars from `.env.example` (never secrets), and exact start command.
- **Agent skill**: show how to attach `SKILL.md`, list routed templates, and show any companion script.
- **Monorepo**: map top-level packages briefly with one sentence each and list workspace test/build commands.

## Length and Docs Split

- Target 300-900 words for software READMEs (purpose, audience, quick start, core example, limits, license).
- Past 1,200 words, move full flag lists, long tutorials, FAQs, and config guides into `docs/` and link them from the README.
- Keep AI agent rules (lint, tests, architecture notes) in `AGENTS.md` so the README stays human-first.
- Soft linter warnings trigger at >1,200 words (`readme-word-budget`), >6 badges (`badge-clutter`), and first prose past 500 characters (`first-prose-offset`).

## Visuals and Diagrams

- Include a screenshot, GIF, or Mermaid `flowchart LR` only when it explains something prose cannot.
- Zero decorative emojis in section headings.
- Prefer short paragraphs (1-3 lines) and real code blocks over feature hype tables.