import {
  type AppLocale,
  type AppPathname,
  defaultLocale,
  localePrefixes,
  locales,
  pathnames,
} from './routing';

export function localizedPathname(
  href: AppPathname,
  locale: AppLocale,
): string {
  const entry = pathnames[href];
  const path = typeof entry === 'string' ? entry : entry[locale];
  const prefix = locale === defaultLocale ? '' : localePrefixes[locale];
  if (!prefix) return path;
  return path === '/' ? prefix : `${prefix}${path}`;
}

export function localizedAlternates(href: AppPathname): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of locales) {
    languages[locale] = localizedPathname(href, locale);
  }
  languages['x-default'] = localizedPathname(href, defaultLocale);
  return languages;
}
