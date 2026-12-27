import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import worker from '../worker/index';
import { DOWN, startStandIns } from './support/stand-ins';

// docs/BRIEF.md, Appendix A: every case of its table, and a few more.
const SITE = 'https://www.ipgexports.com';
const good = {
  wants: 'both',
  items: [
    { id: 'bath-72x145-500', quantity: '5,000' },
    { id: 'pool-90x180-700', quantity: '' },
  ],
  message: 'For three hotels.\nWe need them in March.',
  name: 'Ana Test', company: 'Example Linen Ltd', email: 'ana@example.com', country: 'United Kingdom',
  phone: '', port: 'Felixstowe', terms: 'CIF', colour: '', branding: '', packing: '', delivery: '', currency: '',
  website: '', token: 'good-token',
};

let services: Awaited<ReturnType<typeof startStandIns>>;
let env: Parameters<typeof worker.fetch>[1];
beforeAll(async () => void (services = await startStandIns()));
afterAll(() => services.stop());
beforeEach(() => {
  services.emails.length = 0;
  services.checks.length = 0;
  env = {
    ASSETS: { fetch: async () => new Response('a page') },
    ENQUIRY_TO: 'laveena.belani@ipgexports.com',
    ENQUIRY_FROM: 'Indoprime website <enquiry@send.ipgexports.com>',
    RESEND_API_KEY: 'test-email-key',
    TURNSTILE_SECRET_KEY: 'test-spam-key',
    RESEND_URL: services.emailUrl,
    TURNSTILE_URL: services.spamCheckUrl,
  };
});

async function send(body: unknown, { origin = SITE, method = 'POST', path = '/api/enquiry/' } = {}) {
  const request = new Request(SITE + path, {
    method,
    headers: { Origin: origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.7' },
    body: method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const answer = await worker.fetch(request, env);
  return { status: answer.status, body: (await answer.json()) as Record<string, unknown>, headers: answer.headers };
}

describe('the enquiry handler', () => {
  test('a good enquiry sends one email to Laveena, with the buyer as the reply address', async () => {
    const { status, body, headers } = await send(good);
    expect([status, body]).toEqual([200, { ok: true }]);
    expect(headers.get('Cache-Control')).toBe('no-store');
    expect(services.emails).toHaveLength(1);
    const [email] = services.emails;
    expect(email).toMatchObject({
      from: 'Indoprime website <enquiry@send.ipgexports.com>',
      to: ['laveena.belani@ipgexports.com'],
      reply_to: 'ana@example.com',
      subject: 'Website enquiry: Example Linen Ltd, United Kingdom',
    });
    expect(email!.text.replaceAll('\u00a0', ' ')).toBe(
      [
        'Would like: a quotation and samples at cost', 'Name: Ana Test', 'Company: Example Linen Ltd', 'Email: ana@example.com',
        'Country: United Kingdom', 'Destination port: Felixstowe', 'Terms: CIF', '',
        'Towels:', '- Bath towel, 72 × 145 cm, 480 GSM, 500 g, diamond border, quantity 5,000', '- Pool towel, 90 × 180 cm, 430 GSM, 700 g, bold stripe', '',
        'Message:', 'For three hotels.', 'We need them in March.',
      ].join('\n'),
    );
    expect(services.checks).toEqual([{ secret: 'test-spam-key', response: 'good-token', remoteip: '192.0.2.7' }]);
  });

  test('only takes what was sent, not a visit', async () => {
    expect(await send(null, { method: 'GET' })).toMatchObject({ status: 405, body: { ok: false, error: 'method' } });
  });

  test('refuses a form on another website', async () => {
    expect(await send(good, { origin: 'https://example.org' })).toMatchObject({ status: 403, body: { error: 'origin' } });
    expect(services.emails).toEqual([]);
  });

  test('names the five fields of an empty form', async () => {
    expect(await send({ token: 'good-token' })).toMatchObject({
      status: 422,
      body: { error: 'fields', fields: { name: 'required', company: 'required', email: 'invalid', country: 'required', message: 'required' } },
    });
    expect(services.checks).toEqual([]);
  });

  test.each([['broken JSON', '{"name":'], ['a list', '[]'], ['nothing', 'null'], ['a bare word', '"hello"']])('refuses %s', async (_, body) => {
    expect(await send(body)).toMatchObject({ status: 400, body: { error: 'bad_request' } });
  });

  test('refuses more than 20,000 characters', async () => {
    expect(await send({ ...good, message: 'x'.repeat(20_000) })).toMatchObject({ status: 413, body: { error: 'too_large' } });
  });

  test('says yes to a bot that fills in the hidden field, and sends nothing', async () => {
    expect(await send({ ...good, website: 'https://spam.example' })).toMatchObject({ status: 200, body: { ok: true } });
    expect(services.emails).toEqual([]);
  });

  test('sends nothing when the spam check fails', async () => {
    expect(await send({ ...good, token: 'bad-token' })).toMatchObject({ status: 403, body: { error: 'challenge' } });
    expect(services.emails).toEqual([]);
  });

  test('sends nothing when the spam check cannot be reached', async () => {
    env.TURNSTILE_URL = 'http://127.0.0.1:9/nobody';
    expect(await send(good)).toMatchObject({ status: 403, body: { error: 'challenge' } });
    expect(services.emails).toEqual([]);
  });

  test('keeps the subject on one line', async () => {
    const { status } = await send({ ...good, country: 'United\r\nBcc: someone@example.org\r\nKingdom' });
    expect(status).toBe(200);
    expect(services.emails[0]!.subject).toBe('Website enquiry: Example Linen Ltd, United Bcc: someone@example.org Kingdom');
  });

  test('leaves out towels it does not know', async () => {
    const items = [{ id: 'no-such-towel', quantity: '1' }, null, 7, { id: 'gym-34x90-116', quantity: '200' }];
    expect((await send({ ...good, items })).status).toBe(200);
    expect(services.emails[0]!.text).toMatch(/Towels:\n- Gym towel, .*, quantity 200\n\nMessage:/);
  });

  test('says so when the email service is down, and logs the status only', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(await send({ ...good, email: DOWN })).toMatchObject({ status: 502, body: { error: 'send_failed' } });
    env.RESEND_URL = 'http://127.0.0.1:9/nobody';
    expect(await send(good)).toMatchObject({ status: 502, body: { error: 'send_failed' } });
    expect(log.mock.calls).toEqual([['enquiry email failed', 500], ['enquiry email failed', 'network']]);
    log.mockRestore();
  });

  test.each(['RESEND_API_KEY', 'TURNSTILE_SECRET_KEY'] as const)('without %s it says that it is not set up', async (key) => {
    delete env[key];
    expect(await send(good)).toMatchObject({ status: 503, body: { error: 'not_configured' } });
  });

  test('every other address is a page', async () => {
    const answer = await worker.fetch(new Request(`${SITE}/towels/`), env);
    expect(await answer.text()).toBe('a page');
  });
});
