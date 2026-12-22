import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';

import { site } from '@/config/site';
import { localeInfo } from '@/i18n/locales';
import type { Catalog } from '@/i18n/messages';
import { localizedAlternates, localizedPathname } from '@/i18n/paths';
import type { AppLocale, AppPathname } from '@/i18n/routing';

type PageMetadataOptions = {
  absoluteTitle?: boolean;
};

type PageMetadataInput = PageMetadataOptions & {
  noindex?: boolean;
  locale: AppLocale;
  href: AppPathname;
  title: string;
  description: string;
};

type PageMetadataKey = keyof Catalog['metadata'];

const metadataKeys = {
  '/': 'home',
  '/links': 'links',
  '/privacy': 'privacy',
  '/maintenance': 'maintenance',
  '/error': 'error',
} satisfies Record<AppPathname, PageMetadataKey>;

// Pages with their own images in public/og; the others use the ones of the home.
const sharePrefix: Partial<Record<AppPathname, string>> = {
  '/links': 'links-',
};

export const indexedPages: AppPathname[] = ['/', '/privacy'];

export function buildPageMetadata({
  locale,
  href,
  title,
  description,
  absoluteTitle = false,
  noindex = false,
}: PageMetadataInput): Metadata {
  const canonical = localizedPathname(href, locale);
  const image = `${sharePrefix[href] ?? ''}${locale}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical, languages: localizedAlternates(href) },
    openGraph: {
      type: 'website',
      siteName: site.author,
      title,
      description,
      url: canonical,
      locale: localeInfo[locale].ogLocale,
      images: [{ url: `/og/opengraph-${image}.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: `/og/twitter-${image}.png`, width: 1200, height: 675 }],
    },
    ...(noindex && { robots: { index: false, follow: false } }),
  };
}

export async function pageMetadata(
  href: AppPathname,
  options: PageMetadataOptions = {},
): Promise<Metadata> {
  const key = metadataKeys[href];
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations('metadata'),
  ]);

  return buildPageMetadata({
    locale,
    href,
    title: t(`${key}.title`),
    description: t(`${key}.description`),
    noindex: !indexedPages.includes(href),
    ...options,
  });
}
