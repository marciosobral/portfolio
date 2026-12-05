import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';

import { Footer } from '@/components/layout/footer';
import { site } from '@/config/site';
import { pageMetadata } from '@/lib/metadata';
import { ThemeToggle } from '@/theme/theme-toggle';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/', 'home', { absoluteTitle: true });
}

export default function HomePage() {
  const t = useTranslations('home');

  return (
    <div className='flex min-h-svh flex-col'>
      <header className='page-container flex h-23 items-center justify-end'>
        <ThemeToggle />
      </header>
      <main className='page-container flex flex-1 flex-col justify-center gap-4.75 pb-23'>
        <h1 className='type-display-name-mobile text-foreground md:type-display-name'>
          {site.author}
        </h1>
        <p className='type-body-lead-mobile text-foreground md:type-body-lead'>
          {t('role')}
        </p>
      </main>
      <Footer />
    </div>
  );
}
