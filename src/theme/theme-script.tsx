'use client';

import { themeScript } from './script';

export function ThemeScript() {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
    >
      {themeScript}
    </script>
  );
}
