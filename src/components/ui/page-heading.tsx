import { cx } from '@/lib/cx';

type PageHeadingTone = 'accent' | 'faint';

type PageHeadingProps = {
  label: string;
  title: string;
  description: string;
  tone?: PageHeadingTone;
  as?: 'header' | 'div';
  className?: string;
};

const tones = {
  accent: 'text-accent-text',
  faint: 'text-faint',
} satisfies Record<PageHeadingTone, string>;

export function PageHeading({
  label,
  title,
  description,
  tone = 'accent',
  as: Element = 'div',
  className,
}: PageHeadingProps) {
  return (
    <Element className={cx('flex flex-col gap-4.5', className)}>
      <p className={cx('type-body-sm', tones[tone])}>{label}</p>
      <h1 className='type-display-name-mobile text-foreground md:type-display-name'>
        {title}
      </h1>
      <p className='type-body-base text-soft'>{description}</p>
    </Element>
  );
}
