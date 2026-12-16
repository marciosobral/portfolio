'use client';

import type { ComponentProps } from 'react';

import { Link, usePathname } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { holdReadingPosition } from '@/motion/reading-anchor';

type LocaleLinkProps = Pick<
  ComponentProps<typeof Link>,
  'aria-label' | 'children' | 'className' | 'lang'
> & {
  locale: AppLocale;
};

export function LocaleLink({ locale, ...linkProps }: LocaleLinkProps) {
  const pathname = usePathname();

  return (
    <Link
      {...linkProps}
      href={pathname}
      locale={locale}
      hrefLang={locale}
      scroll={false}
      transitionTypes={['locale']}
      onNavigate={holdReadingPosition}
    />
  );
}
