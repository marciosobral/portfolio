import {
  type AppLocale,
  type AppPathname,
  defaultLocale,
  localePrefixes,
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
