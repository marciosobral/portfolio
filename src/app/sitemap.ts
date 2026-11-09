import type { MetadataRoute } from 'next';

import { site } from '@/config/site';
import { localizedPathname } from '@/i18n/paths';
import { type AppPathname, routing } from '@/i18n/routing';

const indexed: AppPathname[] = ['/', '/privacy'];

function absolute(path: string): string {
  return new URL(path, site.url).href;
}

export function buildSitemap(): MetadataRoute.Sitemap {
  return indexed.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: absolute(localizedPathname(href, locale)),
      changeFrequency: 'monthly' as const,
      priority: href === '/' ? 1 : 0.5,
    })),
  );
}

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap();
}
