import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import { resume } from './src/config/social';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

if (process.env.VERCEL && !process.env.NEXT_PUBLIC_SITE_URL) {
  throw new Error(
    'NEXT_PUBLIC_SITE_URL is required on Vercel builds; without it canonical, hreflang and Open Graph URLs point to localhost.',
  );
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
      // Not blocked in robots.ts: a crawler that cannot open the PDF never reads the noindex.
      ...Object.values(resume).map((source) => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
      })),
    ];
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default withNextIntl(nextConfig);
