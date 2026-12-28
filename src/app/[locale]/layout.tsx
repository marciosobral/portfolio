import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { Column } from '@/components/layout/column';
import { Footer } from '@/components/layout/footer';
import { LanguageSuggestion } from '@/components/layout/language-suggestion';
import { JsonLd, personJsonLd, webSiteJsonLd } from '@/components/seo/json-ld';
import { isProduction, site } from '@/config/site';
import { localeInfo } from '@/i18n/locales';
import { getClientMessages, getLanguageSuggestions } from '@/i18n/messages';
import { routing } from '@/i18n/routing';
import { fontVariables } from '@/lib/fonts';
import { themeColors } from '@/theme/config';
import { ThemeScript } from '@/theme/theme-script';
import { ThemeSync } from '@/theme/theme-sync';

import '@/app/globals.css';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: themeColors.light },
    { media: '(prefers-color-scheme: dark)', color: themeColors.dark },
  ],
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('metadata.home');

  return {
    metadataBase: new URL(site.url),
    title: { default: t('title'), template: `%s · ${site.author}` },
    description: t('description'),
    applicationName: site.author,
    authors: [{ name: site.author, url: site.url }],
    creator: site.author,
    ...(!isProduction && { robots: { index: false, follow: false } }),
  };
}

export default async function LocaleLayout({
  children,
}: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();
  const t = await getTranslations();

  return (
    <html
      lang={locale}
      dir={localeInfo[locale].dir}
      className={fontVariables}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeSync />
        <JsonLd
          data={personJsonLd(t('home.role'), t('metadata.home.description'))}
        />
        <JsonLd data={webSiteJsonLd(locale)} />
        <NextIntlClientProvider messages={getClientMessages(locale)}>
          <Column>
            {children}
            {/* Stays mounted between pages: a new footer would replay the hover of the clicked link. */}
            <Footer />
          </Column>
          <LanguageSuggestion
            key={locale}
            suggestions={getLanguageSuggestions()}
          />
        </NextIntlClientProvider>
        <Suspense fallback={null}>
          <Analytics />
          <SpeedInsights />
        </Suspense>
      </body>
    </html>
  );
}
