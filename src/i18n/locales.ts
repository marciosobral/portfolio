import type { AppLocale } from './routing';

type LocaleInfo = {
  label: string;
  ogLocale: string;
  dir: 'ltr' | 'rtl';
};

export const localeInfo = {
  'en-US': { label: 'English', ogLocale: 'en_US', dir: 'ltr' },
  'pt-BR': { label: 'Português', ogLocale: 'pt_BR', dir: 'ltr' },
} satisfies Record<AppLocale, LocaleInfo>;
