import { arrivedBySwipe } from '@/motion/page-enter';
import { prefersReducedMotion } from '@/motion/reduced-motion';
import { enterTiming } from '@/motion/timing';

const LOOK = ['--band-shown', '--band-shift', '--band-fade', '--band-wide'];

let lastLook: Keyframe | null = null;

// Each page mounts its own band, so the new one starts looking like the one it replaces and settles into its own size, whatever both are. A CSS transition can't run here: there is no start value.
export function continueFromPrevious(header: HTMLElement): () => void {
  const animation =
    lastLook && !prefersReducedMotion() && !arrivedBySwipe()
      ? header.animate([{ offset: 0, ...lastLook }], enterTiming())
      : null;

  // Kept on every resize because on the way out the next page already squeezes this band.
  const observer = new ResizeObserver(() => {
    const style = getComputedStyle(header);
    lastLook = Object.fromEntries(
      LOOK.map((name) => [name, style.getPropertyValue(name)]),
    );
  });
  observer.observe(header);

  return () => {
    observer.disconnect();
    animation?.cancel();
  };
}
