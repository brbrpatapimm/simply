import fs from 'node:fs';
import { lintText } from '../scripts/lint.mjs';

const cases = JSON.parse(fs.readFileSync(new URL('./about.json', import.meta.url)));
if (cases.length !== 30 || new Set(cases.map(c => c.repo)).size !== 30) {
  throw new Error('Expected 30 distinct projects');
}
const prefixes = ['Game-changer', 'Blazingly fast', 'Cutting-edge', 'Next-generation', 'One-stop solution'];
let fp = 0, fn = 0, warnings = 0;
for (const [i, {repo, about}] of cases.entries()) {
  const clean = lintText(about, {type: 'about'});
  const seeded = lintText(`${prefixes[i % prefixes.length]}: ${about}`, {type: 'about'});
  if (clean.some(f => f.severity === 'error')) {
    fp++;
    console.error('Unexpected error', repo, clean);
  }
  if (!seeded.some(f => f.rule === 'banned-phrase' && f.severity === 'error')) {
    fn++;
    console.error('Missed phrase', repo);
  }
  warnings += Number(clean.some(f => f.severity === 'warning'));
}
console.log({ controls: cases.length, fp, seeded: cases.length, fn, controlsWithWarnings: warnings });
if (fp || fn) process.exitCode = 1;
