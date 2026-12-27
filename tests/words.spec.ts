import { expect, test } from '@playwright/test';
import catalogue from '../src/data/products.json' with { type: 'json' };
import { NOWHERE, pages, plain } from './support/site';

// docs/BRIEF.md, section 14, check 2
const banned = [
  'manufactur', 'factory', 'our mill', 'our looms', 'oeko', 'gots', 'organic', 'better cotton', 'iso 9001', 'sedex',
  'bsci', 'certified', 'egyptian', 'eco-', 'sustainab', 'world-class', 'finest', 'leading', 'trusted by', 'free sample',
  'per dozen', 'lb/doz', 'our collection',
];
const rows = catalogue.types.flatMap((type) => type.items);

test('there is at least one page to check', () => expect(pages).toContain('/'));

for (const address of [...pages, NOWHERE]) {
  test(`${address} says only what the brief allows`, async ({ page, request }) => {
    const html = (await (await request.get(address)).text()).toLowerCase();
    // Links to an address and hidden texts count too, so this looks at the whole file.
    expect(banned.filter((word) => html.replaceAll('line-height', '').includes(word))).toEqual([]);

    await page.goto(address);
    const text = plain(await page.locator('body').innerText());
    const praise = text.replaceAll('Premium hotel bath towel', '').replaceAll('Luxury hotel bath towel', '')
      .replaceAll('100% premium cotton, high specification', '');
    expect(praise).not.toMatch(/premium|luxury/i);
    expect(text, 'no em dashes or exclamation marks').not.toMatch(/[—!]/);
    expect(text, 'no leftovers').not.toMatch(/\bTODO\b|lorem|placeholder|[[\]]|undefined|NaN|null/i);
  });

  test(`${address} shows no size, GSM or weight that is not in the catalogue`, async ({ page }) => {
    await page.goto(address);
    // "2/20 × 12s" is a yarn, not a size.
    const yarns = rows.map((row) => plain(row.detail)).filter((detail) => /\d/.test(detail));
    const text = yarns.reduce((rest, yarn) => rest.replaceAll(yarn, ''), plain((await page.locator('body').textContent()) ?? ''));
    const sizes = new Set(rows.flatMap((row) => [row.cm.join(' × '), row.inches.map((n) => n.toFixed(1)).join(' × ')]));
    const weights = new Set(rows.flatMap((row) => row.weight_g));
    const densities = new Set(rows.flatMap((row) => row.gsm));

    const shownSizes = [...text.matchAll(/\d+(?:\.\d+)? × \d+(?:\.\d+)?/g)].map(([size]) => size);
    const numbers = (pattern: RegExp) => [...text.matchAll(pattern)].flatMap(([, low, high]) => [low, high]).filter(Boolean).map(Number);
    const shownWeights = numbers(/(\d+)(?: ?(?:–|to) ?(\d+))? g\b/g);
    const shownDensities = numbers(/(\d+)(?: ?(?:–|to) ?(\d+))? GSM/g);

    expect(shownSizes.filter((size) => !sizes.has(size))).toEqual([]);
    expect(shownWeights.filter((weight) => !weights.has(weight) || weight > 800)).toEqual([]);
    expect(shownDensities.filter((gsm) => !densities.has(gsm))).toEqual([]);
    if (address === '/') {
      expect(shownSizes.length).toBeGreaterThan(8);
      expect(shownWeights.length).toBeGreaterThan(16);
    }
  });
}
