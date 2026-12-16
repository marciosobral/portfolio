import { prefersReducedMotion } from '@/motion/reduced-motion';
import { enterTiming } from '@/motion/timing';

let collapsing = false;

type BandHeader = EventTarget & Pick<HTMLElement, 'dataset'>;

export function toggleExpanded(header: BandHeader): void {
  if ('expanded' in header.dataset) delete header.dataset.expanded;
  else header.dataset.expanded = '';
}

// The expanded band covers the page, so any sign of wanting the page back closes it.
export function collapseOnLeave(header: BandHeader): () => void {
  const collapse = () => {
    if ('expanded' in header.dataset) toggleExpanded(header);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') collapse();
  };
  const onFocusIn = (event: FocusEvent) => {
    if (!event.composedPath().includes(header)) collapse();
  };

  window.addEventListener('scroll', collapse, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('focusin', onFocusIn);

  return () => {
    window.removeEventListener('scroll', collapse);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('focusin', onFocusIn);
    if ('expanded' in header.dataset) collapsing = true;
    delete header.dataset.expanded;
  };
}

// A language switch replaces the band, so the new one starts expanded and closes from there.
export function finishCollapse(
  header: HTMLElement,
  mode: 'home' | 'compact',
): () => void {
  if (mode === 'compact' || prefersReducedMotion()) collapsing = false;
  if (!collapsing) return () => {};

  const animation = header.animate(
    [{ offset: 0, '--band-open': '1', '--band-wide': '1' }],
    enterTiming(),
  );
  animation.onfinish = () => {
    collapsing = false;
  };

  return () => animation.cancel();
}
