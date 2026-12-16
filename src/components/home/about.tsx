import { useTranslations } from 'next-intl';

import { Section } from '@/components/layout/section';

import { SectionTitle } from './section-title';

const paragraphs = ['work', 'origin', 'security'] as const;

export function About() {
  const t = useTranslations('home.about');

  return (
    <Section
      swapName='about'
      className='flex flex-col gap-6 py-12 md:gap-8 md:py-16'
    >
      <SectionTitle>{t('title')}</SectionTitle>
      <div className='flex flex-col gap-6'>
        {paragraphs.map((key) => (
          <p key={key} className='type-body-base text-soft'>
            {t(`paragraphs.${key}`)}
          </p>
        ))}
      </div>
    </Section>
  );
}
