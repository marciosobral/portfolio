import type { MetadataRoute } from 'next';

import { isProduction, site } from '@/config/site';
import { localizedPathname } from '@/i18n/paths';
import { routing } from '@/i18n/routing';

export default function robots(): MetadataRoute.Robots {
  if (!isProduction) {
    return { rules: [{ userAgent: '*', disallow: ['/'] }] };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/'],
        disallow: routing.locales.map((locale) =>
          localizedPathname('/maintenance', locale),
        ),
      },
    ],
    sitemap: new URL('/sitemap.xml', site.url).href,
  };
}
