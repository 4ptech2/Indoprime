import { beforeEach, describe, expect, test, vi } from 'vitest';
import { add, chosen, clean, clear, onChange, remove, setQuantity, spoken } from '../src/lib/enquiry-list';
import { blockStorage, FakeStorage, useStorage } from './support/storage';

const KEY = 'indoprime-enquiry-v1';
const DIAMOND = 'bath-72x145-500';
const POOL = 'pool-90x180-700';
const plain = (text: string) => text.replaceAll('\u00a0', ' ');

let storage: FakeStorage;
beforeEach(() => {
  storage = new FakeStorage();
  useStorage(storage);
});

describe('the enquiry list', () => {
  test('is empty for a new visitor', () => {
    expect(chosen()).toEqual([]);
  });

  test('saves an added towel in the browser, in the agreed form', () => {
    add(DIAMOND);
    expect(JSON.parse(storage.getItem(KEY)!)).toEqual([{ id: DIAMOND, quantity: '' }]);
  });

  test('keeps the order in which towels were added, and each towel once', () => {
    add(POOL);
    add(DIAMOND);
    add(POOL);
    expect(chosen().map((towel) => towel.id)).toEqual([POOL, DIAMOND]);
  });

  test('removes a towel and leaves the others', () => {
    add(POOL);
    add(DIAMOND);
    remove(POOL);
    expect(chosen().map((towel) => towel.id)).toEqual([DIAMOND]);
  });

  test('does not add a towel that is not in the catalogue', () => {
    add('bath-90x200-1200');
    expect(chosen()).toEqual([]);
  });

  test('keeps the quantity a buyer types, and leaves the other towels alone', () => {
    add(POOL);
    add(DIAMOND);
    setQuantity(DIAMOND, '5,000');
    expect(chosen()).toEqual([
      { id: POOL, quantity: '' },
      { id: DIAMOND, quantity: '5,000' },
    ]);
  });

  test('does not add a towel by giving it a quantity', () => {
    setQuantity(DIAMOND, '5,000');
    expect(chosen()).toEqual([]);
  });

  test('is empty again after the enquiry was sent', () => {
    add(POOL);
    add(DIAMOND);
    clear();
    expect(chosen()).toEqual([]);
  });

  test('reads a quantity that was saved earlier', () => {
    storage.setItem(KEY, JSON.stringify([{ id: DIAMOND, quantity: '5,000' }]));
    expect(chosen()).toEqual([{ id: DIAMOND, quantity: '5,000' }]);
  });

  test.each([
    ['broken text', '{not json'],
    ['a list that is not a list', '{"id":"bath-72x145-500"}'],
    ['empty entries', '[null, 3, "x", {}]'],
    ['a towel that has left the catalogue', '[{"id":"old-towel","quantity":""}]'],
  ])('treats %s as an empty list', (_, saved) => {
    storage.setItem(KEY, saved);
    expect(chosen()).toEqual([]);
  });

  test('stops at 40 towels', () => {
    const ids = Array.from({ length: 50 }, (_, n) => `towel-${n}`);
    const saved = ids.map((id) => ({ id, quantity: '' }));
    expect(clean(saved, new Set(ids))).toHaveLength(40);
  });

  test('tells the page when something changes', () => {
    const listener = vi.fn();
    const stop = onChange(listener);
    add(DIAMOND);
    remove(DIAMOND);
    stop();
    add(POOL);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  test('still works on the open page when the browser blocks storage', () => {
    blockStorage();
    expect(chosen()).toEqual([]);
    add(DIAMOND);
    expect(chosen().map((towel) => towel.id)).toEqual([DIAMOND]);
    remove(DIAMOND);
    expect(chosen()).toEqual([]);
  });
});

describe('when the browser can read but not save', () => {
  test('the towel still stays in the list on the open page', () => {
    storage.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    add(DIAMOND);
    expect(chosen().map((towel) => towel.id)).toEqual([DIAMOND]);
  });
});

describe('what a screen reader says', () => {
  test('after adding the second towel', () => {
    add(POOL);
    add(DIAMOND);
    expect(plain(spoken(DIAMOND, 'added'))).toBe('Bath towel, 72 × 145 cm, 500 g, added. 2 towels in your enquiry.');
  });

  test('after adding the first towel', () => {
    add(DIAMOND);
    expect(plain(spoken(DIAMOND, 'added'))).toBe('Bath towel, 72 × 145 cm, 500 g, added. 1 towel in your enquiry.');
  });

  test('after removing the last towel', () => {
    add(DIAMOND);
    remove(DIAMOND);
    expect(plain(spoken(DIAMOND, 'removed'))).toBe('Bath towel, 72 × 145 cm, 500 g, removed. No towels in your enquiry.');
  });
});
