import { expect, test, type Page } from '@playwright/test';
import { PHONE, plain, WIDE } from './support/site';

const main = async (page: Page) => plain(await page.getByRole('main').innerText());

test.describe('importing', () => {
  test('says what buyers pay in both countries, when the rates were checked and where to look them up', async ({ page }) => {
    await page.goto('/importing/');
    const uk = plain(await page.locator('#uk').innerText());
    expect(uk).toContain(
      'Import duty 0% for Indian cotton towels that meet the origin rules of the UK–India trade agreement, in force since 15 July 2026. The standard rate is 12%.',
    );
    expect(uk).toContain('Import VAT 20%');
    expect(uk).toContain('Proof of origin An origin declaration with the shipping papers');
    expect(uk).toContain('We quote FOB, or CIF to the UK port you name');

    const uae = plain(await page.locator('#uae').innerText());
    expect(uae).toContain('Import duty 0% with a certificate of origin under the India–UAE trade agreement (CEPA), 5% without one.');
    expect(uae).toContain('VAT 5%');
    expect(uae).toContain('Proof of origin A CEPA certificate of origin');
    expect(uae).toContain('We quote FOB, or CIF Jebel Ali or another port you name');

    expect(await main(page)).toContain('Rates checked on 27 December 2026. UK Trade Tariff');
    await expect(page.getByRole('link', { name: 'UK Trade Tariff' })).toHaveAttribute(
      'href',
      'https://www.trade-tariff.service.gov.uk/commodities/6302600090?country=IN',
    );
  });

  test('explains FOB and CIF, the papers, the container and the customs code', async ({ page }) => {
    await page.goto('/importing/');
    const text = await main(page);
    for (const words of [
      'FOB (free on board)',
      'Our price covers everything until the towels are on the ship at the port of loading. You arrange and pay for the sea freight.',
      'CIF (cost, insurance and freight)',
      'Our price also covers sea freight and insurance to your port.',
      'Commercial invoice Packing list Bill of lading Origin declaration or certificate',
      'Bath towels, hand towels and bathmats can share one container. For a smaller first order, ask us about a shared container.',
      'HS 6302.60 for cotton terry towels. Made in India.',
    ]) {
      expect(text).toContain(words);
    }
  });

  test('the links from the home page land on the right country, below the header', async ({ page }) => {
    for (const [link, id] of [['Importing into the UK', '#uk'], ['Importing into the UAE', '#uae']] as const) {
      await page.setViewportSize(PHONE);
      await page.goto('/');
      await page.getByRole('link', { name: link, exact: true }).click();
      await expect(page).toHaveURL(`/importing/${id}`);
      const header = await page.getByRole('banner').boundingBox();
      const heading = await page.locator(id).getByRole('heading').boundingBox();
      expect(heading!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
      expect(heading!.y).toBeLessThan(PHONE.height / 2);
    }
  });
});

test.describe('the catalogue', () => {
  const pages = [
    ['Cover', []],
    ['The range at a glance: nine types with sizes, GSM and weights', ['Towels']],
    ['White bath towels and bath sheets', ['White bath towels', 'Bath sheets']],
    ['Hand towels, face towels and bathmats', ['Hand towels', 'Face towels', 'Bathmats']],
    ['Pool, gym, salon and coloured towels', ['Pool', 'Gym', 'Dark salon and spa', 'Coloured']],
    ['The nine border finishes', ['Borders']],
    ['Customisation and the five steps of an order', ['Made to order']],
    ['Contact details', ['Enquiry']],
  ] as const;
  const sheets = (page: Page) => page.locator('[data-sheet]');
  const dialog = (page: Page) => page.getByRole('dialog');

  test('shows the eight pages in order, each with one line and its links', async ({ page }) => {
    await page.goto('/catalogue/');
    await expect(sheets(page)).toHaveCount(8);
    for (const [n, [summary, links]] of pages.entries()) {
      const sheet = sheets(page).nth(n);
      await expect(sheet.locator('[data-summary]')).toHaveText(summary);
      expect(await sheet.locator('[data-links] a').allInnerTexts()).toEqual([...links]);
    }
  });

  test('on wide screens the pages lie open like the booklet, on phones they follow each other', async ({ page }) => {
    const boxes = async () => Promise.all((await sheets(page).locator('img').all()).map(async (img) => (await img.boundingBox())!));
    await page.setViewportSize(WIDE);
    await page.goto('/catalogue/');
    let at = await boxes();
    expect(at[0]!.x, 'the cover is a right-hand page').toBeGreaterThan(WIDE.width / 2 - 1);
    for (const [left, right] of [[1, 2], [3, 4], [5, 6]] as const) {
      expect(at[left]!.y).toBeCloseTo(at[right]!.y, 0);
      expect(at[right]!.x - (at[left]!.x + at[left]!.width)).toBeLessThan(10);
    }
    expect(at[7]!.x + at[7]!.width, 'the back is a left-hand page').toBeLessThan(WIDE.width / 2 + 1);

    await page.setViewportSize(PHONE);
    at = await boxes();
    at.forEach((box, n) => {
      expect(box.x).toBe(20);
      if (n) expect(box.y).toBeGreaterThan(at[n - 1]!.y + at[n - 1]!.height);
    });
  });

  test('a page opens larger, moves to the next and the one before, and closes', async ({ page }) => {
    await page.setViewportSize(WIDE);
    await page.goto('/catalogue/');
    const small = (await sheets(page).nth(2).locator('img').boundingBox())!;
    await sheets(page).nth(2).locator('a').first().click();
    await expect(dialog(page)).toBeVisible();
    await expect(dialog(page)).toContainText('Page 3 of 8');
    const large = dialog(page).locator('img');
    await expect.poll(async () => (await large.boundingBox())!.width).toBeGreaterThan(small.width * 1.5);
    await expect.poll(() => large.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(/page-3/);

    await dialog(page).getByRole('button', { name: 'Next' }).click();
    await expect(dialog(page)).toContainText('Page 4 of 8');
    await expect.poll(() => large.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(/page-4/);
    await dialog(page).getByRole('button', { name: 'Previous' }).click();
    await dialog(page).getByRole('button', { name: 'Previous' }).click();
    await expect(dialog(page)).toContainText('Page 2 of 8');

    await page.keyboard.press('Escape');
    await expect(dialog(page)).toBeHidden();
    await expect(sheets(page).nth(1).locator('a').first()).toBeFocused();
  });

  test('works with the keyboard alone, and stops at the first and the last page', async ({ page }) => {
    await page.goto('/catalogue/');
    await sheets(page).nth(6).locator('a').first().focus();
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toContainText('Page 7 of 8');
    const next = dialog(page).getByRole('button', { name: 'Next' });
    await next.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toContainText('Page 8 of 8');
    await expect(next).toHaveAttribute('aria-disabled', 'true');
    await expect(next).toBeFocused();
    await dialog(page).getByRole('button', { name: 'Close' }).focus();
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toBeHidden();
  });

  test('on a phone the larger page can be moved in its frame, and the page behind stays where it is', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/catalogue/');
    await sheets(page).nth(3).locator('a').first().click();
    const frame = dialog(page).locator('[data-frame]');
    await expect.poll(() => frame.evaluate((el) => el.scrollWidth / el.clientWidth)).toBeGreaterThan(1.8);
    await expect(frame).toHaveAttribute('tabindex', '0');
    const before = await page.evaluate(() => scrollY);
    await frame.hover();
    await page.mouse.wheel(0, 6000);
    await page.waitForTimeout(150);
    await page.mouse.wheel(0, 6000);
    await page.waitForTimeout(150);
    expect(await page.evaluate(() => scrollY)).toBe(before);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  test('the PDF is one touch away, with its size, and without JavaScript the pages lead to it', async ({ page, browser }) => {
    await page.goto('/catalogue/');
    for (const link of await page.getByRole('link', { name: 'Download the PDF (3 MB)' }).all()) {
      await expect(link).toHaveAttribute('href', '/catalogue/indoprime-bath-linen-catalogue.pdf');
    }
    await expect(page.getByRole('main').getByRole('link', { name: 'Request samples' })).toHaveAttribute('href', '/enquiry/?for=samples');

    const bare = await browser.newPage({ javaScriptEnabled: false, baseURL: 'http://localhost:4321' });
    await bare.goto('/catalogue/');
    await expect(sheets(bare).nth(4).locator('a').first()).toHaveAttribute('href', '/catalogue/indoprime-bath-linen-catalogue.pdf#page=5');
    await bare.close();
  });
});

test.describe('about', () => {
  test('says what the company is, what is checked, and how to look it up', async ({ page }) => {
    await page.goto('/about/');
    const text = await main(page);
    for (const words of [
      'An export company in Navi Mumbai',
      'We do not own a mill.',
      'Weight A sample of towels on the scale, against the agreed piece weight',
      'Size Width and length, laid flat',
      'Finish Borders, hems and stitching',
      'Colour Against the approved sample or Pantone number',
      'Count Pieces and cartons, against the packing list',
      'Laveena Belani, Member of the Board of Directors',
      'Write to Laveena for quotations, samples, questions or complaints.',
      'Legal name INDOPRIME GLOBAL EXPORTS PRIVATE LIMITED',
      'CIN U46909MH2025PTC450223',
      'Registered on 10 June 2025',
      "Look us up by name or CIN on the website of India's Ministry of Corporate Affairs",
    ]) {
      expect(text).toContain(words);
    }
    await expect(page.locator('main a[href="https://www.mca.gov.in/"]')).toHaveCount(1);
  });

  test('has no rows for numbers that the owner has not given yet', async ({ page }) => {
    await page.goto('/about/');
    expect(await main(page)).not.toMatch(/GSTIN|\bIEC\b|LinkedIn/i);
  });
});

test.describe('privacy', () => {
  test('covers who, what, why, how long and the choices, with a date', async ({ page }) => {
    await page.goto('/privacy/');
    const text = await main(page);
    for (const words of [
      'Who we are',
      'What we receive',
      'We count page visits without cookies. We use no advertising trackers.',
      "We don't add you to a mailing list.",
      'Resend delivers the form to our mailbox.',
      'We keep enquiries for 24 months after our last contact',
      "In the UK that is the Information Commissioner's Office.",
      'Last updated 27 December 2026',
    ]) {
      expect(text).toContain(words);
    }
  });
});

test.describe('a page that does not exist', () => {
  test('says so and shows the way on', async ({ page }) => {
    for (const address of ['/no-such-page/', '/towels/no-such-towel/']) {
      const answer = await page.goto(address);
      expect(answer!.status()).toBe(404);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText("This page isn't here");
      expect(await main(page)).toContain('Try the towels, the borders or the catalogue.');
      const links = await page.getByRole('main').getByRole('link').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
      expect(links).toEqual(['/towels/', '/borders/', '/catalogue/']);
      await expect(page.getByRole('contentinfo')).toContainText('CIN U46909MH2025PTC450223');
      await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
    }
  });
});
