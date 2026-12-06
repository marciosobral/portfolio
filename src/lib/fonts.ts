import localFont from 'next/font/local';

// Self-hosted because the Google Fonts subsets leave out the link arrows (↗, ←).
const geist = localFont({
  src: './fonts/geist-variable.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-geist',
});

// Self-hosted because Turbopack ignores `adjustFontFallback: false` in next/font/google.
const geistMono = localFont({
  src: './fonts/geist-mono-latin.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-geist-mono',
  adjustFontFallback: false,
  fallback: [
    'ui-monospace',
    'SFMono-Regular',
    'Roboto Mono',
    'Menlo',
    'Monaco',
    'Liberation Mono',
    'DejaVu Sans Mono',
    'Courier New',
    'monospace',
  ],
});

export const fontVariables = [geist.variable, geistMono.variable].join(' ');
