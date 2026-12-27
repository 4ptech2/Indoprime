/** The enquiry page: the chosen towels, the form, and what happens when it is sent. */
import { DETAILS, ERRORS, problems, type Detail, type Enquiry, type Needed, type Want } from '../lib/enquiry';
import { chosen, clear, label, onChange, remove, setQuantity, spoken } from '../lib/enquiry-list';
import { emailLink, enquiryText, rows, whatsappEnquiryLink } from '../lib/enquiry-text';
import { pieces } from '../lib/format';
import { spamCheck } from './spam-check';

const form = document.querySelector<HTMLFormElement>('[data-enquiry-form]')!;
const part = <T extends HTMLElement>(name: string, within: ParentNode = form) => within.querySelector<T>(`[data-${name}]`)!;
const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
const say = (text: string) => (part('announcer', document).textContent = text);

const needed = Object.keys(ERRORS) as Needed[];
const fields = [...needed, ...(Object.keys(DETAILS) as Detail[])];
const siteKey = form.dataset.siteKey;

const read = (): Enquiry => ({
  ...(Object.fromEntries(fields.map((name) => [name, field(name).value])) as Record<Needed | Detail, string>),
  wants: (form.elements.namedItem('wants') as RadioNodeList).value as Want,
  items: chosen(),
});

/* What was typed is kept until it is sent or the tab is closed, so a buyer can go and look at a towel. */

const DRAFT = 'indoprime-form-v1';

function keepDraft() {
  try {
    const { items, ...typed } = read();
    sessionStorage.setItem(DRAFT, JSON.stringify(typed));
  } catch {
    // The browser won't keep it. The form works all the same.
  }
}

function bringBackDraft() {
  let typed: Record<string, unknown> = {};
  try {
    typed = JSON.parse(sessionStorage.getItem(DRAFT) ?? '{}');
  } catch {
    // Nothing to bring back.
  }
  for (const name of fields) if (typeof typed[name] === 'string') field(name).value = typed[name];
  choose(typed.wants);
  if (new URLSearchParams(location.search).get('for') === 'samples') {
    choose('samples');
    keepDraft();
    history.replaceState(null, '', location.pathname); // so that a reload keeps what the visitor chooses next
  }
}

function choose(want: unknown) {
  for (const radio of form.querySelectorAll<HTMLInputElement>('[name=wants]')) if (radio.value === want) radio.checked = true;
}

/* The chosen towels */

const list = part('towels');

/** The line of a towel for the page, with its numbers and hyphenated words in one piece, as Text.astro does it. */
const whole = (text: string) =>
  pieces(text).map((piece, n) => {
    if (n % 2 === 0) return piece;
    const span = document.createElement('span');
    span.className = 'nowrap';
    span.textContent = piece;
    return span;
  });

function towelRow(id: string) {
  const row = part<HTMLTemplateElement>('towel').content.firstElementChild!.cloneNode(true) as HTMLElement;
  const [name, size, ...rest] = label(id).split(', ');
  part('name', row).append(...whole(`${name}, ${size},`));
  part('rest', row).append(...whole(rest.join(', ')));
  for (const which of row.querySelectorAll('[data-which]')) which.textContent = `, ${label(id)}`;
  row.dataset.id = id;
  row.querySelector('input')!.addEventListener('input', ({ target }) => setQuantity(id, (target as HTMLInputElement).value));
  row.querySelector('button')!.addEventListener('click', () => {
    const place = [...list.children].indexOf(row);
    remove(id); // builds the list again
    (list.children[Math.min(place, list.children.length - 1)]?.querySelector('button') ?? part('add-towels')).focus();
    say(spoken(id, 'removed'));
  });
  return row;
}

function showTowels() {
  const items = chosen();
  const shown = [...list.children].map((row) => (row as HTMLElement).dataset.id);
  if (shown.join() !== items.map(({ id }) => id).join()) list.replaceChildren(...items.map(({ id }) => towelRow(id)));
  items.forEach(({ quantity }, n) => {
    const input = list.children[n]!.querySelector('input')!;
    if (input.value !== quantity) input.value = quantity;
  });
  list.hidden = items.length === 0;
  part('no-towels').hidden = items.length > 0;
  part('add-towels').textContent = items.length ? 'Add more towels' : 'See all towels';
}

/* What is missing */

const summary = part('summary');

function mark(name: Needed, wrong: boolean) {
  const text = document.getElementById(`${name}-error`)!;
  text.hidden = !wrong;
  text.textContent = wrong ? ERRORS[name] : '';
  if (wrong) field(name).setAttribute('aria-invalid', 'true');
  else field(name).removeAttribute('aria-invalid');
}

function showSummary(missing: Needed[]) {
  summary.hidden = missing.length === 0;
  summary.querySelector('ul')!.replaceChildren(
    ...missing.map((name) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = `#${name}`;
      link.textContent = ERRORS[name];
      link.addEventListener('click', (event) => {
        event.preventDefault();
        field(name).focus();
      });
      item.append(link);
      return item;
    }),
  );
}

/** Checks the whole form. If something is missing, says what and goes to the first field. */
function complete() {
  const missing = problems(read());
  for (const name of needed) mark(name, missing.includes(name));
  showSummary(missing);
  if (missing[0]) field(missing[0]).focus();
  return missing.length === 0;
}

/* The two links always carry what the form says at that moment. */

function update() {
  const enquiry = read();
  const [whatsapp, email] = [whatsappEnquiryLink(enquiry), emailLink(enquiry)];
  part<HTMLAnchorElement>('by-whatsapp').href = whatsapp.href;
  part<HTMLAnchorElement>('by-email').href = email.href;
  part('shortened').hidden = !whatsapp.shortened && !email.shortened;
  part('copied').textContent = '';

  const missing = problems(enquiry);
  for (const name of needed) if (field(name).hasAttribute('aria-invalid') && !missing.includes(name)) mark(name, false);
  if (!summary.hidden) showSummary(missing);
}

/* Sending */

const button = part<HTMLButtonElement>('send');
const spam = siteKey ? spamCheck(part('spam-check'), siteKey, (asking) => (part('asking').textContent = asking ? 'One more step: tick the box above.' : '')) : null;
let busy = false;

async function deliver(enquiry: Enquiry) {
  try {
    const token = await spam!.token();
    if (!token) return false;
    const answer = await fetch('/api/enquiry/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...enquiry, website: field('website').value, token }),
      signal: AbortSignal.timeout(20_000),
    });
    return answer.ok && (await answer.json()).ok === true;
  } catch {
    return false;
  }
}

function sending(now: boolean) {
  busy = now;
  button.textContent = now ? 'Sending…' : 'Send enquiry';
  if (now) button.setAttribute('aria-disabled', 'true');
  else button.removeAttribute('aria-disabled');
}

async function send() {
  if (busy || !complete()) return;
  if (!spam) return part('by-whatsapp').focus();
  const enquiry = read();
  part('not-sent').hidden = true;
  sending(true);
  say('Sending…');
  const sent = await deliver(enquiry);
  sending(false);
  say('');
  if (sent) showSent(enquiry);
  else {
    spam.reset();
    button.classList.add('second'); // WhatsApp and email come first now
    part('ways').hidden = false;
    part('not-sent').hidden = false;
    part('not-sent').focus();
  }
}

function showSent(enquiry: Enquiry) {
  const done = part('sent', document);
  const heading = done.querySelector('h2')!;
  heading.textContent = `Enquiry sent. We will reply to ${enquiry.email.trim()}.`;
  done.querySelector('dl')!.replaceChildren(
    ...rows(enquiry).map(([name, value]) => {
      const row = document.createElement('div');
      const [term, text] = [document.createElement('dt'), document.createElement('dd')];
      term.textContent = name;
      text.append(...(name === 'Towels' ? whole(value) : [value]));
      row.append(term, text);
      return row;
    }),
  );
  form.hidden = true;
  done.hidden = false;
  heading.focus();
  form.reset();
  clear();
  try {
    sessionStorage.removeItem(DRAFT);
  } catch {
    // It was never kept.
  }
}

/* Everything the visitor does */

form.addEventListener('submit', (event) => {
  event.preventDefault();
  void send();
});
for (const way of ['by-whatsapp', 'by-email']) part(way).addEventListener('click', (event) => complete() || event.preventDefault());

form.addEventListener('input', () => {
  update();
  keepDraft();
});

// A field is checked when the visitor leaves it. Not when they press a button: the text that appears
// would push the button away from under the finger, and sending checks everything anyway.
let pressing = false;
form.addEventListener('pointerdown', ({ target }) => (pressing = Boolean((target as Element).closest('button, a'))));
form.addEventListener('keydown', () => (pressing = false));
form.addEventListener('focusout', ({ target }) => {
  const name = (target as HTMLInputElement).name as Needed;
  if (!pressing && needed.includes(name)) mark(name, problems(read()).includes(name));
});

part('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(enquiryText(read()));
    part('copied').textContent = 'Copied.';
  } catch {
    part('copied').textContent = 'This browser does not allow copying.';
  }
});

if (spam) {
  button.hidden = false;
  part('ways').hidden = true;
  form.addEventListener('focusin', spam.start, { once: true });
}

const showAll = () => {
  showTowels();
  update();
};
bringBackDraft();
showAll();
onChange(showAll);
addEventListener('storage', showAll);
addEventListener('pageshow', showAll);
