import type { AppLocale } from './routing';

type LocaleInfo = {
  label: string;
  short: string;
  ogLocale: string;
  dir: 'ltr' | 'rtl';
};

export const localeInfo = {
  'en-US': { label: 'English', short: 'EN', ogLocale: 'en_US', dir: 'ltr' },
  'pt-BR': { label: 'Português', short: 'PT', ogLocale: 'pt_BR', dir: 'ltr' },
} satisfies Record<AppLocale, LocaleInfo>;
