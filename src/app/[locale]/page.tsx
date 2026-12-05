import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';

import { Band } from '@/components/band/band';
import { Column } from '@/components/layout/column';
import { Footer } from '@/components/layout/footer';
import { Section } from '@/components/layout/section';
import { site } from '@/config/site';
import { pageMetadata } from '@/lib/metadata';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/', 'home', { absoluteTitle: true });
}

export default function HomePage() {
  const t = useTranslations('home');

  return (
    <Column>
      <Band mode='home' titleId='home-title' />
      <main className='flex flex-1 flex-col'>
        <Section className='flex flex-col gap-2 px-6 py-10 md:px-8 md:py-12'>
          <h1
            id='home-title'
            className='type-display-name-mobile text-foreground md:type-display-name'
          >
            {site.author}
          </h1>
          <p className='type-body-lead-mobile text-soft md:type-body-lead'>
            {t('role')}
          </p>
        </Section>
      </main>
      <Footer />
    </Column>
  );
}
