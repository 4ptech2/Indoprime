import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import catalogue from '../src/data/products.json' with { type: 'json' };
import { ERRORS } from '../src/lib/enquiry';
import { DOWN, type Email } from './support/stand-ins';
import { cutAnywhere, PHONE, plain } from './support/site';

const NOT_SENT = 'Your enquiry was not sent. Nothing is lost: send the same text by WhatsApp or email.';
const POOL = 'Pool towel, 90 × 180 cm, 430 GSM, 700 g, bold stripe';
const KEY = 'indoprime-enquiry-v1';
const EVERY_TOWEL = catalogue.types.flatMap((type) => type.items.map((item) => item.id));

const form = (page: Page) => page.locator('[data-enquiry-form]');
const sendButton = (page: Page) => form(page).getByRole('button', { name: /^Send/ });
const byWhatsApp = (page: Page) => form(page).getByRole('link', { name: 'Send by WhatsApp' });
const byEmail = (page: Page) => form(page).getByRole('link', { name: 'Send by email' });
const textOf = async (page: Page) => new URL((await byWhatsApp(page).getAttribute('href'))!).searchParams.get('text')!;
const bodyOf = async (page: Page) => decodeURIComponent((await byEmail(page).getAttribute('href'))!.split('&body=')[1]!).replaceAll('\r\n', '\n');

/** Puts towels in the list before the page opens, as if they had been added on another page. */
const withTowels = (page: Page, ids: string[]) =>
  page.addInitScript(([key, saved]) => sessionStorage.seeded || (localStorage.setItem(key!, saved!), (sessionStorage.seeded = '1')), [
    KEY,
    JSON.stringify(ids.map((id) => ({ id, quantity: '' }))),
  ]);

/** The page as it is once the spam-check key is set, with a stand-in for Cloudflare's script. */
async function withKey(page: Page, token = 'good-token') {
  await page.route('**/enquiry/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const answer = await route.fetch();
    const html = (await answer.text()).replace(/ data-site-key(="[^"]*")?/, ' data-site-key="test-site-key"');
    await route.fulfill({ response: answer, body: html });
  });
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `let count = 0; const give = (o) => setTimeout(() => o.callback('${token}-' + ++count), 30); let last;
        window.turnstile = { render(box, options) { window.spamOptions = last = options; give(options); return 'w1'; }, reset() { give(last); }, remove() {} };`,
    }),
  );
}

async function fillIn(page: Page, values: Partial<Record<'message' | 'name' | 'company' | 'email' | 'country', string>> = {}) {
  const all = { message: 'For three hotels.\nWe need them in March.', name: 'Ana Test', company: 'Example Linen Ltd', email: 'ana@example.com', country: 'United Kingdom', ...values };
  await page.getByLabel('What do you need?').fill(all.message);
  await page.getByLabel('Name', { exact: true }).fill(all.name);
  await page.getByLabel('Company').fill(all.company);
  await page.getByLabel('Email').fill(all.email);
  await page.getByLabel('Country').fill(all.country);
}

const emailsFrom = async (page: Page, buyer: string) =>
  ((await (await page.request.get('http://localhost:4322/emails')).json()) as Email[]).filter((email) => email.reply_to === buyer);

test.describe('the enquiry list', () => {
  test('add on one page, see it on another, reload, give a quantity, remove', async ({ page }) => {
    await page.goto('/towels/pool-towels/');
    await page.locator('[data-enquiry="pool-90x180-700"] [data-add]').click();
    await page.goto('/towels/bathmats/');
    await page.locator('[data-enquiry] [data-add]').first().click();
    await page.getByRole('banner').getByRole('link', { name: 'Your enquiry (2)' }).click();
    await expect(page).toHaveURL('/enquiry/');

    const rows = page.locator('[data-towels] > li');
    await expect(rows).toHaveCount(2);
    expect(plain(await rows.first().innerText())).toContain(POOL);
    await rows.first().getByLabel('Quantity').fill('5,000');
    await page.reload();
    await expect(rows.first().getByLabel('Quantity')).toHaveValue('5,000');
    await expect(rows.nth(1).getByLabel('Quantity')).toHaveValue('');
    expect(await textOf(page)).toContain(`- ${POOL}: 5,000`);

    await rows.first().getByRole('button', { name: /^Remove/ }).click();
    await expect(rows).toHaveCount(1);
    await expect(page.locator('[data-announcer]')).toHaveText(/Pool towel, .*, removed\. 1 towel in your enquiry\./);
    await expect(rows.first().getByRole('button', { name: /^Remove/ })).toBeFocused();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Your enquiry (1)' })).toBeVisible();
    await rows.first().getByRole('button', { name: /^Remove/ }).click();
    await expect(page.getByText('No towels chosen yet. Add them from any towel page, or just describe what you need.')).toBeVisible();
    await expect(page.locator('[data-add-towels]')).toBeFocused();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Request a quotation' })).toBeVisible();
  });

  test('no number or hyphenated word of a chosen towel is cut over two lines', async ({ page }) => {
    await withTowels(page, EVERY_TOWEL);
    await page.goto('/enquiry/');
    await expect(page.locator('[data-towels] > li')).toHaveCount(EVERY_TOWEL.length);
    expect(await cutAnywhere(page)).toEqual([]);
  });

  test('works without an error when the browser blocks storage', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      for (const name of ['localStorage', 'sessionStorage']) {
        Object.defineProperty(window, name, { get: () => { throw new DOMException('blocked', 'SecurityError'); } });
      }
    });
    await page.goto('/towels/pool-towels/');
    await page.locator('[data-enquiry="pool-90x180-700"] [data-add]').click();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Your enquiry (1)' })).toBeVisible();
    await page.goto('/enquiry/');
    await fillIn(page);
    expect(await textOf(page)).toContain('Company: Example Linen Ltd');
    expect(errors).toEqual([]);
  });

  test('"Request samples" opens the form with samples chosen', async ({ page }) => {
    await page.goto('/enquiry/');
    await expect(page.getByLabel('A quotation')).toBeChecked();
    await page.goto('/towels/pool-towels/');
    await page.getByRole('link', { name: 'Request samples' }).click();
    await expect(page.getByLabel('Samples at cost')).toBeChecked();
    expect(await textOf(page)).toContain('I would like: samples at cost');
    await page.getByText('Both', { exact: true }).click();
    await page.reload();
    await expect(page.getByLabel('Both')).toBeChecked();
  });

  test('what was typed is still there after a look at the towels', async ({ page }) => {
    await page.goto('/enquiry/');
    await fillIn(page);
    await page.getByText('Both', { exact: true }).click();
    await page.locator('[data-add-towels]').click();
    await expect(page).toHaveURL('/towels/');
    await page.getByRole('banner').getByRole('link', { name: 'Request a quotation' }).click();
    await expect(page.getByLabel('What do you need?')).toHaveValue('For three hotels.\nWe need them in March.');
    await expect(page.getByLabel('Company')).toHaveValue('Example Linen Ltd');
    await expect(page.getByLabel('Both')).toBeChecked();
  });
});

test.describe('while the keys are not set', () => {
  test('there is no button that would fail, only WhatsApp and email with the text filled in', async ({ page }) => {
    await withTowels(page, ['pool-90x180-700']);
    await page.goto('/enquiry/');
    await expect(sendButton(page)).toBeHidden();
    await fillIn(page);
    await page.getByLabel('Both').check({ force: true });
    await page.getByText('More details').click();
    await page.getByLabel('Destination port').fill('Felixstowe');
    await page.getByLabel('Terms').selectOption('CIF');

    const text = await textOf(page);
    expect(plain(text)).toBe(
      `Bath linen enquiry - ${POOL} I would like: a quotation and samples at cost Company: Example Linen Ltd Country and port: United Kingdom, Felixstowe ` +
        'Name: Ana Test Email: ana@example.com Terms: CIF For three hotels. We need them in March.',
    );
    expect(await bodyOf(page)).toBe(text);
    await expect(byEmail(page)).toHaveAttribute('href', /^mailto:laveena\.belani@ipgexports\.com\?subject=Bath%20linen%20enquiry/);
  });

  test('the links check the form first', async ({ page, context }) => {
    await page.goto('/enquiry/');
    await byWhatsApp(page).click();
    await expect(page.getByLabel('What do you need?')).toBeFocused();
    expect(context.pages()).toHaveLength(1);
    await expect(page).toHaveURL('/enquiry/');
    await expect(page.getByText(ERRORS.company).first()).toBeVisible();
  });

  test('a very long text says that the links carry a shorter one, and can be copied whole', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/enquiry/');
    const copy = page.getByRole('button', { name: 'Copy the whole text' });
    await expect(copy).toBeHidden();
    const message = 'We need towels for our hotels. '.repeat(90).trim();
    await fillIn(page, { message });
    await copy.click();
    await expect(form(page).getByText('Copied.')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(message);
  });
});

test.describe('the form', () => {
  test('says what is missing when a field is left, and takes it back when it is right', async ({ page }) => {
    await withKey(page);
    await page.goto('/enquiry/');
    const email = page.getByLabel('Email');
    await email.fill('ana@example');
    await page.getByLabel('Country').focus();
    await expect(email).toHaveAttribute('aria-invalid', 'true');
    await expect(email).toHaveAccessibleDescription(ERRORS.email);
    await email.fill('ana@example.com');
    await expect(email).not.toHaveAttribute('aria-invalid');
    await expect(page.getByText(ERRORS.email)).toBeHidden();
  });

  test('an empty form shows all five texts, a summary, and the first wrong field', async ({ page }) => {
    await withKey(page);
    await page.goto('/enquiry/');
    await sendButton(page).click();
    await expect(page.getByLabel('What do you need?')).toBeFocused();
    const summary = page.locator('[data-summary]');
    expect(await summary.getByRole('link').allInnerTexts()).toEqual(Object.values(ERRORS));
    for (const text of Object.values(ERRORS)) await expect(form(page).locator('.wrong', { hasText: text })).toBeVisible();
    await summary.getByRole('link', { name: ERRORS.country }).click();
    await expect(page.getByLabel('Country')).toBeFocused();

    await fillIn(page);
    await expect(summary).toBeHidden();
  });

  test('the summary after sending keeps the numbers of every towel in one piece', async ({ page }) => {
    await withTowels(page, EVERY_TOWEL);
    await withKey(page);
    await page.goto('/enquiry/');
    await fillIn(page, { email: `summary-${Date.now()}@example.com` });
    await page.locator('[data-towels] > li').first().getByLabel('Quantity').fill('5,000');
    await sendButton(page).click();
    await expect(page.locator('[data-sent] dd').nth(1)).toContainText('fine-line crepe border: 5,000');
    expect(await cutAnywhere(page)).toEqual([]);
  });

  test('sends the enquiry, says so, shows what was sent and empties the list', async ({ page }) => {
    const buyer = `sent-${Date.now()}@example.com`;
    await withTowels(page, ['pool-90x180-700', 'gym-34x90-116']);
    await withKey(page);
    await page.goto('/enquiry/?for=samples');
    await fillIn(page, { email: buyer });
    await page.locator('[data-towels] > li').first().getByLabel('Quantity').fill('700');
    await page.getByText('More details').click();
    await page.getByLabel('Currency').selectOption('Pound sterling');
    await sendButton(page).click();

    const done = page.locator('[data-sent]');
    await expect(done.getByRole('heading')).toHaveText(`Enquiry sent. We will reply to ${buyer}.`);
    await expect(done.getByRole('heading')).toBeFocused();
    expect(plain(await done.innerText())).toContain(`You asked for samples at cost Towels ${POOL}: 700 Gym towel, 34 × 90 cm`);
    await expect(form(page)).toBeHidden();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Request a quotation' })).toBeVisible();

    const emails = await emailsFrom(page, buyer);
    expect(emails).toHaveLength(1);
    expect(emails[0]).toMatchObject({ to: ['laveena.belani@ipgexports.com'], subject: 'Website enquiry: Example Linen Ltd, United Kingdom' });
    expect(plain(emails[0]!.text)).toContain(`- ${POOL}, quantity 700`);
    expect(emails[0]!.text).toContain('Currency: Pound sterling');

    await page.reload();
    await expect(page.getByLabel('Company')).toHaveValue('');
  });

  for (const [name, token, email] of [['the spam check fails', 'bad-token', 'spam@example.com'], ['the email service is down', 'good-token', DOWN]] as const) {
    test(`when ${name}, nothing is lost and both buttons carry the text`, async ({ page }) => {
      await withTowels(page, ['pool-90x180-700']);
      await withKey(page, token);
      await page.goto('/enquiry/');
      await fillIn(page, { email });
      await expect(byWhatsApp(page)).toBeHidden();
      await sendButton(page).click();
      await expect(page.getByText(NOT_SENT)).toBeVisible();
      await expect(page.locator('[data-not-sent]')).toBeFocused();
      await expect(page.getByLabel('What do you need?')).toHaveValue('For three hotels.\nWe need them in March.');
      await expect(page.locator('[data-towels] > li')).toHaveCount(1);
      for (const text of [await textOf(page), await bodyOf(page)]) {
        expect(plain(text)).toContain(`- ${POOL}`);
        expect(text).toContain(`Email: ${email}`);
        expect(text).toContain('We need them in March.');
      }
      await expect(byWhatsApp(page)).toBeVisible();
      await expect(sendButton(page)).toBeEnabled();
      expect(await emailsFrom(page, email)).toEqual([]);
    });
  }

  test('when nothing can be reached, it says the same', async ({ page }) => {
    await withKey(page);
    await page.goto('/enquiry/');
    await fillIn(page);
    await page.route('**/api/enquiry/', (route) => route.abort());
    await sendButton(page).click();
    await expect(page.getByText(NOT_SENT)).toBeVisible();
  });

  test('when the spam check cannot load, it says the same', async ({ page }) => {
    await withKey(page);
    await page.route('https://challenges.cloudflare.com/**', (route) => route.abort());
    await page.goto('/enquiry/');
    await fillIn(page);
    await sendButton(page).click();
    await expect(page.getByText(NOT_SENT)).toBeVisible();
  });

  test('a second try after a failure can work', async ({ page }) => {
    const buyer = `again-${Date.now()}@example.com`;
    await withKey(page);
    await page.goto('/enquiry/');
    await fillIn(page, { email: buyer });
    await page.route('**/api/enquiry/', (route) => route.abort(), { times: 1 });
    await sendButton(page).click();
    await expect(page.getByText(NOT_SENT)).toBeVisible();
    await sendButton(page).click();
    await expect(page.locator('[data-sent]')).toBeVisible();
    expect(await emailsFrom(page, buyer)).toHaveLength(1);
  });

  test('two quick clicks send one email', async ({ page }) => {
    const buyer = `twice-${Date.now()}@example.com`;
    await withKey(page);
    await page.goto('/enquiry/');
    await fillIn(page, { email: buyer });
    await sendButton(page).dblclick();
    await expect(page.locator('[data-sent]')).toBeVisible();
    expect(await emailsFrom(page, buyer)).toHaveLength(1);
  });

  test('asks Cloudflare for the spam check only when somebody starts to use the form', async ({ page }) => {
    const asked: string[] = [];
    page.on('request', (request) => new URL(request.url()).host === 'challenges.cloudflare.com' && asked.push(request.url()));
    await withKey(page);
    await page.goto('/enquiry/');
    await page.waitForLoadState('networkidle');
    expect(asked).toEqual([]);
    await page.getByLabel('Name', { exact: true }).focus();
    await expect.poll(() => asked).toEqual(['https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit']);
  });

  test('works with the keyboard alone', async ({ page }) => {
    const buyer = `keys-${Date.now()}@example.com`;
    await withKey(page);
    await page.goto('/enquiry/');
    await page.getByLabel('A quotation').focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByLabel('Samples at cost')).toBeChecked();
    await page.keyboard.press('Tab'); // the link to the towels
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('What do you need?')).toBeFocused();
    for (const words of ['Gym towels in dark blue', 'Ana Test', 'Example', buyer, 'Malta']) {
      await page.keyboard.type(words);
      await page.keyboard.press('Tab');
    }
    await expect(page.getByLabel('Phone or WhatsApp')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-sent]')).toBeVisible();
  });

  test('the towels and the text are enough for a buyer who prefers to write directly', async ({ page }) => {
    await withTowels(page, ['pool-90x180-700']);
    await page.goto('/enquiry/');
    const direct = page.getByRole('complementary');
    await expect(direct).toContainText('Laveena Belani, Member of the Board of Directors');
    expect(decodeURIComponent((await direct.getByRole('link', { name: /WhatsApp/ }).getAttribute('href'))!)).toContain('Pool towel');
    await expect(direct.getByRole('link', { name: '+91 98333 85579' })).toHaveAttribute('href', 'tel:+919833385579');
    await expect(direct.getByRole('link', { name: 'laveena.belani@ipgexports.com' })).toHaveAttribute('href', 'mailto:laveena.belani@ipgexports.com');
  });

  test('without JavaScript the page still says how to reach us', async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, baseURL: 'http://localhost:4321' });
    await page.goto('/enquiry/');
    await expect(page.locator('[data-enquiry-form]')).toBeHidden();
    await expect(page.locator('main noscript p')).toBeVisible();
    await expect(page.locator('main noscript p')).toContainText('This form needs JavaScript.');
    await expect(page.getByRole('complementary').getByRole('link', { name: /WhatsApp/ })).toBeVisible();
    await page.close();
  });

  for (const [name, viewport] of [['wide', { width: 1440, height: 900 }], ['phone', PHONE]] as const) {
    test(`axe finds nothing in any state of the form (${name})`, async ({ page }) => {
      const check = async (state: string) => {
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
        expect(violations.map(({ id, nodes }) => `${state}: ${id} ${nodes.map((node) => node.target).join(' ')}`)).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${state}: no sideways scrolling`).toBeLessThanOrEqual(0);
      };
      await page.setViewportSize(viewport);
      await withTowels(page, ['pool-90x180-700', 'bath-75x150-585-800']);
      await withKey(page);
      await page.goto('/enquiry/');
      await page.getByText('More details').click();
      await check('open');
      await sendButton(page).click();
      await expect(page.locator('[data-summary]')).toBeVisible();
      await check('with errors');
      await fillIn(page, { email: DOWN });
      await sendButton(page).click();
      await expect(page.getByText(NOT_SENT)).toBeVisible();
      await check('not sent');
      await page.getByLabel('Email').fill(`axe-${name}-${Date.now()}@example.com`);
      await sendButton(page).click();
      await expect(page.locator('[data-sent]')).toBeVisible();
      await check('sent');
    });
  }
});
