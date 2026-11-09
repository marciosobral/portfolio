import type { ReactNode } from 'react';

import { PageHeading } from '@/components/ui/page-heading';

type StatusPageProps = {
  label: string;
  title: string;
  description: string;
  children?: ReactNode;
};

export function StatusPage({
  label,
  title,
  description,
  children,
}: StatusPageProps) {
  return (
    <div className='flex w-full max-w-column flex-col gap-4.5'>
      <PageHeading label={label} title={title} description={description} />
      {children && (
        <div className='mt-8 flex flex-col items-start gap-4.5'>{children}</div>
      )}
    </div>
  );
}
