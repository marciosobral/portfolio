import { cx } from '@/lib/cx';

type ButtonVariant = 'primary' | 'secondary' | 'neutral';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:opacity-85 active:opacity-70',
  neutral: 'bg-foreground text-background hover:opacity-85 active:opacity-70',
  secondary:
    'border border-border-soft text-foreground hover:border-foreground hover:bg-surface-soft',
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
