import type { ReactNode } from 'react';

type ColumnProps = {
  children: ReactNode;
};

export function Column({ children }: ColumnProps) {
  return (
    <div className='mx-auto flex min-h-svh w-full flex-col md:max-w-column md:border-x md:border-line-soft'>
      {children}
    </div>
  );
}
