import { prefersReducedMotion } from '@/motion/reduced-motion';
import { enterTiming } from '@/motion/timing';

type BandMode = 'home' | 'compact';

let previousMode: BandMode | null = null;
let growing = false;

// A CSS transition can't run here: the home band mounts at full height, so there is no start value.
export function growFromCompact(
  header: HTMLElement,
  mode: BandMode,
): () => void {
  if (mode === 'compact') growing = false;
  if (mode === 'home' && previousMode === 'compact') growing = true;
  previousMode = mode;
  if (!growing || prefersReducedMotion()) return () => {};

  const animation = header.animate(
    [{ offset: 0, '--band-height': 'var(--band-min)', '--band-progress': '1' }],
    enterTiming(),
  );
  animation.onfinish = () => {
    growing = false;
  };

  return () => animation.cancel();
}
