'use client';

import { useTranslations } from 'next-intl';

import { InternalShell } from '@/components/layout/internal-shell';
import { StatusPage } from '@/components/layout/status-page';
import { buttonClassName } from '@/components/ui/button';

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

export default function ErrorPage({ retry }: ErrorPageProps) {
  const t = useTranslations('status.error');

  return (
    <InternalShell>
      <StatusPage title={t('title')} description={t('description')}>
        <button
          type='button'
          onClick={() => retry()}
          className={buttonClassName('primary')}
        >
          {t('action')}
        </button>
      </StatusPage>
    </InternalShell>
  );
}
