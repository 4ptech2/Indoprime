# Decisions

Each choice that differs from `docs/BRIEF.md`, or that the brief left open, with the reason. Newest at the bottom.

## Stage 1, December 2026

| Choice | Reason |
|---|---|
| `compressHTML: true` in `astro.config.mjs` | Astro 7 otherwise removes the space between two neighbouring links or labels |
| `cssTarget` names browser versions in `astro.config.mjs` | Astro 7 otherwise writes CSS for the newest browsers only. The brief asks for phones from the last two years |
| Playwright is fixed at 1.63.0 | It matches the browser already installed on the build machine |
| `wrangler.jsonc` serves the pages only, for now | The form handler from Appendix A is stage 3. The page tests already run on Cloudflare's own server with the strict headers |
| Five `npm audit` warnings are left as they are | They sit in a tool that tidies SVG files while the site is built, and it only reads our own files. Nothing of it reaches visitors. The offered fix would go back to Astro 5 |
| The header on the home page is solid navy, not see-through | It stays at the top while the page scrolls, and the text would shine through it. Its navy is that of the hero, so the top of the page looks like the preview |
| On windows less than 480 px high the header scrolls away | On a phone held sideways it would take a fifth of the screen |
| The full menu, and the range list with one large picture, start at 1100 px. Narrower windows get the phone version with more room | Below 1100 px the six menu items and the button do not fit in one row |
| From 700 px the "Request a quotation" button stands beside "Menu" | A tablet has the room, and it is the most important button |
| Changes of layout are measured in `em`, not `px` | They then follow a visitor who has set larger letters. Tried with letters twice as large |
| The weights stand on the picture only on windows of 1100 px and more that are used with a mouse. Everywhere else, tablets included, they are a grid of four by two below it | On the picture each label is as high as its towel, 26 to 52 px. That suits a mouse but not a finger. It is the only exception to the 44 px rule |
| The towels in the picture can be touched too, and a short gold line marks the chosen one | Section 6.1: the buyer picks a weight by touching a real stack of towels. The page never scrolls by itself when that happens |
| "Add to enquiry" already works, and the header counts | The list is kept in the visitor's own browser. The enquiry page that shows it is stage 3 |
| The gym picture in the range list shows its right half | It is twice as wide as it is high. This way the rolled towel stays whole |
| On phones the catalogue picture is shown whole | A crop would cut through the open catalogue |
| The border band has the words "Previous" and "Next" below it, and its pictures are a little wider on very wide screens | Words need no explaining. The band never moves by itself |
| The home page has the company details twice, in the company section and in the footer. The footer starts with the page links | The brief asks for both places. With the links between them, the same lines do not stand directly below each other |
| A few files more than in section 10: `Pic`, `Hero`, `fonts.css`, `range.ts`, `menu.ts`, `pictures.ts`, `catalogue-pdf.ts`, `scripts/enquiry.ts`, and a test file each for the home page and for large letters | Each keeps one matter in one place |

## Stage 2, December 2026

The owner asked on 27 December 2026 for all stages in one go, by the designer's own recommendations. The stops after stages 3 and 5 therefore fall away. Whatever section 16 calls "before launch" still waits for the owner.

| Choice | Reason |
|---|---|
| On `/towels/` the table comes first and the wide picture after it, with the catalogue's line about Pantone colours below | The buyer sees nine names, sizes and weights at once. Touching a row changes nothing further down |
| Tables start at 992 px. Narrower windows show each towel as a block, two beside each other on tablets | Seven columns do not fit in less. The table keeps its meaning for screen readers either way |
| On phones the inches stand in grey beside the centimetres | Nothing is left out, and the main size stays easy to find |
| "Bath towel" stands once for the seven rows that share the name | As in the catalogue |
| The drawing of the sizes also has gold lines on the gym towel and a frame on the bathmats | As in the catalogue |
| Face towels have their method line turned round: "Piece weight is calculated from GSM and size, to the nearest gram." | The catalogue gives their GSM and works out the weight. The usual line would not be true for them |
| "Request a quotation" and "Request samples" also stand on the made-to-order page | It is where a buyer decides to write |
| Only the towel pages have a way back ("Towels / Pool towels") | They are the only pages one level down |
| "Request samples" links to `/enquiry/?for=samples` | The form then has samples already chosen |
| Short headings and helper lines that section 7 does not give: "Sizes and weights", "The border, close up", "The five steps of an order", "Width × length in centimetres. The gold lines show where the borders sit.", "Type a size and a piece weight to see the GSM, or go the other way and find the piece weight.", "GSM is the piece weight in grams divided by the area in square metres, rounded to the nearest 5." | A heading or a tool needs a line. None of them adds a claim |
| More files than in section 10: `Breadcrumb`, `ClosingBand`, `Text`, `gsm.ts`, `towel-facts.ts`, `towel-pages.ts` | Each keeps one matter in one place |

## Public repository

- The owner chose on 27 December 2026 to keep the GitHub repository public. The brief expected a private one.
- The research report is not in the repository, because it discusses other companies by name. The brief asked for it in `docs/research/`. Git ignores that folder.
