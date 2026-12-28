# Meta Templates (About, Topics, Package Descriptions, OG Blurb)

Use plain words a newcomer understands in 3 seconds. Do not force every repository into a 70-character feature list.

## Before Editing an Existing About

Run the Keep-or-Rewrite test from [rules/anti-slop.md](../rules/anti-slop.md):
- If the existing About is clear, memorable, and grounded, return **Keep original**.
- If it only has spacing clutter or one hype word, polish lightly and keep the voice.
- Rewrite only when it hides what the project actually does behind vague slogans or insider jargon.

## Three Natural Shapes for GitHub About (max 350 chars, 1 line)

Pick the shape that fits the project's voice and vary shapes when writing multiple Abouts:

1. **Plain one-liner** (when the value is simple and instant)
   - `Turn any website into clean text your AI can read.`
   - `Build one app and run it on phones, websites, and computers.`
2. **Hook plus concrete detail** (two short sentences, common among top-100 software repos)
   - `Make your zsh command line easier and nicer to use. Comes with hundreds of plugins and themes built by over 2,600 contributors.`
   - `Connect your apps and AI tools by drawing steps on a screen, with code whenever you need it. Run it yourself or in the cloud, with 400+ ready-made connections.`
3. **Reader-first benefit** (who it helps and what changes for them)
   - `A personal AI assistant that runs on your own device and works right inside Discord, Slack, Telegram, and WhatsApp.`

## Avoid

- Cramming unexplained insider terms (`harness`, `MCP`, `TDD`, `PRs`, `cron jobs`) into the opening line.
- Repeating the repo name as filler ("Foo is a tool that...") when starting with a verb or plain noun is clearer.
- Generic feature inventories (`Tool X with A, B, and C.`) that hide why anyone would use it.
- Decorative emoji clutter (allow at most one mascot/identity emoji only if it is already the project's brand).

## Topics (3-8 lowercase hyphenated tags)

Pick real discovery terms users search for:
- Language or runtime (`typescript`, `rust`, `python`, `node`)
- Problem domain (`readme`, `linter`, `anti-slop`, `documentation`, `cli`)
- Ecosystem when central (`github`, `vscode-extension`, `agent-skill`)

## Package Descriptions (max 160 chars)

Used in `package.json`, `pyproject.toml`, `Cargo.toml`, and HTML meta tags:
- One plain sentence explaining what the package does for the installer.
- Zero emojis, zero marketing adjectives, zero trailing URLs.

## OG / Social Preview Blurb

- Headline (3-6 words): name the benefit plainly.
- Subline (8-16 words): clarify who it is for or what makes it different.