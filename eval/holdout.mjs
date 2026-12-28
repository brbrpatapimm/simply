#!/usr/bin/env node
/**
 * Evaluate scripts/lint.mjs against a separate human-labelled holdout dataset.
 * Input format: JSON array or JSONL of { id, type, text, label: "ok" | "problem" }.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintText } from '../scripts/lint.mjs';

const VALID_LABELS = new Set(['ok', 'problem']);

function loadRecords(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').trim();
  if (!raw) throw new Error('holdout dataset is empty');
  const parsed = raw.startsWith('[')
    ? JSON.parse(raw)
    : raw.split(/\r?\n/).filter((line) => line.trim()).map((line) => JSON.parse(line));
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('holdout dataset must contain at least one record');
  }
  return parsed;
}

function safeRatio(num, den) {
  return den === 0 ? null : Number((num / den).toFixed(4));
}

export function evaluateHoldout(records) {
  const seen = new Set();
  const totals = { n: 0, ok: 0, problem: 0, tp: 0, fp: 0, tn: 0, fn: 0, totalWarnings: 0 };
  const byType = {};

  for (const rec of records) {
    if (!rec || typeof rec.id !== 'string' || !rec.id.trim()) {
      throw new Error('every record requires a non-empty string id');
    }
    if (seen.has(rec.id)) {
      throw new Error(`duplicate record id: ${rec.id}`);
    }
    seen.add(rec.id);
    if (!VALID_LABELS.has(rec.label)) {
      throw new Error(`invalid label for ${rec.id}: expected "ok" or "problem"`);
    }
    if (typeof rec.text !== 'string' || !rec.text.trim()) {
      throw new Error(`empty text for ${rec.id}`);
    }

    const findings = lintText(rec.text, { type: rec.type, file: rec.id });
    const hasError = findings.some((f) => f.severity === 'error');
    const warnings = findings.filter((f) => f.severity === 'warning').length;

    totals.n += 1;
    totals[rec.label] += 1;
    totals.totalWarnings += warnings;
    if (rec.label === 'problem' && hasError) totals.tp += 1;
    else if (rec.label === 'ok' && hasError) totals.fp += 1;
    else if (rec.label === 'ok' && !hasError) totals.tn += 1;
    else totals.fn += 1;

    if (!byType[rec.type]) {
      byType[rec.type] = { n: 0, ok: 0, problem: 0, tp: 0, fp: 0, tn: 0, fn: 0, warnings: 0 };
    }
    const bucket = byType[rec.type];
    bucket.n += 1;
    bucket[rec.label] += 1;
    bucket.warnings += warnings;
    if (rec.label === 'problem' && hasError) bucket.tp += 1;
    else if (rec.label === 'ok' && hasError) bucket.fp += 1;
    else if (rec.label === 'ok' && !hasError) bucket.tn += 1;
    else bucket.fn += 1;
  }

  const precision = safeRatio(totals.tp, totals.tp + totals.fp);
  const recall = safeRatio(totals.tp, totals.tp + totals.fn);
  const f1 = precision !== null && recall !== null && precision + recall > 0
    ? Number(((2 * precision * recall) / (precision + recall)).toFixed(4))
    : null;

  return {
    ...totals,
    precision,
    recall,
    f1,
    warningRate: safeRatio(totals.totalWarnings, totals.n),
    byType,
  };
}

function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const filePath = args.find((arg) => !arg.startsWith('-'));
  if (!filePath) {
    console.error('Usage: node eval/holdout.mjs [--json] <holdout.json|holdout.jsonl>');
    process.exit(1);
  }
  const summary = evaluateHoldout(loadRecords(filePath));
  if (asJson) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(
      `n=${summary.n} ok=${summary.ok} problem=${summary.problem} tp=${summary.tp} fp=${summary.fp} tn=${summary.tn} fn=${summary.fn} precision=${summary.precision} recall=${summary.recall} f1=${summary.f1} warnings=${summary.totalWarnings}`,
    );
  }
}

const isDirectRun = process.argv[1] && fs.existsSync(process.argv[1])
  && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main();
}
