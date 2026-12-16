import { useTranslations } from 'next-intl';

import { Section } from '@/components/layout/section';

import { SectionTitle } from './section-title';
import { Timeline } from './timeline';

const stops = ['now', 'before', 'start'] as const;

export function Experience() {
  const t = useTranslations('home.experience');

  const items = stops.map((id) => ({
    id,
    label: t(`items.${id}.label`),
    description: t(`items.${id}.description`),
  }));

  return (
    <Section
      swapName='experience'
      className='flex flex-col gap-8 py-12 md:gap-10 md:py-16'
    >
      <SectionTitle>{t('title')}</SectionTitle>
      <Timeline items={items} />
    </Section>
  );
}
