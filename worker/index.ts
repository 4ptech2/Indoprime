/**
 * Takes the enquiry form and sends it to Laveena by email. Nothing is stored, and what a buyer
 * writes is never logged. Everything else on the site is a plain file. Behaviour: docs/BRIEF.md, Appendix A.
 */
import { DETAILS, LIMITS, problems, WANTS, type Detail, type Want } from '../src/lib/enquiry';
import { towels } from '../src/lib/range';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  ENQUIRY_TO: string;
  ENQUIRY_FROM: string;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_URL?: string; // tests only
  TURNSTILE_URL?: string; // tests only
}

const json = (body: object, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const text = (value: unknown, most: number) => (typeof value === 'string' ? value.trim().slice(0, most) : '');
const line = (value: unknown, most: number) => text(value, most).replace(/[\r\n\t]+/g, ' ');

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== '/api/enquiry/' && url.pathname !== '/api/enquiry') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
    if (request.headers.get('Origin') !== url.origin) return json({ ok: false, error: 'origin' }, 403);
    if (!env.RESEND_API_KEY || !env.TURNSTILE_SECRET_KEY) return json({ ok: false, error: 'not_configured' }, 503);

    const raw = await request.text();
    if (raw.length > 20_000) return json({ ok: false, error: 'too_large' }, 413);
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
    } catch {
      return json({ ok: false, error: 'bad_request' }, 400);
    }
    if (text(data.website, 200)) return json({ ok: true }); // hidden field: only bots fill it in

    const name = line(data.name, LIMITS.name);
    const company = line(data.company, LIMITS.company);
    const email = line(data.email, LIMITS.email);
    const country = line(data.country, LIMITS.country);
    const message = text(data.message, LIMITS.message);
    const items = (Array.isArray(data.items) ? data.items : [])
      .slice(0, 40)
      .filter((item) => towels.has(item?.id))
      .map((item) => ({ id: String(item.id), quantity: line(item.quantity, LIMITS.quantity) }));
    const wrong = problems({ name, company, email, country, message, items });
    if (wrong.length) {
      const fields = Object.fromEntries(wrong.map((field) => [field, field === 'email' ? 'invalid' : 'required']));
      return json({ ok: false, error: 'fields', fields }, 422);
    }

    const check = await fetch(env.TURNSTILE_URL ?? 'https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET_KEY,
        response: text(data.token, 2048),
        remoteip: request.headers.get('CF-Connecting-IP') ?? '',
      }),
    })
      .then((answer) => answer.json() as Promise<{ success: boolean }>)
      .catch(() => ({ success: false }));
    if (!check.success) return json({ ok: false, error: 'challenge' }, 403);

    const details = (Object.entries(DETAILS) as [Detail, string][])
      .map(([key, label]) => [label, line(data[key], LIMITS.detail)])
      .filter(([, value]) => value);
    const body = [
      `Would like: ${WANTS[Object.hasOwn(WANTS, String(data.wants)) ? (data.wants as Want) : 'quotation']}`,
      `Name: ${name}`,
      `Company: ${company}`,
      `Email: ${email}`,
      `Country: ${country}`,
      ...details.map(([label, value]) => `${label}: ${value}`),
      '',
      'Towels:',
      ...(items.length
        ? items.map(({ id, quantity }) => `- ${towels.get(id)!.label}${quantity ? `, quantity ${quantity}` : ''}`)
        : ['- none chosen']),
      '',
      'Message:',
      message || '(none)',
    ].join('\n');
    const sent = await fetch(env.RESEND_URL ?? 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.ENQUIRY_FROM,
        to: [env.ENQUIRY_TO],
        reply_to: email,
        subject: `Website enquiry: ${company}, ${country}`,
        text: body,
      }),
    }).catch(() => null);
    if (!sent?.ok) {
      console.error('enquiry email failed', sent?.status ?? 'network'); // the status only, never what the buyer wrote
      return json({ ok: false, error: 'send_failed' }, 502);
    }
    return json({ ok: true });
  },
};
