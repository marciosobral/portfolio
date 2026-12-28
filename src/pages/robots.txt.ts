import type { APIRoute } from 'astro';

import { localizedPathname } from '@/i18n/paths';
import { locales } from '@/i18n/routing';
import { absoluteUrl } from '@/lib/metadata';

export const GET: APIRoute = () => {
  const blocked = locales.map(
    (locale) => `Disallow: ${localizedPathname('/maintenance', locale)}`,
  );

  return new Response(
    `User-Agent: *
Allow: /
${blocked.join('\n')}

Sitemap: ${absoluteUrl('/sitemap.xml')}
`,
  );
};
