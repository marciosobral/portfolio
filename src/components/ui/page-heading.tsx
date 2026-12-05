import { cx } from '@/lib/cx';

type PageHeadingProps = {
  label?: string;
  title: string;
  description: string;
  as?: 'header' | 'div';
  className?: string;
};

export function PageHeading({
  label,
  title,
  description,
  as: Element = 'div',
  className,
}: PageHeadingProps) {
  return (
    <Element className={cx('flex flex-col gap-4', className)}>
      {label && <p className='type-body-sm text-soft'>{label}</p>}
      <h1 className='type-display-name-mobile text-foreground md:type-display-name'>
        {title}
      </h1>
      <p className='type-body-base text-soft'>{description}</p>
    </Element>
  );
}
