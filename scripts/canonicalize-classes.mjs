import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const check = process.argv.includes('--check');
const literal = /'([^'\n]*)'|"([^"\n]*)"/g;

const files = readdirSync('src', { recursive: true })
  .filter((file) => /\.(ts|astro)$/.test(file))
  .map((file) => join('src', file));

const sources = new Map(
  files.map((file) => [file, readFileSync(file, 'utf8')]),
);

const tokens = new Set();
for (const source of sources.values()) {
  for (const match of source.matchAll(literal)) {
    for (const token of (match[1] ?? match[2]).split(/\s+/)) {
      if (token) tokens.add(token);
    }
  }
}

// One class per line, so the CLI neither reorders nor merges classes.
const output = execFileSync(
  'tailwindcss',
  [
    'canonicalize',
    '--stream',
    '--css',
    'src/styles/globals.css',
    '--format',
    'jsonl',
  ],
  { input: [...tokens].join('\n'), encoding: 'utf8' },
);
const fixes = new Map();
for (const line of output.split('\n').filter(Boolean)) {
  const { input, output: canonical, changed } = JSON.parse(line);
  if (changed) fixes.set(input, canonical);
}

const changedFiles = [];
for (const [file, source] of sources) {
  const next = source.replace(literal, (_whole, single, double) => {
    const quote = single === undefined ? '"' : "'";
    const value = (single ?? double)
      .split(/(\s+)/)
      .map((part) => fixes.get(part) ?? part)
      .join('');
    return `${quote}${value}${quote}`;
  });
  if (next === source) continue;
  changedFiles.push(file);
  if (!check) writeFileSync(file, next);
}

for (const [from, to] of fixes) console.log(`${from} -> ${to}`);
if (check && changedFiles.length > 0) {
  console.error(
    `Non-canonical Tailwind classes in: ${changedFiles.join(', ')}. Run pnpm format.`,
  );
  process.exit(1);
}
