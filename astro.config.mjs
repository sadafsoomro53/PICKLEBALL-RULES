import { defineConfig } from 'astro/config';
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
  prefetch: false,
  markdown: {
    processor: unified({
      remarkPlugins: [remarkHeadingId],
      rehypePlugins: [rehypeTableWrap],
      smartypants: true,
    }),
  },
});
