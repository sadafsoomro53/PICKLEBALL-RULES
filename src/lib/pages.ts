import { getCollection, type CollectionEntry } from 'astro:content';

export type RulePage = CollectionEntry<'rules'>;
export type InfoPage = CollectionEntry<'info'>;

export const PILLAR_URL = '/pickleball-rules/';

let cache: RulePage[] | null = null;
export async function getRulePages(): Promise<RulePage[]> {
  if (!cache) cache = (await getCollection('rules')).sort((a, b) => a.data.order - b.data.order);
  return cache;
}

export async function getInfoPages(): Promise<InfoPage[]> {
  return getCollection('info');
}

export async function byUrl(url: string) {
  return (await getRulePages()).find((p) => p.data.url === url);
}

export async function childrenOf(url: string) {
  return (await getRulePages()).filter((p) => p.data.parent === url);
}

export async function categories() {
  return (await getRulePages()).filter((p) => p.data.level === 2 && !p.data.resource);
}

export async function resources() {
  return (await getRulePages()).filter((p) => p.data.resource && !p.data.draft);
}

/** Ancestors from the home page down to (and including) the given page. */
export async function trail(page: RulePage): Promise<{ name: string; url: string }[]> {
  const chain: { name: string; url: string }[] = [];
  let cur: RulePage | undefined = page;
  while (cur) {
    chain.unshift({ name: cur.data.crumb, url: cur.data.url });
    cur = cur.data.parent ? await byUrl(cur.data.parent) : undefined;
  }
  return [{ name: 'Home', url: '/' }, ...chain];
}
