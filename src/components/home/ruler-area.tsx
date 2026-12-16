'use client';

import type { PointerEvent, ReactNode } from 'react';

import { moveMarker, nearestStop } from './ruler-marker';

type RulerAreaProps = {
  stops: number;
  className?: string;
  children: ReactNode;
};

export function RulerArea({ stops, className, children }: RulerAreaProps) {
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const ruler = event.currentTarget;
    const { left, width } = ruler.getBoundingClientRect();
    moveMarker(ruler, nearestStop(event.clientX - left, width, stops));
  };

  const rest = (event: PointerEvent<HTMLDivElement>) => {
    moveMarker(event.currentTarget, 0);
  };

  return (
    <div
      data-static
      data-ruler
      onPointerMove={follow}
      onPointerLeave={rest}
      className={className}
    >
      {children}
    </div>
  );
}
