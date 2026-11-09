import type { Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';

import { Loader } from '@/components/layout/loader';
import { localeInfo } from '@/i18n/locales';
import { getClientMessages } from '@/i18n/messages';
import { routing } from '@/i18n/routing';
import { fontVariables } from '@/lib/fonts';
import { themeColors } from '@/theme/config';
import { themeScript } from '@/theme/script';
import { ThemeSync } from '@/theme/theme-sync';

import '../globals.css';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: themeColors.light },
    { media: '(prefers-color-scheme: dark)', color: themeColors.dark },
  ],
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
}: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      dir={localeInfo[locale].dir}
      className={fontVariables}
      suppressHydrationWarning
    >
      <head>
        <script>{themeScript}</script>
      </head>
      <body>
        <ThemeSync />
        <Loader />
        <NextIntlClientProvider messages={getClientMessages(locale)}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
