import type { MetadataRoute } from 'next';

import { site } from '@/config/site';
import { getCatalog } from '@/i18n/messages';
import { themeColors } from '@/theme/config';

export default function manifest(): MetadataRoute.Manifest {
  const { title, description } = getCatalog('en-US').metadata.home;

  return {
    name: title,
    short_name: site.author,
    description,
    start_url: '/',
    scope: '/',
    lang: 'en-US',
    display: 'standalone',
    theme_color: themeColors.light,
    background_color: themeColors.light,
    icons: [
      {
        src: '/web-app-manifest-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/web-app-manifest-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
