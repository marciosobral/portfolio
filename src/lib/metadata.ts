import { site } from '@/config/site';
import { localeInfo } from '@/i18n/locales';
import { type Catalog, getCatalog } from '@/i18n/messages';
import { localizedAlternates, localizedPathname } from '@/i18n/paths';
import type { AppLocale, AppPathname } from '@/i18n/routing';

type ShareImage = { url: string; width: number; height: number };

export type PageMetadata = {
  title: string;
  shareTitle: string;
  description: string;
  canonical: string;
  alternates: Record<string, string>;
  ogLocale: string;
  ogImage: ShareImage;
  twitterImage: ShareImage;
  imageAlt: string;
  noindex: boolean;
};

const metadataKeys = {
  '/': 'home',
  '/links': 'links',
  '/privacy': 'privacy',
  '/maintenance': 'maintenance',
} satisfies Record<AppPathname, keyof Catalog['metadata']>;

const titlesWithAuthor: readonly AppPathname[] = ['/', '/links'];

// Pages with their own images in public/og and their own imageAlt; the others use the ones of the home.
const ownImages: Partial<Record<AppPathname, 'links'>> = {
  '/links': 'links',
};

export const indexedPages: readonly AppPathname[] = ['/', '/privacy'];

export function absoluteUrl(path: string): string {
  return new URL(path, site.url).href;
}

export function pageMetadata(
  href: AppPathname,
  locale: AppLocale,
): PageMetadata {
  const { metadata } = getCatalog(locale);
  const { title, description } = metadata[metadataKeys[href]];
  const own = ownImages[href];
  const image = own ? `${own}-${locale}` : locale;

  return {
    title: titlesWithAuthor.includes(href)
      ? title
      : `${title} · ${site.author}`,
    shareTitle: title,
    description,
    canonical: absoluteUrl(localizedPathname(href, locale)),
    alternates: Object.fromEntries(
      Object.entries(localizedAlternates(href)).map(([language, path]) => [
        language,
        absoluteUrl(path),
      ]),
    ),
    ogLocale: localeInfo[locale].ogLocale,
    ogImage: {
      url: absoluteUrl(`/og/opengraph-${image}.png`),
      width: 1200,
      height: 630,
    },
    twitterImage: {
      url: absoluteUrl(`/og/twitter-${image}.png`),
      width: 1200,
      height: 675,
    },
    imageAlt: metadata[own ?? 'home'].imageAlt,
    noindex: !indexedPages.includes(href),
  };
}
