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
    <InternalShell showHome={false}>
      <StatusPage
        label={t('label')}
        title={t('title')}
        description={t('description')}
      >
        <p className='type-caps-12-wide text-faint'>{t('contact')}</p>
        <div className='flex flex-wrap items-start gap-6'>
          <EmailCopy email={emails[locale]} />
          {[profiles.linkedin, profiles.discord].map((profile) => (
            <ExternalTextLink key={profile.url} href={profile.url}>
              {profile.label}
            </ExternalTextLink>
          ))}
        </div>
      </StatusPage>
    </InternalShell>
  );
}
