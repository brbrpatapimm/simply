import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintText } from './lint.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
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
    'fix(desktop): cap /btw panel tab title width (#76827)',
    'envconfig: keep proxy credentials out of the log',
    '[DOM] Remove the IE9 fallback to event.srcElement (#38916)',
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
test('commit subjects warn past 60 chars and error past 72 chars', () => {
  const shortSubject = 'fix(auth): redirect expired sessions back to /login';
  assert.deepEqual(lintText(shortSubject, { type: 'commit' }), []);

  const truncatedSubject = 'fix(session-memory): wire lifecycle cleanup, undo, and restart';
  const warnRun = lintText(truncatedSubject, { type: 'commit' });
  assert.equal(warnRun.length, 1);
  assert.equal(warnRun[0].rule, 'subject-truncation');
  assert.equal(warnRun[0].severity, 'warning');

  const tooLong = 'feat(harness): sprint 1 foundation - repo isolation, 3-zone preview, and IPC';
  const errRun = lintText(tooLong, { type: 'commit' });
  assert.equal(errRun.some((f) => f.rule === 'max-subject-chars' && f.severity === 'error'), true);
  assert.equal(errRun.some((f) => f.rule === 'subject-truncation'), false);
});
