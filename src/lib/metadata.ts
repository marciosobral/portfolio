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
  noindex: boolean;
};

const metadataKeys = {
  '/': 'home',
  '/links': 'links',
  '/privacy': 'privacy',
  '/maintenance': 'maintenance',
} satisfies Record<AppPathname, keyof Catalog['metadata']>;

const titlesWithAuthor: readonly AppPathname[] = ['/', '/links'];

// Pages with their own images in public/og; the others use the ones of the home.
const sharePrefix: Partial<Record<AppPathname, string>> = {
  '/links': 'links-',
};

export const indexedPages: readonly AppPathname[] = ['/', '/privacy'];

export function absoluteUrl(path: string): string {
  return new URL(path, site.url).href;
}

export function pageMetadata(
  href: AppPathname,
  locale: AppLocale,
): PageMetadata {
  const { title, description } =
    getCatalog(locale).metadata[metadataKeys[href]];
  const image = `${sharePrefix[href] ?? ''}${locale}`;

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
    noindex: !indexedPages.includes(href),
  };
}
