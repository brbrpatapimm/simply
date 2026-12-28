import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintText } from './lint.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LINT_BIN = path.join(__dirname, 'lint.mjs');

test('plain-language About passes with zero findings across varied lengths', () => {
  const samples = [
    'Turn any website into clean text your AI can read.',
    'Helps AI coding tools plan first, test their code, and double-check their work before finishing.',
    'Connect your apps and AI tools by drawing steps on a screen, with code whenever you need it. Run it yourself or in the cloud, with 400+ ready-made connections.',
  ];
  for (const s of samples) {
    assert.deepEqual(lintText(s, { type: 'about' }), []);
  }
});

test('about warns on insider jargon without blocking valid single mascot emoji', () => {
  const findings = lintText('🦞 Tuning kit for coding-agent harness and MCP server workflows.', { type: 'about' });
  assert.equal(findings.some((f) => f.rule === 'forbid-emoji'), false);
  assert.equal(findings.some((f) => f.rule === 'plain-language'), true);
});

test('about flags more than 350 chars or multiple lines', () => {
  const tooLong = 'a'.repeat(351);
  assert.equal(lintText(tooLong, { type: 'about' }).some((f) => f.rule === 'max-chars'), true);
  assert.equal(lintText('Line one\nLine two', { type: 'about' }).some((f) => f.rule === 'max-lines'), true);
});

test('banned phrases and filler openers trigger errors', () => {
  const findings = lintText("Sure! In today's fast-paced world, this is blazingly fast.", { type: 'readme' });
  assert.equal(findings.some((f) => f.rule === 'filler-opener'), true);
  assert.equal(findings.filter((f) => f.rule === 'banned-phrase').length, 2);
});

test('allowTerms suppress false positives on technical nouns', () => {
  const findings = lintText('Runs inside a local agent harness and test harness.', { type: 'docs' });
  assert.deepEqual(findings, []);
});

test('ignore directives and inline code backticks skip counter-examples', () => {
  const doc = [
    '# Guide',
    '',
    'Avoid `blazingly fast` in README copy.',
    '',
    '<!-- simply-lint: ignore-start -->',
    'Game-changer! Happy coding!',
    '<!-- simply-lint: ignore-end -->',
  ].join('\n');
  assert.deepEqual(lintText(doc, { type: 'docs' }), []);
});

test('heading emojis are errors in readme while single em-dash is allowed', () => {
  const doc = '# 🚀 Launch\n\nA long note — kept clear and grounded.';
  const findings = lintText(doc, { type: 'readme' });
  assert.equal(findings.some((f) => f.rule === 'heading-emoji'), true);
  assert.equal(findings.some((f) => f.rule === 'em-dash-density'), false);
});

test('commit validation follows repo style by default and supports opt-in --conventional', () => {
  const repoStyles = [
    'fix(desktop): cap panel tab title width (#76827)',
    'envconfig: keep proxy credentials out of the log',
    '[DOM] Remove IE9 fallback (#38916)',
    'Roll pub packages (#199393)',
  ];
  for (const subject of repoStyles) {
    assert.deepEqual(lintText(subject, { type: 'commit', noAiTrailers: true }), []);
  }

  const bad = 'Updated files.\n\nCo-authored-by: Claude <noreply@anthropic.com>';
  const defaultRun = lintText(bad, { type: 'commit' });
  assert.equal(defaultRun.some((f) => f.rule === 'conventional-commit'), false);
  assert.equal(defaultRun.find((f) => f.rule === 'vague-commit')?.severity, 'warning');
  assert.equal(defaultRun.some((f) => f.rule === 'subject-period'), true);
  assert.equal(defaultRun.find((f) => f.rule === 'ai-trailer')?.severity, 'warning');

  const convRun = lintText('server: leave query strings out of the request log', {
    type: 'commit',
    conventional: true,
  });
  assert.equal(convRun.some((f) => f.rule === 'conventional-commit'), true);

  const strictTrailerRun = lintText(bad, { type: 'commit', noAiTrailers: true, conventional: true });
  assert.equal(strictTrailerRun.find((f) => f.rule === 'ai-trailer')?.severity, 'error');
  assert.equal(strictTrailerRun.some((f) => f.rule === 'conventional-commit'), true);
});

test('CLI supports --stdin, --json, and --strict exit codes', () => {
  const out = execFileSync(process.execPath, [LINT_BIN, '--type', 'about', '--json', '--stdin'], {
    input: 'Build one app and run it on phones, websites, and computers.',
    encoding: 'utf8',
  });
  const parsed = JSON.parse(out);
  assert.equal(parsed.findings.length, 0);

  assert.throws(() => {
    execFileSync(process.execPath, [LINT_BIN, '--type', 'readme', '--strict', '--stdin'], {
      input: 'A robust parser.',
      encoding: 'utf8',
      stdio: 'pipe',
    });
  });
});
test('commit subjects enforce 52/60 char limits, 9-word cap, and no ellipsis', () => {
  const shortSubject = 'fix(auth): redirect expired sessions back to /login';
  assert.deepEqual(lintText(shortSubject, { type: 'commit' }), []);

  const betweenLimits = 'fix(auth): keep expired sessions redirected to /login';
  assert.equal(betweenLimits.length > 52 && betweenLimits.length <= 60, true);
  const warnRun = lintText(betweenLimits, { type: 'commit' });
  assert.equal(warnRun.length, 1);
  assert.equal(warnRun[0].rule, 'subject-truncation');
  assert.equal(warnRun[0].severity, 'warning');

  const tooLong = 'fix(session-memory): wire lifecycle cleanup, undo, and restart';
  const errRun = lintText(tooLong, { type: 'commit' });
  assert.equal(errRun.some((f) => f.rule === 'max-subject-chars' && f.severity === 'error'), true);
  assert.equal(errRun.some((f) => f.rule === 'subject-truncation'), false);

  const tooManyWords = 'fix: a b c d e f g h i j';
  const wordRun = lintText(tooManyWords, { type: 'commit' });
  assert.equal(wordRun.some((f) => f.rule === 'max-subject-words' && f.severity === 'error'), true);

  const asciiEllipsis = lintText('fix: shorten error message...', { type: 'commit' });
  assert.equal(asciiEllipsis.some((f) => f.rule === 'subject-ellipsis' && f.severity === 'error'), true);

  const unicodeEllipsis = lintText('fix: shorten error message\u2026', { type: 'commit' });
  assert.equal(unicodeEllipsis.some((f) => f.rule === 'subject-ellipsis' && f.severity === 'error'), true);
});

test('readme emits soft warnings for word budget, badge clutter, and late prose', () => {
  const clean = '# Demo\n\nRun one command to convert CSV files to JSON.\n\n## Quick Start\n\nRun `demo input.csv`.\n';
  assert.deepEqual(lintText(clean, { type: 'readme' }), []);

  const badges = Array.from(
    { length: 7 },
    (_, i) => `[![b${i}](https://img.shields.io/badge/check-${i}-brightgreen.svg)](https://example.com/${i})`,
  ).join(' ');
  const heavyDoc = ['# Demo', '', badges, '', 'A short tool that parses CSV files.'].join('\n');
  const badgeFindings = lintText(heavyDoc, { type: 'readme' });
  assert.equal(badgeFindings.some((f) => f.rule === 'badge-clutter' && f.severity === 'warning'), true);
  assert.equal(badgeFindings.some((f) => f.rule === 'first-prose-offset' && f.severity === 'warning'), true);

  const longWords = Array.from({ length: 1205 }, () => 'word').join(' ');
  const wordFindings = lintText(`# Demo\n\n${longWords}`, { type: 'readme' });
  assert.equal(wordFindings.some((f) => f.rule === 'readme-word-budget' && f.severity === 'warning'), true);
});

for (const type of ['constructor', '__proto__', 'toString', 'unknown']) {
  test(`CLI and API reject ` + type, () => {
    assert.throws(() => lintText('text', { type }), /unknown --type/);
    assert.throws(() => execFileSync(process.execPath, [LINT_BIN, '--type', type, '--stdin'],
      { input: 'text', stdio: 'pipe' }), e => e.status === 1 && /unknown --type/.test(e.stderr));
  });
}

const start = '<!-- simply-lint: ignore-start -->';
const end = '<!-- simply-lint: ignore-end -->';
for (const marker of ['````', '~~~~']) {
  test(`directives inside ` + marker + ' examples stay literal', () => {
    const lines = [marker + 'md', marker.slice(1), start, marker + 'text', end, start,
      marker + marker[0], 'Game-changer.', start, marker, end, marker, 'Game-changer.', end];
    const findings = lintText(lines.join('\r\n'), { type: 'docs' });
    assert.deepEqual(findings.map(f => [f.rule, f.line]), [['banned-phrase', 8]]);
  });
}

test('inline examples cannot silence later prose', () => {
  const findings = lintText('Example: `' + start + '`\nGame-changer.', { type: 'docs' });
  assert.equal(findings[0].line, 2);
});

test('a leading horizontal rule alone does not hide prose', () => {
  assert.equal(lintText('---\nGame-changer.', { type: 'docs' })[0].line, 2);
});

test('all 15 artifact types have passing and failing fixtures', () => {
  const rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'rules/banned-terms.json'), 'utf8'));
  const { artifactFixtures } = JSON.parse(fs.readFileSync(path.join(ROOT, 'eval/fixtures.json'), 'utf8'));
  const expectedTypes = Object.keys(rules.typeLimits).sort();
  assert.deepEqual(Object.keys(artifactFixtures).sort(), expectedTypes);

  for (const type of expectedTypes) {
    const fixture = artifactFixtures[type];
    assert.deepEqual(lintText(fixture.accept, { type }), [], `expected accept fixture for ${type} to pass`);
    const rejected = lintText(fixture.reject, { type });
    assert.equal(
      rejected.some((f) => f.rule === fixture.expectedRule && f.severity === fixture.expectedSeverity),
      true,
      `expected reject fixture for ${type} to report ${fixture.expectedSeverity}:${fixture.expectedRule}, got ${JSON.stringify(rejected)}`,
    );
  }
});

test('markdown edge cases handle lists, blockquotes, multi-backtick spans, and unmatched delimiters', () => {
  const listFindings = lintText('- Game-changer.\n* Also blazingly fast.', { type: 'docs' });
  assert.deepEqual(listFindings.map((f) => [f.rule, f.line]), [
    ['banned-phrase', 1],
    ['banned-phrase', 2],
  ]);

  const quoteFindings = lintText('> Game-changer in a quote.', { type: 'docs' });
  assert.equal(quoteFindings.some((f) => f.rule === 'banned-phrase' && f.line === 1), true);

  const quoteDirective = lintText('> <!-- simply-lint: ignore-start -->\nGame-changer.', { type: 'docs' });
  assert.equal(quoteDirective.some((f) => f.rule === 'banned-phrase' && f.line === 2), true);

  const indentedFence = lintText('- item\n  ```md\n  Game-changer.\n  ```\nClean line.', { type: 'docs' });
  assert.deepEqual(indentedFence, []);

  assert.deepEqual(lintText('Example `` `Game-changer.` ``\nClean line.', { type: 'docs' }), []);
  const afterDoubleTick = lintText('Example `` `ok` `` Game-changer.', { type: 'docs' });
  assert.equal(afterDoubleTick.some((f) => f.rule === 'banned-phrase' && f.line === 1), true);

  const unclosedTick = lintText('A `broken tick\nGame-changer.', { type: 'docs' });
  assert.equal(unclosedTick.some((f) => f.rule === 'banned-phrase' && f.line === 2), true);

  const unclosedFence = lintText('Intro.\n```md\nGame-changer.', { type: 'docs' });
  assert.deepEqual(
    unclosedFence.map((f) => [f.rule, f.line, f.severity]),
    [['unclosed-fence', 2, 'warning']],
  );

  const unclosedIgnore = lintText(`Intro.\n${start}\nGame-changer.`, { type: 'docs' });
  assert.deepEqual(
    unclosedIgnore.map((f) => [f.rule, f.line, f.severity]),
    [['unclosed-ignore', 2, 'warning']],
  );

  const strayEnd = lintText(`${end}\nGame-changer.`, { type: 'docs' });
  assert.deepEqual(
    strayEnd.map((f) => [f.rule, f.line, f.severity]),
    [
      ['unmatched-ignore-end', 1, 'warning'],
      ['banned-phrase', 2, 'error'],
    ],
  );
});
