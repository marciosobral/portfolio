import { useTranslations } from 'next-intl';

import { Section } from '@/components/layout/section';

import { SectionTitle } from './section-title';

const services = ['ai', 'seo', 'integrations', 'payments', 'product'] as const;

export function Services() {
  const t = useTranslations('home.services');

  return (
    <Section
      swapName='services'
      className='flex flex-col gap-8 py-12 md:gap-10 md:py-16'
    >
      <SectionTitle>{t('title')}</SectionTitle>
      <ul>
        {services.map((key) => (
          <li
            key={key}
            className='flex flex-col gap-1.5 py-3 md:flex-row md:gap-8 md:py-4'
          >
            <h3 className='type-heading-item text-foreground md:w-48 md:shrink-0'>
              {t(`items.${key}.name`)}
            </h3>
            <p className='type-body-base text-soft'>
              {t(`items.${key}.description`)}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
