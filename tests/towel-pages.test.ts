import { describe, expect, test } from 'vitest';
import catalogue from '../src/data/products.json';
import { towelPages } from '../src/data/towel-pages';
import { bordersOf, facts, gsmLine } from '../src/lib/towel-facts';

const plain = (text: string) => text.replaceAll('\u00a0', ' ');
const type = (slug: string) => catalogue.types.find((one) => one.slug === slug)!;
const fact = (slug: string, label: string) => plain(facts(type(slug)).find((one) => one.label === label)?.value ?? '');

describe('the nine towel pages', () => {
  test('there is one for each type in the catalogue', () => {
    expect(Object.keys(towelPages).sort()).toEqual(catalogue.types.map((one) => one.slug).sort());
  });

  test.each(Object.entries(towelPages))('%s goes with two or three other towel pages', (slug, page) => {
    expect(page.goesWith.length).toBeGreaterThanOrEqual(2);
    expect(page.goesWith.length).toBeLessThanOrEqual(3);
    for (const other of page.goesWith) expect(Object.keys(towelPages)).toContain(other);
    expect(page.goesWith).not.toContain(slug);
  });

  // When the catalogue changes, this finds every text that still has an old number.
  test.each(Object.entries(towelPages))('%s: every number in its texts stands in its own rows', (slug, page) => {
    const rows = type(slug).items;
    const known = new Set(rows.flatMap((row) => [...row.cm, ...row.gsm, ...row.weight_g]).map(String));
    const text = [page.lead, page.note, page.title, page.description].join(' ');
    for (const [number] of text.matchAll(/\d+/g)) expect(known, `${number} in "${text}"`).toContain(number);
    const words = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
    // "Five sizes and weights from …": the lead counts the rows.
    const count = words.indexOf(page.lead.split(' ')[0]!.toLowerCase()) + 1;
    if (count) expect(count).toBe(rows.length);
  });
});

describe('the key facts', () => {
  test('come from the catalogue, then the four that are the same for every towel', () => {
    expect(facts(type('pool-towels')).map(({ label, value }) => [label, plain(value)])).toEqual([
      ['Sizes', '70 × 140 and 90 × 180 cm'],
      ['GSM', '370–510'],
      ['Piece weight', '500–800 g'],
      ['Design', 'Stripe, bordered stripe, bold stripe, even stripe or yarn-dyed stripe'],
      ['Colour', 'Matched to a Pantone number, subject to product specifications'],
      ['Production', 'Generally planned within 45–60 days'],
      ['Terms', 'FOB or CIF, in the currency you ask for'],
      ['Minimum order', 'On request. A standard minimum generally applies, with possible flexibility on regular products'],
    ]);
  });

  test('say "Size" where there is only one', () => {
    expect(fact('gym-towels', 'Size')).toBe('34 × 90 cm');
    expect(fact('bath-sheets', 'Size')).toBe('90 × 180 cm');
  });

  test('name each border once, in the order of the table, and leave the yarn out', () => {
    expect(fact('white-bath-towels', 'Border')).toBe('Fine-line crepe, three-line, rib, herringbone, diamond or borderless');
    expect(fact('hand-towels', 'Border')).toBe('Rib, three-line, cross, Greek key crepe or your choice');
    expect(fact('face-towels', 'Finish')).toBe('Plain hem');
    expect(fact('bathmats', 'Design')).toBe('Greek key or plain');
    expect(fact('gym-towels', 'Border')).toBe('Your choice');
    expect(fact('dark-salon-and-spa-towels', 'Border')).toBe('Rib');
  });
});

describe('the borders on each page', () => {
  test('are the ones its rows use, each once', () => {
    expect(bordersOf(type('white-bath-towels')).map((border) => border.id)).toEqual([
      'fine-line-crepe', 'three-line', 'rib', 'herringbone', 'diamond', 'borderless',
    ]);
    expect(bordersOf(type('coloured-towels')).map((border) => border.id)).toEqual(['three-line']);
    expect(bordersOf(type('pool-towels'))).toEqual([]);
  });
});

describe('the line below the table', () => {
  const end = 'Sizes and weights are nominal, and tolerances are confirmed with each order.';

  test('says how the GSM was worked out', () => {
    expect(gsmLine(type('pool-towels'))).toBe(`GSM is calculated from piece weight and size, to the nearest 5. ${end}`);
  });

  // The catalogue starts from the GSM there and rounds the weights (docs/OPEN-ITEMS.md, no. 12).
  test('turns round for the face towels, because their weights were worked out from the GSM', () => {
    expect(gsmLine(type('face-towels'))).toBe(`Piece weight is calculated from GSM and size, to the nearest gram. ${end}`);
    const turned = catalogue.types.filter((one) => gsmLine(one).startsWith('Piece weight'));
    expect(turned.map((one) => one.slug)).toEqual(['face-towels']);
  });
});
