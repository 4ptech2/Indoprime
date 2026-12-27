/**
 * What the browser tests run against: the built site on Cloudflare's own local server, with the real
 * handler for the form, and stand-ins for the spam check and the email service.
 */
import { spawn } from 'node:child_process';
import { startStandIns } from './stand-ins.ts';

const services = await startStandIns(4322);
const settings = {
  RESEND_API_KEY: 'test-email-key',
  TURNSTILE_SECRET_KEY: 'test-spam-key',
  RESEND_URL: services.emailUrl,
  TURNSTILE_URL: services.spamCheckUrl,
};
const server = spawn('npx', ['wrangler', 'dev', '--port', '4321', ...Object.entries(settings).flatMap(([name, value]) => ['--var', `${name}:${value}`])], {
  stdio: 'inherit',
  env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
});
server.on('exit', (code) => process.exit(code ?? 0));
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => server.kill(signal));
