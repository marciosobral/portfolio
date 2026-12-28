import { readPx } from '@/lib/read-px';

import { prefersReducedMotion } from './reduced-motion';
import { enterTiming } from './timing';

type Spot = { part: HTMLElement; left: number; top: number; color?: string };

let lastSpots: Spot[] = [];

function findSpots(): Spot[] {
  // Next keeps visited pages in the DOM, hidden.
  const spots = [
    ...document.querySelectorAll<HTMLElement>('[data-name-travel] > *'),
  ]
    .filter((part) => part.getClientRects().length > 0)
    .map((part) => {
      const { left, top } = part.getBoundingClientRect();
      return { part, left, top };
    });
  const inView = spots.some(
    ({ top }) => top >= readPx('--band-min') && top < window.innerHeight,
  );
  return inView ? spots : [];
}

export function carryName(header: HTMLElement): () => void {
  const from = lastSpots;
  let holder: HTMLElement | null = null;
  let animations: Animation[] = [];
  const isMoving = () =>
    animations.some(({ playState }) => playState === 'running');

  const travel = () => {
    const entering = 'pageEnter' in document.documentElement.dataset;
    if (!entering || prefersReducedMotion() || from.length === 0) return;
    holder = findSpots()[0]?.part.parentElement ?? null;
    if (!holder) return;

    // Measured again because the mark drops the page entrance, which shifts the name.
    holder.dataset.traveling = '';
    const timing = enterTiming();
    animations = findSpots().flatMap(({ part, left, top }, index) => {
      const start = from[index];
      if (!start) return [];
      return part.animate(
        [
          {
            offset: 0,
            translate: `${start.left - left}px ${start.top - top}px`,
            // Only a move cut halfway keeps a measured color: at rest the theme can still change it.
            color: start.color ?? getComputedStyle(start.part).color,
          },
        ],
        timing,
      );
    });
  };
  // In a frame callback because Next sets the scroll after the layout effects.
  const frame = requestAnimationFrame(travel);

  const measure = () => {
    lastSpots = findSpots();
    if (!isMoving()) return;
    for (const spot of lastSpots) {
      spot.color = getComputedStyle(spot.part).color;
    }
  };
  // Not on the way out: by then the next page has already moved this one.
  const observer = new ResizeObserver(measure);
  observer.observe(header);
  window.addEventListener('scroll', measure, { passive: true });

  return () => {
    if (!isMoving()) for (const spot of lastSpots) delete spot.color;
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('scroll', measure);
    for (const animation of animations) animation.cancel();
    delete holder?.dataset.traveling;
  };
}
