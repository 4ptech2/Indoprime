/** Cloudflare's spam check, Turnstile. It is only fetched when a visitor starts to use the form. */
interface Turnstile {
  render(box: HTMLElement, options: Record<string, unknown>): string;
  reset(widget: string): void;
}
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const PATIENCE = 12_000;

/** `asks` hears whether the visitor has to tick a box. Most visitors never see one. */
export function spamCheck(box: HTMLElement, siteKey: string, asks: (asking: boolean) => void) {
  let widget: string | undefined;
  let token = '';
  let asking = false;
  let started: Promise<void> | undefined;
  let waiting: ((token: string) => void)[] = [];

  const settle = (value: string) => {
    token = value;
    waiting.forEach((done) => done(value));
    waiting = [];
  };
  const ask = (value: boolean) => asks((asking = value));

  function start() {
    started ??= new Promise<void>((ready, failed) => {
      const script = document.createElement('script');
      script.src = SCRIPT;
      script.onload = () => ready();
      script.onerror = failed;
      document.head.append(script);
    }).then(() => {
      widget = window.turnstile!.render(box, {
        sitekey: siteKey,
        appearance: 'interaction-only',
        size: 'flexible',
        theme: 'light',
        language: 'en',
        callback: settle,
        'expired-callback': () => (token = ''),
        'error-callback': () => (settle(''), true),
        'before-interactive-callback': () => ask(true),
        'after-interactive-callback': () => ask(false),
      });
    });
    started.catch(() => settle(''));
    return started;
  }

  return {
    start: () => void start(),
    /** The proof that a person is writing, or an empty text when there is none. */
    async token() {
      if (token) return token;
      try {
        await start();
      } catch {
        return '';
      }
      if (token) return token;
      return new Promise<string>((done) => {
        waiting.push(done);
        setTimeout(() => !asking && done(''), PATIENCE);
      });
    },
    /** A proof counts once. This asks for the next one. */
    reset() {
      token = '';
      if (widget) window.turnstile!.reset(widget);
    },
  };
}
