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
            <Link
              key={locale}
              href={pathname}
              locale={locale}
              hrefLang={locale}
              lang={locale}
              className='relative isolate px-1.5 type-caption-chip text-on-band transition-colors duration-200 ease-out before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-on-band before:transition-transform before:duration-200 before:ease-out motion-reduce:before:transition-none hover:text-band hover:before:origin-top hover:before:scale-y-100 focus-visible:outline focus-visible:outline-on-band'
            >
              {localeInfo[locale].short}
            </Link>
          ),
        )}
      </nav>
      <div className='flex bg-band p-1'>
        <ThemeToggle />
      </div>
    </div>
  );
}
