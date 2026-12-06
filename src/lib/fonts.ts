import localFont from 'next/font/local';

// Self-hosted because the Google Fonts subsets leave out the link arrows (↗, ←).
const geist = localFont({
  src: './fonts/geist-variable.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-geist',
});

export const fontVariables = geist.variable;
