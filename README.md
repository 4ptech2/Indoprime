# The Indoprime website

This is the website of Indoprime Global Exports Pvt. Ltd., made for www.ipgexports.com. It is not online yet.

| Stage | State |
|---|---|
| 1. The look: home page, header and footer | Built, waiting for the owner's opinion |
| 2. The range: towel pages, borders, made to order | Not started |
| 3. The enquiry form, importing, catalogue, about, privacy | Not started |
| 4 to 6. Finish, preview, live | Not started |

Until stage 3 is done, the menu leads to pages that do not exist yet.

## The easy way

You don't have to do any of the steps below yourself. Open this repository in Claude Code and write what you want in your own words. For example: "Change the first sentence on the home page to …" or "Here is the new catalogue. Replace the old one."

To go on with the building work, write:

> Read CLAUDE.md, docs/BRIEF.md, docs/DECISIONS.md and docs/OPEN-ITEMS.md, then continue with the next stage.

## Start the site on your own computer

1. Install Node.js, version 22.23.4 or newer, from nodejs.org.
2. Open a terminal in the project folder. The first time, type this and wait until it has finished:

   ```bash
   npm install
   ```

3. Start the site:

   ```bash
   npm run dev
   ```

4. Open http://localhost:4321 in your browser. The page follows every change you save. To stop, press Ctrl and C in the terminal.

## Change a text

| What | File |
|---|---|
| The words on the home page | `src/pages/index.astro` |
| Company name, company number, address, phone, email, contact | `src/data/company.json` |
| Sizes, GSM, weights and names of the towels | `src/data/products.json` |
| Names of the borders and where they are used | `src/data/borders.json` |
| The menu | `src/lib/menu.ts` |
| Colours and type | `src/styles/tokens.css` |

Every size, GSM and weight on the site comes from `products.json`. Change a number there and nowhere else.

Then run the checks. They stop you when a page contains a word the company must not use, a number that is not in the catalogue, or a link that leads nowhere. Type them one after the other:

```bash
npm run check
```

```bash
npm test
```

```bash
npm run build
```

```bash
npm run test:e2e
```

On a new computer the last one needs its browser first. Do this once:

```bash
npx playwright install chromium
```

## Replace the catalogue

Three things belong together. Always change all three:

1. The PDF: `public/catalogue/indoprime-bath-linen-catalogue.pdf`. Keep the file name. The size shown on the site ("3 MB") follows by itself.
2. The eight page pictures: `src/assets/catalogue-pages/page-1.jpg` to `page-8.jpg`.
3. The numbers: `src/data/products.json`.

## Publish

This comes in stages 5 and 6. The steps will be in `docs/GO-LIVE.md`. Until then nothing in this folder is online.

**Don't change the settings of the domain ipgexports.com on your own.** The company's email runs on the same domain and could stop working.

## Where to find what

| Folder or file | Contents |
|---|---|
| `docs/BRIEF.md` | The full brief. Section 2 holds the rules that come before everything else |
| `docs/DECISIONS.md` | Choices made while building, with the reasons |
| `docs/OPEN-ITEMS.md` | Facts that are missing, and questions for the owner |
| `src/` | The site itself: pages, parts, pictures, data |
| `public/` | Files that go online as they are: icons, the catalogue PDF, the safety rules for the browser |
| `tests/` | The checks |
