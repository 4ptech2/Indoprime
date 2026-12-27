import { describe, expect, test } from 'vitest';
import { grams, gsm, megabytes, pieces, size, unbroken } from '../src/lib/format';

const NBSP = '\u00a0';
const plain = (text: string) => text.replaceAll(NBSP, ' ');

describe('sizes and weights in the brief’s notation', () => {
  test('a size uses a true multiplication sign and never breaks over two lines', () => {
    expect(size([70, 140])).toBe(`70${NBSP}×${NBSP}140${NBSP}cm`);
  });

  test('one weight is written once, a range with an en dash', () => {
    expect(plain(grams([500, 500]))).toBe('500 g');
    expect(plain(grams([565, 800]))).toBe('565–800 g');
    expect(gsm([480, 480])).toBe('480');
    expect(gsm([350, 495])).toBe('350–495');
  });

  test('ready-made text from the data keeps each size and unit together, and can still wrap between sizes', () => {
    expect(unbroken('65 × 130 to 75 × 150 cm')).toBe(
      `65${NBSP}×${NBSP}130 to 75${NBSP}×${NBSP}150${NBSP}cm`,
    );
    expect(unbroken('320–800 g')).toBe(`320–800${NBSP}g`);
    expect(unbroken('a good towel')).toBe('a good towel');
  });

  test('an address wraps between its parts, never inside one', () => {
    expect(unbroken('Plot No. 15/5, Sector 11, Koparkhairane, Maharashtra 400709, India')).toBe(
      `Plot${NBSP}No.${NBSP}15/5, Sector${NBSP}11, Koparkhairane, Maharashtra${NBSP}400709, India`,
    );
  });

  test('every second piece of a text is a range or a hyphenated word that must stay on one line', () => {
    expect(pieces('505–620 g, yarn-dyed stripe')).toEqual(['', '505–620', `${NBSP}g, `, 'yarn-dyed', ' stripe']);
    expect(pieces('500 g, stripe')).toEqual([`500${NBSP}g, stripe`]);
  });

  test('a file size is given in whole megabytes', () => {
    expect(plain(megabytes(3_094_555))).toBe('3 MB');
  });
});
