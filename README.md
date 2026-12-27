# The Indoprime website

This is the website of Indoprime Global Exports Pvt. Ltd., made for www.ipgexports.com. It is not online yet.

| Stage | State |
|---|---|
| 1 to 4. The look, the range, the enquiry form, all other pages, the finish | Built and checked |
| 5. A preview address to try on a phone | Prepared. It needs the owner's Cloudflare account: `docs/GO-LIVE.md`, part A |
| 6. Live at www.ipgexports.com | Prepared step by step: `docs/GO-LIVE.md`, parts B to E. First, the owner settles items 1 to 5 in `docs/OPEN-ITEMS.md` |

## The easy way

You don't have to do any of the steps below yourself. Open this repository in Claude Code and write what you want in your own words. For example: "Change the first sentence on the home page to …" or "Here is the new catalogue. Replace the old one."

To put the site online, write:

> Read CLAUDE.md, docs/BRIEF.md, docs/DECISIONS.md, docs/OPEN-ITEMS.md and docs/GO-LIVE.md. Then go through GO-LIVE.md with me, one step at a time.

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

The form offers WhatsApp and email there. "Send enquiry" only works on the live site, because its keys are kept at Cloudflare.

## Change a text

| What | File |
|---|---|
| The words on the home page | `src/pages/index.astro` |
| The words on the other pages | The file with the page's name in `src/pages/`, for example `about.astro` or `privacy.astro` |
| The words on the nine towel pages | `src/data/towel-pages.ts` |
| Company name, company number, address, phone, email, contact | `src/data/company.json` |
| The mailbox that receives the form | `ENQUIRY_TO` in `wrangler.jsonc` |
| Sizes, GSM, weights and names of the towels | `src/data/products.json` |
| Names of the borders and where they are used | `src/data/borders.json` |
| The questions in the enquiry form | `src/components/EnquiryForm.astro` and `src/lib/enquiry.ts` |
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

`docs/GO-LIVE.md` has every step, in the right order, with what you should see and what to do when something goes wrong. Until part A is done, nothing in this folder is online.

Once the site is live, a change goes online when you press **Merge pull request** on GitHub. Cloudflare first checks the types and the numbers. If something is wrong there, the old version stays online.

**Don't change the settings of the domain ipgexports.com on your own.** The company's email runs on the same domain and could stop working.

## Where to find what

| Folder or file | Contents |
|---|---|
| `docs/BRIEF.md` | The full brief. Section 2 holds the rules that come before everything else |
| `docs/DECISIONS.md` | Choices made while building, with the reasons |
| `docs/OPEN-ITEMS.md` | Facts that are missing, and questions for the owner |
| `docs/GO-LIVE.md` | How the site goes online without stopping the company's email |
| `src/` | The site itself: pages, parts, pictures, data |
| `public/` | Files that go online as they are: icons, the catalogue PDF, the safety rules for the browser |
| `worker/` | The small program that turns a sent form into an email. It stores and logs nothing a buyer writes |
| `wrangler.jsonc` | The settings for Cloudflare. No secrets |
| `tests/` | The checks |
