import { existsSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import borders from '../src/data/borders.json';
import company from '../src/data/company.json';
import picker from '../src/data/weight-picker.json';
import catalogue from '../src/data/products.json';

const rows = catalogue.types.flatMap((type) => type.items);
const to5 = (n: number) => Math.round(n / 5) * 5;
const unique = (list: string[]) => new Set(list).size === list.length;
const span = (pairs: number[][]) => {
  const all = pairs.flat();
  const [low, high] = [Math.min(...all), Math.max(...all)];
  return low === high ? `${low}` : `${low}–${high}`;
};

describe('products.json', () => {
  test('has nine types and 36 rows, each with its own id', () => {
    expect(catalogue.types).toHaveLength(9);
    expect(rows).toHaveLength(36);
    expect(unique(rows.map((row) => row.id))).toBe(true);
  });

  // Most rows start from the weight. The four face towels start from the GSM, with the weight
  // rounded to whole grams, so 42 g works back to 620 and not to the printed 625.
  test.each(rows.map((row) => [row.id, row] as const))('%s: GSM, weight, size and inches agree', (_, row) => {
    const [width, length] = row.cm as [number, number];
    const area = (width / 100) * (length / 100);
    const gsmFromWeight = row.weight_g.map((grams) => to5(grams / area));
    const weightFromGsm = row.gsm.map((gsm) => (gsm * area >= 200 ? to5(gsm * area) : Math.round(gsm * area)));
    expect([gsmFromWeight, weightFromGsm]).toSatisfy(
      ([gsm, weight]: number[][]) => String(gsm) === String(row.gsm) || String(weight) === String(row.weight_g),
    );
    expect(row.inches).toEqual(row.cm.map((cm) => Math.round((cm / 2.54) * 10) / 10));
  });

  test('has no towel above 800 g', () => {
    expect(Math.max(...rows.flatMap((row) => row.weight_g))).toBe(800);
  });

  test.each(catalogue.types.map((type) => [type.slug, type] as const))('%s: the summary matches its rows', (_, type) => {
    expect(type.gsm).toBe(span(type.items.map((row) => row.gsm)));
    expect(type.weight).toBe(`${span(type.items.map((row) => row.weight_g))} g`);
    const listed = type.sizes_cm.split(/ to | and /);
    const sizes = type.items.map((row) => row.cm.join(' × '));
    for (const size of listed) expect(sizes).toContain(size);
  });
});

describe('the other data files', () => {
  test('the weight picker names seven bath towels and one bath sheet that exist, from top to bottom', () => {
    const chosen = picker.towels.map((towel) => rows.find((row) => row.id === towel.id));
    expect(chosen.map((row) => row?.name)).toEqual([...Array(7).fill('Bath towel'), 'Bath sheet']);
    expect(picker.towels.map((towel) => towel.y)).toEqual(picker.towels.map((towel) => towel.y).sort((a, b) => a - b));
    expect(picker.towels.some((towel) => towel.id === picker.default)).toBe(true);
  });

  test('there are nine borders, each with a picture, and every border a towel uses is one of them', () => {
    expect(borders).toHaveLength(9);
    for (const border of borders) expect(existsSync(`src/assets/images/${border.image}`)).toBe(true);
    const ids = borders.map((border) => border.id);
    for (const id of rows.flatMap((row) => row.border_ids)) expect(ids).toContain(id);
  });

  test('the company details are the ones the brief lists', () => {
    expect(company.legalName).toBe('Indoprime Global Exports Pvt. Ltd.');
    expect(company.cin).toBe('U46909MH2025PTC450223');
    expect(company.registeredOffice.display.join(' ')).toBe(
      '23, Progressive Ambience, Plot No. 15/5, Sector 11, Koparkhairane, Navi Mumbai, Maharashtra 400709, India',
    );
    expect(company.phone.display).toBe('+91 98333 85579');
    expect(company.contact).toEqual({
      name: 'Laveena Belani',
      role: 'Member of the Board of Directors',
      email: 'laveena.belani@ipgexports.com',
    });
  });
});
