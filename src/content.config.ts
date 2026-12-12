import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pageSchema = z.object({
  url: z.string().regex(/^\/([a-z0-9-]+\/)*$/, 'URL must be lowercase, hyphenated, with a trailing slash'),
  title: z.string(), // H1
  metaTitle: z.string(),
  metaDescription: z.string(),
  crumb: z.string(), // short label for breadcrumbs and nav
  draft: z.boolean().default(false),
  datePublished: z.coerce.date().optional(),
  dateModified: z.coerce.date().optional(),
});

// Pillar (level 1), categories (level 2) and posts (level 3).
const rules = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/rules' }),
  schema: pageSchema.extend({
    level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    parent: z.string().optional(), // parent page URL
    order: z.number().default(0),
    mainKeyword: z.string(),
    supportingKeywords: z.array(z.string()).default([]),
    targetWords: z.string().optional(),
    resource: z.boolean().default(false), // glossary, etiquette, cheat sheet: not in the header nav
    printable: z.boolean().default(false), // shows a Print / Save as PDF button
    quickAnswer: z.string().optional(), // answer-first box under the H1
    sources: z.array(z.object({ name: z.string(), url: z.string().url() })).default([]),
  }),
});

// About, Contact, Privacy Policy, Terms.
const info = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/info' }),
  schema: pageSchema,
});

export const collections = { rules, info };
