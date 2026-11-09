import { useTranslations } from 'next-intl';

import { ThemeToggle } from '@/theme/theme-toggle';

export default function HomePage() {
  const t = useTranslations('home');
  return (
    <main className='flex min-h-svh flex-col items-start gap-6 p-16'>
      <h1 className='type-hero-52'>{t('role')}</h1>
      <ThemeToggle />
    </main>
  );
}
