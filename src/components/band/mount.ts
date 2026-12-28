import { carryName } from '@/motion/name-travel';

import { continueFromPrevious } from './continuity';
import { releaseEntrance } from './entrance';
import { collapseOnLeave, toggleExpanded } from './expand';
import { createField } from './field';
import { followScroll } from './follow-scroll';
import type { Glyph } from './glyph';

type BandHandle = {
  show(glyph: Glyph | null): void;
  leave(): void;
};

function mountHome(header: HTMLElement): Array<() => void> {
  header
    .querySelector('[data-band-toggle]')
    ?.addEventListener('click', () => toggleExpanded(header));

  const titleId = header.dataset.bandTitle;
  const title = titleId ? document.getElementById(titleId) : null;
  return [collapseOnLeave(header), followScroll({ header, title })];
}

export function mountBand(): BandHandle | null {
  const header = document.querySelector<HTMLElement>('header[data-band]');
  const panel = header?.querySelector<HTMLElement>('[data-band-panel]');
  const canvas = panel?.querySelector('canvas');
  if (!header || !panel || !canvas) return null;

  const { band } = header.dataset;
  const field = createField(canvas, panel, { pairs: band !== 'compact' });
  const leaves = [
    continueFromPrevious(header),
    carryName(),
    ...(band === 'home' ? mountHome(header) : []),
    releaseEntrance(header),
    field.destroy,
  ];

  return {
    show: field.show,
    leave() {
      for (const leave of leaves) leave();
    },
  };
}
