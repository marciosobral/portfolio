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
      swapName='footer'
      className='flex flex-wrap items-center gap-x-6 gap-y-4 pt-6.25 pb-6 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-line-soft md:gap-x-1.5'
    >
      <EdgeTicks position='bottom' />
      <p className='order-last w-full type-caption-base text-soft md:order-0 md:w-auto'>
        © {site.copyrightYear} · {t('rights')}
        <span className='hidden md:inline'> ·</span>
      </p>
      <TextLink href='/privacy' size='footer' arrow>
        {t('privacy')}
      </TextLink>
      <div className='flex md:ms-auto'>
        <ExternalTextLink href={profiles.repository.url} size='footer'>
          {t('star')}
        </ExternalTextLink>
      </div>
    </Section>
  );
}
