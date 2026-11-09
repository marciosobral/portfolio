import { Montserrat, Playfair_Display } from 'next/font/google';
import localFont from 'next/font/local';

const montserrat = Montserrat({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-montserrat',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-playfair',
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

export const fontVariables = [
  montserrat.variable,
  playfair.variable,
  geistMono.variable,
].join(' ');
