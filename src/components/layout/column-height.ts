let width = 0;
let height = 0;

// An in-app browser (Instagram) resizes the whole page when its bars slide away, and 100svh grows with it, unlike in Safari.
export function mountColumnHeight(): () => void {
  const root = document.documentElement;

  const hold = () => {
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    const { clientWidth, clientHeight } = root;
    height =
      clientWidth === width ? Math.min(height, clientHeight) : clientHeight;
    width = clientWidth;
    root.style.setProperty('--column-height', `${height}px`);
  };

  window.addEventListener('resize', hold);
  hold();
  return () => window.removeEventListener('resize', hold);
}
