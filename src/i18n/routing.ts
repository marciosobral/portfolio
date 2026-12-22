import { defineRouting, type Pathnames } from 'next-intl/routing';

export const locales = ['en-US', 'pt-BR'] as const;
export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = 'en-US';

export const localePrefixes = {
  'en-US': '/en',
  'pt-BR': '/br',
} satisfies Record<AppLocale, string>;

export const localeCookie = {
  name: 'NEXT_LOCALE',
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
} as const;

export const pathnames = {
  '/': '/',
  '/links': '/links',
  '/privacy': {
    'en-US': '/privacy',
    'pt-BR': '/privacidade',
  },
  '/maintenance': {
    'en-US': '/maintenance',
    'pt-BR': '/manutencao',
  },
  '/error': {
    'en-US': '/error',
    'pt-BR': '/erro',
  },
} satisfies Pathnames<typeof locales>;

export type AppPathname = keyof typeof pathnames;

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: { mode: 'as-needed', prefixes: localePrefixes },
  localeDetection: true,
  localeCookie,
  pathnames,
});
