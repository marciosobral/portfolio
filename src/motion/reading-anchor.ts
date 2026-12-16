import { readPx } from '@/lib/read-px';

import { pageSections } from './page-sections';

type Position = { atEnd: boolean; index: number; top: number };

let heldLang: string | null = null;
let position: Position | null = null;

export function pickAnchor(
  tops: readonly number[],
  min: number,
  viewportHeight: number,
): number {
  const inView = tops.findIndex((top) => top >= min && top < viewportHeight);
  return inView === -1 ? tops.findLastIndex((top) => top < min) : inView;
}

function endOfPage(): number {
  return document.documentElement.scrollHeight - window.innerHeight;
}

function capture(): void {
  const tops = pageSections().map(
    (section) => section.getBoundingClientRect().top,
  );
  const index = pickAnchor(tops, readPx('--band-min'), window.innerHeight);
  position = {
    atEnd: window.scrollY > 0 && window.scrollY >= endOfPage() - 1,
    index,
    top: tops[index] ?? 0,
  };
}

function scrollBackTo({ atEnd, index, top }: Position): void {
  if (atEnd) {
    window.scrollTo({ top: endOfPage(), behavior: 'instant' });
    return;
  }
  const section = pageSections()[index];
  if (!section) return;
  window.scrollBy({
    top: section.getBoundingClientRect().top - top,
    behavior: 'instant',
  });
}

// The new page can take a moment to arrive, so scrolling meanwhile moves the anchor too.
export function holdReadingPosition(): void {
  heldLang = document.documentElement.lang;
  capture();
  window.addEventListener('scroll', capture, { passive: true });
}

// Returns whether the page that just mounted came from a language switch.
export function restoreReadingPosition(): boolean {
  const switched =
    heldLang !== null && heldLang !== document.documentElement.lang;
  window.removeEventListener('scroll', capture);
  if (switched && position) scrollBackTo(position);
  heldLang = null;
  position = null;
  return switched;
}
