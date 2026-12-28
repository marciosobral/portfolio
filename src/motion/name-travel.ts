import { readPx } from '@/lib/read-px';

import { prefersReducedMotion } from './reduced-motion';
import { enterTiming } from './timing';

type Spot = { left: number; top: number; color: string };

let lastSpots: Spot[] = [];

function findParts(): HTMLElement[] {
  const parts = [
    ...document.querySelectorAll<HTMLElement>('[data-name-travel] > *'),
  ];
  const inView = parts.some((part) => {
    const { top } = part.getBoundingClientRect();
    return top >= readPx('--band-min') && top < window.innerHeight;
  });
  return inView ? parts : [];
}

function spotOf(part: HTMLElement): Spot {
  const { left, top } = part.getBoundingClientRect();
  return { left, top, color: getComputedStyle(part).color };
}

export function carryName(): () => void {
  const from = lastSpots;
  const entering = 'pageEnter' in document.documentElement.dataset;
  const parts = findParts();
  const holder = parts[0]?.parentElement;
  let animations: Animation[] = [];

  if (entering && !prefersReducedMotion() && from.length > 0 && holder) {
    // Measured after the mark, which drops the page entrance that shifts the name.
    holder.dataset.traveling = '';
    const targets = parts.map(spotOf);
    animations = parts.flatMap((part, index) => {
      const start = from[index];
      const end = targets[index];
      if (!start || !end) return [];
      return part.animate(
        [
          {
            offset: 0,
            translate: `${start.left - end.left}px ${start.top - end.top}px`,
            color: start.color,
          },
        ],
        enterTiming(),
      );
    });
  }

  // Runs before the swap, while this page is still in place.
  return () => {
    lastSpots = findParts().map(spotOf);
    for (const animation of animations) animation.cancel();
    delete holder?.dataset.traveling;
  };
}
