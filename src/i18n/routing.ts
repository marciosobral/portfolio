export const locales = ['en-US', 'pt-BR'] as const;
export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = 'en-US';

// The default locale has no prefix; its own only redirects to the plain URL.
export const localePrefixes = {
  'en-US': '/en',
  'pt-BR': '/br',
} satisfies Record<AppLocale, string>;

// The name is from when the site ran on Next.js; changing it would forget the choice of past visitors.
export const localeCookie = {
  name: 'NEXT_LOCALE',
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
} as const;

export const pages = ['/', '/links', '/privacy', '/maintenance'] as const;
export type AppPathname = (typeof pages)[number];

export const pathnames = {
  '/': { 'en-US': '/', 'pt-BR': '/' },
  '/links': { 'en-US': '/links', 'pt-BR': '/links' },
  '/privacy': { 'en-US': '/privacy', 'pt-BR': '/privacidade' },
  '/maintenance': { 'en-US': '/maintenance', 'pt-BR': '/manutencao' },
} satisfies Record<AppPathname, Record<AppLocale, string>>;
