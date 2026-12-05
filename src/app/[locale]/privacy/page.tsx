import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';

import { InternalShell } from '@/components/layout/internal-shell';
import { Section } from '@/components/layout/section';
import { PageHeading } from '@/components/ui/page-heading';
import { pageMetadata } from '@/lib/metadata';

const sections = ['email', 'browser', 'analytics', 'hosting'] as const;

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/privacy', 'privacy');
}

export default function PrivacyPage() {
  const t = useTranslations('privacy');

  return (
    <InternalShell>
      <Section as='div' className='px-6 py-10 md:px-8 md:py-12'>
        <article className='flex flex-col gap-14 md:gap-18'>
          <PageHeading
            as='header'
            label={t('lastUpdated')}
            title={t('title')}
            description={t('intro')}
          />
          <div className='flex flex-col gap-6 md:gap-8'>
            {sections.map((section) => (
              <section
                key={section}
                className='flex flex-col gap-1.5 md:grid md:grid-cols-[192px_1fr] md:gap-x-8'
              >
                <h2 className='type-heading-item text-foreground'>
                  {t(`sections.${section}.heading`)}
                </h2>
                <p className='type-body-base text-soft'>
                  {t(`sections.${section}.body`)}
                </p>
              </section>
            ))}
          </div>
        </article>
      </Section>
    </InternalShell>
  );
}
