type PageHeadingProps = {
  label?: string;
  title: string;
  description: string;
  as?: 'header' | 'div';
};

export function PageHeading({
  label,
  title,
  description,
  as: Element = 'div',
}: PageHeadingProps) {
  return (
    <Element className='flex flex-col gap-4'>
      {label && <p className='type-body-sm text-soft'>{label}</p>}
      <h1 className='ml-optical type-display-name-mobile text-foreground md:type-display-name'>
        {title}
      </h1>
      <p className='type-body-base text-soft'>{description}</p>
    </Element>
  );
}
