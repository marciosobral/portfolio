import type { ReactNode } from 'react';

import { cx } from '@/lib/cx';

import { EdgeTicks } from './edge-ticks';

type SectionProps = {
  as?: 'section' | 'div' | 'footer';
  className?: string;
  children: ReactNode;
};

export function Section({
  as: Element = 'section',
  className,
  children,
}: SectionProps) {
  return (
    // The top line overlays the first pixel instead of adding height, like the inside strokes in Figma.
    <Element
      className={cx(
        'relative px-6 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-line-soft md:px-8',
        className,
      )}
    >
      <EdgeTicks />
      {children}
    </Element>
  );
}
