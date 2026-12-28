import { describe, expect, it } from 'vitest';

import { site } from '@/config/site';
import { indexedPages, pageMetadata } from '@/lib/metadata';
import { buildSitemap } from '@/lib/sitemap';

describe('pageMetadata', () => {
  const metadata = pageMetadata('/privacy', 'pt-BR');

  it('points the canonical to the localized URL', () => {
    expect(metadata.canonical).toBe(`${site.url}/br/privacidade`);
  });

  it('lists every language and x-default', () => {
    expect(metadata.alternates).toEqual({
      'en-US': `${site.url}/privacy`,
      'pt-BR': `${site.url}/br/privacidade`,
      'x-default': `${site.url}/privacy`,
    });
  });

  it('adds the author only to titles that do not have it', () => {
    expect(metadata.title).toBe('Política de Privacidade · Márcio Sobral');
    expect(pageMetadata('/links', 'pt-BR').title).toBe('Links · Márcio Sobral');
  });

  it('uses the share images and the locale of the page language', () => {
    expect(metadata).toMatchObject({
      ogLocale: 'pt_BR',
      ogImage: { url: `${site.url}/og/opengraph-pt-BR.png`, height: 630 },
      twitterImage: { url: `${site.url}/og/twitter-pt-BR.png`, height: 675 },
    });
  });

  it('gives the links page its own images', () => {
    expect(pageMetadata('/links', 'en-US')).toMatchObject({
      ogImage: { url: `${site.url}/og/opengraph-links-en-US.png` },
      twitterImage: { url: `${site.url}/og/twitter-links-en-US.png` },
    });
  });

  it('marks noindex pages', () => {
    expect(metadata.noindex).toBe(false);
    expect(pageMetadata('/maintenance', 'en-US').noindex).toBe(true);
  });
});

describe('indexedPages', () => {
  it('keeps the links page out of search', () => {
    expect(indexedPages).not.toContain('/links');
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
