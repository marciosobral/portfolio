import { readdirSync, readFileSync } from 'node:fs';

const staticDir = new URL('../.next/static/', import.meta.url);

const css = readdirSync(staticDir, { recursive: true })
  .filter((file) => file.endsWith('.css'))
  .map((file) => readFileSync(new URL(file, staticDir), 'utf8'))
  .join('\n');

if (!css) {
  console.error('No CSS found in the build output');
  process.exit(1);
}

const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(
  ([, selector, body]) => ({ selector: selector.trim(), body }),
);

function seconds(value) {
  const match = /^([\d.]+)(ms|s)$/.exec(value.trim());
  if (!match) return 0;
  return match[2] === 'ms' ? Number(match[1]) / 1000 : Number(match[1]);
}

// The minifier turns an `animation` shorthand without a name into `animation: none`,
// which leaves the theme reveal with a 0s duration.
const revealDurations = rules
  .filter(({ selector }) => selector.includes('::view-transition-new(root)'))
  .flatMap(({ body }) =>
    [...body.matchAll(/animation-duration:([^;]+)/g)].map(([, value]) =>
      seconds(value),
    ),
  );

if (!revealDurations.some((duration) => duration > 0)) {
  console.error(
    'The theme reveal has no animation duration in the built CSS (::view-transition-new(root)).',
  );
  process.exit(1);
}

// next/font/google under Turbopack adds an Arial-based fallback scaled to monospace width,
// which renders much wider than Geist Mono until it loads.
const monoStack = /--font-geist-mono:([^;}]+)/.exec(css)?.[1];

if (!monoStack) {
  console.error('--font-geist-mono is missing from the built CSS.');
  process.exit(1);
}

if (monoStack.includes('Fallback')) {
  console.error(
    `Geist Mono has a generated fallback font (${monoStack.trim()}); keep it on next/font/local with adjustFontFallback: false.`,
  );
  process.exit(1);
}

console.log(
  'Built CSS: theme reveal keeps its duration, Geist Mono falls back to system monospace',
);
