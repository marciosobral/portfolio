# AGENTS.md

Guidance for AI agents working in this repository. See `README.md` for setup.

## Project

marciosobral.com, built with Next.js 16 (App Router, Cache Components), next-intl and Tailwind CSS v4. It is also the base for other projects, so conventions here are meant to be copied.

```
messages/                  UI text: en-US.json and pt-BR.json (pt-BR is typed against en-US)
public/og/                 Open Graph and Twitter images, declared in src/lib/metadata.ts
scripts/assert-static.mjs  fails `pnpm verify` when a localized page is not fully static
scripts/assert-css.mjs     fails `pnpm verify` when the built CSS loses the theme reveal timing
scripts/canonicalize-classes.mjs  rewrites Tailwind classes to their canonical form in `pnpm format`; fails `pnpm lint` when one is not canonical
src/proxy.ts               next-intl routing, the maintenance redirect and the links.<domain> short address
src/app/[locale]/          root layout and pages (there is no app/layout.tsx on purpose)
src/app/                   manifest, robots, sitemap, icons, globals.css
src/components/layout/     Column, Section, EdgeTicks, Footer, InternalShell, LanguageSuggestion, LocaleSwap, StatusPage
src/components/band/       Band, BandField, field engine, glyph (icons drawn in the band), LanguageTheme, bandProgress, followScroll, releaseEntrance, continueFromPrevious, useBandMount, ExpandToggle (home only)
src/components/ui/         buttonClassName, TextLink, ExternalTextLink, LocaleLink, PageHeading, ContactLinks
src/components/home/       Intro, LinksStrip, About, Services, Tools, Experience, Timeline (RulerArea, ruler marker), Contact, Signature (ink particles in ink/), SectionTitle
src/components/links/      LinkHub, LinkBand, LinkCell, useLinkIcon, link drawings for the band, tour (shows each link once on touch screens)
src/components/seo/        JSON-LD
src/config/                site (author, url, isProduction) and social (email, profiles, résumé paths)
src/i18n/                  routing, paths, messages, request config, navigation, locale info, locale choice (cookie and suggestion)
src/motion/                page entrance, name travel between pages, reading position across a language switch, timing and reduced-motion helpers
src/theme/                 config, inline script and ThemeScript, DOM helpers, ThemeSync, ThemeToggle, transitions, radial reveal
src/styles/                tokens.css, typography.css, motion.css (imported by app/globals.css)
src/lib/                   cx, fonts, metadata
src/hooks/                 useMountEffect, useMountLayoutEffect
src/types/                 next-intl type augmentation
src/tests/                 Vitest specs
```

## Commands

| Task                            | Command          |
| ------------------------------- | ---------------- |
| Install                         | `pnpm install`   |
| Dev                             | `pnpm dev`       |
| Lint (Biome, Tailwind classes)  | `pnpm lint`      |
| Format, fixes, Tailwind classes | `pnpm format`    |
| Typecheck (route types + tsc)   | `pnpm typecheck` |
| Test                            | `pnpm test`      |
| Build                           | `pnpm build`     |
| Everything above + build checks | `pnpm verify`    |

Before calling work done, run `pnpm verify`. It must pass.

### Running tests

- Always single-run (`pnpm test` / `vitest run`), never watch mode.
- Timeouts live in `vitest.config.ts`; keep them. Also bound the command itself so a hung process cannot block the session.

## Language

- **UI text**: English and Brazilian Portuguese, always through `messages/*.json`. Never hardcode user-facing strings in components; the only exception is the author name from `src/config/site.ts`.
- **Everything else: English** (identifiers, comments, docs, commit messages).

## Code style

- No `any` and no type assertions (`as`). `as const` and `satisfies` are fine; otherwise use `unknown` + narrowing or generics.
- Imports use `@/` for `src` and `#messages/*` for the catalogs (`package.json` `imports`). Never climb directories with `../`; same-folder imports stay relative (`./x`).
- Biome formats and lints; do not hand-format against it.
- Tailwind: use the scale value when one exists (`gap-4.5`, not `gap-[18px]`); arbitrary values only when the scale has no match. Colors, layout sizes and text styles come from `src/styles/` (`bg-accent`, `max-w-column`, `type-display-name`).
- Sizes use `rem`, so text and layout follow the browser's font size. Keep `px` only for hairlines, decorative patterns and animation offsets.
- Conditional JSX uses `&&`. Short value ternaries are fine; a multi-line choice between blocks goes into a small function with `if`.
- Do not call `useEffect` directly. Derive values during render; use `useMountEffect` / `useMountLayoutEffect` (`src/hooks`) for mount-only work.
- Reuse the shared pieces instead of rebuilding them: `TextLink` / `ExternalTextLink` for text links, `buttonClassName` for buttons, `PageHeading` for page titles, `StatusPage` for status screens, `pageMetadata` for page metadata.
- Minimal, surgical changes. No speculative abstractions or features.

### Comments

Only comment when the code cannot speak for itself:

- **High complexity**: explain what a complex function does and why.
- **Intentional non-obvious logic**: something deliberately done differently from the usual way, with the reason.

Never comment what the code already says. Comments are always in English.

## Rendering and caching

- `cacheComponents` is on and every localized page must be fully static. `pnpm verify` fails when a page is missing from the prerender or still renders a part on each request (for example, request data inside `Suspense`).
- Never read `cookies()`, `headers()` or the clock (`new Date()`, `Date.now()`) while rendering layouts, pages, metadata, sitemap, robots or manifest. It turns the page dynamic or breaks the build.
- The locale comes only from the URL (`next/root-params` in `src/i18n/request.ts`). The `NEXT_LOCALE` cookie is written only when the visitor switches language or closes the language suggestion, never by opening a link. The saved language, then the browser's, only decides an outside arrival at `/` or at `links.<domain>` (`src/proxy.ts`).
- An unknown URL has two answers: documents get `[...rest]` with a real 404, client navigations get the static `not-found` page with a 200 (`src/proxy.ts`), because Next reloads the document on an error status.
- Server Components by default. A Client Component only receives the messages listed in `getClientMessages` (`src/i18n/messages.ts`); add new client-side keys there.
- The theme preference lives in `localStorage` and is applied by the inline script in `src/theme/script.ts` before paint. That script must stay plain ES5 with no imports. The server never reads the theme.

## Adding a page

1. Add the localized pathname to `src/i18n/routing.ts`.
2. Create the page under `src/app/[locale]/`, wrapped in `InternalShell` (compact band and `<main>`). The column and the footer come from the layout; the home and `/links` skip the shell: the home has its own band, and the band of `/links` fills the screen and draws the icon of each link.
3. Add its text and `metadata.<key>` (title, description) to both catalogs; the messages test fails if a key is missing in one of them.
4. Export `generateMetadata` with `pageMetadata(href)` and add the path's catalog key to `metadataKeys` in `src/lib/metadata.ts`.
5. If it should be indexed, add it to `indexedPages` in `src/lib/metadata.ts`; the sitemap and `noindex` both read it. `pnpm verify` finds the new page on its own and checks that it is fully static in every locale.

## SEO

- Open Graph and Twitter images stay in `public/og/` and are declared in `src/lib/metadata.ts`; a page with its own images goes in `sharePrefix`. The file convention does not work here: a child page's `openGraph` replaces the layout's, image included.
- `NEXT_PUBLIC_SITE_URL` drives canonical, hreflang, Open Graph URLs and the sitemap.

## Design

- The Figma file `xpimWtwhinowmHQRuBtaes` is the visual reference; tokens and `type-*` styles mirror its variables and text styles.
- Check UI changes rendered in the browser, in both themes and both locales, before calling them done.

## Motion

- On a page change the grid (dividers, edge ticks, ruler) is drawn in place, never moved, along with the entrance of its section. Mark a block whose own borders are part of the grid with `data-static`: its borders are drawn and its children enter instead.
- The footer stays still when the previous page already showed it, and enters otherwise (`src/motion/footer-enter.ts`).
- A page change cascades (`src/motion/page-enter.ts`), a language switch crossfades in place, an interaction moves lines and fills.
- A new band starts looking like the one of the previous page and settles into its own size (`src/components/band/continuity.ts`). It is automatic for any header with `data-band` and `useBandMount`; never animate a pair of pages by hand.
- The author name moves between two pages that show it large: mark its block with `data-name-travel` (`src/motion/name-travel.ts`). What appears on the band itself enters with `data-band-enter`, and the small name stays still when the previous band already had it.
- The footer lives in the layout so it stays mounted: a new one would replay the hover of the link that was clicked.
- Link to another language with `LocaleLink`, which keeps the reading position. Give each section of a page with several a unique `swapName`, so it crossfades on its own; `InternalShell` already does it for single-section pages.
- Curve and durations come from the `--motion-*` tokens in `src/styles/motion.css`.

## Git

- Conventional commits, one line: `feat: add projects page`.
- Work on a `MM-DD/description` branch from `preview` and open the pull request against `preview` using the template. `main` and `preview` are protected: no direct pushes, force pushes or deletion, and the CI `checks` job must pass before merge.
- Push and open the pull request once the work is ready and `pnpm verify` passes. Never merge, force-push or create tags.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
