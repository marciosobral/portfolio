import type { ReactNode } from 'react';

import { Band } from '@/components/band/band';

import { Footer } from './footer';
import { LocaleSwap } from './locale-swap';

type InternalShellProps = {
  children: ReactNode;
};

export function InternalShell({ children }: InternalShellProps) {
  return (
    <>
      <Band mode='compact' />
      <main className='flex flex-1 flex-col'>
        <LocaleSwap name='content'>{children}</LocaleSwap>
      </main>
      <Footer />
    </>
  );
}
