import { describe, expect, it } from 'vitest';

import { buildSitemap } from '@/app/sitemap';
import { site } from '@/config/site';
import { localizedPathname } from '@/i18n/paths';
import { buildPageMetadata } from '@/lib/metadata';

describe('buildPageMetadata', () => {
  const metadata = buildPageMetadata({
    locale: 'pt-BR',
    href: '/privacy',
    title: 'Política de Privacidade',
    description: 'Descrição',
  });

  it('points the canonical to the localized URL', () => {
    expect(metadata.alternates?.canonical).toBe('/br/privacidade');
  });

  it('lists every language and x-default', () => {
    expect(metadata.alternates?.languages).toEqual({
      'en-US': '/privacy',
      'pt-BR': '/br/privacidade',
      'x-default': '/privacy',
    });
  });

  it('keeps the Open Graph image and locale', () => {
    expect(metadata.openGraph).toMatchObject({
      locale: 'pt_BR',
      url: '/br/privacidade',
      images: [{ url: '/og/opengraph.png', width: 1200, height: 630 }],
    });
  });

  it('marks noindex pages', () => {
    const page = buildPageMetadata({
      locale: 'en-US',
      href: '/maintenance',
      title: 'Under maintenance',
      description: 'x',
      noindex: true,
    });
    expect(page.robots).toEqual({ index: false, follow: false });
  });
});

describe('buildPageMetadata alternates', () => {
  const hrefs = ['/', '/privacy', '/maintenance'] as const;
  const locales = ['en-US', 'pt-BR'] as const;
  const cases = hrefs.flatMap((href) =>
    locales.map((locale) => ({ href, locale })),
  );

  it.each(cases)('is consistent for $href in $locale', ({ href, locale }) => {
    const { alternates } = buildPageMetadata({
      locale,
      href,
      title: 'T',
      description: 'D',
    });
    expect(alternates?.canonical).toBe(localizedPathname(href, locale));
    expect(alternates?.languages).toEqual({
      'en-US': localizedPathname(href, 'en-US'),
      'pt-BR': localizedPathname(href, 'pt-BR'),
      'x-default': localizedPathname(href, 'en-US'),
    });
  });
});

describe('buildSitemap', () => {
  it('lists home and privacy in both locales', () => {
    const urls = buildSitemap().map((entry) => entry.url);
    expect(urls).toEqual([
      `${site.url}/`,
      `${site.url}/br`,
      `${site.url}/privacy`,
      `${site.url}/br/privacidade`,
    ]);
  });

  it('keeps entries to url, change frequency and priority', () => {
    expect(buildSitemap()[1]).toEqual({
      url: `${site.url}/br`,
      changeFrequency: 'monthly',
      priority: 1,
    });
  });
});
