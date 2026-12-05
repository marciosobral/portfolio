'use client';

import { useLocale, useTranslations } from 'next-intl';

import { localeInfo } from '@/i18n/locales';
import { Link, usePathname } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { ThemeToggle } from '@/theme/theme-toggle';

const order = ['pt-BR', 'en-US'] as const satisfies readonly AppLocale[];

export function LanguageTheme() {
  const t = useTranslations('shell');
  const current = useLocale();
  const pathname = usePathname();

  return (
    <div className='flex items-center gap-4 bg-band p-1'>
      <nav aria-label={t('language')} className='flex'>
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
            <Link
              key={locale}
              href={pathname}
              locale={locale}
              hrefLang={locale}
              lang={locale}
              className='px-1.5 type-caption-chip text-on-band transition-opacity hover:opacity-75 focus-visible:outline focus-visible:outline-on-band'
            >
              {localeInfo[locale].short}
            </Link>
          ),
        )}
      </nav>
      <ThemeToggle />
    </div>
  );
}
