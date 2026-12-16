import en from '#messages/en-US.json';
import pt from '#messages/pt-BR.json';

import type { AppLocale } from './routing';

export type Catalog = typeof en;

const catalogs: Record<AppLocale, Catalog> = {
  'en-US': en,
  'pt-BR': pt,
};

export function getCatalog(locale: AppLocale): Catalog {
  return catalogs[locale];
}

export function getLanguageSuggestions() {
  return {
    'en-US': en.languageSuggestion,
    'pt-BR': pt.languageSuggestion,
  } satisfies Record<AppLocale, Catalog['languageSuggestion']>;
}

export function getClientMessages(locale: AppLocale) {
  const catalog = catalogs[locale];
  return {
    shell: catalog.shell,
    status: { error: catalog.status.error },
  };
}
