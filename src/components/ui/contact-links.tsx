import { useTranslations } from 'next-intl';

import {
  ExternalTextLink,
  TextLinkContent,
  textLinkClassName,
} from '@/components/ui/text-link';
import { email, profiles } from '@/config/social';

export function ContactLinks() {
  const t = useTranslations('contact');

  return (
    <div className='flex flex-col items-start gap-8 md:flex-row md:gap-0'>
      <div className='flex flex-col items-start gap-2 md:w-56'>
        <a href={`mailto:${email}`} className={textLinkClassName('base')}>
          <TextLinkContent arrow='↗'>{t('email')}</TextLinkContent>
        </a>
        <p className='wrap-anywhere type-body-sm text-soft'>{email}</p>
      </div>
      <div className='flex flex-col items-start gap-2'>
        <ExternalTextLink href={profiles.linkedin.url}>
          {profiles.linkedin.label}
        </ExternalTextLink>
        <p className='wrap-anywhere type-body-sm text-soft'>
          {profiles.linkedin.display}
        </p>
      </div>
    </div>
  );
}
