import { expect, test } from '@playwright/test';
import { NOWHERE, pages, PHONE, WIDE } from './support/site';

// A visitor can set the browser to letters twice as large. This starts the browser that way.
test.use({ launchOptions: { args: ['--blink-settings=defaultFontSize=32'] } });

for (const address of [...pages, NOWHERE]) {
  for (const viewport of [WIDE, PHONE]) {
    test(`${address} still fits at ${viewport.width} px with the text twice as large`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(address);
      expect(await page.evaluate(() => getComputedStyle(document.body).fontSize)).toBe('34px');
      const sheet = page.locator('[data-picker] fieldset label', { hasText: 'Bath sheet' });
      if (await sheet.count()) await sheet.click(); // the longest weight, "565–800 g"

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      // Every piece of text that can be seen, and the box it has to stay in.
      // The border band and the drawing of the sizes are meant to be moved sideways.
      const cut = await page.evaluate(() => {
        const hidden = (el: Element | null): boolean => !!el && (getComputedStyle(el).clipPath !== 'none' || hidden(el.parentElement));
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const out: string[] = [];
        while (walker.nextNode()) {
          const text = walker.currentNode;
          const el = text.parentElement!;
          if (!text.textContent!.trim() || !el.checkVisibility() || el.closest('[data-band] ul, [data-scale]') || hidden(el)) continue;
          const range = document.createRange();
          range.selectNodeContents(text);
          const box = (el.closest('[data-panel], fieldset label') ?? document.body).getBoundingClientRect();
          if (range.getBoundingClientRect().right > box.right + 1) out.push(text.textContent!.trim().slice(0, 40));
        }
        return out;
      });
      expect(cut).toEqual([]);
    });
  }
}
