import { useTranslations } from 'next-intl';

import { Section } from '@/components/layout/section';

import { SectionTitle } from './section-title';

const groups = [
  'languages',
  'interfaces',
  'mobile',
  'backend',
  'ai',
  'infrastructure',
  'seo',
] as const;

export function Tools() {
  const t = useTranslations('home.tools');

  return (
    <Section
      swapName='tools'
      className='flex flex-col gap-8 py-12 md:gap-10 md:py-16'
    >
      <SectionTitle>{t('title')}</SectionTitle>
      <dl>
        {groups.map((key) => (
          <div
            key={key}
            className='flex flex-col gap-0.5 py-2 md:flex-row md:gap-8'
          >
            <dt className='type-body-sm text-soft md:w-48 md:shrink-0'>
              {t(`items.${key}.label`)}
            </dt>
            <dd className='type-body-sm text-foreground'>
              {t(`items.${key}.items`)}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
