# Anti-Slop Rules

Remove generic AI filler, fake hype, and unexplained jargon without erasing what makes a project easy to grasp and remember.

## Two Kinds of Bad Output

1. **Hype slop**: empty marketing words (`blazingly fast`, `supercharge`, `game-changer`, `seamless experience`) and fake warmth (`happy coding!`).
2. **Over-compressed jargon slop**: squeezing every repo into the same 70-character feature list or stacking insider terms (`coding-agent harness`, `MCP`, `TDD`, `PRs`, `cron jobs`) without context.

Across top-100 GitHub software repositories (63 software repos in our sample):

- About median length is 101 characters (IQR 52-147), not 70.
- 52.4% exceed 80 characters and 39.7% exceed 120 characters.
- 33.3% use two or more sentences (often a short hook followed by concrete proof).
- Only 3.2% fall in the narrow 68-73 character band.

## Core Editorial Rules

1. **Pass the 3-second friend test.** Before keeping a technical term or clever idiom, ask: would a newcomer understand what this project does on the first read? Prefer "turn any website into clean text your AI can read" over "scraping, crawling, and MCP server returning Markdown." Keep specialist terms where the artifact is strictly for specialists (API docs, ADRs, commit diffs).
2. **Preserve strong existing copy.** Ask whether the original already states identity, benefit, and facts cleanly. If it does, return **Keep original** (or fix only broken links, outdated numbers, or blatant hype).
3. **Lead with identity and reader benefit.** Answer "what does this help me do?" before listing modules, integrations, or flags.
4. **Avoid idioms and cleverness that hide meaning.** Skip phrases like "winging it" or vague metaphors unless immediately clear to international readers.
5. **Match the project's voice.** A kernel or CLI deserves terse clarity. A developer workflow tool can be direct. A community project can be warm and friendly. Do not make unrelated repos sound identical.
6. **Vary length and structure naturally.** Mix short, sharp lines with longer two-sentence explanations when the second thought genuinely helps. Never force a batch of items into identical character counts or `Noun with A, B, and C` syntax.
7. **Replace vague adjectives with specifics.** Prefer "40 ms p95 on 10k rows" over "fast", "zero runtime dependencies" over "lightweight", and "parses TOML v1.0" over "powerful parser".
8. **Cut real AI filler and hype.** Check [banned-terms.json](banned-terms.json):
   - `bannedPhrases`: always fix (error).
   - `warningTerms`: review in context (warning). Keep a word when it is literal, technical, or part of a product name.
   - `allowTerms`: known technical nouns (such as `harness`, `agent harness`, `runtime`, `pipeline`) that should not trigger false positives.
   - `jargonWarnings`: insider terms that warrant a plain-language check inside public summaries (`about`, `meta`, `post`).
9. **Watch for AI cadence tells:**
   - Repeated "Not X, but Y" or "Whether you're A, B, or C".
   - Mechanical three-adjective stacks (`clean, modern, and intuitive`).
   - Crutch em-dashes used everywhere instead of commas, periods, or colons.
   - Bolded phrases every few words inside a paragraph.
   - Invented fluff headings (`Why You'll Love It`, `Philosophy`, `Key Highlights`).
   - Boilerplate sign-offs (`Happy coding!`, `Feel free to reach out`).
10. **Respect reader attention in READMEs and docs.** Put what the project does, who it is for, and the fastest way to try it before walls of badges or backstory.

## Punctuation and Emoji Policy

- **Commits, PR titles, error messages, and changelogs**: zero decorative emojis, zero `!` unless syntactically required (for example, `feat!:`), and no trailing period on commit subjects or PR titles.
- **Headings**: zero decorative emojis across READMEs, PRs, docs, and release notes.
- **GitHub About and brand taglines**: avoid emoji decoration by default; allow one existing mascot or identity emoji if it is an established part of the project's brand.
- **Exclamation marks**: avoid them in technical prose; at most one in a README or launch post when it sounds genuinely natural.
- **Dashes**: prefer plain ASCII `-`, periods, commas, or colons in technical artifacts (`SKILL.md`, commits, PRs, CLI help). Do not treat a single em-dash inside long prose as fatal, but flag high density.

## The Keep-or-Rewrite Test

Before editing any existing line, check:

1. **Clarity**: Would a first-time reader understand what this does in 3 seconds?
2. **Identity**: Would someone remember what makes this project distinct?
3. **Accuracy**: Is every claim backed by code or repo evidence?
4. **Slop**: Does it rely on empty hype, filler, or fake warmth?

- Fails only #4: trim the hype, keep the voice.
- Passes #1-#4: keep the original.
- Fails #1 or #2: rewrite in plain words with concrete benefit and natural rhythm.

## Self-Edit Pass

- Cut redundant qualifiers ("actually", "essentially", "basically", "just", "really").
- Cut self-narration ("In this PR, I...", "This README explains...").
- Swap unexplained jargon for plain words in public-facing summaries (About, README intro, launch posts).
- Check for **robotic sameness**: if writing several items together, vary word count and sentence shape.
- Read it aloud once. If it sounds like a brochure, a database row, or an insider club handshake, simplify.