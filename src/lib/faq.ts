/**
 * Pulls answered FAQs out of a page's Markdown body. A FAQ section is an H2
 * whose text contains "FAQ" or "Frequently asked"; each H3 below it is a
 * question and the text up to the next heading is its answer. Questions whose
 * answer is still empty (or only an HTML comment) are skipped, so FAQPage
 * schema always matches what is visible on the page.
 */
export interface Faq { question: string; answer: string }

const stripMd = (s: string) =>
  s
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export function extractFaqs(body: string | undefined): Faq[] {
  if (!body) return [];
  const lines = body.split(/\r?\n/);
  const faqs: Faq[] = [];
  let inFaq = false;
  let q: string | null = null;
  let buf: string[] = [];
  const flush = () => {
    if (q) {
      const answer = stripMd(buf.join('\n'));
      if (answer) faqs.push({ question: stripMd(q), answer });
    }
    q = null;
    buf = [];
  };
  for (const line of lines) {
    const h2 = line.match(/^##\s+(.*)$/);
    const h3 = line.match(/^###\s+(.*)$/);
    if (h2) {
      flush();
      inFaq = /faq|frequently asked/i.test(h2[1]);
      continue;
    }
    if (!inFaq) continue;
    if (h3) {
      flush();
      q = h3[1].replace(/\s*\{#[^}]+\}\s*$/, '');
      continue;
    }
    if (q) buf.push(line);
  }
  flush();
  return faqs;
}
