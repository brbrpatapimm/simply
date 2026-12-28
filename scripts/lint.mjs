#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RULES_PATH = path.resolve(__dirname, '../rules/banned-terms.json');
const RULES = JSON.parse(fs.readFileSync(RULES_PATH, 'utf8'));
const VALID_TYPES = Object.keys(RULES.typeLimits);
const EMOJI_RE = /\p{Extended_Pictographic}/gu;
const CONVENTIONAL_RE = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9._/-]+\))?!?: \S/;
const VAGUE_COMMIT_RE = /^((?:feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(?:\([^)]+\))?!?: )?(update|updated|fix|fixed|wip|misc|changes|commit|refactor|cleanup|minor)( (files|stuff|things|code|bugs|issues|changes|minor))?\.?$/i;
const MARKDOWN_TYPES = new Set(['readme', 'docs', 'pr', 'changelog', 'release', 'issue', 'post', 'notice']);
const MARKDOWN_BADGE_LINK_RE = /\[!\[[^\]]*\]\([^)]+\)\]\([^)]+\)/g;
const STANDALONE_BADGE_IMG_RE = /!\[[^\]]*\]\((https?:\/\/[^)\s]*(?:shields\.io|badgen\.net|badge\.svg|badge\.fury\.io|codecov\.io|coveralls\.io|circleci\.com|travis-ci\.(?:org|com)|appveyor\.com)[^)\s]*)\)/gi;
const HTML_BADGE_IMG_RE = /<img\b[^>]*src=["'][^"']*(?:shields\.io|badgen\.net|badge\.svg|badge\.fury\.io|codecov\.io|coveralls\.io)[^"']*["'][^>]*>/gi;
const BADGE_ONLY_LINE_RE = /^\s*(?:(?:\[!\[[^\]]*\]\([^)]+\)\]\([^)]+\)|!\[[^\]]*\]\([^)]+\)|<img\b[^>]*>|<\/?(?:a|p|div|span|picture|source|br|center)\b[^>]*>)\s*)+$/i;
const HTML_ONLY_LINE_RE = /^\s*(?:<\/?(?:div|p|a|img|picture|source|br|hr|center|table|tr|td|th|h[1-6]|sub|sup|span)\b[^>]*>\s*)+$/i;

function countBadges(line) {
  let count = 0;
  const withoutLinked = line.replace(MARKDOWN_BADGE_LINK_RE, () => {
    count += 1;
    return ' ';
  });
  const standalone = withoutLinked.match(STANDALONE_BADGE_IMG_RE);
  if (standalone) count += standalone.length;
  const htmlBadges = withoutLinked.match(HTML_BADGE_IMG_RE);
  if (htmlBadges) count += htmlBadges.length;
  return count;
}

function printHelp() {
  const help = [
    'Zero-dependency anti-slop and constraint linter for repository text.',
    '',
    'Usage:',
    '  node scripts/lint.mjs --type <type> [options] <file...>',
    '  node scripts/lint.mjs --type <type> --stdin [options]',
    '',
    'Options:',
    '  --type <type>      Artifact type (required)',
    `                     One of: ${VALID_TYPES.join(', ')}`,
    '  --stdin            Read text from standard input',
    '  --json             Emit findings as JSON',
    '  --strict           Treat warnings as errors (exit code 1)',
    '  --conventional     Require Conventional Commits format for commit subjects',
    '  --no-ai-trailers   Error on AI co-author or generated-by trailers',
    '  -h, --help         Show this help text',
  ].join('\n');
  console.log(help);
}

function parseArgs(argv) {
  const opts = {
    type: null,
    stdin: false,
    json: false,
    strict: false,
    conventional: false,
    noAiTrailers: false,
    help: false,
    files: [],
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else if (arg === '--stdin') {
      opts.stdin = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--strict') {
      opts.strict = true;
    } else if (arg === '--conventional') {
      opts.conventional = true;
    } else if (arg === '--no-ai-trailers') {
      opts.noAiTrailers = true;
    } else if (arg === '--type') {
      opts.type = argv[++i] ?? null;
    } else if (arg.startsWith('--type=')) {
      opts.type = arg.slice('--type='.length);
    } else if (arg.startsWith('-')) {
      throw new Error(`unknown option "${arg}". Run with --help to see valid options.`);
    } else {
      opts.files.push(arg);
    }
  }
  return opts;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildPhraseRegex(phrase) {
  // Preserve intentional ".*" wildcards in phrases like "take your .* to the next level".
  const parts = phrase.split('.*').map(escapeRegex);
  return new RegExp(`\\b${parts.join('[^\\n]{0,60}')}\\b`, 'i');
}

function stripInlineCode(line) {
  let out = '';
  let i = 0;
  while (i < line.length) {
    if (line[i] !== '`') {
      out += line[i];
      i += 1;
      continue;
    }
    let tickEnd = i;
    while (tickEnd < line.length && line[tickEnd] === '`') tickEnd += 1;
    const tickLen = tickEnd - i;
    let search = tickEnd;
    let closeStart = -1;
    while (search < line.length) {
      const nextTick = line.indexOf('`', search);
      if (nextTick === -1) break;
      let nextEnd = nextTick;
      while (nextEnd < line.length && line[nextEnd] === '`') nextEnd += 1;
      if (nextEnd - nextTick === tickLen) {
        closeStart = nextTick;
        break;
      }
      search = nextEnd;
    }
    if (closeStart !== -1) {
      const spanEnd = closeStart + tickLen;
      out += ' '.repeat(spanEnd - i);
      i = spanEnd;
    } else {
      out += line.slice(i, tickEnd);
      i = tickEnd;
    }
  }
  return out;
}

function maskAllowTerms(text, allowTerms) {
  let out = text;
  const sorted = [...allowTerms].sort((a, b) => b.length - a.length);
  for (const term of sorted) {
    const re = new RegExp(`\\b${escapeRegex(term)}\\b`, 'gi');
    out = out.replace(re, (m) => ' '.repeat(m.length));
  }
  return out;
}

function countEmojis(text) {
  const matches = text.match(EMOJI_RE);
  return matches ? matches.length : 0;
}

function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function lintText(rawText, options = {}) {
  const { type, file = '<stdin>', noAiTrailers = false, conventional = false } = options;
  if (!type || !VALID_TYPES.includes(type)) {
    throw new Error(
      `unknown --type "${type ?? ''}". Expected one of: ${VALID_TYPES.join(', ')}.`,
    );
  }

  const limits = RULES.typeLimits[type];
  const isMarkdown = MARKDOWN_TYPES.has(type);
  const text = rawText.replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  const findings = [];

  const push = (severity, rule, message, line = 1) => {
    findings.push({ file, line, severity, rule, message });
  };

  // Track ignore directives, YAML frontmatter, and fenced code blocks.
  let ignored = false;
  let ignoreStartLine = 0;
  let fence = '';
  let fenceOpenLine = 0;
  let inFrontmatter = isMarkdown && lines[0] === '---' && lines.slice(1).some(line => line.trim() === '---');
  const activeProseLines = [];
  let firstContentLine = null;
  let headingEmojis = 0;
  let totalEmojis = 0;
  let totalExclamations = 0;
  let totalEmDashes = 0;
  let totalWords = 0;
  let totalBadges = 0;
  let charOffset = 0;
  let firstProseOffset = null;
  let firstProseLine = null;

  for (let idx = 0; idx < lines.length; idx += 1) {
    const lineNum = idx + 1;
    const rawLine = lines[idx];
    const lineStartOffset = charOffset;
    charOffset += rawLine.length + 1;
    const trimmed = rawLine.trim();

    if (inFrontmatter) {
      if (idx > 0 && trimmed === '---') {
        inFrontmatter = false;
      }
      continue;
    }

    // Examples inside code fences cannot open or close an ignore region.
    if (isMarkdown) {
      if (fence) {
        if (trimmed.startsWith(fence) && /^(?:`+|~+)$/.test(trimmed)) {
          fence = '';
          fenceOpenLine = 0;
        }
        continue;
      }
      const opening = trimmed.match(/^(`{3,}|~{3,})(.*)$/);
      if (opening && (opening[1][0] === '~' || !opening[2].includes('`'))) {
        fence = opening[1];
        fenceOpenLine = lineNum;
        continue;
      }
    }

    const directive = trimmed.match(/^<!--\s*simply-lint:\s*ignore-(start|end)\s*-->$/i);
    if (directive) {
      if (directive[1].toLowerCase() === 'start') {
        if (!ignored) {
          ignored = true;
          ignoreStartLine = lineNum;
        }
      } else if (ignored) {
        ignored = false;
        ignoreStartLine = 0;
      } else {
        push('warning', 'unmatched-ignore-end', 'Found ignore-end directive with no matching ignore-start.', lineNum);
      }
      continue;
    }
    if (ignored) continue;

    if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('<!--') && firstContentLine === null) {
      firstContentLine = { text: trimmed, line: lineNum };
    }

    const proseLine = isMarkdown ? stripInlineCode(rawLine) : rawLine;
    activeProseLines.push({ raw: rawLine, prose: proseLine, line: lineNum });

    if (isMarkdown && firstProseOffset === null && trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('<!--') && !BADGE_ONLY_LINE_RE.test(proseLine) && !HTML_ONLY_LINE_RE.test(proseLine)) {
      firstProseOffset = lineStartOffset;
      firstProseLine = lineNum;
    }
    if (isMarkdown) {
      totalBadges += countBadges(proseLine);
    }

    const emojiCount = countEmojis(proseLine);
    totalEmojis += emojiCount;
    if (isMarkdown && /^#{1,6}\s/.test(trimmed)) {
      headingEmojis += emojiCount;
    }
    totalExclamations += (proseLine.match(/!/g) || []).length;
    totalEmDashes += (proseLine.match(/—/g) || []).length;
    totalWords += countWords(proseLine);
  }

  if (isMarkdown && fence) {
    push('warning', 'unclosed-fence', 'Fenced code block is not closed; remaining text was skipped.', fenceOpenLine);
  }
  if (ignored) {
    push('warning', 'unclosed-ignore', 'Ignore block is not closed; remaining text was skipped.', ignoreStartLine);
  }

  // Platform and structural limits for short single/two-line types.
  if (limits.maxChars !== undefined || limits.maxLines !== undefined) {
    const trimmedAll = text.trim();
    const nonEmptyLines = trimmedAll ? trimmedAll.split('\n') : [];
    if (limits.maxLines !== undefined && nonEmptyLines.length > limits.maxLines) {
      push(
        'error',
        'max-lines',
        `${type} has ${nonEmptyLines.length} lines; max allowed is ${limits.maxLines}.`,
        1,
      );
    }
    if (limits.maxChars !== undefined && trimmedAll.length > limits.maxChars) {
      push(
        'error',
        'max-chars',
        `${type} is ${trimmedAll.length} characters; max allowed is ${limits.maxChars}.`,
        1,
      );
    }
  }

  if (type === 'commit' || type === 'pr-title') {
    const subjectLine = (lines.find((l) => l.trim().length > 0) || '').trim();
    const subjectIdx = lines.findIndex((l) => l.trim().length > 0) + 1 || 1;
    if (limits.maxSubjectChars && subjectLine.length > limits.maxSubjectChars) {
      push(
        'error',
        'max-subject-chars',
        `Subject is ${subjectLine.length} characters; max allowed is ${limits.maxSubjectChars}.`,
        subjectIdx,
      );
    } else if (limits.recommendedSubjectChars && subjectLine.length > limits.recommendedSubjectChars) {
      push(
        'warning',
        'subject-truncation',
        `Subject is ${subjectLine.length} characters; GitHub file lists can truncate past ~${limits.recommendedSubjectChars}. Move extra detail to the body.`,
        subjectIdx,
      );
    }
    const subjectWords = countWords(subjectLine);
    if (limits.maxSubjectWords && subjectWords > limits.maxSubjectWords) {
      push(
        'error',
        'max-subject-words',
        `Subject has ${subjectWords} words; max allowed is ${limits.maxSubjectWords}. Move extra detail to the body.`,
        subjectIdx,
      );
    }
    if (limits.forbidSubjectEllipsis && /(\.\.\.|\u2026)/.test(subjectLine)) {
      push(
        'error',
        'subject-ellipsis',
        'Remove ellipsis ("..." or "\u2026") from the subject line; shorten the summary instead.',
        subjectIdx,
      );
    }
    const requireConv = Boolean(limits.requireConventional || (type === 'commit' && conventional));
    if (requireConv && !CONVENTIONAL_RE.test(subjectLine)) {
      push(
        'error',
        'conventional-commit',
        'Commit subject must use Conventional Commits format: type(scope): summary.',
        subjectIdx,
      );
    }
    if (VAGUE_COMMIT_RE.test(subjectLine)) {
      push(
        'warning',
        'vague-commit',
        'Commit subject is too vague; name the specific behavior or component changed.',
        subjectIdx,
      );
    }
    if (limits.forbidSubjectPeriod && /\.$/.test(subjectLine)) {
      push('error', 'subject-period', 'Remove the trailing period from the subject line.', subjectIdx);
    }
  }

  // Emoji limits.
  if (limits.forbidEmoji && totalEmojis > 0) {
    push('error', 'forbid-emoji', `Found ${totalEmojis} emoji(s); ${type} must not contain decorative emojis.`, 1);
  } else if (limits.maxEmojis !== undefined && totalEmojis > limits.maxEmojis) {
    push('error', 'max-emojis', `Found ${totalEmojis} emoji(s); max allowed for ${type} is ${limits.maxEmojis}.`, 1);
  }
  if (limits.maxHeadingEmojis !== undefined && headingEmojis > limits.maxHeadingEmojis) {
    push('error', 'heading-emoji', `Found ${headingEmojis} emoji(s) in headings; remove heading emojis.`, 1);
  }

  // Exclamation mark limit.
  if (limits.maxExclamationMarks !== undefined && totalExclamations > limits.maxExclamationMarks) {
    push(
      'warning',
      'exclamation-marks',
      `Found ${totalExclamations} exclamation marks; keep at most ${limits.maxExclamationMarks} for ${type}.`,
      1,
    );
  }

  // Em-dash density warning (never fails on a single dash in a long doc).
  if (limits.maxEmDashPer500Words !== undefined && totalEmDashes > 0) {
    const allowed = Math.max(1, Math.ceil((Math.max(totalWords, 1) / 500) * limits.maxEmDashPer500Words));
    if (totalEmDashes > allowed) {
      push(
        'warning',
        'em-dash-density',
        `Found ${totalEmDashes} em dashes across ${totalWords} words (suggested max: ${allowed}). Prefer commas, periods, or colons.`,
        1,
      );
    }
  }

  // Document length, badge clutter, and opening prose offset warnings.
  if (limits.maxWordsWarning !== undefined && totalWords > limits.maxWordsWarning) {
    push(
      'warning',
      'readme-word-budget',
      `${type.toUpperCase()} has ${totalWords} words (suggested max: ${limits.maxWordsWarning}). Move long reference lists and guides into docs/.`,
      1,
    );
  }
  if (limits.maxBadgesWarning !== undefined && totalBadges > limits.maxBadgesWarning) {
    push(
      'warning',
      'badge-clutter',
      `Found ${totalBadges} badges (suggested max: ${limits.maxBadgesWarning}). Keep only essential real badges.`,
      1,
    );
  }
  if (limits.maxFirstProseOffsetChars !== undefined && firstProseOffset !== null && firstProseOffset > limits.maxFirstProseOffsetChars) {
    push(
      'warning',
      'first-prose-offset',
      `First prose starts at character ${firstProseOffset} (suggested max: ${limits.maxFirstProseOffsetChars}). Lead with a plain summary before badges or HTML.`,
      firstProseLine ?? 1,
    );
  }

  // Filler opener check on first visible non-heading line.
  if (firstContentLine) {
    const cleanedFirst = isMarkdown ? stripInlineCode(firstContentLine.text) : firstContentLine.text;
    for (const pattern of RULES.fillerOpeners) {
      const re = new RegExp(pattern, 'i');
      if (re.test(cleanedFirst)) {
        push('error', 'filler-opener', `Remove filler opener matching "${pattern}".`, firstContentLine.line);
        break;
      }
    }
  }

  // Line-by-line vocabulary, placeholder, jargon, and AI trailer checks.
  const bannedMatchers = RULES.bannedPhrases.map((p) => ({ phrase: p, re: buildPhraseRegex(p) }));
  const warningMatchers = RULES.warningTerms.map((t) => ({
    term: t,
    re: new RegExp(`\\b${escapeRegex(t)}\\b`, 'i'),
  }));
  const jargonMatchers = (RULES.jargonWarnings || []).map((t) => ({
    term: t,
    re: new RegExp(`\\b${escapeRegex(t)}\\b`, 'i'),
  }));
  const placeholderMatchers = RULES.placeholderPatterns.map((p) => ({ pattern: p, re: new RegExp(p, 'i') }));
  const aiTrailerMatchers = (RULES.aiTrailerPatterns || []).map((p) => new RegExp(p, 'i'));
  const allowTerms = RULES.allowTerms || [];

  for (const item of activeProseLines) {
    const { raw, prose, line } = item;

    // Placeholders apply even outside markdown code fences.
    for (const { pattern, re } of placeholderMatchers) {
      if (re.test(prose)) {
        push('error', 'placeholder', `Remove placeholder text matching "${pattern}".`, line);
      }
    }

    // Banned phrases.
    for (const { phrase, re } of bannedMatchers) {
      if (re.test(prose)) {
        push('error', 'banned-phrase', `Replace banned hype or filler phrase "${phrase}".`, line);
      }
    }

    // Context-aware warning terms (respect allowTerms).
    const maskedProse = maskAllowTerms(prose, allowTerms);
    for (const { term, re } of warningMatchers) {
      if (re.test(maskedProse)) {
        push('warning', 'warning-term', `Review term "${term}" in context; prefer a concrete or plain word.`, line);
      }
    }

    // Insider jargon warning for public summaries.
    if (limits.warnJargon) {
      for (const { term, re } of jargonMatchers) {
        if (re.test(prose)) {
          push(
            'warning',
            'plain-language',
            `Insider term "${term}" in ${type}: check the 3-second friend test and use plain words if possible.`,
            line,
          );
        }
      }
    }

    // AI trailer check.
    if (type === 'commit' || type === 'pr') {
      if (aiTrailerMatchers.some((re) => re.test(raw.trim()))) {
        push(
          noAiTrailers ? 'error' : 'warning',
          'ai-trailer',
          noAiTrailers
            ? 'Remove AI attribution trailer (--no-ai-trailers is enabled).'
            : 'AI attribution trailer detected; remove if repository policy forbids it.',
          line,
        );
      }
    }
  }

  return findings;
}

function formatTextReport(findings) {
  if (findings.length === 0) return 'OK: 0 errors, 0 warnings.';
  const lines = findings.map(
    (f) => `${f.file}:${f.line} [${f.severity}] ${f.rule}: ${f.message}`,
  );
  const errors = findings.filter((f) => f.severity === 'error').length;
  const warnings = findings.filter((f) => f.severity === 'warning').length;
  lines.push(`\nSummary: ${errors} error(s), ${warnings} warning(s).`);
  return lines.join('\n');
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  if (!opts.type || !VALID_TYPES.includes(opts.type)) {
    console.error(
      `Error: unknown --type "${opts.type ?? ''}".\nExpected one of: ${VALID_TYPES.join(', ')}.`,
    );
    process.exit(1);
  }

  if (!opts.stdin && opts.files.length === 0) {
    console.error('Error: provide at least one file path or pass --stdin.');
    process.exit(1);
  }

  const allFindings = [];
  if (opts.stdin) {
    const content = await readStdin();
    allFindings.push(...lintText(content, { type: opts.type, file: '<stdin>', noAiTrailers: opts.noAiTrailers, conventional: opts.conventional }));
  } else {
    for (const filePath of opts.files) {
      if (!fs.existsSync(filePath)) {
        console.error(`Error: file not found: ${filePath}`);
        process.exit(1);
      }
      const content = fs.readFileSync(filePath, 'utf8');
      allFindings.push(...lintText(content, { type: opts.type, file: filePath, noAiTrailers: opts.noAiTrailers, conventional: opts.conventional }));
    }
  }

  if (opts.json) {
    console.log(JSON.stringify({ findings: allFindings }, null, 2));
  } else {
    console.log(formatTextReport(allFindings));
  }

  const hasErrors = allFindings.some((f) => f.severity === 'error');
  const hasWarnings = allFindings.some((f) => f.severity === 'warning');
  process.exit(hasErrors || (opts.strict && hasWarnings) ? 1 : 0);
}

// Unix npm bins are symlinks to this module.
const isDirectRun = process.argv[1] && fs.existsSync(process.argv[1])
  && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
if (isDirectRun) {
  main();
}