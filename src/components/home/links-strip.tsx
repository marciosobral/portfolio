import { useLocale, useTranslations } from 'next-intl';

import { Section } from '@/components/layout/section';
import { TextLinkContent, textLinkClassName } from '@/components/ui/text-link';
import { profiles, resume } from '@/config/social';
import { cx } from '@/lib/cx';

export function LinksStrip() {
  const t = useTranslations('home.links');
  const locale = useLocale();

  const links = [
    { label: t('resume'), href: resume[locale] },
    { label: profiles.linkedin.label, href: profiles.linkedin.url },
    { label: profiles.github.label, href: profiles.github.url },
  ];

  return (
    <Section
      as='div'
      swapName='links'
      gutter={false}
      className='grid grid-cols-3 max-[19rem]:grid-cols-1'
    >
      {links.map((link, index) => (
        <div
          key={link.href}
          data-static
          className={cx(
            index > 0 &&
              'border-l border-line-soft max-[19rem]:border-t max-[19rem]:border-l-0',
          )}
        >
          <a
            href={link.href}
            target='_blank'
            rel='noopener noreferrer'
            className='group flex h-14 items-center justify-center px-2 md:px-4'
          >
            <span className={textLinkClassName('small')}>
              <TextLinkContent size='small' arrow='↗'>
                {link.label}
              </TextLinkContent>
            </span>
          </a>
        </div>
      ))}
    </Section>
  );
}
