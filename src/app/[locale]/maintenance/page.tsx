import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';

import { InternalShell } from '@/components/layout/internal-shell';
import { StatusPage } from '@/components/layout/status-page';
import {
  ExternalTextLink,
  TextLinkContent,
  textLinkClassName,
} from '@/components/ui/text-link';
import { email, profiles } from '@/config/social';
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
        <div className='flex flex-col items-start gap-8 md:flex-row md:gap-0'>
          <div className='flex flex-col items-start gap-2 md:w-56'>
            <a href={`mailto:${email}`} className={textLinkClassName('base')}>
              <TextLinkContent arrow='↗'>{t('email')}</TextLinkContent>
            </a>
            <p className='type-body-sm text-soft'>{email}</p>
          </div>
          <div className='flex flex-col items-start gap-2'>
            <ExternalTextLink href={profiles.linkedin.url}>
              {profiles.linkedin.label}
            </ExternalTextLink>
            <p className='type-body-sm text-soft'>
              {profiles.linkedin.display}
            </p>
          </div>
        </div>
      </StatusPage>
    </InternalShell>
  );
}
