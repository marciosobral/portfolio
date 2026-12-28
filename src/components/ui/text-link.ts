import { cx } from '@/lib/cx';

export type TextLinkSize = 'base' | 'small' | 'footer';

const sizes = {
  base: {
    root: 'relative type-label-base text-foreground',
    underline: 'absolute inset-x-0 -bottom-0.75',
  },
  small: {
    root: 'relative type-label-sm text-foreground',
    underline: 'absolute inset-x-0 -bottom-0.75',
  },
  footer: {
    root: 'relative type-caption-base text-soft after:absolute after:inset-x-0 after:-inset-y-1.5 hover:text-foreground',
    underline: 'absolute inset-x-0 -bottom-0.5',
  },
} satisfies Record<TextLinkSize, { root: string; underline: string }>;

export function textLinkClassName(size: TextLinkSize): string {
  return cx('group inline-flex flex-col transition-colors', sizes[size].root);
}

export function underlineClassName(size: TextLinkSize): string {
  return cx(
    'block h-px w-full origin-right scale-x-0 bg-accent transition-transform duration-300 ease-out group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100 group-data-active:origin-left group-data-active:scale-x-100 motion-reduce:transition-none',
    sizes[size].underline,
  );
}
