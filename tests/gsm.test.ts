import { describe, expect, test } from 'vitest';
import catalogue from '../src/data/products.json';
import { check, gramsOf, gsmOf, toNumber } from '../src/lib/gsm';

const plain = (text = '') => text.replaceAll('\u00a0', ' ');

describe('the GSM check', () => {
  // docs/BRIEF.md, section 8.5
  test.each([
    [72, 145, 500, 480],
    [70, 140, 400, 410],
    [90, 180, 800, 495],
    [34, 90, 116, 380],
  ])('%i × %i cm at %i g is %i GSM', (width, length, grams, gsm) => {
    expect(gsmOf(width, length, grams)).toBe(gsm);
  });

  test.each([
    [75, 150, 450, 505],
    [26, 26, 400, 27],
  ])('%i × %i cm at %i GSM weighs %i g', (width, length, gsm, grams) => {
    expect(gramsOf(width, length, gsm)).toBe(grams);
  });

  test('agrees with every row of the catalogue, one way or the other', () => {
    for (const row of catalogue.types.flatMap((type) => type.items)) {
      const [width, length] = row.cm as [number, number];
      const there = row.weight_g.map((grams) => gsmOf(width, length, grams));
      const back = row.gsm.map((gsm) => gramsOf(width, length, gsm));
      expect(String(there) === String(row.gsm) || String(back) === String(row.weight_g), row.id).toBe(true);
    }
  });

  test('rounds a weight to 5 g from 200 g up, and to the gram below that', () => {
    expect(gramsOf(100, 100, 203)).toBe(205);
    expect(gramsOf(100, 100, 197)).toBe(197);
  });
});

describe('numbers as people type them', () => {
  test.each([
    ['72', 72],
    [' 72.5 ', 72.5],
    ['72,5', 72.5],
    ['1,000', 1000],
    ['', NaN],
    ['abc', NaN],
    ['-5', NaN],
    ['7 2', NaN],
  ])('"%s" is read as %d', (typed, number) => {
    expect(toNumber(typed)).toBe(number);
  });
});

describe('what the panel says', () => {
  test('finds the GSM, and repeats what it was worked out from', () => {
    const answer = check('gsm', '72', '145', '500');
    expect(plain(answer.figure)).toBe('480 GSM');
    expect(plain(answer.basis)).toBe('72 × 145 cm, 500 g');
    expect(answer.note).toBeUndefined();
  });

  test('finds the piece weight', () => {
    const answer = check('weight', '75', '150', '450');
    expect(plain(answer.figure)).toBe('505 g');
    expect(plain(answer.basis)).toBe('75 × 150 cm, 450 GSM');
  });

  test('says when the towel is heavier than any of ours, in both directions', () => {
    expect(plain(check('gsm', '90', '180', '801').note)).toBe('Our heaviest towel is 800 g.');
    expect(plain(check('weight', '90', '180', '600').note)).toBe('Our heaviest towel is 800 g.');
    expect(check('gsm', '90', '180', '800').note).toBeUndefined();
  });

  test.each([
    ['19', '140'], ['70', '201'], ['', '140'], ['70', 'x'],
  ])('asks for a size from 20 to 200 cm when it gets %s and %s', (width, length) => {
    const answer = check('gsm', width, length, '400');
    expect(answer.figure).toBeUndefined();
    expect(plain(answer.problem)).toBe('Enter a width and a length from 20 to 200 cm.');
  });

  test('names the fields that need another number', () => {
    expect(check('gsm', '19', '140', '400').wrong).toEqual(['width']);
    expect(check('gsm', '19', '', '').wrong).toEqual(['width', 'length']);
    expect(check('gsm', '70', '140', '').wrong).toEqual(['given']);
    expect(check('gsm', '70', '140', '400').wrong).toEqual([]);
  });

  test('accepts the smallest and the largest size', () => {
    expect(check('gsm', '20', '200', '200').figure).toBeDefined();
  });

  test('asks for the third number when it is missing', () => {
    expect(check('gsm', '70', '140', '').problem).toBe('Enter a piece weight in grams.');
    expect(check('weight', '70', '140', '0').problem).toBe('Enter a GSM figure.');
  });
});
