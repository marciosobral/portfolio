import type { ReactNode } from 'react';

import { PageHeading } from '@/components/ui/page-heading';

import { Section } from './section';

type StatusPageProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function StatusPage({ title, description, children }: StatusPageProps) {
  return (
    <Section className='flex flex-1 flex-col justify-center gap-12 px-6 py-16 md:px-8 md:py-24'>
      <PageHeading title={title} description={description} />
      {children && (
        <div className='flex flex-col items-start gap-4'>{children}</div>
      )}
    </Section>
  );
}
