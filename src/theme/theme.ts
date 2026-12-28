import { SYSTEM_DARK_QUERY, themeFamily } from './config';
import {
  applyMode,
  currentMode,
  readStoredMode,
  storeMode,
  systemMode,
} from './dom';
import type { TransitionOrigin } from './radial-reveal';
import { runThemeTransition } from './transitions';

function transitionOrigin(
  event: MouseEvent,
  button: Element,
): TransitionOrigin {
  // Keyboard activation reports (0, 0); start the reveal from the button instead.
  if (event.detail === 0) {
    const rect = button.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }
  return { x: event.clientX, y: event.clientY };
}

// The next page comes without the attributes that the <head> script set on this one.
export function carryTheme(nextRoot: HTMLElement): void {
  nextRoot.setAttribute('data-theme', themeFamily);
  applyMode(currentMode(), nextRoot);
}

export function watchTheme(): void {
  window.matchMedia(SYSTEM_DARK_QUERY).addEventListener('change', () => {
    if (readStoredMode() === null) applyMode(systemMode());
  });

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-theme-toggle]');
    if (!button) return;
    const next = currentMode() === 'dark' ? 'light' : 'dark';
    storeMode(next);
    runThemeTransition(() => applyMode(next), transitionOrigin(event, button));
  });
}
