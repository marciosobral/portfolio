import { type NextRequest, NextResponse } from 'next/server';
import { hasLocale } from 'next-intl';
import createMiddleware from 'next-intl/middleware';

import { localizedPathname } from '@/i18n/paths';
import { pathnames, routing } from '@/i18n/routing';

// The saved or browser language only decides an arrival at the root; elsewhere the URL decides.
const detectLocale = createMiddleware(routing);
// No cookie here: next-intl would save the language of any link opened as if the visitor had picked it.
const routeByUrl = createMiddleware({
  ...routing,
  localeDetection: false,
  localeCookie: false,
});

function arrivesFromOutside(request: NextRequest): boolean {
  const referer = request.headers.get('referer');
  return (
    !referer ||
    !URL.canParse(referer) ||
    new URL(referer).host !== request.nextUrl.host
  );
}

function handlerFor(request: NextRequest) {
  if (request.nextUrl.pathname === '/' && arrivesFromOutside(request)) {
    return detectLocale;
  }
  return routeByUrl;
}

export default function proxy(request: NextRequest) {
  const response = handlerFor(request)(request);

  // next-intl rewrites localized URLs to /<locale>/<internal path>; redirects pass through.
  const rewrite = response.headers.get('x-middleware-rewrite');
  if (!rewrite) return response;

  const [, locale = '', ...rest] = new URL(rewrite).pathname.split('/');
  if (!hasLocale(routing.locales, locale)) return response;

  const pathname = `/${rest.join('/')}`;
  const onMaintenancePage = pathname === '/maintenance';
  const maintenance = process.env.MAINTENANCE === 'true';

  if (maintenance && !onMaintenancePage) {
    return NextResponse.redirect(
      new URL(localizedPathname('/maintenance', locale), request.url),
    );
  }

  if (!maintenance && onMaintenancePage) {
    return NextResponse.redirect(
      new URL(localizedPathname('/', locale), request.url),
    );
  }

  // Next reloads the whole document when a client navigation gets a 404, so it gets the same screen with a 200.
  const isClientFetch = request.headers.get('sec-fetch-dest') === 'empty';
  if (isClientFetch && !Object.hasOwn(pathnames, pathname)) {
    const notFound = new URL(rewrite);
    notFound.pathname = `/${locale}/not-found`;
    return NextResponse.rewrite(notFound);
  }

  return response;
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)', '/(br|en)/:path*'],
};
