import type { Metadata } from 'next';
import { useLocale, useTranslations } from 'next-intl';

import { InternalShell } from '@/components/layout/internal-shell';
import { Section } from '@/components/layout/section';
import { PageHeading } from '@/components/ui/page-heading';
import { emails } from '@/config/social';
import { pageMetadata } from '@/lib/metadata';

const sections = ['data', 'storage', 'analytics', 'rights', 'contact'] as const;

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/privacy', 'privacy');
}

export default function PrivacyPage() {
  const t = useTranslations('privacy');
  const locale = useLocale();

  return (
    <InternalShell>
      <Section as='div' className='px-6 py-12 md:px-8 md:py-24'>
        <article className='flex flex-col'>
          <PageHeading
            as='header'
            tone='faint'
            className='pb-12'
            label={t('lastUpdated')}
            title={t('title')}
            description={t('intro')}
          />
          {sections.map((section) => (
            <section
              key={section}
              className='grid gap-3 border-t border-line-soft py-8 md:grid-cols-[240px_1fr] md:items-baseline md:gap-x-6'
            >
              <h2 className='type-heading-item text-foreground'>
                {t(`sections.${section}.heading`)}
              </h2>
              <p className='type-body-base text-soft'>
                {t(`sections.${section}.body`, { email: emails[locale] })}
              </p>
            </section>
          ))}
        </article>
      </Section>
    </InternalShell>
  );
}
