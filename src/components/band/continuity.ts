import { arrivedBySwipe } from '@/motion/page-enter';
import { prefersReducedMotion } from '@/motion/reduced-motion';
import { enterTiming } from '@/motion/timing';

const LOOK = ['--band-shown', '--band-shift', '--band-fade', '--band-wide'];

let lastLook: Keyframe | null = null;
let lastBrand: string | undefined;

// Each page brings its own band, so the new one starts looking like the one it replaces and settles into its own size, whatever both are. A CSS transition can't run here: there is no start value.
export function continueFromPrevious(header: HTMLElement): () => void {
  const animation =
    lastLook && !prefersReducedMotion() && !arrivedBySwipe()
      ? header.animate([{ offset: 0, ...lastLook }], enterTiming())
      : null;

  header.toggleAttribute('data-brand-kept', lastBrand === 'on');

  return () => {
    lastBrand = header.dataset.brand;
    const style = getComputedStyle(header);
    lastLook = Object.fromEntries(
      LOOK.map((name) => [name, style.getPropertyValue(name)]),
    );
    animation?.cancel();
  };
}
