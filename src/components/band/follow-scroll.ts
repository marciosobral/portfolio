import { readPx } from '@/lib/read-px';

import { bandProgress } from './geometry';

type BandParts = {
  header: HTMLElement;
  title: HTMLElement | null;
};

// Styles are written directly so React does not re-render on every frame.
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
    if (header.dataset.brand !== brand) header.dataset.brand = brand;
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
