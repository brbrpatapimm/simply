# Before and After Examples

These examples show the three traps `simply` fixes: marketing hype, over-compressed 70-character feature lists, and insider jargon that loses first-time readers.

## 10 Top-Repo GitHub About Evolutions

Each entry compares the mechanical early `simply` draft (9 of 10 squeezed into 68-73 chars) against the jargon-heavy rewrite and the plain-language version built around the 3-second friend test. Lengths vary naturally from 50 to 159 characters.

<!-- simply-lint: ignore-start -->
| Repo | Early Mechanical Draft | Jargon-Heavy Draft | Plain-Language `simply` |
| --- | --- | --- | --- |
| `morluto/rea` | Reverse engineer app behavior down to native binaries. (54c) | Look inside closed software. Inspect live app behavior and dig straight into native binaries. (93c) | See how any app or program works on the inside, from what it does on screen down to its machine code. (101c) |
| `openclaw/openclaw` | Local-first AI assistant wired to Discord, Slack, Telegram, and WhatsApp. (73c) | Your own AI assistant that runs locally and answers where you already chat: Discord, Slack, Telegram, and WhatsApp. (115c) | A personal AI assistant that runs on your own device and works right inside Discord, Slack, Telegram, and WhatsApp. (115c) |
| `mattpocock/skills` | Composable agent skills for planning, code review, PRs, and workflows. (70c) | Day-to-day agent skills for planning, reviewing code, and opening PRs. Written by an engineer, used on real repos. (114c) | Practical guides that help AI coding tools plan work, review code, and prepare updates, shared straight from an engineer's own setup. (133c) |
| `obra/superpowers` | Coding-agent skills enforcing specs, TDD, plans, and subagent reviews. (70c) | Stop coding agents from winging it. Enforce specs, plans, TDD, and independent reviews before code lands. (105c) | Helps AI coding tools plan first, test their code, and double-check their work before finishing. (96c) |
| `affaan-m/ECC` | Skills, agents, commands, and hooks for Claude Code, Codex, and Cursor. (71c) | A tuning kit for coding-agent harnesses. Adds reusable skills, persistent memory, security checks, and research workflows across Claude Code, Codex, Opencode, and Cursor. (170c) | Guides, memory, and safety checks that help AI coding tools like Claude Code, Codex, Opencode, and Cursor do better work. (123c) |
| `NousResearch/hermes-agent` | AI agent with memory, reusable skills, cron jobs, and chat gateways. (68c) | Most agents start blank every session. Hermes keeps memory, builds reusable skills, runs cron jobs, and meets you in chat. (122c) | An AI assistant that remembers your work, saves helpful tasks to reuse later, runs jobs on a schedule, and stays reachable in chat. (131c) |
| `firecrawl/firecrawl` | Web scraping, crawling, and MCP server returning Markdown for AI agents. (72c) | Give AI agents the web in clean Markdown, ready to scrape, crawl, or query through MCP. (87c) | Turn any website into clean text your AI can read. (50c) |
| `n8n-io/n8n` | Self-hostable workflow automation with code, AI, and 400+ integrations. (71c) | Wire apps, code, and AI together in one visual workflow. Self-host it on your own box or run it in the cloud, with 400+ integrations ready. (139c) | Connect your apps and AI tools by drawing steps on a screen, with code whenever you need it. Run it yourself or in the cloud, with 400+ ready-made connections. (159c) |
| `ohmyzsh/ohmyzsh` | Zsh config framework with community plugins, themes, and auto-updates. (70c) | Make zsh worth opening every day. Hundreds of community plugins, themes, and auto-updates maintained by 2,600+ contributors. (124c) | Make your zsh command line easier and nicer to use. Comes with hundreds of plugins and themes built by over 2,600 contributors. (127c) |
| `flutter/flutter` | UI toolkit for mobile, web, and desktop apps from a single codebase. (68c) | Write the app once, ship it to mobile, web, and desktop. (56c) | Build one app and run it on phones, websites, and computers. (60c) |
<!-- simply-lint: ignore-end -->

Note: when editing an existing repository whose original About is already clear, memorable, and grounded, `simply` prefers **Keep original** instead of forcing a rewrite.

## README Intro

Before:
<!-- simply-lint: ignore-start -->
> In today's fast-paced development landscape, our blazingly fast, next-generation tool empowers developers to seamlessly streamline configuration validation and unlock the full potential of their workflow!
<!-- simply-lint: ignore-end -->

After:
> Checks YAML and TOML config files against a JSON Schema in CI. Exits non-zero with the exact line and key path when a value is missing or invalid.

## Commit Message

Before:
<!-- simply-lint: ignore-start -->
> Updated files and made robust improvements to error handling.
<!-- simply-lint: ignore-end -->

After:
```text
fix(config): include file path and line number on parse errors

Malformed TOML previously exited with only "Invalid syntax".
Print the absolute file path, line, and column so CI logs point to the bad key.
```

## PR Body

Before:
<!-- simply-lint: ignore-start -->
> Hi team! In this PR, I am excited to streamline our login flow and make it super intuitive. Feel free to reach out if you have any questions!
<!-- simply-lint: ignore-end -->

After:
```markdown
## Summary

- Redirect expired sessions back to `/login` with the original path preserved.
- Add unit tests covering missing cookies and expired tokens.

## Verification

- `pnpm test` -> 42 passed
- Not run: manual SSO redirect check in staging
```

## Issue Closing Reply

Before:
<!-- simply-lint: ignore-start -->
> Great question! Hope this helps and happy coding!
<!-- simply-lint: ignore-end -->

After:
> Closing as fixed in `v1.4.2`. Passing `--strict` now promotes warnings to exit code `1`. Reopen with your Node version and sample input if you still see exit code `0`.

## Release Note

Before:
<!-- simply-lint: ignore-start -->
> We're thrilled to unleash our cutting-edge v2.0 release packed with magic!
<!-- simply-lint: ignore-end -->

After:
> `v2.0.0` drops Node.js 16 support and adds `--no-ai-trailers` to commit checks. Upgrade to Node.js 18+ before running the linter in CI.