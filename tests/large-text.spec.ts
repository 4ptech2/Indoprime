import { expect, test } from '@playwright/test';
import { pages, PHONE, WIDE } from './support/site';

// A visitor can set the browser to letters twice as large. This starts the browser that way.
test.use({ launchOptions: { args: ['--blink-settings=defaultFontSize=32'] } });

for (const address of pages) {
  for (const viewport of [WIDE, PHONE]) {
    test(`${address} still fits at ${viewport.width} px with the text twice as large`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(address);
      expect(await page.evaluate(() => getComputedStyle(document.body).fontSize)).toBe('34px');
      const sheet = page.locator('[data-picker] fieldset label', { hasText: 'Bath sheet' });
      if (await sheet.count()) await sheet.click(); // the longest weight, "565–800 g"

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      const cut = await page.locator('h1, h2, h3, p, dt, dd, a, button, label span').evaluateAll((all) =>
        (all as HTMLElement[])
          .filter((el) => el.checkVisibility() && !el.closest('[data-band] ul'))
          .filter((el) => getComputedStyle(el).clipPath === 'none' && el.innerText.trim())
          .filter((el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return range.getBoundingClientRect().right > (el.closest('[data-panel], fieldset label') ?? document.body).getBoundingClientRect().right + 1;
          })
          .map((el) => el.innerText.slice(0, 40)),
      );
      expect(cut).toEqual([]);
    });
  }
}
