import { describe, expect, test } from 'vitest';
import catalogue from '../src/data/products.json';
import { ERRORS, problems, type Enquiry } from '../src/lib/enquiry';
import { emailLink, enquiryText, rows, whatsappEnquiryLink } from '../src/lib/enquiry-text';

const ids = catalogue.types.flatMap((type) => type.items.map((item) => item.id));
const plain = (text: string) => text.replaceAll('\u00a0', ' ');

const empty: Enquiry = {
  wants: 'quotation', items: [], message: '', name: '', company: '', email: '', country: '', phone: '',
  colour: '', branding: '', packing: '', port: '', delivery: '', currency: '', terms: '',
};
const good: Enquiry = {
  ...empty,
  wants: 'both',
  items: [
    { id: 'bath-72x145-500', quantity: '5,000' },
    { id: 'pool-90x180-700', quantity: '' },
  ],
  message: 'For three hotels.\nWe need them in March.',
  name: 'Ana Test', company: 'Example Linen Ltd', email: 'ana@example.com', country: 'United Kingdom', port: 'Felixstowe', terms: 'CIF',
};

describe('what is still missing', () => {
  test('an empty form needs five things, in the order of the form', () => {
    expect(problems(empty)).toEqual(['message', 'name', 'company', 'email', 'country']);
  });

  test('a complete enquiry needs nothing', () => expect(problems(good)).toEqual([]));

  test('a towel is enough without a message, and a message without a towel', () => {
    expect(problems({ ...good, message: '' })).toEqual([]);
    expect(problems({ ...good, items: [] })).toEqual([]);
    expect(problems({ ...good, items: [], message: ' ' })).toEqual(['message']);
  });

  test.each(['ana', 'ana@', 'ana@example', '@example.com', 'ana test@example.com', 'ana@example.c'])('"%s" is not an email address', (email) => {
    expect(problems({ ...good, email })).toEqual(['email']);
  });

  test.each(['ana@example.com', 'ana.maria+towels@mail.example.co.uk', ' ana@example.com '])('"%s" is one', (email) => {
    expect(problems({ ...good, email })).toEqual([]);
  });

  test('each has its own words from the brief', () => {
    expect(ERRORS).toEqual({
      name: 'Enter your name.',
      company: 'Enter your company.',
      email: 'Enter an email address we can reply to.',
      country: 'Enter your country.',
      message: 'Choose a towel, or tell us what you need.',
    });
  });
});

describe('the enquiry as text', () => {
  test('follows the message in the brief, then gives everything else that was filled in', () => {
    expect(plain(enquiryText(good))).toBe(
      [
        'Bath linen enquiry',
        '- Bath towel, 72 × 145 cm, 480 GSM, 500 g, diamond border: 5,000',
        '- Pool towel, 90 × 180 cm, 430 GSM, 700 g, bold stripe',
        'I would like: a quotation and samples at cost',
        'Company: Example Linen Ltd',
        'Country and port: United Kingdom, Felixstowe',
        'Name: Ana Test',
        'Email: ana@example.com',
        'Terms: CIF',
        '',
        'For three hotels.',
        'We need them in March.',
      ].join('\n'),
    );
  });

  test('leaves out what was not filled in', () => {
    expect(enquiryText({ ...empty, message: 'Gym towels, please.', name: 'Ana Test', company: 'Example', email: 'ana@example.com', country: 'Malta' })).toBe(
      ['Bath linen enquiry', 'I would like: a quotation', 'Company: Example', 'Country and port: Malta', 'Name: Ana Test', 'Email: ana@example.com', '', 'Gym towels, please.'].join('\n'),
    );
  });

  test('names all towels when there is room for them', () => {
    const items = ids.slice(0, 20).map((id) => ({ id, quantity: '' }));
    expect(enquiryText({ ...good, items }).match(/^- /gm)).toHaveLength(20);
  });
});

describe('the two links', () => {
  const textOf = (link: string) => new URL(link).searchParams.get('text')!;
  const bodyOf = (link: string) => decodeURIComponent(link.match(/[?&]body=([^&]*)/)![1]!).replaceAll('\r\n', '\n');
  const subjectOf = (link: string) => decodeURIComponent(link.match(/[?&]subject=([^&]*)/)![1]!);

  test('carry the same text', () => {
    const whatsapp = whatsappEnquiryLink(good);
    const email = emailLink(good);
    expect(whatsapp.href).toMatch(/^https:\/\/wa\.me\/919833385579\?text=/);
    expect(email.href).toMatch(/^mailto:laveena\.belani@ipgexports\.com\?subject=/);
    expect(textOf(whatsapp.href)).toBe(enquiryText(good));
    expect(bodyOf(email.href)).toBe(enquiryText(good));
    expect(subjectOf(email.href)).toBe('Bath linen enquiry: Example Linen Ltd, United Kingdom');
    expect([whatsapp.shortened, email.shortened]).toEqual([false, false]);
  });

  test('the subject stays short when the form is empty', () => {
    expect(subjectOf(emailLink(empty).href)).toBe('Bath linen enquiry');
  });

  test('after twelve towels they count the rest, as in the brief', () => {
    const items = ids.slice(0, 15).map((id) => ({ id, quantity: '' }));
    const link = whatsappEnquiryLink({ ...good, items });
    expect(textOf(link.href).match(/^- /gm)).toHaveLength(12);
    expect(textOf(link.href)).toContain('\nand 3 more\n');
    expect(link.shortened).toBe(true);
  });

  test('a very long text is cut where the mail program would refuse it, and says so', () => {
    const link = emailLink({ ...good, message: 'We need towels for our hotels. '.repeat(90) });
    expect(link.href.length).toBeLessThanOrEqual(1900);
    expect(bodyOf(link.href)).toContain('Email: ana@example.com');
    expect(bodyOf(link.href).endsWith('…')).toBe(true);
    expect(link.shortened).toBe(true);
  });

  test('letters outside English and signs like & survive the trip', () => {
    const enquiry = { ...good, company: 'Müller & Söhne 50% ?', message: 'مناشف' };
    expect(textOf(whatsappEnquiryLink(enquiry).href)).toBe(enquiryText(enquiry));
    expect(bodyOf(emailLink(enquiry).href)).toBe(enquiryText(enquiry));
  });

  test('cutting never splits a letter in two', () => {
    const link = emailLink({ ...good, message: '🏨'.repeat(900) });
    expect(() => bodyOf(link.href)).not.toThrow();
    expect(bodyOf(link.href)).not.toContain('\uFFFD');
  });
});

describe('the summary after sending', () => {
  test('lists what was filled in, with the towels', () => {
    expect(rows(good).map(([label]) => label)).toEqual(['You asked for', 'Towels', 'Message', 'Name', 'Company', 'Email', 'Country', 'Destination port', 'Terms']);
    const [, towels] = rows(good).find(([label]) => label === 'Towels')!;
    expect(plain(towels)).toBe('Bath towel, 72 × 145 cm, 480 GSM, 500 g, diamond border: 5,000\nPool towel, 90 × 180 cm, 430 GSM, 700 g, bold stripe');
  });
});
