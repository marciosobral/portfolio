import { useTranslations } from 'next-intl';

import { Section } from '@/components/layout/section';
import { buttonClassName } from '@/components/ui/button';
import { site } from '@/config/site';
import { cx } from '@/lib/cx';

import { contactId } from './contact';

type IntroProps = {
  titleId: string;
};

export function Intro({ titleId }: IntroProps) {
  const t = useTranslations('home');

  return (
    <Section
      swapName='intro'
      className='flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between md:py-12'
    >
      <div data-name-travel className='relative flex flex-col gap-2'>
        <h1
          id={titleId}
          className='-ml-1 type-display-name-mobile text-foreground md:type-display-name'
        >
          {site.author}
        </h1>
        <p className='-ml-0.5 type-body-lead-mobile text-soft md:type-body-lead'>
          {t('role')}
        </p>
      </div>
      <a href={`#${contactId}`} className={cx(buttonClassName, 'md:min-w-40')}>
        {t('contact')}
      </a>
    </Section>
  );
}
