import type { ComponentProps, ReactNode } from 'react';

import { Link } from '@/i18n/navigation';
import { cx } from '@/lib/cx';

type TextLinkSize = 'base' | 'small' | 'footer';

const sizes = {
  base: {
    root: 'type-label-base text-foreground',
    underline: 'mt-1.5',
  },
  small: {
    root: 'relative type-label-sm text-foreground',
    underline: 'absolute inset-x-0 -bottom-0.5',
  },
  // The underline overlays below the label so footer links stay as tall as the plain text beside them.
  footer: {
    root: 'relative type-caption-base text-soft after:absolute after:inset-x-0 after:-inset-y-1.5 hover:text-foreground',
    underline: 'absolute inset-x-0 -bottom-0.5',
  },
} satisfies Record<TextLinkSize, { root: string; underline: string }>;

export function textLinkClassName(size: TextLinkSize): string {
  return cx('group inline-flex flex-col transition-colors', sizes[size].root);
}

type TextLinkContentProps = {
  children: ReactNode;
  size?: TextLinkSize;
  arrow?: '→' | '↗';
};

export function TextLinkContent({
  children,
  size = 'base',
  arrow,
}: TextLinkContentProps) {
  const style = sizes[size];

  return (
    <>
      <span>
        {children}
        {arrow && <span aria-hidden>&nbsp;{arrow}</span>}
      </span>
      <span
        aria-hidden
        className={cx(
          'block h-px w-full origin-right scale-x-0 bg-accent transition-transform duration-300 ease-out group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100 motion-reduce:transition-none',
          style.underline,
        )}
      />
    </>
  );
}

type TextLinkProps = Omit<
  ComponentProps<typeof Link>,
  'className' | 'children'
> & {
  children: ReactNode;
  size?: TextLinkSize;
  arrow?: boolean;
};

export function TextLink({
  children,
  size = 'base',
  arrow = false,
  ...linkProps
}: TextLinkProps) {
  return (
    <Link {...linkProps} className={textLinkClassName(size)}>
      <TextLinkContent size={size} arrow={arrow ? '→' : undefined}>
        {children}
      </TextLinkContent>
    </Link>
  );
}

type ExternalTextLinkProps = {
  href: string;
  children: ReactNode;
  size?: TextLinkSize;
};

export function ExternalTextLink({
  href,
  children,
  size = 'base',
}: ExternalTextLinkProps) {
  return (
    <a
      href={href}
      target='_blank'
      rel='noopener noreferrer'
      className={textLinkClassName(size)}
    >
      <TextLinkContent size={size} arrow='↗'>
        {children}
      </TextLinkContent>
    </a>
  );
}
