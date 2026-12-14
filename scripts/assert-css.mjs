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

// The minifier can turn a nameless `animation` shorthand into `none`, leaving the reveal at 0s.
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

console.log('Built CSS: theme reveal keeps its duration');
