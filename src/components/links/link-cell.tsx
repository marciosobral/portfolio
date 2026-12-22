import type { ComponentProps } from 'react';

import { TextLinkContent, textLinkClassName } from '@/components/ui/text-link';
import { Link } from '@/i18n/navigation';

import type { LinkId } from './glyphs';

export type HubLink = {
  id: LinkId;
  label: string;
  detail: string;
  href: string;
};

type LinkCellProps = Pick<
  ComponentProps<'a'>,
  'onPointerEnter' | 'onPointerLeave' | 'onPointerDown' | 'onFocus' | 'onBlur'
> & {
  link: HubLink;
  active: boolean;
};

export function LinkCell({ link, active, ...handlers }: LinkCellProps) {
  const { label, detail, href } = link;
  const anchorProps = {
    ...handlers,
    'data-active': active || undefined,
    className:
      'group flex h-full flex-col items-start justify-center gap-2 pl-6 outline-accent focus-visible:outline-2 focus-visible:-outline-offset-4 md:pl-8',
    children: (
      <>
        <span className={textLinkClassName('base')}>
          <TextLinkContent arrow='↗'>{label}</TextLinkContent>
        </span>
        <span className='wrap-anywhere type-body-sm text-soft'>{detail}</span>
      </>
    ),
  };

  if (href === '/') return <Link href={href} {...anchorProps} />;
  if (!href.startsWith('https:')) return <a href={href} {...anchorProps} />;
  return (
    <a href={href} target='_blank' rel='noopener noreferrer' {...anchorProps} />
  );
}
