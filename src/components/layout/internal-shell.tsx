import type { ReactNode } from 'react';

import { Band } from '@/components/band/band';

type InternalShellProps = {
  children: ReactNode;
};

export function InternalShell({ children }: InternalShellProps) {
  return (
    <>
      <Band mode='compact' />
      <main className='flex flex-1 flex-col'>{children}</main>
    </>
  );
}
