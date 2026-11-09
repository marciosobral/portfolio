'use client';

import { useMountLayoutEffect } from '@/hooks/use-mount-effect';

import { SYSTEM_DARK_QUERY, themeFamily } from './config';
import { applyMode, isMode, readStoredMode, systemMode } from './dom';

// The <head> script does not run when React renders the document on the client
// (the 404 arrives as an error shell), so the same attributes are ensured here.
export function ThemeSync() {
  useMountLayoutEffect(() => {
    const root = document.documentElement;
    if (!root.hasAttribute('data-theme')) {
      root.setAttribute('data-theme', themeFamily);
    }
    if (!isMode(root.getAttribute('data-mode'))) {
      applyMode(readStoredMode() ?? systemMode());
    }

    const query = window.matchMedia(SYSTEM_DARK_QUERY);
    const onChange = () => {
      if (readStoredMode() === null) applyMode(systemMode());
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  });

  return null;
}
