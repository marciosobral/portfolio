import { useTranslations } from 'next-intl';

import { ExternalTextLink, TextLink } from '@/components/ui/text-link';
import { site } from '@/config/site';
import { profiles } from '@/config/social';

import { EdgeTicks } from './edge-ticks';
import { Section } from './section';

export function Footer() {
  const t = useTranslations('shell');

  return (
    // 25px on top: the footer's line is part of its layout in Figma (legal text sits at y 25).
    <Section
      as='footer'
      className='flex flex-col items-start gap-2 px-6 pt-6.25 pb-6 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-line-soft md:flex-row md:items-center md:justify-between md:px-8'
    >
      <EdgeTicks position='bottom' />
      <div className='flex flex-wrap items-center gap-1.5'>
        <p className='type-caption-base text-soft'>
          © {site.copyrightYear} · {t('rights')} ·
        </p>
        <TextLink href='/privacy' size='footer'>
          {t('privacy')}
        </TextLink>
      </div>
      <ExternalTextLink href={profiles.repository.url} size='footer'>
        {t('star')}
      </ExternalTextLink>
    </Section>
  );
}
