import { cx } from '@/lib/cx';

type ButtonVariant = 'primary';

const variants: Record<ButtonVariant, string> = {
  primary:
    'border border-accent bg-accent text-on-accent before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-background before:transition-transform before:duration-200 before:ease-out hover:text-accent hover:before:origin-top hover:before:scale-y-100 motion-reduce:before:transition-none',
};

export function buttonClassName(
  variant: ButtonVariant,
  className?: string,
): string {
  return cx(
    'relative isolate inline-flex h-12 w-full items-center justify-center px-4.75 type-label-base transition-colors duration-200 ease-out md:h-10 md:w-auto',
    variants[variant],
    className,
  );
}
