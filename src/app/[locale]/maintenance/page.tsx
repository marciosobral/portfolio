import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';

import { InternalShell } from '@/components/layout/internal-shell';
import { StatusPage } from '@/components/layout/status-page';
import { ContactLinks } from '@/components/ui/contact-links';
import { pageMetadata } from '@/lib/metadata';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/maintenance');
}

export default function MaintenancePage() {
  const t = useTranslations('status.maintenance');

  return (
    <InternalShell>
      <StatusPage title={t('title')} description={t('description')}>
        <p className='type-label-base text-foreground'>{t('contact')}</p>
        <ContactLinks />
      </StatusPage>
    </InternalShell>
  );
}
