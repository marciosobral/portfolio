import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';

import { Footer } from '@/components/layout/footer';
import type { HubLink } from '@/components/links/link-cell';
import { LinkHub } from '@/components/links/link-hub';
import { site } from '@/config/site';
import { email, profiles } from '@/config/social';
import { pageMetadata } from '@/lib/metadata';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/links', { absoluteTitle: true });
}

export default function LinksPage() {
  const t = useTranslations();

  const links: HubLink[] = [
    {
      id: 'portfolio',
      label: t('links.portfolio'),
      detail: site.domain,
      href: '/',
    },
    {
      id: 'email',
      label: t('contact.email'),
      detail: email,
      href: `mailto:${email}`,
    },
    {
      id: 'linkedin',
      label: profiles.linkedin.label,
      detail: profiles.linkedin.handle,
      href: profiles.linkedin.url,
    },
    {
      id: 'github',
      label: profiles.github.label,
      detail: profiles.github.handle,
      href: profiles.github.url,
    },
  ];

  return (
    <>
      <LinkHub role={t('home.role')} links={links} />
      <Footer />
    </>
  );
}
