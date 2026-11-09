import { site } from '@/config/site';
import { profiles } from '@/config/social';
import type { AppLocale } from '@/i18n/routing';

export function personJsonLd(jobTitle: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.author,
    url: site.url,
    jobTitle,
    description,
    sameAs: [profiles.linkedin.url, profiles.github.url],
  };
}

export function webSiteJsonLd(locale: AppLocale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: site.author,
    url: site.url,
    inLanguage: locale,
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script type='application/ld+json'>
      {JSON.stringify(data).replace(/</g, '\\u003c')}
    </script>
  );
}
