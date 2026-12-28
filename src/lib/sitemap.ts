import { localizedPathname } from '@/i18n/paths';
import { locales } from '@/i18n/routing';

import { absoluteUrl, indexedPages } from './metadata';

export function buildSitemap() {
  return indexedPages.flatMap((href) =>
    locales.map((locale) => ({
      url: absoluteUrl(localizedPathname(href, locale)),
      changeFrequency: 'monthly',
      priority: href === '/' ? 1 : 0.5,
    })),
  );
}
