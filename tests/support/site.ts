import { existsSync, readdirSync } from 'node:fs';
import type { Page } from '@playwright/test';
import catalogue from '../../src/data/products.json' with { type: 'json' };

/** Every address in the site map (docs/BRIEF.md, section 5). */
export const siteMap = [
  '/',
  '/towels/',
  ...catalogue.types.map((type) => `/towels/${type.slug}/`),
  '/borders/',
  '/made-to-order/',
  '/importing/',
  '/catalogue/',
  '/about/',
  '/enquiry/',
  '/privacy/',
];

/** The pages that have been built so far, read from the finished site. */
export const pages: string[] = existsSync('dist')
  ? readdirSync('dist', { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('index.html'))
      .map((file) => `/${file.replaceAll('\\', '/').replace(/index\.html$/, '')}`)
  : [];

/** An address that doesn't exist. It shows the not-found page, which has to be as good as the others. */
export const NOWHERE = '/no-such-page/';

export const PHONE = { width: 390, height: 844 };
export const WIDE = { width: 1440, height: 900 };

/** Text as a reader sees it: one kind of space, no line breaks. */
export const plain = (text: string) => text.replace(/\s+/g, ' ').trim();

/** Scrolls through the page so that every picture gets the chance to load. */
export async function seeEverything(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.8) {
      scrollTo({ top: y, behavior: 'instant' });
      await new Promise((done) => setTimeout(done, 60));
    }
    // Pictures further along the border band only load when somebody scrolls there.
    const shown = [...document.images].filter((img) => img.offsetParent && img.getBoundingClientRect().left < innerWidth);
    await Promise.all(shown.map((img) => img.decode().catch(() => undefined)));
    scrollTo({ top: 0, behavior: 'instant' });
  });
}

/** Runs in the page: which numbers, parts of the address and hyphenated words are cut over two lines? */
function cutInTwo() {
  const whole = /\p{L}+(?:-\p{L}+)+|\d+–\d+|\d+(?:\.\d+)? (?:GSM|g|cm|in|days|MB)\b|Plot No\. [\d/]+|Sector \d+|Maharashtra \d+|\+91 [\d ]+/gu;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const cut: string[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (!node.parentElement!.checkVisibility()) continue;
    for (const { 0: text, index } of node.data.matchAll(whole)) {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + text.length);
      if (new Set([...range.getClientRects()].filter(({ width }) => width > 0.5).map(({ top }) => Math.round(top))).size > 1) cut.push(text);
    }
  }
  return cut;
}

/** The same at seven widths, from a computer to a small phone. */
export async function cutAnywhere(page: Page) {
  const cut = new Set<string>();
  for (const width of [1440, 1280, 1024, 820, 412, 390, 360]) {
    await page.setViewportSize({ width, height: 900 });
    for (const text of await page.evaluate(cutInTwo)) cut.add(`${text} at ${width} px`);
  }
  return [...cut];
}
