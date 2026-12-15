import type { APIRoute } from 'astro';
import { getRulePages, getInfoPages } from '../../lib/pages';
import { abs } from '../../lib/schema';
import { SITE_NAME, SITE_TAGLINE } from '../../../site.config.mjs';

// Markdown copy of every page, for AI agents (smaller than the HTML).
// Served at /md/<page path>index.md; .htaccess also returns it for a page URL
// when the request sends "Accept: text/markdown".

const toMarkdown = (body = '') =>
  body
    .replace(/<!--[\s\S]*?-->/g, '')
    // <figure><img alt="..." src="..."> ... </figure>  ->  ![alt](src)
    .replace(/<figure[\s\S]*?<img[^>]*?src="([^"]+)"[^>]*?alt="([^"]*)"[\s\S]*?<\/figure>/g, (_m, src, alt) => `![${alt}](${abs(src)})`)
    .replace(/<figure[\s\S]*?<img[^>]*?alt="([^"]*)"[^>]*?src="([^"]+)"[\s\S]*?<\/figure>/g, (_m, alt, src) => `![${alt}](${abs(src)})`)
    .replace(/\s*\{#[A-Za-z0-9_-]+\}(?=\s*$)/gm, '')
    .replace(/\]\((\/[^)\s]*)\)/g, (_m, href) => `](${abs(href)})`)
    .replace(/\n{3,}/g, '\n\n')
    .trim();

const doc = (title: string, url: string, description: string, body: string) =>
  `---\ntitle: ${JSON.stringify(title)}\nurl: ${abs(url)}\ndescription: ${JSON.stringify(description)}\n---\n\n# ${title}\n\n${body}\n`;

export async function getStaticPaths() {
  const rules = (await getRulePages()).filter((p) => !p.data.draft);
  const info = await getInfoPages();
  const pages = [...rules, ...info].map((p) => ({
    params: { path: `${p.data.url.replace(/^\//, '')}index.md` },
    props: { text: doc(p.data.title, p.data.url, p.data.metaDescription, toMarkdown(p.body)) },
  }));
  const list = rules.map((p) => `- [${p.data.title}](${abs(p.data.url)}): ${p.data.metaDescription}`).join('\n');
  const home = doc(SITE_NAME, '/', SITE_TAGLINE, `${SITE_TAGLINE}\n\n## Rules guides\n\n${list}\n\nEvery page is also available as Markdown at ${abs('/md/')}<page path>index.md.`);
  return [{ params: { path: 'index.md' }, props: { text: home } }, ...pages];
}

export const GET: APIRoute = ({ props }) =>
  new Response(props.text as string, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
