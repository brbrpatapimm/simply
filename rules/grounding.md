# Grounding Rules

Never invent details to make a repository look more mature or complete than it is.

## Required Evidence

Check these sources before writing any claim:

- **Purpose and scope**: manifests (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`), entrypoints, CLI flags, exported symbols.
- **Install and usage commands**: actual package name, binary name, script entries, lockfiles, minimum runtime version declared in config.
- **Changes and motivation**: `git diff`, `git log`, linked issue or test diff, not guesses from filenames.
- **Performance or size claims**: benchmark scripts, profiler output, or measured bundle sizes with exact conditions.
- **Badges and links**: real CI workflow files, published package URLs, actual license file, valid anchor targets.

## Strict Prohibitions

1. **No fabricated benchmarks.** Do not claim "fast", "low memory", or "10x faster" without numbers and how they were measured.
2. **No phantom features.** Do not list planned, stubbed, or commented-out code as supported. Put real limits in a `Limitations` section instead.
3. **No unverified install commands.** Do not write `npm install <name>` or `pip install <name>` unless the package is published or you explicitly label it "install from source".
4. **No fake badges.** Do not add coverage, downloads, build status, or version badges for pipelines that do not exist in the repo.
5. **No fake verification.** In PR bodies and release notes, list only commands you ran and their actual outcome. State unverified checks plainly.
6. **No hallucinated security/compliance claims.** Do not write "SOC 2 compliant", "secure by default", or "production-grade" without repo evidence.

## Handling Missing Information

- If a fact is missing (license, runtime version, benchmark, deployment target), omit the line or mark it clearly in your response to the user as unverified.
- Never write `TBD`, `TODO`, or placeholder prose inside shipped files.
- When rewriting existing text, preserve accurate facts, version numbers, API names, and links unless the source code proves them outdated.