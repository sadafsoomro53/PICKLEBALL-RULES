import type { APIRoute } from 'astro';
import { getRulePages, getInfoPages } from '../lib/pages';
import { abs } from '../lib/schema';
import { SITE_NAME } from '../../site.config.mjs';

// llms.txt (llmstxt.org): a plain-text map of the site for AI assistants.
export const GET: APIRoute = async () => {
  const rules = (await getRulePages()).filter((p) => !p.data.draft);
  const info = await getInfoPages();
  const line = (p: { data: { metaTitle: string; url: string; metaDescription: string } }) =>
    `- [${p.data.metaTitle}](${abs(p.data.url)}): ${p.data.metaDescription}`;
  const body = `# ${SITE_NAME}

> Plain-English explanations of pickleball rules for US players, new learners and coaches, written in plain English and checked against the current USA Pickleball Official Rulebook.

Key facts: games are played to 11, win by 2 (side-out scoring); the serve is underhand and diagonal with one attempt; the two-bounce rule requires the serve and the return to bounce; you may not volley while touching the 7-foot non-volley zone (kitchen) or its line; a ball touching a line is in except a serve on the kitchen line.

Every page is also available as Markdown: request the page URL with "Accept: text/markdown", or open ${abs('/md/')}<page path>index.md (for example ${abs('/md/pickleball-rules/index.md')}).

## Rules guides
${rules.map(line).join('\n')}

## About
${info.map(line).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
