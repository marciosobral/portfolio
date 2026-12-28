import {
  type AppLocale,
  type AppPathname,
  defaultLocale,
  localePrefixes,
  locales,
  pages,
  pathnames,
} from './routing';

export function withPrefix(path: string, locale: AppLocale): string {
  if (locale === defaultLocale) return path;
  const prefix = localePrefixes[locale];
  return path === '/' ? prefix : `${prefix}${path}`;
}

export function localizedPathname(
  href: AppPathname,
  locale: AppLocale,
): string {
  return withPrefix(pathnames[href][locale], locale);
}

export function localizedAlternates(href: AppPathname): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of locales) {
    languages[locale] = localizedPathname(href, locale);
  }
  languages['x-default'] = localizedPathname(href, defaultLocale);
  return languages;
}

type ParsedPath = {
  locale: AppLocale;
  path: string;
  page: AppPathname | null;
};

// `page` is found by its name in any language, so a link with the wrong one still has a destination.
export function parsePath(pathname: string): ParsedPath {
  const [, first = '', ...rest] = pathname.split('/');
  const prefix = `/${first.toLowerCase()}`;
  const prefixed = locales.find((locale) => localePrefixes[locale] === prefix);
  const path = prefixed ? `/${rest.join('/')}` : pathname;
  const page = pages.find((href) =>
    locales.some((locale) => pathnames[href][locale] === path),
  );
  return { locale: prefixed ?? defaultLocale, path, page: page ?? null };
}

export function canonicalPath(pathname: string): string {
  const { locale, path, page } = parsePath(pathname);
  return page ? localizedPathname(page, locale) : withPrefix(path, locale);
}
