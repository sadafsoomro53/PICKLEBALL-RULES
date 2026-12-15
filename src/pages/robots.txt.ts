import type { APIRoute } from 'astro';
import { abs } from '../lib/schema';
import { STAGING } from '../../site.config.mjs';

// Search engines and AI search/answer crawlers are all welcome: this is
// public educational content and we want it cited.
const aiBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot'];

export const GET: APIRoute = () => {
  // Temporary copy: crawlers may read pages (so they see noindex) but get no sitemap.
  if (STAGING) return new Response('# Temporary copy of the site: every page is noindex.\nUser-agent: *\nAllow: /\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const body = [
    'User-agent: *',
    // Content Signals (contentsignals.org): how the content may be used.
    // Matches the crawler rules below, which welcome search and AI crawlers.
    'Content-Signal: search=yes, ai-input=yes, ai-train=yes',
    'Allow: /',
    'Disallow: /404/',
    '',
    ...aiBots.flatMap((b) => [`User-agent: ${b}`, 'Allow: /', '']),
    `Sitemap: ${abs('/sitemap.xml')}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
