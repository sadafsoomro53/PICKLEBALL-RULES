import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE, AUTHOR } from '../../site.config.mjs';
import type { Faq } from './faq';

export const abs = (path: string) => new URL(path, SITE_URL + '/').href;
const ORG_ID = abs('/#organization');
const SITE_ID = abs('/#website');

export const organization = () => ({
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE_NAME,
  url: abs('/'),
  logo: { '@type': 'ImageObject', url: abs('/icon-512.webp'), width: 512, height: 512 },
});

export const website = () => ({
  '@type': 'WebSite',
  '@id': SITE_ID,
  name: SITE_NAME,
  url: abs('/'),
  inLanguage: 'en-US',
  publisher: { '@id': ORG_ID },
});

export const breadcrumbList = (items: { name: string; url: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    item: abs(it.url),
  })),
});

export const article = (o: {
  url: string; headline: string; description: string; image?: string;
  datePublished?: Date; dateModified?: Date; keywords?: string[]; about?: string; citation?: string[];
}) => ({
  '@type': 'Article',
  '@id': abs(o.url) + '#article',
  mainEntityOfPage: { '@type': 'WebPage', '@id': abs(o.url) },
  headline: o.headline,
  description: o.description,
  image: abs(o.image || DEFAULT_OG_IMAGE),
  inLanguage: 'en-US',
  datePublished: o.datePublished?.toISOString(),
  dateModified: (o.dateModified || o.datePublished)?.toISOString(),
  author: AUTHOR.name
    ? { '@type': 'Person', name: AUTHOR.name, url: abs(AUTHOR.url), description: AUTHOR.credentials || undefined }
    : { '@id': ORG_ID },
  publisher: { '@id': ORG_ID },
  isPartOf: { '@id': SITE_ID },
  citation: o.citation?.length ? o.citation : undefined,
  about: o.about ? { '@type': 'Thing', name: o.about } : undefined,
  keywords: o.keywords?.length ? o.keywords.join(', ') : undefined,
});

export const faqPage = (url: string, faqs: Faq[]) => ({
  '@type': 'FAQPage',
  '@id': abs(url) + '#faq',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
});

export const webPage = (o: { url: string; name: string; description: string; type?: string }) => ({
  '@type': o.type || 'WebPage',
  '@id': abs(o.url),
  url: abs(o.url),
  name: o.name,
  description: o.description,
  inLanguage: 'en-US',
  isPartOf: { '@id': SITE_ID },
});

export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
