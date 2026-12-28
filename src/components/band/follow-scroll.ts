import { readPx } from '@/lib/read-px';

import { bandProgress } from './geometry';

type BandParts = {
  header: HTMLElement;
  title: HTMLElement | null;
};

export function followScroll({ header, title }: BandParts): () => void {
  let frame = 0;
  let full = 0;
  let min = 0;

  const measure = () => {
    full = readPx('--band-full');
    min = readPx('--band-min');
  };
  const apply = () => {
    frame = 0;
    const brand =
      title && title.getBoundingClientRect().bottom <= min ? 'on' : 'off';
    header.style.setProperty(
      '--band-progress',
      `${bandProgress(window.scrollY, full, min)}`,
    );
    const { dataset } = header;
    if (dataset.brand === brand) return;
    // A page can open already scrolled, so only a later change moves.
    if (dataset.brand) dataset.brandMoved = '';
    dataset.brand = brand;
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(apply);
  };
  const resize = () => {
    measure();
    schedule();
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', resize);
  measure();
  apply();

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', resize);
  };
}
