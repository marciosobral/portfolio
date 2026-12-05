'use client';

import { GlobeIcon } from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';

import { TextLink } from '@/components/ui/text-link';
import { localeInfo } from '@/i18n/locales';
import { usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

export function LocaleSwitcher() {
  const t = useTranslations('shell');
  const current = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t('language')} className='flex items-center gap-6'>
      <GlobeIcon aria-hidden size={18} className='text-faint' />
      {routing.locales.map((locale) =>
        locale === current ? (
          <span
            key={locale}
            lang={locale}
            aria-current='true'
            className='type-caption-chip text-foreground'
          >
            {localeInfo[locale].label}
          </span>
        ) : (
          <TextLink
            key={locale}
            href={pathname}
            locale={locale}
            hrefLang={locale}
            lang={locale}
            size='footer'
          >
            {localeInfo[locale].label}
          </TextLink>
        ),
      )}
    </nav>
  );
}
