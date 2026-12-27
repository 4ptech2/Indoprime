import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { NOWHERE, pages, PHONE, plain, seeEverything, siteMap, WIDE } from './support/site';

const details = [
  'Indoprime Global Exports Pvt. Ltd.',
  'CIN U46909MH2025PTC450223',
  '23, Progressive Ambience, Plot No. 15/5, Sector 11, Koparkhairane, Navi Mumbai, Maharashtra 400709, India',
  '+91 98333 85579',
  'laveena.belani@ipgexports.com',
  'Laveena Belani, Member of the Board of Directors',
];

/** Runs in the page: how many pixels each visible picture has, and how many this screen could show. */
async function sharpness() {
  const loaded = [...document.images].filter(
    (img) => img.naturalWidth && img.getBoundingClientRect().width && !img.currentSrc.endsWith('.svg'),
  );
  return Promise.all(
    loaded.map(async (img) => {
      const box = img.getBoundingClientRect();
      const file = await createImageBitmap(await (await fetch(img.currentSrc)).blob());
      const scale = Math.max(box.width / file.width, box.height / file.height);
      return {
        file: img.currentSrc.replace(/.*\//, ''),
        has: file.width,
        needs: Math.round(file.width * scale * devicePixelRatio),
        largest: Math.max(...img.srcset.split(',').map((part) => parseInt(part.trim().split(' ')[1] ?? '0'))),
      };
    }),
  );
}

/** Runs in the page: which numbers, parts of the address and hyphenated words are cut over two lines? */
function cutInTwo() {
  const whole = /\p{L}+(?:-\p{L}+)+|\d+–\d+|\d+(?:\.\d+)? (?:GSM|g|cm|in|days|MB)\b|Plot No\. [\d/]+|Sector \d+|Maharashtra \d+|\+91 [\d ]+/gu;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const cut: string[] = [];
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (!node.parentElement!.checkVisibility()) continue;
    for (const { 0: text, index } of node.data.matchAll(whole)) {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + text.length);
      if (new Set([...range.getClientRects()].filter(({ width }) => width > 0.5).map(({ top }) => Math.round(top))).size > 1) cut.push(text);
    }
  }
  return cut;
}

test('every page is one of the pages in the site map', () => {
  expect(pages.filter((address) => !siteMap.includes(address))).toEqual([]);
});

test('titles and descriptions are short, and each is used once', async ({ page }) => {
  const titles: string[] = [];
  const descriptions: string[] = [];
  for (const address of pages) {
    await page.goto(address);
    titles.push(await page.title());
    descriptions.push((await page.locator('meta[name=description]').getAttribute('content')) ?? '');
  }
  expect(new Set(titles).size).toBe(pages.length);
  expect(new Set(descriptions).size).toBe(pages.length);
  for (const title of titles) expect(title.length).toBeLessThanOrEqual(60);
  for (const text of descriptions) {
    expect(text.length).toBeGreaterThan(50);
    expect(text.length).toBeLessThanOrEqual(155);
  }
});

test('a link to a spot on a page leads to that spot', async ({ request }) => {
  const html = new Map<string, string>();
  for (const address of pages) html.set(address, await (await request.get(address)).text());
  // "…catalogue.pdf#page=3" opens the PDF at a page, which only its reader can check.
  const spots = new Set([...html.values()].flatMap((page) => [...page.matchAll(/href="(\/[^"#]*\/)#([^"]+)"/g)].map(([, address, id]) => `${address}#${id}`)));
  expect(spots.size).toBeGreaterThan(9);
  const missing = [...spots].filter((spot) => {
    const [address, id] = spot.split('#');
    return !html.get(address!)?.includes(` id="${id}"`);
  });
  expect(missing).toEqual([]);
});

test('the catalogue is the PDF from the kit, at its address', async ({ request }) => {
  const file = await (await request.get('/catalogue/indoprime-bath-linen-catalogue.pdf')).body();
  expect(file.subarray(0, 5).toString()).toBe('%PDF-');
  expect(file.length).toBe(3_094_555);
});

for (const address of [...pages, NOWHERE]) {
  test.describe(address, () => {
    // Cloudflare turns every email address into "[email protected]" and lets a script put it back, unless these marks stand around it.
    test("asks the host to leave the company's email address readable", async ({ request }) => {
      const html = await (await request.get(address)).text();
      const body = html.slice(html.indexOf('<body'));
      const marked = body.slice(body.indexOf('<!--email_off-->'), body.lastIndexOf('<!--/email_off-->'));
      const times = (text: string) => text.split('laveena.belani@ipgexports.com').length - 1;
      expect(times(body)).toBeGreaterThan(1);
      expect(times(marked)).toBe(times(body));
    });

    test('has the six company details as text in the footer', async ({ page }) => {
      await page.goto(address);
      const footer = plain(await page.getByRole('contentinfo').innerText());
      for (const detail of details) expect(footer).toContain(detail);
      expect(footer).toContain('HS 6302.60 for cotton terry towels. Made in India.');
      expect(footer).toContain('© 2026 Indoprime Global Exports Pvt. Ltd.');
    });

    test('has one main heading, headings in order, and a share picture', async ({ page, request }) => {
      await page.goto(address);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
      await expect(page.locator('h1')).toHaveCount(1);
      const levels = await page.locator('h1, h2, h3, h4').evaluateAll((all) => all.map((h) => Number(h.tagName[1])));
      levels.forEach((level, n) => expect(level - (levels[n - 1] ?? 0)).toBeLessThanOrEqual(1));
      if (address !== NOWHERE) await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://www.ipgexports.com${address}`);
      const picture = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(picture).toBe('https://www.ipgexports.com/share-image.jpg');
      expect((await request.get('/share-image.jpg')).ok()).toBe(true);
    });

    for (const [name, viewport] of [['wide', WIDE], ['phone', PHONE]] as const) {
      test(`axe finds nothing (${name})`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(address);
        await seeEverything(page);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
      });
    }

    test('does not scroll sideways at 320, 390, 768, 1024, 1440 and 1920 px', async ({ page }) => {
      await page.goto(address);
      for (const width of [320, 390, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const wider = await page.evaluate(() => {
          scrollTo({ left: 500, behavior: 'instant' });
          return { moved: scrollX, extra: document.documentElement.scrollWidth - innerWidth };
        });
        expect(wider, `at ${width} px`).toEqual({ moved: 0, extra: 0 });
      }
    });

    test('no number, part of the address or hyphenated word is cut over two lines', async ({ page }) => {
      await page.goto(address);
      const cut = new Set<string>();
      for (const width of [1440, 1280, 1024, 820, 412, 390, 360]) {
        await page.setViewportSize({ width, height: 900 });
        for (const text of await page.evaluate(cutInTwo)) cut.add(`${text} at ${width} px`);
      }
      expect([...cut]).toEqual([]);
    });

    test('asks no other website for anything, sets no cookie and breaks no safety rule', async ({ page, context }) => {
      const outside: string[] = [];
      const errors: string[] = [];
      page.on('request', (r) => new URL(r.url()).host !== 'localhost:4321' && outside.push(r.url()));
      // The browser notes that a page that doesn't exist answers with 404, as it should.
      page.on('console', (m) => m.type() === 'error' && !(address === NOWHERE && m.text().includes('404')) && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      const answer = await page.goto(address);
      expect(answer!.headers()['content-security-policy']).toContain("default-src 'self'");
      await seeEverything(page);
      expect(outside).toEqual([]);
      expect(errors).toEqual([]);
      expect(await context.cookies()).toEqual([]);
    });

    test('every picture has a text alternative and fixed dimensions, and the page says they are illustrative', async ({ page }) => {
      await page.goto(address);
      const wrong = await page.locator('img').evaluateAll((all) =>
        (all as HTMLImageElement[])
          .filter((img) => !img.hasAttribute('alt') || !img.getAttribute('width') || !img.getAttribute('height'))
          .map((img) => img.src),
      );
      expect(wrong).toEqual([]);
      await expect(page.locator('body')).toContainText('Pictures are illustrative.');
    });

    test('pictures come small and only when needed, and two fonts come first', async ({ page }) => {
      await page.goto(address);
      const photos = await page.locator('main img').evaluateAll((all) =>
        (all as HTMLImageElement[]).map((img) => ({
          kinds: [...(img.closest('picture')?.querySelectorAll('source') ?? [])].map((source) => source.type),
          last: img.getAttribute('src')!.split('.').pop(),
          loading: img.loading,
          first: img.fetchPriority === 'high',
        })),
      );
      for (const photo of photos) {
        expect(photo.kinds).toEqual(expect.arrayContaining(['image/avif', 'image/webp']));
        expect(photo).toMatchObject({ last: 'jpg', loading: photo.first ? 'eager' : 'lazy' });
      }
      expect(photos.filter(({ first }) => first).length).toBeLessThan(2);
      await expect(page.locator('link[rel=preload]')).toHaveCount(2);
      await expect(page.locator('link[rel=preload][as=font]')).toHaveCount(2);
    });

    test('the keyboard focus can always be seen, forwards and backwards', async ({ page }) => {
      await page.goto(address);
      const look = () =>
        page.evaluate(() => {
          const el = document.activeElement as HTMLElement;
          if (!el || el === document.body) return null;
          // The small round button is hidden, so its label carries the frame.
          const marked = el.matches('input[type=radio]') ? el.closest('label')! : el;
          const { outlineStyle, outlineWidth } = getComputedStyle(marked);
          const box = marked.getBoundingClientRect();
          const header = document.querySelector('header')!;
          const top = header.contains(el) || el.matches('.skip-link') ? 0 : header.getBoundingClientRect().bottom;
          return {
            name: (el.innerText || el.getAttribute('aria-label') || el.outerHTML).slice(0, 60),
            framed: outlineStyle !== 'none' && parseFloat(outlineWidth) >= 2,
            seen: box.bottom > top + 8 && box.top < innerHeight - 8 && box.right > 8 && box.left < innerWidth - 8,
          };
        });
      const wrong = new Set<string>();
      for (const key of ['Tab', 'Shift+Tab']) {
        for (let n = 0; n < 150; n++) {
          await page.keyboard.press(key);
          let focus = await look();
          if (!focus) break;
          // The border band glides to its place.
          for (let wait = 0; wait < 10 && focus && !focus.seen; wait++) {
            await page.waitForTimeout(100);
            focus = await look();
          }
          if (!focus?.framed || !focus.seen) wrong.add(`${key}: ${JSON.stringify(focus)}`);
        }
      }
      expect([...wrong]).toEqual([]);
    });

    test('is readable on paper, with no buttons', async ({ page }) => {
      await page.emulateMedia({ media: 'print' });
      await page.setViewportSize({ width: 703, height: 1000 }); // A4, less its margins
      await page.goto(address);
      const buttons = page.locator('header nav, footer nav, button, .button').filter({ visible: true });
      expect(await buttons.allInnerTexts()).toEqual([]);
      const pale = await page.evaluate(() => {
        const light = (colour: string) => {
          const [r, g, b] = colour.match(/[\d.]+/g)!.map((part) => Number(part) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number];
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const out: string[] = [];
        while (walker.nextNode()) {
          const text = walker.currentNode.textContent!.trim();
          const el = walker.currentNode.parentElement!;
          if (!text || !el.checkVisibility()) continue;
          const { color, printColorAdjust } = getComputedStyle(el);
          // Small marks keep their navy ground on paper. Everything else stands on white.
          if (printColorAdjust !== 'exact' && 1.05 / (light(color) + 0.05) < 4.5) out.push(`${text.slice(0, 40)} (${color})`);
        }
        return out;
      });
      // Gold is only for large figures.
      expect(pale.filter((text) => !text.includes('rgb(160, 130, 79)'))).toEqual([]);
      // A table stays a table, and nothing sticks out of the paper. The border band shows its first borders.
      for (const table of await page.locator('main table').all()) expect(await table.evaluate((el) => getComputedStyle(el).display)).toMatch(address === '/importing/' ? /block|grid|table/ : 'table');
      const cut = await page.locator('main *:not([data-band] *):visible').evaluateAll((all) =>
        all.filter((el) => !el.matches('.visually-hidden, .visually-hidden *') && el.getBoundingClientRect().right > innerWidth + 1).map((el) => el.outerHTML.slice(0, 60)),
      );
      expect(cut).toEqual([]);
    });

    for (const [name, viewport] of [['wide', WIDE], ['phone', PHONE]] as const) {
      test(`no picture is softer than the screen (${name})`, async ({ browser }) => {
        const context = await browser.newContext({ viewport, deviceScaleFactor: 2, baseURL: 'http://localhost:4321' });
        const page = await context.newPage();
        await page.goto(address);
        await seeEverything(page);

        const checked = new Set<string>();
        const soft = new Set<string>();
        const measure = async () => {
          for (const { file, has, needs, largest } of await page.evaluate(sharpness)) {
            checked.add(file);
            // A picture may only fall short of the screen when the kit has nothing larger.
            if (has < needs * 0.98 && has < largest) soft.add(`${file} is ${has} px wide and needs ${needs}`);
          }
        };
        await measure();

        // Some pictures only show when the visitor points at a row or moves the band.
        const rows = page.locator('[data-range] a');
        if (name === 'wide') {
          for (let n = 0; n < (await rows.count()); n++) {
            await rows.nth(n).hover({ position: { x: 20, y: 20 } });
            await page.waitForFunction(() =>
              [...document.querySelectorAll<HTMLImageElement>('[data-range] [data-active] img')].every((img) => img.naturalWidth),
            );
            await measure();
          }
        }
        for (const list of await page.locator('[data-band] ul').all()) {
          await list.evaluate((ul) => ul.scrollTo({ left: ul.scrollWidth, behavior: 'instant' }));
          await page.waitForFunction(() =>
            [...document.querySelectorAll<HTMLImageElement>('[data-band] li:last-child img')].every((img) => img.naturalWidth),
          );
          await measure();
        }

        expect([...soft]).toEqual([]);
        if (address === '/') expect(checked.size).toBeGreaterThan(18);
        await context.close();
      });
    }

    test('links lead to pages in the site map, and the contact links are right', async ({ page, request }) => {
      await page.goto(address);
      const links = await page.locator('a[href]').evaluateAll((all) => all.map((a) => a.getAttribute('href')!));
      // "Request samples" opens the form with samples already chosen.
      const inside = links.filter((href) => href.startsWith('/')).map((href) => href.replace(/^\/enquiry\/\?for=samples$/, '/enquiry/').split('#')[0]!);
      const pdf = '/catalogue/indoprime-bath-linen-catalogue.pdf';
      expect(inside.filter((href) => href !== pdf && !siteMap.includes(href))).toEqual([]);
      if (inside.includes(pdf)) {
        const file = await request.get(pdf);
        expect(file.headers()['content-type']).toBe('application/pdf');
      }
      for (const href of links.filter((link) => link.startsWith('#'))) await expect(page.locator(href)).toHaveCount(1);
      // The two official websites where a buyer can check what we say.
      const official = ['https://www.trade-tariff.service.gov.uk/commodities/6302600090?country=IN', 'https://www.mca.gov.in/'];
      const allowed = /^(\/|#|mailto:laveena\.belani@ipgexports\.com($|\?subject=Bath%20linen%20enquiry&body=)|tel:\+919833385579$|https:\/\/wa\.me\/919833385579\?text=)/;
      expect(links.filter((href) => !allowed.test(href) && !official.includes(href))).toEqual([]);
    });

    for (const [name, viewport] of [['wide screen', WIDE], ['phone', PHONE]] as const) {
      test(`buttons and links are at least 44 px high on a ${name}`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(address);
        const small = await page.locator('a[href], button, input:not([type=radio]), select, textarea, summary, fieldset label').evaluateAll((all) =>
          (all as HTMLElement[])
            // Not the field that only bots see, and not a link inside a sentence.
            .filter((el) => el.checkVisibility() && !el.matches('.skip-link, .visually-hidden *') && !el.closest('p')?.innerText.replace(el.innerText, '').trim())
            // On a wide screen the weights stand on the picture, each as high as its towel (docs/DECISIONS.md).
            .map((el) => ({ el, least: el.matches('label') && getComputedStyle(el).position === 'absolute' ? 36 : 43.5 }))
            .map(({ el, least }) => ({ text: el.innerText || el.outerHTML.slice(0, 80), height: el.getBoundingClientRect().height, least }))
            .filter(({ height, least }) => height < least)
            .map(({ text, height }) => `${text}: ${height}`),
        );
        expect(small).toEqual([]);
      });
    }
  });
}
