import { expect, test, type Page } from '@playwright/test';
import borders from '../src/data/borders.json' with { type: 'json' };
import catalogue from '../src/data/products.json' with { type: 'json' };
import picker from '../src/data/weight-picker.json' with { type: 'json' };
import { PHONE, plain, WIDE } from './support/site';

const row = (id: string) => catalogue.types.flatMap((type) => type.items).find((item) => item.id === id)!;
const panel = (page: Page) => page.locator('[data-picker] [data-panel]');
const text = async (page: Page, selector: string) => plain(await page.locator(selector).innerText());

test.describe('the words of the home page', () => {
  test('follow the brief, in its order', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Hotel towels and bath linen from India | Indoprime');
    const headings = await page.locator('h1, main h2').allInnerTexts();
    expect(headings.map(plain)).toEqual([
      'Hotel towels from Indian mills, weighed and checked before they ship',
      'Choose a bath towel by weight',
      'Nine kinds of towel, every size and weight listed',
      'The border sets the character of the towel',
      'How an order works',
      'Who we supply',
      'The whole range on eight pages',
      'An export company, not a mill',
    ]);
    const main = plain(await page.locator('main').innerText());
    for (const line of [
      'White, coloured, pool, gym and salon towels for importers, wholesalers and hotel suppliers. Tell us the size and weight you buy, and we quote FOB or CIF in your currency.',
      'Bath towels 320 to 800 g',
      'Borders Nine, woven in',
      'Production Generally 45 to 60 days',
      'Samples Sent at cost',
      'Seven white bath towels and a bath sheet, from the lightest at the top to the heaviest at the bottom, each with its border.',
      'All products are available in colours matched to a Pantone number, subject to product specifications.',
      'Nine finishes, each one woven in, not sewn on. Ask for any of them on other sizes and weights, subject to product specifications.',
      'Fibre, colour, GSM, dimensions, logo embroidery and wash-care labels, subject to the minimum order quantity (MOQ).',
      'Samples can be sent at cost. Check the size, weight, colour, feel and finish for yourself.',
      'FOB or CIF, in the currency you ask for. Production is generally planned within 45–60 days.',
      'White sets and striped pool towels, quoted FOB or CIF Jebel Ali.',
      'Read the catalogue here, or download the PDF. No form to fill in.',
      'You deal with one person from the first question to the shipping papers.',
    ]) expect(main).toContain(line);
    await expect(page.getByRole('link', { name: 'Download the PDF (3 MB)' })).toHaveAttribute(
      'href',
      '/catalogue/indoprime-bath-linen-catalogue.pdf',
    );
  });
});

test.describe('the header', () => {
  test('lists the pages in order and stays at the top', async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('banner').getByRole('navigation', { name: 'Main' });
    expect(await menu.getByRole('link').allInnerTexts()).toEqual(['Towels', 'Borders', 'Made to order', 'Importing', 'Catalogue', 'About']);
    await expect(page.getByRole('banner').getByRole('link', { name: 'Request a quotation' })).toBeVisible();
    await page.mouse.wheel(0, 3000);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(2000);
    expect((await page.getByRole('banner').boundingBox())!.y).toBe(0);
  });

  test('opens a full-screen menu on a phone, and gives the focus back', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Menu' });
    await expect(page.getByRole('banner').getByRole('link', { name: /^Enquiry/ })).toBeHidden();
    await button.click();
    const menu = page.getByRole('dialog', { name: 'Menu' });
    expect(await menu.boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 844 });
    expect((await menu.getByRole('navigation').getByRole('link').allInnerTexts()).map(plain)).toEqual([
      'Towels', 'Borders', 'Made to order', 'Importing', 'Catalogue', 'About', 'Request a quotation',
    ]);
    await expect(menu.getByRole('link', { name: 'Chat on WhatsApp' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'laveena.belani@ipgexports.com' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
    await button.press('Enter');
    await menu.getByRole('button', { name: 'Close' }).click();
    await expect(menu).toBeHidden();
  });

  test('"Skip to content" comes first', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    const ground = (el: Element) => getComputedStyle(el).backgroundColor;
    expect(await skip.evaluate(ground)).not.toBe(await page.getByRole('banner').evaluate(ground));
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('main').getByRole('link', { name: 'Request a quotation' }).first()).toBeFocused();
  });
});

test.describe('the weight picker', () => {
  for (const [name, viewport] of [['wide', WIDE], ['phone', PHONE]] as const) {
    test(`opens on 500 g and follows every choice (${name})`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/');
      await expect(page.getByRole('radio', { name: '500 g Diamond' })).toBeChecked();
      expect(plain(await panel(page).innerText())).toContain('500 g Size 72 × 145 cm GSM 480 Border Diamond');
      for (const towel of picker.towels) {
        const { cm, gsm, weight_g, detail } = row(towel.id);
        const range = ([low, high]: number[]) => (low === high ? `${low}` : `${low}–${high}`);
        await page.locator('[data-picker] fieldset label', { hasText: towel.button }).click();
        expect(plain(await panel(page).innerText())).toContain(
          `${range(weight_g)} g Size ${cm.join(' × ')} cm GSM ${range(gsm)} Border ${detail}`,
        );
      }
    });

    test(`a towel in the picture can be touched (${name})`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/');
      const picture = page.locator('[data-picker] [data-picture]');
      await picture.scrollIntoViewIfNeeded();
      const box = (await picture.boundingBox())!;
      for (const towel of picker.towels) {
        await picture.click({ position: { x: box.width * 0.4, y: box.height * towel.y } });
        await expect(page.locator(`[data-picker] input[value="${towel.id}"]`)).toBeChecked();
      }
    });
  }

  test('touching a towel leaves the page where it is', async ({ browser }) => {
    const context = await browser.newContext({ viewport: PHONE, hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await page.goto('/');
    // The picture stands low in the window, with the buttons that belong to it still out of sight.
    const box = await page.locator('[data-picture]').evaluate((picture) => {
      scrollBy({ top: picture.getBoundingClientRect().bottom - innerHeight, behavior: 'instant' });
      const { left, top, width, height } = picture.getBoundingClientRect();
      return { left, top, width, height, scrolled: scrollY };
    });
    const last = picker.towels.at(-1)!;
    await page.touchscreen.tap(box.left + box.width / 2, box.top + box.height * last.y);
    await expect(page.locator(`[data-picker] input[value="${last.id}"]`)).toBeChecked();
    await expect(page.locator('[data-weight]')).toHaveText(/565–800/);
    expect(await page.evaluate(() => scrollY)).toBe(box.scrolled);
    await context.close();
  });

  test('marks the chosen towel in gold, also while the mouse is still on it', async ({ page }) => {
    await page.goto('/');
    const label = page.locator('[data-picker] fieldset label', { hasText: '600 g' });
    await label.click();
    await expect(label.locator('.weight')).toHaveCSS('text-decoration-color', 'rgb(160, 130, 79)');
  });

  test('works with the arrow keys and announces the change politely', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('radio', { name: '500 g Diamond' }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('radio', { name: '600 g Borderless' })).toBeChecked();
    const live = panel(page).locator('[aria-live=polite]');
    await expect(live).toContainText('600 g');
    await expect(live).toContainText('610');
    await expect(live.getByRole('button')).toHaveCount(0);
  });

  test('fills the enquiry, counts it in the header, and remembers it', async ({ page }) => {
    await page.goto('/');
    await panel(page).getByRole('button', { name: /^Add to enquiry/ }).click();
    expect(plain(await panel(page).innerText())).toContain('In your enquiry. Remove');
    await expect(panel(page).getByRole('button', { name: /^Remove/ })).toBeFocused();
    await expect.poll(async () => plain((await page.locator('[data-announcer]').textContent())!)).toBe(
      'Bath towel, 72 × 145 cm, 500 g, added. 1 towel in your enquiry.',
    );
    const header = page.getByRole('banner').getByRole('link', { name: 'Your enquiry (1)' });
    await expect(header).toHaveAttribute('href', '/enquiry/');

    await page.locator('[data-picker] fieldset label', { hasText: '320 g' }).click();
    await panel(page).getByRole('button', { name: /^Add to enquiry/ }).click();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Your enquiry (2)' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Your enquiry (2)' })).toBeVisible();
    await panel(page).getByRole('button', { name: /^Remove/ }).click();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Your enquiry (1)' })).toBeVisible();
    await expect(panel(page).getByRole('button', { name: /^Add to enquiry/ })).toBeFocused();
  });

  test('puts the chosen towels into the WhatsApp message', async ({ page }) => {
    await page.goto('/');
    const chat = page.getByRole('main').getByRole('link', { name: 'Chat on WhatsApp' });
    await expect(chat).toHaveAttribute('href', 'https://wa.me/919833385579?text=Bath%20linen%20enquiry');
    await panel(page).getByRole('button', { name: /^Add to enquiry/ }).click();
    const message = new URL((await chat.getAttribute('href'))!).searchParams.get('text');
    expect(message).toContain('- Bath towel, 72 × 145 cm, 480 GSM, 500 g, diamond border');
  });

  test('shows "Enquiry (1)" beside the menu on a phone', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/');
    await panel(page).getByRole('button', { name: /^Add to enquiry/ }).click();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Enquiry (1)', exact: true })).toBeVisible();
  });

  test('keeps two open tabs in step', async ({ context }) => {
    const [first, second] = [await context.newPage(), await context.newPage()];
    await first.goto('/');
    await second.goto('/');
    await panel(first).getByRole('button', { name: /^Add to enquiry/ }).click();
    await expect(second.getByRole('banner').getByRole('link', { name: 'Your enquiry (1)' })).toBeVisible();
    await expect(panel(second).getByRole('button', { name: /^Remove/ })).toBeVisible();
  });

  test('works without an error when the browser blocks storage', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } });
    });
    await page.goto('/');
    await panel(page).getByRole('button', { name: /^Add to enquiry/ }).click();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Your enquiry (1)' })).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe('nothing sticks out', () => {
  /** How far the text of an element reaches past the inside of a box around it, in pixels. */
  const sticksOut = (page: Page, inner: string, outer: string) =>
    page.evaluate(([inner, outer]) => {
      const found: string[] = [];
      for (const box of document.querySelectorAll<HTMLElement>(outer!)) {
        if (!box.checkVisibility()) continue;
        const edge = box.getBoundingClientRect();
        for (const element of box.querySelectorAll<HTMLElement>(inner!)) {
          if (!element.checkVisibility() || getComputedStyle(element).clipPath !== 'none') continue;
          const range = document.createRange();
          range.selectNodeContents(element);
          const text = range.getBoundingClientRect();
          if (text.width && (text.right > edge.right - 2 || text.left < edge.left - 0.5)) {
            found.push(`"${element.innerText}" ends at ${Math.round(text.right)}, its box at ${Math.round(edge.right)}`);
          }
        }
      }
      return found;
    }, [inner, outer]);

  for (const width of [320, 390, 768, 1100, 1440]) {
    test(`from the weight picker at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      for (const towel of picker.towels) {
        await page.locator('[data-picker] fieldset label', { hasText: towel.button }).click();
        expect(await sticksOut(page, 'p, dt, dd', '[data-panel]')).toEqual([]);
      }
      if (width < 1100) {
        expect(await sticksOut(page, 'span', '[data-picker] fieldset label')).toEqual([]);
      } else {
        // The labels stand on the picture, each level with its towel, with room between the weight and the border.
        expect(await sticksOut(page, 'fieldset span', '[data-picker] .stage')).toEqual([]);
        const levels = await page.locator('[data-picker] fieldset label').evaluateAll((labels) => {
          const picture = document.querySelector('[data-picture]')!.getBoundingClientRect();
          return labels.map((label) => {
            const { top, height } = label.querySelector('.weight')!.getBoundingClientRect();
            return { at: (top + height / 2 - picture.top) / picture.height, height };
          });
        });
        for (const [n, { at, height }] of levels.entries()) {
          expect(at).toBeCloseTo(picker.towels[n]!.y, 2);
          expect(height).toBeLessThan(30); // one line
        }
        const gaps = await page.locator('[data-picker] fieldset label').evaluateAll((labels) =>
          labels.map((label) => {
            const [weight, border] = [...label.querySelectorAll('span')].map((span) => span.getBoundingClientRect());
            return border!.left - weight!.right;
          }),
        );
        expect(Math.min(...gaps)).toBeGreaterThan(10);
      }
    });
  }

  test('from the header at 320 px, with towels in the list', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/');
    for (const towel of picker.towels.slice(0, 2)) {
      await page.locator('[data-picker] fieldset label', { hasText: towel.button }).click();
      await panel(page).getByRole('button', { name: /^Add to enquiry/ }).click();
    }
    const parts = await page.getByRole('banner').locator('a, button').evaluateAll((all) =>
      (all as HTMLElement[]).filter((el) => el.checkVisibility()).map((el) => el.getBoundingClientRect()).map(({ left, right }) => [left, right]),
    );
    expect(parts).toHaveLength(3); // the logo, "Enquiry (2)" and "Menu"
    for (let n = 1; n < parts.length; n++) expect(parts[n]![0]! - parts[n - 1]![1]!).toBeGreaterThan(10);
    expect(parts.at(-1)![1]).toBeLessThanOrEqual(300);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});

test.describe('on a tablet', () => {
  test('the quotation button stands beside the menu', async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1100 });
    await page.goto('/');
    const header = page.getByRole('banner');
    await expect(header.getByRole('link', { name: 'Request a quotation' })).toBeVisible();
    await expect(header.getByRole('button', { name: 'Menu' })).toBeVisible();
    await panel(page).getByRole('button', { name: /^Add to enquiry/ }).click();
    await expect(header.getByRole('link', { name: 'Your enquiry (1)' })).toBeVisible();
    await expect(header.getByRole('link', { name: 'Enquiry (1)', exact: true })).toBeHidden();
  });
});

test.describe('the range list', () => {
  const entries = (page: Page) => page.locator('[data-range] a');

  test('is nine links with the sizes and weights from the catalogue', async ({ page }) => {
    await page.goto('/');
    await expect(entries(page)).toHaveCount(9);
    for (const [n, type] of catalogue.types.entries()) {
      const link = entries(page).nth(n);
      await expect(link).toHaveAttribute('href', `/towels/${type.slug}/`);
      expect(plain((await link.textContent())!)).toContain(`${type.name} ${type.sizes_cm} cm ${type.weight}`);
    }
  });

  test('changes the picture with the pointer and with the focus, and keeps it', async ({ page }) => {
    await page.goto('/');
    const shown = page.locator('[data-range] [data-show]:visible');
    await expect(shown).toHaveCount(1);
    await expect(shown).toContainText('See pool towels');

    await entries(page).nth(4).hover({ position: { x: 20, y: 20 } });
    await expect(shown).toContainText('See bathmats');
    expect(plain(await shown.innerText())).toBe('775–855 GSM See bathmats');
    const box = (await shown.locator('img').boundingBox())!;
    expect(box.width / box.height).toBeCloseTo(1.28, 1);
    await page.mouse.move(700, 5);
    await expect(shown).toContainText('See bathmats');

    await entries(page).nth(2).focus();
    await expect(shown).toContainText('See hand towels');
    await expect(shown).toHaveCount(1);
  });

  for (const width of [1100, 1440]) {
    test(`keeps each row on one line, with room between the columns, at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const rows = await page.locator('[data-range] a').evaluateAll((all) =>
        all.map((row) =>
          ['.name', '.sizes', '.weight'].map((part) => {
            const range = document.createRange();
            range.selectNodeContents(row.querySelector(part)!);
            const { left, right, height } = range.getBoundingClientRect();
            return { left, right, height };
          }),
        ),
      );
      for (const [name, sizes, weight] of rows) {
        expect(sizes!.left - name!.right).toBeGreaterThan(10);
        expect(weight!.left - sizes!.right).toBeGreaterThan(10);
        expect(sizes!.height).toBeLessThan(30);
      }
    });
  }

  test('shows nine pictures in two columns on a phone', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/');
    const frames = await page.locator('[data-range] [data-show]').evaluateAll((all) =>
      all.map((frame) => frame.getBoundingClientRect()).map(({ x, width }) => [Math.round(x), Math.round(width)]),
    );
    expect(frames).toHaveLength(9);
    expect(new Set(frames.map(String))).toEqual(new Set(['20,168', '202,168']));
  });
});

test.describe('the border band', () => {
  test('is nine borders side by side with no gap, from edge to edge', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('[data-band] li a');
    expect(await links.evaluateAll((all) => all.map((a) => a.getAttribute('href')))).toEqual(borders.map((b) => `/borders/#${b.id}`));
    for (const [n, border] of borders.entries()) {
      expect(plain((await links.nth(n).textContent())!)).toBe(`${border.name} ${border.used_on}`);
    }
    const edges = await page.locator('[data-band] li').evaluateAll((all) => all.map((li) => li.getBoundingClientRect()).map((r) => [r.left, r.right]));
    expect(edges[0]![0]).toBe(0);
    for (let n = 1; n < edges.length; n++) expect(Math.abs(edges[n]![0]! - edges[n - 1]![1]!)).toBeLessThan(0.6);
  });

  for (const viewport of [WIDE, PHONE]) {
    test(`shows a border completely when the keyboard reaches it (${viewport.width} px)`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/');
      await page.locator('[data-range] a').last().focus();
      for (const direction of ['Tab', 'Shift+Tab']) {
        for (let n = 0; n < borders.length; n++) {
          if (direction === 'Tab' || n > 0) await page.keyboard.press(direction);
          const cut = await page.locator('[data-band] ul').evaluate(async (list) => {
            // Wait until the row has come to rest.
            for (let before = -1, still = 0; still < 5; still = list.scrollLeft === before ? still + 1 : 0) {
              before = list.scrollLeft;
              await new Promise(requestAnimationFrame);
            }
            const { left, right } = document.activeElement!.getBoundingClientRect();
            return left < -1 || right > innerWidth + 1 ? document.activeElement!.textContent : '';
          });
          expect(cut).toBe('');
        }
      }
    });
  }

  test('moves with its two buttons and stops at each end', async ({ page }) => {
    await page.goto('/');
    const band = page.locator('[data-band] ul');
    const left = () => band.evaluate((ul) => Math.round(ul.scrollLeft));
    const back = page.getByRole('button', { name: 'Previous' });
    const next = page.getByRole('button', { name: 'Next' });
    await back.scrollIntoViewIfNeeded();
    expect(await left()).toBe(0);
    await expect(back).toHaveAttribute('aria-disabled', 'true');
    await next.click();
    await expect.poll(left).toBeGreaterThan(380);
    await expect(back).not.toHaveAttribute('aria-disabled', 'true');
    const end = await band.evaluate((ul) => ul.scrollWidth - ul.clientWidth);
    for (let n = 0; n < 9 && (await next.getAttribute('aria-disabled')) !== 'true'; n++) {
      await next.press('Enter');
      await page.waitForTimeout(400);
    }
    expect(await left()).toBe(end);
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    // Pressing it once more changes nothing, and a keyboard visitor keeps their place.
    await next.press('Enter');
    await page.waitForTimeout(400);
    expect(await left()).toBe(end);
    await expect(next).toBeFocused();
    await back.click();
    await expect.poll(left).toBeLessThan(end - 380);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the picker becomes a table and every page can still be reached', async ({ page }) => {
    await page.goto('/');
    await expect(panel(page)).toBeHidden();
    const table = page.getByRole('table');
    await expect(table.getByRole('row')).toHaveCount(9);
    expect(await text(page, 'table tbody tr:nth-child(6)')).toBe('72 × 145 cm 480 500 g Diamond');
    const width = (selector: string) => page.locator(selector).evaluate((el) => Math.round(el.getBoundingClientRect().width));
    expect(await width('[data-picture]')).toBe(await width('table'));
    await page.setViewportSize(PHONE);
    const lines = await page.locator('td.strong').evaluateAll((all) =>
      all.map((td) => {
        const range = document.createRange();
        range.selectNodeContents(td);
        return range.getClientRects().length;
      }),
    );
    expect(lines).toEqual(picker.towels.map(() => 1)); // "565–800 g" too
    await page.getByRole('link', { name: 'Menu' }).click();
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Made to order' })).toBeInViewport();
    for (const narrow of [320, 360]) {
      await page.setViewportSize({ width: narrow, height: 700 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(narrow);
    }
  });
});
