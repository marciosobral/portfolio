# AGENTS.md

Guidance for AI agents working in this repository. See `README.md` for setup.

## Project

marciosobral.com, built with Astro 7 (static output) and Tailwind CSS v4, served by a Cloudflare Worker. It is also the base for other projects, so conventions here are meant to be copied.

```
messages/                  UI text: en-US.json and pt-BR.json (pt-BR is typed against en-US)
public/                    files served as they are: icons, résumés, share images (og/) and _headers
scripts/assert-pages.mjs   fails `pnpm verify` when a built page has the wrong canonical, hreflang or sitemap entry
scripts/assert-css.mjs     fails `pnpm verify` when the built CSS loses the theme reveal timing or the band's scroll animation
scripts/canonicalize-classes.mjs  rewrites Tailwind classes to their canonical form in `pnpm format`; fails `pnpm lint` when one is not canonical
astro.config.ts            build format, link prefetch and the font
wrangler.jsonc             Worker and static assets
src/worker.ts              language at the root, canonical addresses, the maintenance redirect, the redirect to www and the links.<domain> short address
src/client.ts              everything that runs in the browser starts here
src/pages/                 [...path] (every page in every locale), 404, manifest, robots, sitemap
src/views/                 the content of each page
src/layouts/base.astro     <html>, <head>, column and language notice
src/components/layout/     Column, Section, EdgeTicks, Footer, InternalShell, LanguageSuggestion (language-notice.ts opens it), StatusPage; column-height.ts holds the page height in in-app browsers
src/components/band/       Band, BandField, BandName, field engine, glyph (icons drawn in the band), LanguageTheme, ExpandToggle (home only); mount.ts puts the behavior together
src/components/ui/         buttonClassName, TextLink, ExternalTextLink, LocaleLink, PageHeading, ContactLinks
src/components/home/       Intro, LinksStrip, About, Services, Tools, Experience, Timeline (ruler marker), Contact, Signature (ink particles in ink/), SectionTitle
src/components/links/      LinkBand, LinkCell, link drawings for the band, link-icon (draws the picked link), tour (shows each link once on touch screens)
src/components/seo/        page metadata tags and JSON-LD
src/config/                site (author, url) and social (email, profiles, résumé paths)
src/i18n/                  routing, paths, page (locale and text of the current URL), messages, locale info, locale choice (cookie and suggestion), locale links
src/motion/                page entrance, name travel and footer across pages, language switch (crossfade and reading position), timing and reduced-motion helpers
src/theme/                 config, inline script, DOM helpers, ThemeToggle, transitions, radial reveal
src/styles/                globals.css, which imports tokens.css, typography.css and motion.css
src/lib/                   cx, fonts, metadata, sitemap
src/tests/                 Vitest specs, and Playwright ones in browser/
```

## Commands

| Task                            | Command             |
| ------------------------------- | ------------------- |
| Install                         | `pnpm install`      |
| Dev                             | `pnpm dev`          |
| Lint (Biome, Tailwind classes)  | `pnpm lint`         |
| Format, fixes, Tailwind classes | `pnpm format`       |
| Typecheck (astro check)         | `pnpm typecheck`    |
| Test                            | `pnpm test`         |
| Build                           | `pnpm build`        |
| Browser tests, on the build     | `pnpm test:browser` |
| Serve the build with the Worker | `pnpm start`        |
| Everything above + build checks | `pnpm verify`       |

Before calling work done, run `pnpm verify`. It must pass.

### Running tests

- Always single-run (`pnpm test` / `vitest run`), never watch mode.
- What only shows in a real browser (page changes, reloads, saved choices, the scroll animation of the band) goes in `src/tests/browser/`; everything else is a Vitest spec. The browser tests need `pnpm exec playwright install chromium webkit` once.
- Timeouts live in `vitest.config.ts` and `playwright.config.ts`; keep them. Also bound the command itself so a hung process cannot block the session.

## Language

- **UI text**: English and Brazilian Portuguese, always through `messages/*.json`. Never hardcode user-facing strings in components; the only exception is the author name from `src/config/site.ts`.
- **Everything else: English** (identifiers, comments, docs, commit messages).

## Code style

- No `any` and no type assertions (`as`). `as const` and `satisfies` are fine; otherwise use `unknown` + narrowing or generics.
- Imports use `@/` for `src` and `#messages/*` for the catalogs (`package.json` `imports`). Never climb directories with `../`; same-folder imports stay relative (`./x`).
- Biome formats and lints; do not hand-format against it.
- Tailwind: use the scale value when one exists (`gap-4.5`, not `gap-[18px]`); arbitrary values only when the scale has no match. Colors, layout sizes and text styles come from `src/styles/` (`bg-accent`, `max-w-column`, `type-display-name`).
- Sizes use `rem`, so text and layout follow the browser's font size. Keep `px` only for hairlines, decorative patterns and animation offsets.
- Conditional markup uses `&&`. Short value ternaries are fine.
- In `.astro` markup, write `aria-hidden='true'`: the bare attribute comes out empty, which means nothing to a screen reader.
- No UI framework. Components are static; behavior is plain TypeScript that finds its elements by a `data-*` attribute.
- Reuse the shared pieces instead of rebuilding them: `TextLink` / `ExternalTextLink` for text links, `buttonClassName` for buttons, `PageHeading` for page titles, `StatusPage` for status screens, `pageMetadata` for page metadata.
- Minimal, surgical changes. No speculative abstractions or features.

### Comments

Only comment when the code cannot speak for itself:

- **High complexity**: explain what a complex function does and why.
- **Intentional non-obvious logic**: something deliberately done differently from the usual way, with the reason.

Never comment what the code already says. Comments are always in English.

## Rendering and navigation

- Every page is a static file. The Worker (`src/worker.ts`) only redirects or hands the request to the files; it never renders. It runs first only for the pages listed in `run_worker_first` (`wrangler.jsonc`), so files do not count against the request quota.
- `astro dev` does not run the Worker. Check redirects, headers and maintenance with `pnpm build && pnpm start`.
- The locale comes only from the URL (`getPage(Astro.url)`). The `NEXT_LOCALE` cookie is written only when the visitor switches language or closes the language suggestion, never by opening a link. The saved language, then the browser's, only decides an outside arrival at `/` or at `links.<domain>`.
- An unknown URL gets the 404 page of its locale from the Worker, with a real 404 status. A missing file has to reach the Worker too, or its 404 is cached for a year: do not use `not_found_handling` or a `!` rule in `run_worker_first`.
- Links between pages go through Astro's `ClientRouter`: the script stays loaded and the page around the footer is replaced (`src/motion/keep-footer.ts`), or the whole `<body>` on a language switch. `src/client.ts` undoes the behavior of the old page in `astro:before-swap` and mounts the new one in `astro:after-swap`, before the first paint. Module variables survive a page change; elements and `<html>` attributes do not.
- New behavior gets a `mount*` function that returns how to undo whatever outlives the page (window listeners, timers, observers). Listeners for the whole document go in a `watch*` function, called once.
- Links in view are prefetched, and pages are cached for a minute (`public/_headers`) so that the click uses what was prefetched. Give a link to a file `data-astro-prefetch='false'`.
- Write `animation-timeline` with longhands: the minifier merges it into the `animation` shorthand, and browsers drop the rule.
- The theme preference lives in `localStorage` and is applied by the inline script in `src/theme/script.ts` before paint. That script must stay plain ES5 with no imports.

## Adding a page

1. Add the page and its localized pathnames to `src/i18n/routing.ts`, and its English path to `run_worker_first` in `wrangler.jsonc`.
2. Create it in `src/views/`, wrapped in `InternalShell` (compact band, `<main>` and footer), and list it in `src/pages/[...path].astro`. The home and `/links` skip the shell and use `Base` with their own band and footer.
3. Add its text and `metadata.<key>` (title, description) to both catalogs; the messages test fails if a key is missing in one of them.
4. Add the path's catalog key to `metadataKeys` in `src/lib/metadata.ts`.
5. If it should be indexed, add it to `indexedPages` in `src/lib/metadata.ts`; the sitemap and `noindex` both read it. `pnpm verify` finds the new page on its own and checks its canonical, hreflang and `run_worker_first`.

## SEO

- Open Graph and Twitter images stay in `public/og/` and are declared in `src/lib/metadata.ts`; a page with its own images goes in `ownImages` and has its own `imageAlt` in both catalogs. `pnpm verify` fails when a declared image does not exist.
- `site.url` in `src/config/site.ts` drives canonical, hreflang, Open Graph URLs and the sitemap.
- `preview.marciosobral.com` and the test addresses on `workers.dev` are kept out of search by `public/_headers`, so the same build serves every environment.

## Design

- The Figma file `xpimWtwhinowmHQRuBtaes` is the visual reference for v1 and v2, which look the same (`v1/` in its component and variable names is the design, not the release); tokens and `type-*` styles mirror its variables and text styles.
- `/links` has its own Figma file, `suBbBilvxZmnuvB1TDfNWX`. The "v2" in its name is the version of that file, not the release of the site.
- Check UI changes rendered in the browser, in both themes and both locales, before calling them done.

## Motion

- On a page change the grid (dividers, edge ticks, ruler) is drawn in place, never moved, along with the entrance of its section. Mark a block whose own borders are part of the grid with `data-static`: its borders are drawn and its children enter instead.
- The footer stays still when the previous page already showed it, and enters otherwise (`src/motion/footer-enter.ts`). It is the same element across pages: a new one, or one moved by `transition:persist`, would replay the hover of the link that was clicked.
- A page change cascades (`src/motion/page-enter.ts`), a language switch crossfades in place, an interaction moves lines and fills.
- A new band starts looking like the one of the previous page and settles into its own size (`src/components/band/continuity.ts`). It is automatic for any header with `data-band`; never animate a pair of pages by hand.
- The author name moves between two pages that show it large: mark its block with `data-name-travel` (`src/motion/name-travel.ts`). What appears on the band itself enters with `data-band-enter`, and the small name stays still when the previous band already had it, or fades out fast (`--motion-leave`) when the new one does not show it. A page with a band of its own puts `BandName` in it. On a page with the large band, mark the title that hands over to the small name with `data-band-title`.
- Link to another language with `LocaleLink`, which keeps the reading position. Give each `Section` a unique `swapName`, so it crossfades on its own (`src/motion/locale-swap.ts`).
- Curve and durations come from the `--motion-*` tokens in `src/styles/motion.css`.

## Git

- Conventional commits, one line: `feat: add projects page`.
- Work on a `MM-DD/description` branch from `preview` and open the pull request against `preview` using the template. `main` and `preview` are protected: no direct pushes, force pushes or deletion, and the CI `checks` job must pass before merge.
- Push and open the pull request once the work is ready and `pnpm verify` passes. Never merge or force-push, and only create a tag or release when asked.
- Versions are GitHub releases named `v2.0.0`, on `main`, with the same number in `package.json`: major when the site is rebuilt or redesigned, minor when visitors get something new. Fixes and text changes get no version.
