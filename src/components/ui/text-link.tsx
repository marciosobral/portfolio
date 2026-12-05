import type { Icon } from '@phosphor-icons/react';
import { ArrowLeftIcon, ArrowUpRightIcon } from '@phosphor-icons/react/ssr';
import type { ComponentProps, ReactNode } from 'react';

import { Link } from '@/i18n/navigation';
import { cx } from '@/lib/cx';

type TextLinkSize = 'base' | 'footer';

const sizes = {
  base: {
    root: 'type-label-base text-foreground',
    row: 'gap-1',
    underline: 'mt-1.5',
    icon: 14,
  },
  // Footer links sit next to plain text (copyright, current locale), so the underline
  // overlays below the label instead of adding height.
  footer: {
    root: 'relative type-caption-base text-soft hover:text-foreground',
    row: 'gap-0.75',
    underline: 'absolute inset-x-0 -bottom-0.5',
    icon: 11,
  },
} satisfies Record<
  TextLinkSize,
  { root: string; row: string; underline: string; icon: number }
>;

function textLinkClassName(size: TextLinkSize): string {
  return cx('group inline-flex flex-col transition-colors', sizes[size].root);
}

type TextLinkContentProps = {
  children: ReactNode;
  size?: TextLinkSize;
  icon?: 'back' | 'external';
};

type WipeArrowProps = {
  icon: Icon;
  size: number;
  className?: string;
};

function WipeArrow({ icon: ArrowIcon, size, className }: WipeArrowProps) {
  return (
    <span className='relative inline-flex shrink-0'>
      <ArrowIcon aria-hidden size={size} />
      <ArrowIcon
        aria-hidden
        size={size}
        className={cx(
          'arrow-wipe absolute inset-0 text-accent-text',
          className,
        )}
      />
    </span>
  );
}

function TextLinkContent({
  children,
  size = 'base',
  icon,
}: TextLinkContentProps) {
  const style = sizes[size];

  return (
    <>
      <span className={cx('inline-flex items-center', style.row)}>
        {icon === 'back' && (
          <WipeArrow icon={ArrowLeftIcon} size={style.icon} />
        )}
        <span>{children}</span>
        {icon === 'external' && (
          <WipeArrow
            icon={ArrowUpRightIcon}
            size={style.icon}
            className='[--arrow-wipe-in-delay:200ms] [--arrow-wipe-out-delay:150ms]'
          />
        )}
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
  icon?: 'back';
};

export function TextLink({
  children,
  size = 'base',
  icon,
  ...linkProps
}: TextLinkProps) {
  return (
    <Link {...linkProps} className={textLinkClassName(size)}>
      <TextLinkContent size={size} icon={icon}>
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
      <TextLinkContent size={size} icon='external'>
        {children}
      </TextLinkContent>
    </a>
  );
}
