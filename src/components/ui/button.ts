import { cx } from '@/lib/cx';

type ButtonVariant = 'neutral';

const variants: Record<ButtonVariant, string> = {
  neutral: 'bg-foreground text-background hover:opacity-85 active:opacity-70',
};

export function buttonClassName(
  variant: ButtonVariant,
  className?: string,
): string {
  return cx(
    'inline-flex h-11 min-w-42 items-center justify-center px-6 type-label-base transition-opacity',
    variants[variant],
    className,
  );
}
