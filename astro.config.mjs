import { defineConfig, fontProviders } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { SITE_URL } from './site.config.mjs';
import remarkHeadingId from './src/plugins/remark-heading-id.mjs';
import rehypeTableWrap from './src/plugins/rehype-table-wrap.mjs';

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // Inline the small stylesheet so no CSS request blocks first paint.
    inlineStylesheets: 'always',
  },
  compressHTML: true,
  // Self-hosted at build time, Latin subset only, with metric-matched
  // fallbacks so swapping fonts causes no layout shift.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Inter',
      cssVariable: '--font-body',
      weights: ['400 700'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'Plus Jakarta Sans',
      cssVariable: '--font-heading',
      weights: ['700 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
  prefetch: false,
  markdown: {
    processor: unified({
      remarkPlugins: [remarkHeadingId],
      rehypePlugins: [rehypeTableWrap],
      smartypants: true,
    }),
  },
});
