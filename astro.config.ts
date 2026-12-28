import tailwindcss from '@tailwindcss/vite';
import { defineConfig, fontProviders } from 'astro/config';

import { site } from './src/config/site';

export default defineConfig({
  site: site.url,
  trailingSlash: 'never',
  // Styles go in the page because WebKit can run the script before a linked stylesheet arrives, and the band would measure nothing.
  build: { format: 'file', inlineStylesheets: 'always' },
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
  vite: { plugins: [tailwindcss()] },
  // Self-hosted because the Google Fonts subsets leave out the link arrows (↗, ←).
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Geist',
      cssVariable: '--font-geist',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/lib/fonts/geist-variable.woff2'],
            weight: '100 900',
            style: 'normal',
            display: 'swap',
          },
        ],
      },
    },
  ],
});
