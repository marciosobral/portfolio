import { pageSections } from './page-sections';
import { restoreReadingPosition } from './reading-anchor';

const ENTER_MS = 1000;
const LAST_STEP = 4;

type Edges = { top: number; bottom: number };

export function enterSteps(
  sections: readonly Edges[],
  viewportHeight: number,
): number[] {
  let visible = 0;
  return sections.map(({ top, bottom }) => {
    if (bottom <= 0) return 0;
    if (top >= viewportHeight) return LAST_STEP;
    return Math.min(visible++, LAST_STEP);
  });
}

function orderSections(): void {
  const sections = pageSections();
  const steps = enterSteps(
    sections.map((section) => section.getBoundingClientRect()),
    window.innerHeight,
  );
  for (const [index, section] of sections.entries()) {
    section.style.setProperty('--enter-step', `${steps[index] ?? 0}`);
  }
}

// The mark is set on every page because a page change resets the <html> attributes.
let lastPath: string | null = null;
let enterPath: string | null = null;

// The iPhone swipe already showed this page sliding in, so entering again would flash.
let swipedPath: string | null = null;
let swiped = false;

// On capture to run before the listener of the Astro router, which changes the page.
if (typeof window !== 'undefined') {
  window.addEventListener(
    'popstate',
    (event) => {
      swipedPath = event.hasUAVisualTransition
        ? window.location.pathname
        : null;
    },
    { capture: true },
  );
}

export const arrivedBySwipe = (): boolean => swiped;

export function markPageEnter(): () => void {
  const path = window.location.pathname;
  const switchedLocale = restoreReadingPosition();
  swiped = swipedPath === path;
  swipedPath = null;
  if (!switchedLocale && !swiped && lastPath !== null && lastPath !== path) {
    enterPath = path;
  }
  lastPath = path;
  if (enterPath !== path) return () => {};

  const root = document.documentElement;
  root.dataset.pageEnter = '';
  orderSections();
  const timer = window.setTimeout(() => {
    enterPath = null;
    delete root.dataset.pageEnter;
  }, ENTER_MS);
  return () => {
    window.clearTimeout(timer);
    delete root.dataset.pageEnter;
  };
}
