import type { APIRoute } from 'astro';
import { getRulePages, getInfoPages } from '../lib/pages';
import { abs } from '../lib/schema';

// Drafts are left out until they are published (draft: false).
export const GET: APIRoute = async () => {
  const rules = (await getRulePages()).filter((p) => !p.data.draft);
  const info = (await getInfoPages()).filter((p) => !p.data.draft);
  const day = (d?: Date) => d?.toISOString().slice(0, 10);
  const newest = rules.map((p) => p.data.dateModified || p.data.datePublished).filter(Boolean).sort().at(-1) as Date | undefined;
  const urls = [
    { loc: abs('/'), lastmod: day(newest) },
    ...rules.map((p) => ({ loc: abs(p.data.url), lastmod: day(p.data.dateModified || p.data.datePublished) })),
    ...info.map((p) => ({ loc: abs(p.data.url), lastmod: day(p.data.dateModified || p.data.datePublished) })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
