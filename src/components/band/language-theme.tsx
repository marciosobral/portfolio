'use client';

import { useLocale, useTranslations } from 'next-intl';

import { LocaleLink } from '@/components/ui/locale-link';
import { localeInfo } from '@/i18n/locales';
import type { AppLocale } from '@/i18n/routing';
import { ThemeToggle } from '@/theme/theme-toggle';

const order = ['pt-BR', 'en-US'] as const satisfies readonly AppLocale[];

export function LanguageTheme() {
  const t = useTranslations('shell');
  const current = useLocale();

  return (
    <div className='flex items-center gap-2'>
      <nav aria-label={t('language')} className='flex bg-band p-1'>
        {order.map((locale) =>
          locale === current ? (
            <span
              key={locale}
              lang={locale}
              aria-current='true'
              className='bg-on-band px-1.5 type-caption-chip text-band'
            >
              {localeInfo[locale].short}
            </span>
          ) : (
            <LocaleLink
              key={locale}
              locale={locale}
              aria-label={`${localeInfo[locale].short}, ${localeInfo[locale].label}`}
              lang={locale}
              className='fill-hover px-1.5 type-caption-chip text-on-band before:bg-on-band hover:text-band hover:before:origin-top hover:before:scale-y-100 focus-visible:outline focus-visible:outline-on-band'
            >
              {localeInfo[locale].short}
            </LocaleLink>
          ),
        )}
      </nav>
      <div className='flex bg-band p-1'>
        <ThemeToggle />
      </div>
    </div>
  );
}
