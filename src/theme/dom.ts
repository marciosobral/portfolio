import {
  MODE_STORAGE_KEY,
  type Mode,
  modes,
  SYSTEM_DARK_QUERY,
} from './config';

export function isMode(value: unknown): value is Mode {
  return typeof value === 'string' && modes.some((mode) => mode === value);
}

export function readStoredMode(): Mode | null {
  try {
    const value = window.localStorage.getItem(MODE_STORAGE_KEY);
    return isMode(value) ? value : null;
  } catch {
    return null;
  }
}

export function storeMode(mode: Mode): void {
  try {
    window.localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Storage blocked: the choice still applies until the next page load.
  }
}

export function currentMode(): Mode {
  const value = document.documentElement.getAttribute('data-mode');
  return isMode(value) ? value : 'light';
}

export function applyMode(
  mode: Mode,
  root: HTMLElement = document.documentElement,
): void {
  root.setAttribute('data-mode', mode);
  root.style.colorScheme = mode;
}

export function systemMode(): Mode {
  return window.matchMedia(SYSTEM_DARK_QUERY).matches ? 'dark' : 'light';
}
