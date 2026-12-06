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
  if (
    !growing ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return () => {};
  }

  const animation = header.animate(
    [{ offset: 0, '--band-height': 'var(--band-min)', '--band-progress': '1' }],
    { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  );
  animation.onfinish = () => {
    growing = false;
  };

  return () => animation.cancel();
}
