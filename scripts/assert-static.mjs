import { readdirSync, readFileSync } from 'node:fs';

function readJson(path) {
  return JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
}

const pages = readJson('../.next/app-path-routes-manifest.json');
const prerendered = readJson('../.next/prerender-manifest.json').routes;

// Every locale has a catalog, so the message files are the list of locales.
const locales = readdirSync(new URL('../messages/', import.meta.url))
  .filter((file) => file.endsWith('.json'))
  .map((file) => file.replace(/\.json$/, ''));

// Dynamic pages like [...rest] have no fixed paths to prerender.
const localizedPages = Object.values(pages).filter(
  (route) =>
    route.startsWith('/[locale]') &&
    !route.replace('/[locale]', '').includes('['),
);

const required = localizedPages.flatMap((route) =>
  locales.map((locale) => route.replace('[locale]', locale)),
);

if (required.length === 0) {
  console.error('No localized pages found in the build output');
  process.exit(1);
}

const missing = required.filter((route) => !(route in prerendered));

if (missing.length > 0) {
  console.error(`Not prerendered: ${missing.join(', ')}`);
  process.exit(1);
}

// `compute` is an undocumented Next.js manifest field: "static" means the whole page
// is prerendered, "resuming" means part of it still renders on every request.
const unknown = required.filter((route) => !('compute' in prerendered[route]));

if (unknown.length > 0) {
  console.error(
    `The prerender manifest no longer reports "compute" (Next.js changed it); update this script. Routes: ${unknown.join(', ')}`,
  );
  process.exit(1);
}

const partial = required.filter(
  (route) => prerendered[route].compute !== 'static',
);

if (partial.length > 0) {
  console.error(
    `Partly rendered on each request: ${partial.join(', ')}. Move the request data out or make it cached.`,
  );
  process.exit(1);
}

console.log(
  `Fully static: ${required.length} localized routes (${localizedPages.length} pages x ${locales.length} locales)`,
);
