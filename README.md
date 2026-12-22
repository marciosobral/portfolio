# marciosobral.com

Portfolio built with Next.js (App Router, Cache Components), next-intl and Tailwind CSS.

## Requirements

- Node.js 22 (22.12 or newer)
- pnpm 10.15 or newer

## Getting started

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

## Scripts

```bash
pnpm dev        # development server
pnpm build      # production build
pnpm start      # serve the production build
pnpm lint       # Biome: lint, format and import order check, plus canonical Tailwind classes
pnpm format     # Biome: apply formatting, import order and safe fixes, plus canonical Tailwind classes
pnpm typecheck  # route types + TypeScript
pnpm test       # Vitest, single run
pnpm check      # lint + typecheck + test
pnpm verify     # check + build + static rendering and CSS assertions
```

## Environment variables

| Variable               | Purpose                                                                     |
| ---------------------- | --------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | Public URL for canonical links, sitemap and Open Graph (required on Vercel) |
| `MAINTENANCE`          | `true` redirects every page to the maintenance page                         |

`MAINTENANCE` is read on every request, so with `pnpm start` a restart is enough. On Vercel, environment variable changes only reach new deployments: after changing it, redeploy (no code change needed).

## Structure

- Locale comes only from the URL (`next/root-params`); English at `/`, Portuguese at `/br`. A saved choice (`NEXT_LOCALE` cookie), then the browser language, decides only an outside arrival at `/` or at `links.<domain>`.
- `links.<domain>` redirects to `/links`. The host needs its own DNS record and domain entry on Vercel.
- Theme (light/dark) is applied by an inline script before paint and stored in `localStorage`; the server never reads it.
- Pages are prerendered for both locales; `pnpm verify` fails if one is not.

## License

MIT
