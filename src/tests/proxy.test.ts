import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { site } from '@/config/site';
import { localeCookie, localePrefixes } from '@/i18n/routing';
import proxy, { config } from '@/proxy';

function request(
  path: string,
  acceptLanguage = 'en-US,en;q=0.9',
  referer?: string,
  cookie?: string,
) {
  return new NextRequest(`http://localhost:3000${path}`, {
    headers: {
      'accept-language': acceptLanguage,
      ...(referer ? { referer } : {}),
      ...(cookie ? { cookie } : {}),
    },
  });
}

function rewrittenPath(response: Response) {
  const header = response.headers.get('x-middleware-rewrite');
  return header ? new URL(header).pathname : null;
}

function redirectedPath(response: Response) {
  const location = response.headers.get('location');
  return location ? new URL(location, 'http://localhost:3000').pathname : null;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('proxy routing', () => {
  it('serves English at the root without a redirect', () => {
    const response = proxy(request('/'));
    expect(response.status).toBe(200);
    expect(rewrittenPath(response)).toBe('/en-US');
  });

  it('sends Portuguese browsers from the root to /br', () => {
    const response = proxy(request('/', 'pt-BR,pt;q=0.9'));
    expect(response.status).toBe(307);
    expect(redirectedPath(response)).toBe('/br');
  });

  it('keeps English on inner pages for Portuguese browsers', () => {
    const response = proxy(request('/privacy', 'pt-BR,pt;q=0.9'));
    expect(response.status).toBe(200);
    expect(rewrittenPath(response)).toBe('/en-US/privacy');
  });

  it('lets the English link leave a Portuguese browser on English', () => {
    const response = proxy(request('/en/privacy', 'pt-BR,pt;q=0.9'));
    expect(redirectedPath(response)).toBe('/privacy');
  });

  it('does not redirect the root when arriving from the site itself', () => {
    const response = proxy(
      request('/', 'pt-BR,pt;q=0.9', 'http://localhost:3000/br'),
    );
    expect(response.status).toBe(200);
    expect(rewrittenPath(response)).toBe('/en-US');
  });

  it('sends prefixed paths with a dot to the localized 404', () => {
    expect(rewrittenPath(proxy(request('/br/sitemap.xml')))).toBe(
      '/pt-BR/sitemap.xml',
    );
  });

  it.each([
    ['/nada', '/en-US/not-found'],
    ['/br/nada', '/pt-BR/not-found'],
    ['/br/privacidade', '/pt-BR/privacy'],
    ['/br', '/pt-BR'],
  ])('answers a client navigation to %s from %s', (path, expected) => {
    const navigation = request(path);
    navigation.headers.set('sec-fetch-dest', 'empty');
    expect(rewrittenPath(proxy(navigation))).toBe(expected);
  });

  it('keeps the native 404 for documents', () => {
    const navigation = request('/br/nada');
    navigation.headers.set('sec-fetch-dest', 'document');
    expect(rewrittenPath(proxy(navigation))).toBe('/pt-BR/nada');
    expect(rewrittenPath(proxy(request('/br/nada')))).toBe('/pt-BR/nada');
  });

  it('maps localized pathnames to internal routes', () => {
    expect(rewrittenPath(proxy(request('/br/privacidade')))).toBe(
      '/pt-BR/privacy',
    );
    expect(rewrittenPath(proxy(request('/privacy')))).toBe('/en-US/privacy');
  });

  it('prefers the saved language over the browser at the root', () => {
    const english = proxy(
      request('/', 'pt-BR,pt;q=0.9', undefined, `${localeCookie.name}=en-US`),
    );
    expect(english.status).toBe(200);
    expect(rewrittenPath(english)).toBe('/en-US');

    const portuguese = proxy(
      request('/', 'en-US,en;q=0.9', undefined, `${localeCookie.name}=pt-BR`),
    );
    expect(redirectedPath(portuguese)).toBe('/br');
  });

  it('falls back to the browser when the saved language is unknown', () => {
    const response = proxy(
      request('/', 'pt-BR,pt;q=0.9', undefined, `${localeCookie.name}=xx`),
    );
    expect(redirectedPath(response)).toBe('/br');
  });

  it('keeps the URL language on direct links despite the saved one', () => {
    const response = proxy(
      request('/br', 'en-US', undefined, `${localeCookie.name}=en-US`),
    );
    expect(rewrittenPath(response)).toBe('/pt-BR');
  });

  it.each([
    ['/', undefined],
    ['/br', undefined],
    ['/br', `${localeCookie.name}=en-US`],
    ['/privacy', `${localeCookie.name}=pt-BR`],
  ])('does not count opening %s as a choice (cookie: %s)', (path, cookie) => {
    const response = proxy(request(path, 'en-US', undefined, cookie));
    expect(response.headers.get('set-cookie')).toBeNull();
  });
});

describe('links subdomain', () => {
  const visit = (path: string, acceptLanguage: string, cookie?: string) =>
    proxy(
      new NextRequest(`http://localhost:3000${path}`, {
        headers: {
          host: 'links.marciosobral.com',
          'x-forwarded-host': 'links.marciosobral.com',
          'accept-language': acceptLanguage,
          ...(cookie ? { cookie } : {}),
        },
      }),
    );

  it.each([
    ['/', 'en-US,en;q=0.9', undefined, '/links'],
    ['/', 'pt-BR,pt;q=0.9', undefined, '/br/links'],
    ['/', 'pt-BR,pt;q=0.9', `${localeCookie.name}=en-US`, '/links'],
    ['/', 'en-US,en;q=0.9', `${localeCookie.name}=pt-BR`, '/br/links'],
    ['/nada', 'en-US,en;q=0.9', undefined, '/links'],
    [
      '/?utm_source=bio',
      'pt-BR,pt;q=0.9',
      undefined,
      '/br/links?utm_source=bio',
    ],
    ['/br/privacidade', 'pt-BR,pt;q=0.9', undefined, '/br/links'],
  ])(
    'sends %s (%s, cookie: %s) to %s on the main domain',
    (path, language, cookie, expected) => {
      const response = visit(path, language, cookie);
      expect(response.status).toBe(307);
      expect(response.headers.get('location')).toBe(
        new URL(expected, site.url).href,
      );
      expect(response.headers.get('set-cookie')).toBeNull();
    },
  );
});

describe('maintenance mode', () => {
  it('redirects every page to the maintenance page in the same locale', () => {
    vi.stubEnv('MAINTENANCE', 'true');
    expect(redirectedPath(proxy(request('/privacy')))).toBe('/maintenance');
    expect(redirectedPath(proxy(request('/br')))).toBe('/br/manutencao');
  });

  it('serves the maintenance page itself', () => {
    vi.stubEnv('MAINTENANCE', 'true');
    const response = proxy(request('/br/manutencao'));
    expect(response.status).toBe(200);
    expect(rewrittenPath(response)).toBe('/pt-BR/maintenance');
  });

  it('sends visitors away from the maintenance page when it is off', () => {
    vi.stubEnv('MAINTENANCE', 'false');
    expect(redirectedPath(proxy(request('/maintenance')))).toBe('/');
    expect(redirectedPath(proxy(request('/br/manutencao')))).toBe('/br');
  });
});

describe('matcher', () => {
  const matches = (path: string) =>
    unstable_doesMiddlewareMatch({
      config,
      url: `http://localhost:3000${path}`,
    });

  it.each([
    '/',
    '/br',
    '/privacy',
    '/br/privacidade',
    '/nada',
    '/br/sitemap.xml',
    '/en/sitemap.xml',
  ])('handles %s', (path) => {
    expect(matches(path)).toBe(true);
  });

  it.each([
    '/foto.png',
    '/og/opengraph-pt-BR.png',
    '/web-app-manifest-192x192.png',
    '/sitemap.xml',
    '/robots.txt',
    '/.env',
    '/api/x',
    '/_next/static/a.js',
    '/_vercel/insights/script.js',
  ])('skips %s', (path) => {
    expect(matches(path)).toBe(false);
  });

  it('lists the same locale prefixes as the routing config', () => {
    const prefixed = config.matcher.find((entry) => entry.includes(':path*'));
    const listed = prefixed?.match(/^\/\(([^)]+)\)/)?.[1]?.split('|') ?? [];
    const expected = Object.values(localePrefixes).map((prefix) =>
      prefix.slice(1),
    );
    expect(listed.sort()).toEqual(expected.sort());
  });
});
