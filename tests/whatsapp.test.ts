import { describe, expect, test } from 'vitest';
import catalogue from '../src/data/products.json';
import { whatsappLink, whatsappText } from '../src/lib/whatsapp';

const ids = catalogue.types.flatMap((type) => type.items.map((row) => row.id));

describe('the WhatsApp message', () => {
  test('is the catalogue’s own greeting when no towel is chosen', () => {
    expect(whatsappText([])).toBe('Bath linen enquiry');
    expect(whatsappLink([])).toBe('https://wa.me/919833385579?text=Bath%20linen%20enquiry');
  });

  test('lists the chosen towels with their quantities, as in the brief', () => {
    const list = [
      { id: 'bath-72x145-500', quantity: '5,000' },
      { id: 'pool-90x180-700', quantity: '' },
    ];
    expect(whatsappText(list, 'both')).toBe(
      [
        'Bath linen enquiry',
        '- Bath towel, 72 × 145 cm, 480 GSM, 500 g, diamond border: 5,000',
        '- Pool towel, 90 × 180 cm, 430 GSM, 700 g, bold stripe',
        'I would like: a quotation and samples at cost',
        'Company:',
        'Country and port:',
      ].join('\n'),
    );
  });

  test('asks for a quotation unless told otherwise', () => {
    expect(whatsappText([{ id: ids[0]!, quantity: '' }])).toContain('I would like: a quotation\n');
  });

  test('names twelve towels and counts the rest', () => {
    const lines = whatsappText(ids.slice(0, 15).map((id) => ({ id, quantity: '' }))).split('\n');
    expect(lines.filter((line) => line.startsWith('- '))).toHaveLength(12);
    expect(lines[13]).toBe('and 3 more');
  });

  test('survives the trip through a link', () => {
    const list = [{ id: 'bath-72x145-500', quantity: '5,000 & more?' }];
    expect(new URL(whatsappLink(list)).searchParams.get('text')).toBe(whatsappText(list));
  });
});
