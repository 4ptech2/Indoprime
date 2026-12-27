import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';
import { PHONE, seeEverything, siteMap } from './support/site';

const LIVE = 'https://www.ipgexports.com';

/** The table of titles and descriptions in the brief, section 11. */
const wanted = [...readFileSync('docs/BRIEF.md', 'utf8').matchAll(/^\| `(\/[^`]*)` \| ((?:[^|\\]|\\\|)+) \| ([^|]+) \|$/gm)]
  .map(([, address, title, description]) => ({ address: address!, title: title!.replace('\\|', '|').trim(), description: description!.trim() }))
  .filter(({ title }) => title.includes('Indoprime'));

type Thing = Record<string, unknown> & { '@type': string };

async function structuredData(page: Page): Promise<Thing[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.flatMap((block) => {
    const data = JSON.parse(block);
    expect(data['@context']).toBe('https://schema.org');
    return data['@graph'] as Thing[];
  });
}

test('titles and descriptions are the ones from the brief', async ({ page }) => {
  expect(wanted.map(({ address }) => address).sort()).toEqual([...siteMap].sort());
  for (const { address, title, description } of wanted) {
    await page.goto(address);
    expect(await page.title(), address).toBe(title);
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', description);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', description);
  }
});

test('search engines learn the legal name, address, contact and company number', async ({ page, request }) => {
  await page.goto('/');
  const data = await structuredData(page);
  const company = data.find((thing) => thing['@type'] === 'Organization')!;
  expect(company).toMatchObject({
    name: 'Indoprime Global Exports Pvt. Ltd.',
    legalName: 'INDOPRIME GLOBAL EXPORTS PRIVATE LIMITED',
    url: `${LIVE}/`,
    email: 'laveena.belani@ipgexports.com',
    telephone: '+919833385579',
    identifier: { '@type': 'PropertyValue', propertyID: 'CIN', value: 'U46909MH2025PTC450223' },
    address: {
      '@type': 'PostalAddress',
      streetAddress: '23, Progressive Ambience, Plot No. 15/5, Sector 11, Koparkhairane',
      addressLocality: 'Navi Mumbai',
      addressRegion: 'Maharashtra',
      postalCode: '400709',
      addressCountry: 'IN',
    },
  });
  expect((await request.get(new URL(company.logo as string).pathname)).headers()['content-type']).toBe('image/png');
  const site = data.find((thing) => thing['@type'] === 'WebSite')!;
  expect(site).toMatchObject({ name: 'Indoprime', url: `${LIVE}/`, publisher: { '@id': company['@id'] } });
});

test('the way back on a towel page is also there for search engines', async ({ page }) => {
  await page.goto('/towels/pool-towels/');
  const [trail] = await structuredData(page);
  expect(trail).toEqual({
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Towels', item: `${LIVE}/towels/` },
      { '@type': 'ListItem', position: 2, name: 'Pool towels', item: `${LIVE}/towels/pool-towels/` },
    ],
  });
});

test('no page claims a product with a price, a rating or a list of questions', async ({ page }) => {
  for (const address of siteMap) {
    await page.goto(address);
    const types = JSON.stringify(await structuredData(page)).match(/"@type":"\w+"/g) ?? [];
    expect(types.filter((type) => /Product|Offer|Rating|Review|FAQ|Question/.test(type)), address).toEqual([]);
  }
});

test('the sitemap lists every page once, and robots.txt points to it', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${LIVE}/sitemap-index.xml`);
  const index = await (await request.get('/sitemap-index.xml')).text();
  const parts = [...index.matchAll(/<loc>https:\/\/www\.ipgexports\.com([^<]+)<\/loc>/g)].map(([, path]) => path!);
  const listed: string[] = [];
  for (const part of parts) {
    listed.push(...[...(await (await request.get(part)).text()).matchAll(/<loc>https:\/\/www\.ipgexports\.com([^<]+)<\/loc>/g)].map(([, path]) => path!));
  }
  expect(listed.sort()).toEqual([...siteMap].sort());
});

test('only the live address may appear in search engines', async ({ request }) => {
  for (const address of ['/', '/towels/pool-towels/', '/catalogue/indoprime-bath-linen-catalogue.pdf']) {
    const robots = async (host: string) => (await request.get(address, { headers: { Host: host } })).headers()['x-robots-tag'];
    expect(await robots('www.ipgexports.com'), address).toBeUndefined();
    for (const host of ['localhost:4321', 'ipgexports.com', 'indoprime-website.example.workers.dev', '1a2b3c-indoprime-website.example.workers.dev']) {
      expect(await robots(host), `${address} on ${host}`).toBe('noindex');
    }
  }
});

test.describe('weight', () => {
  test('the first picture on a phone weighs at most 160 KB', async ({ browser }) => {
    const context = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 3, isMobile: true, hasTouch: true, baseURL: 'http://localhost:4321' });
    const page = await context.newPage();
    await page.goto('/');
    const file = await page.locator('main img').first().evaluate((img: HTMLImageElement) => img.decode().then(() => img.currentSrc));
    expect((await (await context.request.get(file)).body()).length / 1024).toBeLessThan(160);
    await context.close();
  });

  test('a towel page sends at most 30 KB of script, compressed', async ({ page }) => {
    const files = new Map<string, number>();
    page.on('response', async (answer) => {
      if (answer.request().resourceType() === 'script') files.set(answer.url(), gzipSync(await answer.body()).length);
    });
    for (const address of siteMap.filter((path) => path.startsWith('/towels/'))) {
      files.clear();
      await page.goto(address, { waitUntil: 'networkidle' });
      const total = [...files.values()].reduce((sum, size) => sum + size, 0) / 1024;
      expect(total, address).toBeGreaterThan(1);
      expect(total, address).toBeLessThan(30);
    }
  });

  for (const address of ['/', '/towels/white-bath-towels/', '/catalogue/']) {
    test(`nothing jumps while ${address} loads slowly`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: PHONE, deviceScaleFactor: 2, isMobile: true, hasTouch: true, baseURL: 'http://localhost:4321' });
      const page = await context.newPage();
      // Fonts and pictures arrive late, as on a slow phone.
      await page.route(/\.(woff2|avif|webp|jpg)/, async (route) => {
        await new Promise((done) => setTimeout(done, 400));
        await route.continue().catch(() => undefined);
      });
      await page.addInitScript(() => {
        const shifts = ((window as unknown as { shifts: number[] }).shifts = [] as number[]);
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) shifts.push(entry.value);
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(address);
      await seeEverything(page);
      await page.waitForTimeout(500);
      const sum = await page.evaluate(() => (window as unknown as { shifts: number[] }).shifts.reduce((total, shift) => total + shift, 0));
      expect(sum).toBeLessThan(0.05);
      await context.close();
    });
  }
});
