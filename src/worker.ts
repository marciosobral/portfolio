import { site } from '@/config/site';
import { matchLocale, savedLocale } from '@/i18n/locale-choice';
import {
  canonicalPath,
  localizedPathname,
  parsePath,
  withPrefix,
} from '@/i18n/paths';
import { type AppLocale, defaultLocale } from '@/i18n/routing';

type Env = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  MAINTENANCE?: string;
};

function acceptedLanguages(header: string): string[] {
  return header
    .split(',')
    .map((entry) => {
      const [tag = '', ...params] = entry.split(';').map((part) => part.trim());
      const quality = params.find((param) => param.startsWith('q='));
      return { tag, quality: quality ? Number(quality.slice(2)) : 1 };
    })
    .filter(({ tag, quality }) => tag && quality > 0)
    .sort((a, b) => b.quality - a.quality)
    .map(({ tag }) => tag);
}

function visitorLocale({ headers }: Request): AppLocale {
  return (
    savedLocale(headers.get('cookie') ?? '') ??
    matchLocale(acceptedLanguages(headers.get('accept-language') ?? '')) ??
    defaultLocale
  );
}

function arrivesFromOutside(request: Request, host: string): boolean {
  const referer = request.headers.get('referer');
  return !referer || !URL.canParse(referer) || new URL(referer).host !== host;
}

// Sets the path instead of resolving it: a path like //example.com would leave the site.
function redirect(url: URL, path: string, status = 307): Response {
  const target = new URL(url);
  target.pathname = path;
  return new Response(null, { status, headers: { location: target.href } });
}

export function redirectFor(
  request: Request,
  maintenance: boolean,
): Response | null {
  const url = new URL(request.url);

  // links.<domain> is a short address for the links page, in the language the root would pick for the visitor.
  if (url.hostname.startsWith('links.')) {
    const links = new URL(site.url);
    links.search = url.search;
    return redirect(links, localizedPathname('/links', visitorLocale(request)));
  }

  const { pathname } = url;
  if (url.hostname === site.domain) {
    const main = new URL(site.url);
    main.search = url.search;
    return redirect(main, pathname, 308);
  }

  if (pathname !== '/' && pathname.endsWith('/')) {
    return redirect(url, canonicalPath(pathname.replace(/\/+$/, '')), 308);
  }

  const canonical = canonicalPath(pathname);
  if (canonical !== pathname) return redirect(url, canonical);

  // The saved or browser language only decides an arrival at the root; elsewhere the URL decides.
  if (pathname === '/' && arrivesFromOutside(request, url.host)) {
    const locale = visitorLocale(request);
    if (locale !== defaultLocale) {
      return redirect(url, localizedPathname('/', locale));
    }
  }

  const { locale, page } = parsePath(pathname);
  if (maintenance !== (page === '/maintenance')) {
    return redirect(
      url,
      localizedPathname(maintenance ? '/maintenance' : '/', locale),
    );
  }

  return null;
}

// Cloudflare's own 404 keeps the headers of the missing path, so a script missed in the middle of a deploy would stay missing in the browser for a year.
async function notFound({ url }: Request, env: Env): Promise<Response> {
  const { locale } = parsePath(new URL(url).pathname);
  const page = new URL(withPrefix('/404', locale), url);
  const { body, headers } = await env.ASSETS.fetch(new Request(page));
  return new Response(body, { status: 404, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const redirected = redirectFor(request, env.MAINTENANCE === 'true');
    if (redirected) return redirected;
    const response = await env.ASSETS.fetch(request);
    return response.status === 404 ? notFound(request, env) : response;
  },
};
