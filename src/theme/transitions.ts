import { themeTransition } from './config';
import { radialRevealVars, type TransitionOrigin } from './radial-reveal';

const REVEAL_ATTRIBUTE = 'data-theme-reveal';

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function runThemeTransition(
  apply: () => void,
  origin: TransitionOrigin,
): void {
  if (prefersReducedMotion() || !('startViewTransition' in document)) {
    apply();
    return;
  }

  const root = document.documentElement;
  let vars: Record<string, string> = {};
  if (themeTransition === 'radial') {
    vars = radialRevealVars(origin, {
      width: window.innerWidth,
      height: window.innerHeight,
    });
  }

  for (const [name, value] of Object.entries(vars)) {
    root.style.setProperty(name, value);
  }
  root.setAttribute(REVEAL_ATTRIBUTE, themeTransition);

  const clear = () => {
    root.removeAttribute(REVEAL_ATTRIBUTE);
    for (const name of Object.keys(vars)) {
      root.style.removeProperty(name);
    }
  };

  try {
    document.startViewTransition(apply).finished.finally(clear);
  } catch {
    clear();
    apply();
  }
}
