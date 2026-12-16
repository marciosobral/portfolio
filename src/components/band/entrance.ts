const HOLD_MS = 400;
const EARLY = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

export function releaseEntrance(header: HTMLElement): () => void {
  if (!document.documentElement.hasAttribute('data-first-visit')) {
    return () => {};
  }

  const release = () => {
    window.clearTimeout(timer);
    for (const type of EARLY) window.removeEventListener(type, release);
    document.documentElement.removeAttribute('data-first-visit');
    header.dataset.entered = '';
  };
  const timer = window.setTimeout(release, HOLD_MS);
  for (const type of EARLY) {
    window.addEventListener(type, release, { passive: true });
  }

  return () => {
    window.clearTimeout(timer);
    for (const type of EARLY) window.removeEventListener(type, release);
  };
}
