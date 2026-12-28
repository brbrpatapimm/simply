import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { evaluateHoldout } from './holdout.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.join(__dirname, 'holdout.mjs');

const synthetic = [
  { id: 's1', type: 'about', text: 'Convert CSV files to JSON from the terminal.', label: 'ok' },
  { id: 's2', type: 'about', text: 'Game-changer tool to convert CSV to JSON.', label: 'problem' },
  { id: 's3', type: 'commit', text: 'fix(cli): reject unknown --type values', label: 'ok' },
  { id: 's4', type: 'commit', text: 'Updated files.', label: 'problem' },
  { id: 's5', type: 'readme', text: '# Tool\n\nA robust parser.', label: 'ok' },
];

const res = evaluateHoldout(synthetic);
assert.equal(res.n, 5);
assert.equal(res.tp, 2);
assert.equal(res.fp, 0);
assert.equal(res.tn, 3);
assert.equal(res.fn, 0);
assert.equal(res.precision, 1);
assert.equal(res.recall, 1);
assert.equal(res.totalWarnings, 2);
assert.equal(res.byType.commit.warnings, 1);
assert.equal(res.byType.readme.warnings, 1);

assert.throws(() => evaluateHoldout([{ id: 'd1', type: 'about', text: 'a', label: 'ok' }, { id: 'd1', type: 'about', text: 'b', label: 'ok' }]), /duplicate/);
assert.throws(() => evaluateHoldout([{ id: 'x1', type: 'about', text: 'a', label: 'maybe' }]), /invalid label/);
assert.throws(() => evaluateHoldout([{ id: 'x2', type: 'constructor', text: 'a', label: 'ok' }]), /unknown --type/);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'simply-holdout-'));
try {
  const jsonl = path.join(tmp, 'cases.jsonl');
  fs.writeFileSync(jsonl, synthetic.map((r) => JSON.stringify(r)).join('\n') + '\n');
  const out = execFileSync(process.execPath, [BIN, '--json', jsonl], { encoding: 'utf8' });
  const parsed = JSON.parse(out);
  assert.equal(parsed.tp, 2);
  assert.equal(parsed.precision, 1);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log('Holdout evaluator synthetic checks passed');
