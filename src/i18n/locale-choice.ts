import { type AppLocale, localeCookie, locales } from './routing';

function languageOf(tag: string): string | undefined {
  return tag.toLowerCase().split('-')[0];
}

export function matchLocale(languages: readonly string[]): AppLocale | null {
  for (const tag of languages) {
    const match = locales.find(
      (locale) => languageOf(locale) === languageOf(tag),
    );
    if (match) return match;
  }
  return null;
}

export function suggestedLocale(
  browserLanguages: readonly string[],
  current: AppLocale,
): AppLocale | null {
  const match = matchLocale(browserLanguages);
  return match === current ? null : match;
}

function readChoice(cookies: string): string | undefined {
  const name = `${localeCookie.name}=`;
  return cookies
    .split('; ')
    .find((entry) => entry.startsWith(name))
    ?.slice(name.length);
}

export function toLocale(value: string | undefined): AppLocale | null {
  return locales.find((locale) => locale === value) ?? null;
}

export function savedLocale(cookies: string): AppLocale | null {
  return toLocale(readChoice(cookies));
}

export function hasLocaleChoice(): boolean {
  return readChoice(document.cookie) !== undefined;
}

export function saveLocaleChoice(locale: AppLocale): void {
  // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not available in every supported browser.
  document.cookie = `${localeCookie.name}=${locale}; path=/; max-age=${localeCookie.maxAge}; samesite=${localeCookie.sameSite}`;
}
