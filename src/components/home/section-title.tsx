type SectionTitleProps = {
  children: string;
};

export function SectionTitle({ children }: SectionTitleProps) {
  return (
    <h2 className='type-heading-section-mobile text-foreground md:type-heading-section'>
      {children}
    </h2>
  );
}
