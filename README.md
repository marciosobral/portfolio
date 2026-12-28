# marciosobral.com

Portfolio built with Astro and Tailwind CSS, served by a Cloudflare Worker.

## Pages

| Page        | English        | Portuguese        |
| ----------- | -------------- | ----------------- |
| Home        | `/`            | `/br`             |
| Links       | `/links`       | `/br/links`       |
| Privacy     | `/privacy`     | `/br/privacidade` |
| Maintenance | `/maintenance` | `/br/manutencao`  |

`/links` gathers the portfolio, email, LinkedIn and GitHub in one screen, to share in a bio or a message. The band at the top draws the icon of the link under the mouse. The page stays out of search results, and `links.<domain>` is its short address.

## Versions

| Version                                                             | Built with                        |
| ------------------------------------------------------------------- | --------------------------------- |
| v2 (this one)                                                       | Astro 7 on Cloudflare Workers     |
| [v1](https://github.com/marciosobral/portfolio/releases/tag/v1.0.0) | Next.js 16 (App Router) on Vercel |

Both have the same design and motion. Every page is a static file, so v2 dropped the framework code that v1 sent to the browser and kept only the scripts of the animations. The home, in a local test that simulates a slow phone:

| Home           | v1     | v2     |
| -------------- | ------ | ------ |
| JavaScript     | 181 KB | 21 KB  |
| Total download | 271 KB | 132 KB |
| First paint    | 584 ms | 388 ms |

In a version like `v2.1.0`, the first number changes when the site is rebuilt or redesigned, and the second when visitors get something new. Fixes go out without a version.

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

`wrangler.jsonc` describes two Workers, both serving `dist/`. Cloudflare builds and publishes each one when its branch receives a merge:

| Worker              | Branch    | Addresses                                                            | Publish by hand                                         |
| ------------------- | --------- | -------------------------------------------------------------------- | ------------------------------------------------------- |
| `portfolio`         | `main`    | `www.marciosobral.com`, `marciosobral.com`, `links.marciosobral.com` | `pnpm build && pnpm exec wrangler deploy --env=""`      |
| `portfolio-preview` | `preview` | `preview.marciosobral.com`                                           | `pnpm build && pnpm exec wrangler deploy --env preview` |

The build needs no environment variables; in Cloudflare, `NODE_VERSION` keeps the Node version of `package.json`. The preview and the `workers.dev` address answer with `noindex`.

`MAINTENANCE` set to `true` in the Worker's variables redirects every page to the maintenance page. It is read on every request, and a deploy keeps its value. To try it locally: `pnpm start --var MAINTENANCE:true`.

## Structure

- Locale comes only from the URL; English at `/`, Portuguese at `/br`. A saved choice (`NEXT_LOCALE` cookie), then the browser language, decides only an outside arrival at `/` or at `links.<domain>`.
- `links.<domain>` redirects to `/links`, and the domain without `www` to the one with it. Each host has to be added to the Worker as a custom domain.
- Theme (light/dark) is applied by an inline script before paint and stored in `localStorage`; the server never reads it.
- Every page is a static file in both locales; `pnpm verify` checks their canonical and hreflang.

## License

MIT
