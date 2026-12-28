import type { APIRoute } from 'astro';

import { buildSitemap } from '@/lib/sitemap';

export const GET: APIRoute = () => {
  const entries = buildSitemap().map(
    ({ url, changeFrequency, priority }) => `<url>
<loc>${url}</loc>
<changefreq>${changeFrequency}</changefreq>
<priority>${priority}</priority>
</url>`,
  );

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`,
    { headers: { 'content-type': 'application/xml' } },
  );
};
