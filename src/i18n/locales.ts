import type { AppLocale } from './routing';

type LocaleInfo = {
  short: string;
  ogLocale: string;
  dir: 'ltr' | 'rtl';
};

export const localeInfo = {
  'en-US': { short: 'EN', ogLocale: 'en_US', dir: 'ltr' },
  'pt-BR': { short: 'PT', ogLocale: 'pt_BR', dir: 'ltr' },
} satisfies Record<AppLocale, LocaleInfo>;
