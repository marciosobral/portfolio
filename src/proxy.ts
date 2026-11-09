import { type NextRequest, NextResponse } from 'next/server';
import { hasLocale } from 'next-intl';
import createMiddleware from 'next-intl/middleware';

import { localizedPathname } from '@/i18n/paths';
import { routing } from '@/i18n/routing';
import { isMaintenanceEnabled } from '@/lib/maintenance';

// Browser language only decides an outside arrival at the root (there is no locale cookie);
// everywhere else the URL decides, so English stays reachable from a Portuguese browser.
const detectLocale = createMiddleware(routing);
const routeByUrl = createMiddleware({ ...routing, localeDetection: false });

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

  const onMaintenancePage = `/${rest.join('/')}` === '/maintenance';
  const maintenance = isMaintenanceEnabled();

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

  return response;
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)', '/(br|en)/:path*'],
};
