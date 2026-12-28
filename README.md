# marciosobral.com

Portfolio built with Astro and Tailwind CSS, served by a Cloudflare Worker.

## Requirements

- Node.js 22 (22.23.4 or newer)
- pnpm 10.15 or newer

## Getting started

```bash
pnpm install
pnpm dev
```

The browser tests need their own Chromium and WebKit, installed once: `pnpm exec playwright install chromium webkit`.

## Scripts

```bash
pnpm dev           # development server
pnpm build         # production build
pnpm start         # serve the production build with the Worker, as in production
pnpm lint          # Biome: lint, format and import order check, plus canonical Tailwind classes
pnpm format        # Biome: apply formatting, import order and safe fixes, plus canonical Tailwind classes
pnpm typecheck     # astro check
pnpm test          # Vitest, single run
pnpm test:browser  # Playwright, against the production build (run pnpm build first)
pnpm check         # lint + typecheck + test
pnpm verify        # check + build + page and CSS assertions + browser tests
```

## Deployment

`pnpm build && pnpm exec wrangler deploy` publishes `dist/` and the Worker (`wrangler.jsonc`). The build needs no environment variables, and addresses on `workers.dev` answer with `noindex`.

`MAINTENANCE` set to `true` in the Worker's variables redirects every page to the maintenance page. It is read on every request, and a deploy keeps its value. To try it locally: `pnpm start --var MAINTENANCE:true`.

## Structure

- Locale comes only from the URL; English at `/`, Portuguese at `/br`. A saved choice (`NEXT_LOCALE` cookie), then the browser language, decides only an outside arrival at `/` or at `links.<domain>`.
- `links.<domain>` redirects to `/links`, and the domain without `www` to the one with it. Each host has to be added to the Worker as a custom domain.
- Theme (light/dark) is applied by an inline script before paint and stored in `localStorage`; the server never reads it.
- Every page is a static file in both locales; `pnpm verify` checks their canonical and hreflang.

## License

MIT
