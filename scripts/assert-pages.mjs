import { existsSync, readdirSync, readFileSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url);
const origin = 'https://www.marciosobral.com';

const errors = [];

const config = readFileSync(
  new URL('../wrangler.jsonc', import.meta.url),
  'utf8',
);
const { assets } = JSON.parse(config.replace(/^\s*\/\/.*$/gm, ''));

function runsWorker(path) {
  return assets.run_worker_first.some((rule) =>
    rule.endsWith('*') ? path.startsWith(rule.slice(0, -1)) : path === rule,
  );
}

function toFile(url) {
  const path = url.replace(origin, '').replace(/^\//, '');
  return new URL(`${path || 'index'}.html`, dist);
}

const files = readdirSync(dist, { recursive: true }).filter((file) =>
  file.endsWith('.html'),
);

if (files.length === 0) {
  console.error('No pages found in the build output');
  process.exit(1);
}

for (const file of files) {
  const html = readFileSync(new URL(file, dist), 'utf8');
  const isNotFound = file.endsWith('404.html');
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  const alternates = [
    ...html.matchAll(/<link rel="alternate" hreflang="[^"]+" href="([^"]+)"/g),
  ].map(([, href]) => href);

  for (const [, url] of html.matchAll(
    /<meta (?:property|name)="(?:og|twitter):image" content="([^"]+)"/g,
  )) {
    if (!existsSync(new URL(`.${new URL(url).pathname}`, dist))) {
      errors.push(`${file}: no image at ${url}`);
    }
  }

  if (isNotFound) {
    if (!html.includes('content="noindex')) errors.push(`${file}: indexable`);
    continue;
  }
  if (!canonical || toFile(canonical).href !== new URL(file, dist).href) {
    errors.push(`${file}: the canonical points to ${canonical}`);
  }
  if (canonical && !runsWorker(new URL(canonical).pathname)) {
    errors.push(`${file}: missing from run_worker_first in wrangler.jsonc`);
  }
  if (!alternates.includes(canonical)) {
    errors.push(`${file}: missing from its own hreflang`);
  }
  for (const href of alternates) {
    if (!existsSync(toFile(href))) errors.push(`${file}: no page at ${href}`);
  }
}

const sitemap = readFileSync(new URL('sitemap.xml', dist), 'utf8');
for (const [, url] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
  if (!existsSync(toFile(url))) errors.push(`sitemap.xml: no page at ${url}`);
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(
  `Built pages: ${files.length} with matching canonical and hreflang`,
);
