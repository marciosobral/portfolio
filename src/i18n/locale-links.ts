import { saveLocaleChoice, toLocale } from './locale-choice';
import { parsePath, withPrefix } from './paths';

// One 404 file answers every unknown URL, so its language links only learn the address here.
export function mountLocaleLinks(): void {
  const { path } = parsePath(window.location.pathname);
  const links = document.querySelectorAll<HTMLAnchorElement>(
    "a[data-locale-link='unknown']",
  );
  for (const link of links) {
    const locale = toLocale(link.hreflang);
    if (locale) link.pathname = withPrefix(path, locale);
  }
}

export function watchLocaleLinks(): void {
  document.addEventListener('click', ({ target }) => {
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>('a[data-locale-link]');
    const locale = toLocale(link?.hreflang);
    if (locale) saveLocaleChoice(locale);
  });
}
