import type { ReactNode } from 'react';

import { Band } from '@/components/band/band';

import { Column } from './column';
import { Footer } from './footer';

type InternalShellProps = {
  children: ReactNode;
};

export function InternalShell({ children }: InternalShellProps) {
  return (
    <Column>
      <Band mode='compact' />
      <main className='flex flex-1 flex-col'>{children}</main>
      <Footer />
    </Column>
  );
}
