import { useTranslations } from 'next-intl';

import { InternalShell } from '@/components/layout/internal-shell';
import { StatusPage } from '@/components/layout/status-page';
import { buttonClassName } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('status.notFound');

  return (
    <InternalShell>
      <StatusPage
        label={t('label')}
        title={t('title')}
        description={t('description')}
      >
        <Link href='/' className={buttonClassName('neutral')}>
          {t('action')}
        </Link>
      </StatusPage>
    </InternalShell>
  );
}
