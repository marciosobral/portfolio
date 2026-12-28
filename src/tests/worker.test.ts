import { describe, expect, it } from 'vitest';

import { localeCookie } from '@/i18n/routing';
import worker, { redirectFor } from '@/worker';

const origin = 'https://www.marciosobral.com';

type Visit = {
  language?: string;
  referer?: string;
  cookie?: string;
  maintenance?: boolean;
  host?: string;
};

function visit(
  path: string,
  {
    language = 'en-US,en;q=0.9',
    referer,
    cookie,
    maintenance = false,
    host = origin,
  }: Visit = {},
) {
  const request = new Request(`${host}${path}`, {
    headers: {
      'accept-language': language,
      ...(referer ? { referer } : {}),
      ...(cookie ? { cookie } : {}),
    },
  });
  const response = redirectFor(request, maintenance);
  if (!response) return null;
  return {
    status: response.status,
    location: response.headers.get('location')?.replace(origin, ''),
    setsCookie: response.headers.has('set-cookie'),
  };
}

const portuguese = 'pt-BR,pt;q=0.9';
const saved = (value: string) => `${localeCookie.name}=${value}`;

describe('language at the root', () => {
  it('serves English without a redirect', () => {
    expect(visit('/')).toBeNull();
  });

  it('sends Portuguese browsers to /br', () => {
    expect(visit('/', { language: portuguese })).toEqual({
      status: 307,
      location: '/br',
      setsCookie: false,
    });
  });

  it('follows the order of preference, not the order of the header', () => {
    const language = 'en;q=0.5,pt;q=0.9,es';
    expect(visit('/', { language })?.location).toBe('/br');
    expect(visit('/', { language: 'pt;q=0,en;q=0.5' })).toBeNull();
  });

  it('does not redirect when arriving from the site itself', () => {
    expect(
      visit('/', { language: portuguese, referer: `${origin}/br` }),
    ).toBeNull();
  });

  it('prefers the saved language over the browser', () => {
    expect(
      visit('/', { language: portuguese, cookie: saved('en-US') }),
    ).toBeNull();
    expect(visit('/', { cookie: `other=1; ${saved('pt-BR')}` })?.location).toBe(
      '/br',
    );
  });

  it('falls back to the browser when the saved language is unknown', () => {
    const response = visit('/', { language: portuguese, cookie: saved('xx') });
    expect(response?.location).toBe('/br');
  });

  it('keeps the query', () => {
    const response = visit('/?utm_source=x', { language: portuguese });
    expect(response?.location).toBe('/br?utm_source=x');
  });
});

describe('language on the other pages', () => {
  it.each([
    ['/privacy', { language: portuguese }],
    ['/br', { cookie: saved('en-US') }],
    ['/br/privacidade', {}],
    ['/nada', { language: portuguese }],
    ['/br/nada', {}],
    ['/404', {}],
  ])('keeps the one of the URL on %s', (path, options) => {
    expect(visit(path, options)).toBeNull();
  });

  it.each([
    ['/en', '/'],
    ['/en/privacy', '/privacy'],
    ['/en/nada', '/nada'],
    ['/BR', '/br'],
    ['/br/privacy', '/br/privacidade'],
    ['/privacidade', '/privacy'],
  ])('sends %s to %s', (path, expected) => {
    expect(visit(path)).toMatchObject({ status: 307, location: expected });
  });

  it.each([
    ['/br/', '/br'],
    ['/privacy/', '/privacy'],
    ['/en/', '/'],
    ['/br/nada/', '/br/nada'],
  ])('drops the slash at the end of %s for good', (path, expected) => {
    expect(visit(path)).toMatchObject({ status: 308, location: expected });
  });

  it.each(['//example.com/', '/en//example.com', '/br//example.com/'])(
    'never leaves the site from %s',
    (path) => {
      const request = new Request(`${origin}${path}`);
      const location = redirectFor(request, false)?.headers.get('location');
      expect(location && new URL(location).origin).toBe(origin);
    },
  );
});

describe('links subdomain', () => {
  it.each([
    ['/', undefined, undefined, '/links'],
    ['/', portuguese, undefined, '/br/links'],
    ['/', portuguese, saved('en-US'), '/links'],
    ['/', undefined, saved('pt-BR'), '/br/links'],
    ['/nada', undefined, undefined, '/links'],
    ['/?utm_source=bio', portuguese, undefined, '/br/links?utm_source=bio'],
    ['/br/privacidade', portuguese, undefined, '/br/links'],
  ])(
    'sends %s (%s, cookie: %s) to %s on the main domain',
    (path, language, cookie, expected) => {
      const host = 'https://links.marciosobral.com';
      expect(visit(path, { language, cookie, host })).toEqual({
        status: 307,
        location: expected,
        setsCookie: false,
      });
    },
  );
});

describe('maintenance mode', () => {
  it('redirects every page to the maintenance page in the same locale', () => {
    const maintenance = true;
    expect(visit('/privacy', { maintenance })?.location).toBe('/maintenance');
    expect(visit('/br', { maintenance })?.location).toBe('/br/manutencao');
    expect(visit('/br/manutencao', { maintenance })).toBeNull();
  });

  it('sends visitors away from the maintenance page when it is off', () => {
    expect(visit('/maintenance')?.location).toBe('/');
    expect(visit('/br/manutencao')?.location).toBe('/br');
  });
});

describe('fetch', () => {
  const serve = (path: string, MAINTENANCE?: string) =>
    worker.fetch(new Request(`${origin}${path}`), {
      ASSETS: { fetch: async () => new Response('page') },
      MAINTENANCE,
    });

  it('serves the page when there is nothing to redirect', async () => {
    expect(await (await serve('/privacy')).text()).toBe('page');
  });

  it('reads the maintenance switch', async () => {
    expect((await serve('/privacy', 'true')).status).toBe(307);
    expect((await serve('/privacy', 'false')).status).toBe(200);
  });
});

describe('missing address', () => {
  const forAYear = 'public, max-age=31536000, immutable';
  const ASSETS = {
    fetch: async ({ url }: Request) => {
      const { pathname } = new URL(url);
      return pathname.endsWith('/404')
        ? new Response(pathname, { headers: { 'cache-control': 'max-age=60' } })
        : new Response(null, {
            status: 404,
            headers: { 'cache-control': forAYear },
          });
    },
  };

  it.each([
    ['/nope', '/404'],
    ['/br/nope', '/br/404'],
    ['/_astro/old.js', '/404'],
  ])(
    'answers %s with the page %s, kept only for a minute',
    async (path, page) => {
      const response = await worker.fetch(new Request(`${origin}${path}`), {
        ASSETS,
      });
      expect(response.status).toBe(404);
      expect(await response.text()).toBe(page);
      expect(response.headers.get('cache-control')).toBe('max-age=60');
    },
  );
});

describe('address without www', () => {
  it('sends every path to the main address', () => {
    const host = 'https://marciosobral.com';
    expect(visit('/br?x=1', { host, maintenance: true })).toEqual({
      status: 308,
      location: '/br?x=1',
      setsCookie: false,
    });
  });
});
