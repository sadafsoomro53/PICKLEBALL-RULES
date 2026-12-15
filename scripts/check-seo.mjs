// Post-build SEO checks for every page in dist/. Run: node scripts/check-seo.mjs
// Checks: lang, unique title/description (with lengths), one H1, canonical,
// robots, Open Graph, JSON-LD validity and types, breadcrumbs, internal links
// resolve, trailing slashes, images have alt/width/height, sitemap vs noindex.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STAGING } from '../site.config.mjs';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(DIST).filter((f) => f.endsWith('.html') && !f.endsWith('404.html'));
const urlOf = (f) => '/' + relative(DIST, f).split(sep).join('/').replace(/index\.html$/, '');
const pages = new Set(files.map(urlOf));
const sitemap = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const site = (sitemap.match(/<loc>(https?:\/\/[^/<]+)/) || [])[1];

const one = (html, re) => (html.match(re) || [])[1];
const decode = (s = '') => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const titles = new Map(), descs = new Map();
const problems = [], rows = [];
const linkGraph = {};

for (const f of files) {
  const url = urlOf(f);
  const html = readFileSync(f, 'utf8');
  const p = (m) => problems.push(`${url}: ${m}`);
  const title = decode(one(html, /<title>([^<]*)<\/title>/));
  const desc = decode(one(html, /<meta name="description" content="([^"]*)"/));
  const canonical = one(html, /<link rel="canonical" href="([^"]*)"/);
  const robots = one(html, /<meta name="robots" content="([^"]*)"/) || '';
  const noindex = robots.includes('noindex');
  if (!/<html lang="en-US"/.test(html)) p('missing lang="en-US"');
  if (!title) p('missing <title>');
  if (!desc) p('missing meta description');
  titles.set(title, [...(titles.get(title) || []), url]);
  descs.set(desc, [...(descs.get(desc) || []), url]);
  if (canonical !== site + url) p(`canonical ${canonical} != ${site + url}`);
  for (const prop of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type', 'og:locale', 'og:site_name'])
    if (!html.includes(`property="${prop}"`)) p(`missing ${prop}`);
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) p(`${h1s} H1 tags`);
  const types = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      for (const n of j['@graph'] || [j]) types.push(n['@type']);
    } catch (e) { p('invalid JSON-LD: ' + e.message); }
  }
  if (url !== '/' && !types.includes('BreadcrumbList')) p('no BreadcrumbList schema');
  if (url !== '/' && !html.includes('aria-label="Breadcrumb"')) p('no visible breadcrumbs');
  if (url.startsWith('/pickleball-rules/') && !types.includes('Article')) p('no Article schema');
  const hasFaqSection = /<h2[^>]*id="faq"/.test(html);
  const answered = hasFaqSection && /<h3[^>]*>[^<]*\?<\/h3>\s*<p>/.test(html);
  if (answered && !types.includes('FAQPage')) p('answered FAQ but no FAQPage schema');
  if (types.includes('FAQPage') && !answered) p('FAQPage schema without visible answers');
  const inSitemap = sitemap.includes(`<loc>${site + url}</loc>`);
  if (STAGING) { if (!robots.includes('noindex')) p('staging page is not noindex'); }
  else {
    if (noindex && inSitemap) p('noindex page is in sitemap');
    if (!noindex && !inSitemap) p('indexable page missing from sitemap');
  }
  // Links
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const internal = [...main.matchAll(/<a [^>]*href="(\/[^"#]*)(#[^"]*)?"/g)].map((m) => m[1]);
  linkGraph[url] = new Set(internal);
  for (const m of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) {
    const href = m[1];
    if (/\.(xml|txt|png|svg|ico|pdf)$/.test(href)) {
      if (!existsSync(join(DIST, href))) p(`broken file link: ${href}`);
      continue;
    }
    if (!href.endsWith('/')) p(`link without trailing slash: ${href}`);
    else if (!pages.has(href)) p(`broken internal link: ${href}`);
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="/.test(m[0])) p("img without alt attribute");
    if (!/width="\d+"/.test(m[0]) || !/height="\d+"/.test(m[0])) p('img without width/height');
    // Photos must be WebP (or AVIF); vector art stays SVG.
    const src = (m[0].match(/\bsrc="([^"]+)"/) || [])[1] || '';
    if (/\.(png|jpe?g|gif)(\?|$)/i.test(src)) p(`img should be WebP, not ${src}`);
  }
  for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!html.includes(`id="${m[1]}"`)) p(`broken anchor #${m[1]}`);
  rows.push({ url, index: noindex ? 'noindex' : 'index', title: title.length, desc: desc.length, schema: types.filter((t) => !['Organization', 'WebSite'].includes(t)).join('+'), kb: Math.round(html.length / 1024) });
}
for (const [t, u] of titles) if (u.length > 1) problems.push(`duplicate title "${t}" on ${u.join(', ')}`);
for (const [d, u] of descs) if (u.length > 1) problems.push(`duplicate description on ${u.join(', ')}`);

// Internal-link plan from the coverage workbook (exported to scripts/link-plan.json).
const planPath = new URL('./link-plan.json', import.meta.url);
if (existsSync(planPath)) {
  const plan = JSON.parse(readFileSync(planPath, 'utf8'));
  let ok = 0;
  for (const l of plan) {
    if (linkGraph[l.from]?.has(l.to)) ok++;
    else problems.push(`link plan: ${l.from} -> ${l.to} ("${l.anchor}") missing`);
  }
  console.log(`Link plan: ${ok}/${plan.length} required/suggested links present in page bodies.`);
}

console.table(rows);
console.log(problems.length ? `\n${problems.length} problem(s):\n- ` + problems.join('\n- ') : '\nAll checks passed.');
process.exitCode = problems.length ? 1 : 0;
