import type { Glyph } from '@/components/band/glyph';
import { prefersReducedMotion } from '@/motion/reduced-motion';

import { glyphs } from './glyphs';
import { playTour } from './tour';

let toured = false;

function glyphOf(link: HTMLElement | null): Glyph | null {
  const entry = Object.entries(glyphs).find(
    ([id]) => id === link?.dataset.link,
  );
  return entry?.[1] ?? null;
}

// The band draws the link under the mouse, or else the one with keyboard focus. Touch screens have neither, so they get a tour once per visit.
export function mountLinkIcon(show: (glyph: Glyph | null) => void): () => void {
  const links = [...document.querySelectorAll<HTMLElement>('[data-link]')];
  let hovered: HTMLElement | null = null;
  let focused: HTMLElement | null = null;
  let stopTour: (() => void) | null = null;

  const mark = (active: HTMLElement | null) => {
    for (const link of links) {
      link.toggleAttribute('data-active', link === active);
    }
  };

  const drawPicked = () => {
    toured = true;
    stopTour?.();
    stopTour = null;
    mark(null);
    show(glyphOf(hovered ?? focused));
  };

  for (const link of links) {
    link.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType !== 'mouse') return;
      hovered = link;
      drawPicked();
    });
    link.addEventListener('pointerleave', ({ pointerType }) => {
      if (pointerType !== 'mouse') return;
      hovered = null;
      drawPicked();
    });
    link.addEventListener('pointerdown', ({ pointerType }) => {
      if (pointerType !== 'mouse') drawPicked();
    });
    link.addEventListener('focus', () => {
      if (!link.matches(':focus-visible')) return;
      focused = link;
      drawPicked();
    });
    link.addEventListener('blur', () => {
      focused = null;
      drawPicked();
    });
  }

  const canHover = window.matchMedia('(hover: hover)').matches;
  if (links.length > 0 && !toured && !canHover && !prefersReducedMotion()) {
    stopTour = playTour(links, (link) => {
      toured = true;
      mark(link);
      show(glyphOf(link));
    });
  }

  // Chromium blurs a focused link when the page change removes it, and the followed link must not be drawn again.
  return () => {
    stopTour?.();
    hovered = null;
    focused = null;
  };
}
