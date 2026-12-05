import type { Metadata } from 'next';
import { useLocale, useTranslations } from 'next-intl';

import { InternalShell } from '@/components/layout/internal-shell';
import { StatusPage } from '@/components/layout/status-page';
import { EmailCopy } from '@/components/ui/email-copy';
import { ExternalTextLink } from '@/components/ui/text-link';
import { emails, profiles } from '@/config/social';
import { pageMetadata } from '@/lib/metadata';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/maintenance', 'maintenance', { noindex: true });
}

export default function MaintenancePage() {
  const t = useTranslations('status.maintenance');
  const locale = useLocale();

  return (
    <InternalShell>
      <StatusPage title={t('title')} description={t('description')}>
        <p className='type-label-base text-foreground'>{t('contact')}</p>
        <div className='flex flex-col items-start gap-5 md:flex-row md:gap-0'>
          <div className='md:w-md'>
            <EmailCopy email={emails[locale]} />
          </div>
          <ExternalTextLink href={profiles.linkedin.url}>
            {profiles.linkedin.label}
          </ExternalTextLink>
        </div>
      </StatusPage>
    </InternalShell>
  );
}
