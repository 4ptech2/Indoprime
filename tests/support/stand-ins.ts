/** Small stand-ins for the spam check and the email service, so that no test ever writes to a real mailbox. */
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

export interface Email {
  from: string;
  to: string[];
  reply_to: string;
  subject: string;
  text: string;
}

/** The email service is "down" for this buyer. */
export const DOWN = 'down@example.com';
/** The spam check says yes to a token that starts with this. */
export const GOOD_TOKEN = 'good';

export async function startStandIns(port = 0) {
  const emails: Email[] = [];
  const checks: Record<string, string>[] = [];
  const server = createServer(async (request, response) => {
    let body = '';
    for await (const part of request) body += part;
    const answer = (status: number, value: unknown) =>
      response.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(value));

    if (request.method === 'GET' && request.url === '/emails') return answer(200, emails);
    if (request.method === 'POST' && request.url === '/spam-check') {
      const check = Object.fromEntries(new URLSearchParams(body));
      checks.push(check);
      return answer(200, { success: Boolean(check.response?.startsWith(GOOD_TOKEN)) });
    }
    if (request.method === 'POST' && request.url === '/emails') {
      const email = JSON.parse(body) as Email;
      if (email.reply_to === DOWN) return answer(500, { message: 'down' });
      emails.push(email);
      return answer(200, { id: String(emails.length) });
    }
    answer(404, {});
  });
  await new Promise<void>((ready) => server.listen(port, '127.0.0.1', ready));
  const address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { emails, checks, emailUrl: `${address}/emails`, spamCheckUrl: `${address}/spam-check`, stop: () => void server.close() };
}
