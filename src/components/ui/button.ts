import { cx } from '@/lib/cx';

type ButtonVariant = 'primary';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:opacity-85 active:opacity-70',
};

export function buttonClassName(
  variant: ButtonVariant,
  className?: string,
): string {
  return cx(
    'inline-flex h-12 w-full items-center justify-center px-5 type-label-base transition-opacity md:h-10 md:w-auto',
    variants[variant],
    className,
  );
}
