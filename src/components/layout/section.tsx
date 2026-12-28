import type { ReactNode } from 'react';

import { cx } from '@/lib/cx';

import { EdgeTicks } from './edge-ticks';
import { LocaleSwap } from './locale-swap';

type SectionProps = {
  id?: string;
  as?: 'section' | 'div' | 'footer';
  className?: string;
  gutter?: boolean;
  swapName?: string;
  children: ReactNode;
};

export function Section({
  id,
  as: Element = 'section',
  className,
  gutter = true,
  swapName,
  children,
}: SectionProps) {
  const section = (
    // The top line overlays the first pixel instead of adding height, like the inside strokes in Figma.
    <Element
      id={id}
      className={cx(
        'relative before:absolute before:inset-x-0 before:top-0 before:h-px before:origin-left before:bg-line-soft',
        gutter && 'px-6 md:px-8',
        className,
      )}
    >
      <EdgeTicks />
      {children}
    </Element>
  );

  if (!swapName) return section;
  return <LocaleSwap name={swapName}>{section}</LocaleSwap>;
}
