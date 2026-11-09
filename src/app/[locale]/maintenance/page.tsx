import { useTranslations } from 'next-intl';

export default function MaintenancePage() {
  const t = useTranslations('status.maintenance');
  return <h1>{t('title')}</h1>;
}
