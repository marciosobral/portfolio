import type { ReactNode } from 'react';

import { Footer } from './footer';
import { TopNav } from './top-nav';

type InternalShellProps = {
  children: ReactNode;
  showHome?: boolean;
};

export function InternalShell({
  children,
  showHome = true,
}: InternalShellProps) {
  return (
    <div className='flex min-h-svh flex-col'>
      <TopNav showHome={showHome} />
      <main className='flex flex-1 justify-center px-margin-mobile py-16 md:items-center md:px-margin-tablet'>
        {children}
      </main>
      <Footer />
    </div>
  );
}
