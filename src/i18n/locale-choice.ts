import { type AppLocale, localeCookie, locales } from './routing';

function languageOf(tag: string): string | undefined {
  return tag.toLowerCase().split('-')[0];
}

export function suggestedLocale(
  browserLanguages: readonly string[],
  current: AppLocale,
): AppLocale | null {
  for (const tag of browserLanguages) {
    const match = locales.find(
      (locale) => languageOf(locale) === languageOf(tag),
    );
    if (match) return match === current ? null : match;
  }
  return null;
}

export function hasLocaleChoice(): boolean {
  return document.cookie
    .split('; ')
    .some((entry) => entry.startsWith(`${localeCookie.name}=`));
}

export function saveLocaleChoice(locale: AppLocale): void {
  // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is not available in every supported browser.
  document.cookie = `${localeCookie.name}=${locale}; path=/; max-age=${localeCookie.maxAge}; samesite=${localeCookie.sameSite}`;
}
