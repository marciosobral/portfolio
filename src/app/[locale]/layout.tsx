import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';

import { localeInfo } from '@/i18n/locales';
import { getClientMessages } from '@/i18n/messages';
import { routing } from '@/i18n/routing';

import '../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
}: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();

  return (
    <html lang={locale} dir={localeInfo[locale].dir}>
      <body>
        <NextIntlClientProvider messages={getClientMessages(locale)}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
