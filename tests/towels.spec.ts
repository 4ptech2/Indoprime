import { expect, test, type Page } from '@playwright/test';
import borders from '../src/data/borders.json' with { type: 'json' };
import catalogue from '../src/data/products.json' with { type: 'json' };
import drawing from '../src/data/sizes-to-scale.json' with { type: 'json' };
import { PHONE, plain, WIDE } from './support/site';

const range = ([low, high]: number[]) => (low === high ? `${low}` : `${low}–${high}`);
const inches = (pair: number[]) => pair.map((n) => n.toFixed(1)).join(' × ');
const words = async (page: Page, selector = 'main') => plain(await page.locator(selector).innerText());
const header = (page: Page) => page.getByRole('banner');

test.describe('the page with the whole range', () => {
  test('shows the nine types in one table, with GSM before the piece weight', async ({ page }) => {
    await page.goto('/towels/');
    await expect(page.locator('h1')).toHaveText('The range at a glance');
    const table = page.getByRole('table');
    expect((await table.getByRole('columnheader').allInnerTexts()).map(plain)).toEqual([
      'Product', 'Sizes (cm)', 'Sizes (in)', 'GSM', 'Piece weight',
    ]);
    const rows = table.locator('tbody tr');
    await expect(rows).toHaveCount(9);
    for (const [n, type] of catalogue.types.entries()) {
      expect(plain(await rows.nth(n).innerText())).toBe(
        [type.name, type.sizes_cm, type.sizes_in, type.gsm, type.weight].join(' '),
      );
      await expect(rows.nth(n).getByRole('link')).toHaveAttribute('href', `/towels/${type.slug}/`);
    }
  });

  test('shows the nine pictures instead of the table on a phone', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/towels/');
    await expect(page.getByRole('table')).toBeHidden();
    const entries = page.locator('main [data-pictures] a');
    await expect(entries).toHaveCount(9);
    for (const [n, type] of catalogue.types.entries()) {
      await expect(entries.nth(n)).toBeVisible();
      expect(plain((await entries.nth(n).innerText())!)).toBe(`${type.name} ${type.sizes_cm} cm ${type.weight}`);
    }
  });

  test('explains GSM, piece weight and tolerances', async ({ page }) => {
    await page.goto('/towels/');
    const text = await words(page);
    expect(text).toContain('GSM Grams per square metre. Higher means thicker and heavier.');
    expect(text).toContain('Piece weight What one finished towel weighs.');
    expect(text).toContain('Tolerances Sizes and weights are nominal. We confirm tolerances with each order.');
  });

  test('draws the main sizes at one scale, on one line', async ({ page }) => {
    await page.goto('/towels/');
    await expect(page.getByRole('heading', { name: 'Main sizes, drawn to the same scale' })).toBeVisible();
    const sizes = drawing.groups.flatMap((group) => group.sizes);
    const drawn = await page.locator('[data-scale] rect[data-towel]').evaluateAll((all) =>
      all.map((rect) => ['width', 'height', 'y'].map((name) => Number(rect.getAttribute(name)))),
    );
    expect(drawn).toHaveLength(15);
    const scale = drawn[0]![0]! / sizes[0]![0]!;
    for (const [n, [width, height, y]] of drawn.entries()) {
      expect(width! / sizes[n]![0]!).toBeCloseTo(scale, 2);
      expect(height! / sizes[n]![1]!).toBeCloseTo(scale, 2);
      expect(y! + height!).toBeCloseTo(drawn[0]![2]! + drawn[0]![1]!, 1);
    }
    const picture = page.getByRole('img', { name: /^Fifteen towel sizes/ });
    const spoken = plain((await picture.getAttribute('aria-label')) ?? '');
    for (const size of sizes) expect(spoken).toContain(size.join(' × '));
    for (const group of drawing.groups) expect(spoken).toContain(group.name);
  });

  test('lets the drawing scroll in its own frame on a phone, also with the keyboard', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/towels/');
    const frame = page.locator('[data-scale]');
    const room = await frame.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(room).toBeGreaterThan(300);
    await frame.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => frame.evaluate((el) => el.scrollLeft)).toBeGreaterThan(10);
  });
});

test.describe('the GSM check', () => {
  const tool = (page: Page) => page.locator('[data-gsm-check]');
  const answer = async (page: Page) => plain(await tool(page).getByRole('status').innerText());

  test('opens on a towel from the catalogue and answers at once', async ({ page }) => {
    await page.goto('/towels/');
    await expect(page.getByRole('heading', { name: 'Check a weight' })).toBeVisible();
    expect(await answer(page)).toBe('480 GSM 72 × 145 cm, 500 g');
    await tool(page).getByLabel('Width (cm)').fill('70');
    await tool(page).getByLabel('Length (cm)').fill('140');
    await tool(page).getByLabel('Piece weight (g)').fill('400');
    expect(await answer(page)).toBe('410 GSM 70 × 140 cm, 400 g');
    await tool(page).getByLabel('Piece weight (g)').fill('850');
    expect(await answer(page)).toContain('Our heaviest towel is 800 g.');
    await tool(page).getByLabel('Width (cm)').fill('7');
    expect(await answer(page)).toBe('Enter a width and a length from 20 to 200 cm.');
    await expect(tool(page).getByLabel('Width (cm)')).toHaveAttribute('aria-invalid', 'true');
    await expect(tool(page).getByLabel('Length (cm)')).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('works the other way round, and takes the figure along', async ({ page }) => {
    await page.goto('/towels/');
    await tool(page).getByText('Find the piece weight').click();
    await expect(tool(page).getByLabel('GSM', { exact: true })).toHaveValue('480');
    expect(await answer(page)).toBe('500 g 72 × 145 cm, 480 GSM');
    await tool(page).getByLabel('GSM', { exact: true }).fill('450');
    await tool(page).getByRole('button', { name: '75 × 150' }).click();
    expect(await answer(page)).toBe('505 g 75 × 150 cm, 450 GSM');
    await tool(page).getByText('Find the GSM').click();
    await expect(tool(page).getByLabel('Piece weight (g)')).toHaveValue('505');
    expect(await answer(page)).toBe('450 GSM 75 × 150 cm, 505 g');
  });

  test('offers the 15 sizes as quick choices and marks the one in use', async ({ page }) => {
    await page.goto('/towels/');
    const choices = tool(page).getByRole('group', { name: /sizes/i }).getByRole('button');
    const sizes = drawing.groups.flatMap((group) => group.sizes).map((size) => size.join(' × '));
    expect((await choices.allInnerTexts()).map(plain)).toEqual(sizes);
    await choices.filter({ hasText: plain('90 × 180') }).press('Enter');
    await expect(tool(page).getByLabel('Width (cm)')).toHaveValue('90');
    await expect(tool(page).getByLabel('Length (cm)')).toHaveValue('180');
    await expect(tool(page).locator('button[aria-pressed=true]')).toHaveCount(1);
    await tool(page).getByLabel('Width (cm)').fill('91');
    await expect(tool(page).locator('button[aria-pressed=true]')).toHaveCount(0);
  });

  test('switches between the two with the arrow keys', async ({ page }) => {
    await page.goto('/towels/');
    await tool(page).getByRole('radio', { name: 'Find the GSM' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(tool(page).getByRole('radio', { name: 'Find the piece weight' })).toBeChecked();
    expect(await answer(page)).toContain('500 g');
  });
});

for (const type of catalogue.types) {
  test.describe(`the page of the ${type.name.toLowerCase()}`, () => {
    const address = `/towels/${type.slug}/`;

    test('has every row with its size, GSM, weight and detail', async ({ page }) => {
      await page.goto(address);
      await expect(page.locator('h1')).toHaveText(type.name);
      const heads = (await page.getByRole('columnheader').allTextContents()).map(plain);
      expect(heads.slice(-6, -1)).toEqual(['Size (cm)', 'Size (in)', 'GSM', 'Piece weight', type.detail_heading]);
      const rows = page.locator('main table tbody tr');
      await expect(rows).toHaveCount(type.items.length);
      for (const [n, item] of type.items.entries()) {
        const row = plain(await rows.nth(n).innerText());
        expect(row).toContain([item.cm.join(' × '), inches(item.inches), range(item.gsm), `${range(item.weight_g)} g`, item.detail].join(' '));
        await expect(rows.nth(n).getByRole('button', { name: /^Add to enquiry/ })).toBeVisible();
      }
      const name = page.locator('main table tbody tr').filter({ hasText: 'Luxury hotel bath towel' });
      if (type.slug === 'white-bath-towels') await expect(name).toHaveCount(1);
    });

    test('has the way back, the key facts, the note, its borders and related pages', async ({ page }) => {
      await page.goto(address);
      const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
      expect(plain(await crumbs.innerText())).toBe(`Towels / ${type.name}`);
      await expect(crumbs.getByRole('link', { name: 'Towels' })).toHaveAttribute('href', '/towels/');
      const text = await words(page);
      expect(text).toContain(`${type.sizes_cm} cm GSM ${type.gsm} Piece weight ${type.weight}`);
      for (const line of [
        'Colour Matched to a Pantone number, subject to product specifications',
        'Production Generally planned within 45–60 days',
        'Terms FOB or CIF, in the currency you ask for',
        'Minimum order On request. A standard minimum generally applies, with possible flexibility on regular products',
        'Sizes and weights are nominal, and tolerances are confirmed with each order.',
        'Tell us what you buy now Size, weight, border and a rough quantity are enough to start. Samples can be sent at cost.',
      ]) expect(text).toContain(line);
      const used = [...new Set(type.items.flatMap((item) => item.border_ids))];
      expect(await page.locator('main [data-close-ups] a').evaluateAll((all) => all.map((a) => a.getAttribute('href')))).toEqual(
        used.map((id) => `/borders/#${id}`),
      );
      const related = page.locator('main [data-goes-with] a');
      expect(await related.count()).toBeGreaterThanOrEqual(2);
      const intro = page.locator('main section').first();
      await expect(intro.getByRole('link', { name: 'Request a quotation' })).toHaveAttribute('href', '/enquiry/');
      await expect(intro.getByRole('link', { name: 'Request samples' })).toHaveAttribute('href', '/enquiry/?for=samples');
    });

    test('shows each row as a block on a phone, with nothing cut off', async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto(address);
      const rows = page.locator('main table tbody tr');
      for (const [n, item] of type.items.entries()) {
        const row = rows.nth(n);
        const [size, weight, gsm, button] = await Promise.all(
          ['.cm', '.weight', '.gsm', '[data-enquiry]'].map((part) => row.locator(part).boundingBox()),
        );
        expect(Math.abs(size!.y - weight!.y)).toBeLessThan(8); // size and weight on the first line
        expect(gsm!.y).toBeGreaterThan(size!.y + size!.height - 2);
        expect(button!.y).toBeGreaterThan(gsm!.y + gsm!.height - 2);
        expect(plain(await row.innerText())).toContain(`${item.cm.join(' × ')} cm`);
        expect(plain(await row.innerText())).toContain(`${range(item.gsm)} GSM`);
      }
      // The browser must still announce it as a table.
      await expect(page.locator('main').getByRole('table')).toHaveCount(1);
      await expect(page.locator('main').getByRole('row')).toHaveCount(type.items.length + 1);
    });
  });
}

test.describe('the table rows and the enquiry list', () => {
  test('"Add to enquiry" turns the row, counts in the header, and shows again on another page', async ({ page }) => {
    await page.goto('/towels/pool-towels/');
    const row = page.locator('main table tbody tr').nth(2);
    await row.getByRole('button', { name: /^Add to enquiry/ }).click();
    expect(plain(await row.innerText())).toContain('In your enquiry. Remove');
    await expect(header(page).getByRole('link', { name: 'Your enquiry (1)' })).toBeVisible();
    await expect.poll(async () => plain((await page.locator('[data-announcer]').textContent())!)).toBe(
      'Pool towel, 90 × 180 cm, 700 g, added. 1 towel in your enquiry.',
    );
    await page.goto('/towels/hand-towels/');
    await expect(header(page).getByRole('link', { name: 'Your enquiry (1)' })).toBeVisible();
    await page.goBack();
    await expect(row.getByRole('button', { name: /^Remove/ })).toBeVisible();
  });

  test('"Add to enquiry" works with the keyboard alone, and keeps the focus', async ({ page }) => {
    await page.goto('/towels/gym-towels/');
    const button = page.getByRole('table').getByRole('button');
    for (let n = 0; n < 40 && !(await button.evaluate((el) => el === document.activeElement)); n++) await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('banner')).toContainText('Your enquiry (1)');
    await expect(button).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.getByRole('banner')).not.toContainText('Your enquiry');
    await expect(button).toBeFocused();
  });

  test('a row stays as high as it was when it turns', async ({ page }) => {
    for (const viewport of [WIDE, PHONE]) {
      await page.setViewportSize(viewport);
      await page.goto('/towels/hand-towels/');
      const row = page.locator('main table tbody tr').first();
      const before = (await row.boundingBox())!.height;
      await row.getByRole('button', { name: /^(Add to enquiry|Remove)/ }).click();
      expect((await row.boundingBox())!.height).toBeCloseTo(before, 0);
    }
  });

  test('the weight picker and the table of the white bath towels stay in step', async ({ page }) => {
    await page.goto('/towels/white-bath-towels/');
    await page.locator('[data-picker] [data-panel]').getByRole('button', { name: /^Add to enquiry/ }).click();
    await expect(page.locator('main table tbody tr').nth(5).getByRole('button', { name: /^Remove/ })).toBeVisible();
  });
});

test.describe('the page of the borders', () => {
  test('shows the nine close-ups in order, each with its own address', async ({ page }) => {
    await page.goto('/borders/');
    await expect(page.locator('h1')).toHaveText('Nine finishes, woven into the towel');
    const items = page.locator('main [data-borders] > li');
    await expect(items).toHaveCount(9);
    for (const [n, border] of borders.entries()) {
      await expect(items.nth(n)).toHaveAttribute('id', border.id);
      expect(plain(await items.nth(n).innerText())).toBe(`${border.name} ${border.description} Used on: ${border.used_on}`);
      await expect(items.nth(n).getByRole('img')).toHaveAttribute('alt', `${border.name} border, close up`);
    }
    const text = await words(page);
    expect(text).toContain('Dobby patterns can be made to your design.');
    expect(text).toContain('Pictures are illustrative. Ask for a sample to check a border before you order.');
  });

  test('goes three across on a wide screen and one on a phone', async ({ page }) => {
    const across = () => page.locator('main [data-borders] > li').evaluateAll((all) => new Set(all.map((li) => Math.round(li.getBoundingClientRect().x))).size);
    await page.goto('/borders/');
    expect(await across()).toBe(3);
    await page.setViewportSize(PHONE);
    expect(await across()).toBe(1);
  });

  test('a link to one border stops below the header', async ({ page }) => {
    await page.goto('/borders/#diamond');
    const diamond = (await page.locator('#diamond').boundingBox())!;
    const bar = (await header(page).boundingBox())!;
    expect(diamond.y).toBeGreaterThanOrEqual(bar.height);
    expect(diamond.y).toBeLessThan(400);
  });
});

test.describe('the page about made-to-order towels', () => {
  test('has the five steps, both lists and the six questions', async ({ page }) => {
    await page.goto('/made-to-order/');
    await expect(page.locator('h1')).toHaveText('Build your bath linen programme');
    expect((await page.locator('main ol h3').allInnerTexts()).map(plain)).toEqual([
      'Choose your range', 'Define your configuration', 'Review samples', 'Confirm quantity and order terms',
      'Receive the quotation and production plan',
    ]);
    const text = await words(page);
    for (const line of [
      'Choose from the illustrated range or discuss a programme configured around your requirements.',
      'New developments and special compositions have their own MOQ.',
      'Rates change weekly, so each enquiry is quoted individually, in the currency you ask for, FOB at the agreed port of loading or CIF to your destination port.',
      'Individual packs, bulk or master cartons',
      'A short brief is enough to begin. Tell us what you can from this list, and we will work out the rest with you.',
      'Destination port and delivery window',
      'What is the minimum order?',
      'Can I see samples first? Yes. Samples can be sent at cost',
      'Why are there no prices here?',
      'How long does production take?',
      'Can different towels share a container? Yes. Bath towels, hand towels and bathmats can travel in one container.',
      'Do you own a mill? No. We are an export company. We place your order with an Indian mill, check the goods and ship them under our own name.',
    ]) expect(text).toContain(line);
  });
});
