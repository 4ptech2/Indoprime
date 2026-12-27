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

## Stage 3, December 2026

| Choice | Reason |
|---|---|
| The page and the handler from Appendix A share one file of rules, `src/lib/enquiry.ts`: which fields are needed, how long a text may be, and what the fields are called | A buyer never passes the check on the page and then fails the one behind it |
| The handler no longer has a "Quantity" detail | The form has no such field. Every towel has its own quantity |
| What a buyer types is kept in the browser tab until it is sent or the tab is closed | They can go and look at a towel and come back. The privacy page says so |
| Cloudflare's spam check loads when somebody first touches the form, and shows itself only if a visitor has to tick a box | Most visitors never see it. Tried with Cloudflare's test keys, under the strict headers |
| "Send by WhatsApp" and "Send by email" check the form first, like the send button | Otherwise an enquiry could arrive without a name or an address to answer |
| The two links carry a shorter text when the enquiry is very long, 1,900 characters by email and 4,000 by WhatsApp. The page then says so and offers "Copy the whole text" | Mail programs on Windows refuse longer links. The message is cut first, then the towels |
| After a failed try "Send enquiry" stays, below WhatsApp and email | A second try often works |
| "Request samples" chooses samples once. A reload keeps what the visitor chose afterwards | The form should not overrule the buyer |
| Texts that section 7 does not give: "Towels", "See all towels", "Add more towels", "Please check these fields:", "Your text is long, so these two carry a shorter one.", "Copy the whole text", "One more step: tick the box above.", "This form needs JavaScript. Please write to us by WhatsApp, phone or email instead.", and "Write to us directly" beside the form | The form needs them. None adds a claim |
| The country suggestions are a plain list in `src/data/countries.json` | They help with typing. Any other text is accepted too |
| The catalogue lies open like the booklet on wide screens: the cover is a right-hand page with the introduction beside it, the back is a left-hand page with the download beside it | It follows the brief's order of pages and fills the two empty halves with something useful |
| Without JavaScript a catalogue page leads to the same page of the PDF | It then still opens larger |
| The Importing page has a small table below the texts on FOB and CIF: which part of the way is "In our price" and which "You pay" | It answers "who pays the freight" at a glance. "Duty, VAT and transport from your port: You pay" follows from the two terms themselves. The owner reads it with the rest of the page |
| The privacy page says "24 months" and "Last updated 27 December 2026", the draft's own proposal | A page with open brackets can't go online. Both wait for the owner's approval |
| The privacy page also says that what is typed into the form stays in the browser until it is sent | Because it does, see above |
| Short texts that section 7 does not give: "Choose a page to see it larger." on the catalogue page, and the names of the parts in the Importing table | A heading or a tool needs a line |
| More files than in section 10: `EnquiryForm`, `Facts`, `Field`, `enquiry.ts`, `enquiry-text.ts`, `spam-check.ts`, and a small test server with stand-ins for the spam check and the email service | Each keeps one matter in one place. The tests send real enquiries through the real handler without reaching anybody's mailbox |

## Stage 4, December 2026

| Choice | Reason |
|---|---|
| Every page can be printed: dark letters on white, tables as tables, no buttons, the company details at the end | Buyers pass a specification on, on paper or as a PDF. The brief doesn't ask for it. It costs a few lines of CSS |
| The rule that hides an address from search engines sits in `public/_headers`: every address is hidden, except www.ipgexports.com | The preview can't be found by accident, and nobody has to remember to open the site on launch day |
| The not-found page has to pass the same checks as every other page | A buyer with a mistyped address sees it first |
| Numbers such as "325–710", hyphenated words and the parts of the address are never cut over two lines, and a check on every page keeps it so | Half a number is easy to misread |
| The site was also tried in Firefox 153 and in Safari's engine (WebKitGTK 2.52), outside the project's own checks, which run in Chrome's | The brief asks for all of them. A real iPhone, a real Android phone and WhatsApp's own browser are still to be tried on the preview |

## Stages 5 and 6, December 2026

| Choice | Reason |
|---|---|
| The first preview is a private page on claude.ai | A Cloudflare preview needs the owner's account. This way the owner can try the site on a phone today. Its form offers WhatsApp and email only. The real preview address is part A of `docs/GO-LIVE.md` |
| Two marks around every page tell Cloudflare to leave email addresses alone, and a check on every page keeps them there | Cloudflare otherwise replaces them by "[email protected]" and brings them back with a script. The law wants the company's address readable on every page |
| The host runs the checks for types and numbers before it builds the site | A version with a wrong size or weight never goes online. The old one stays. The browser tests don't run there: they need a browser, and they ran before |
| `docs/GO-LIVE.md` has more steps than section 15: a preview before anything touches the domain, a text copy of every record, a look at DNSSEC, an email test before the move as well as after it, and the ways back | Cloudflare's scan can miss the record that signs the company's email, a screenshot cuts long values off, and Namecheap doesn't put old records back by itself |
| The keys are entered before the form is switched on | No buyer meets a send button that can't send |
| The guide has the owner rename the branch to `main` | Everything saved on the published branch goes online. With a branch of its own, a change waits until the owner presses "Merge pull request" |

## Public repository

- The owner chose on 27 December 2026 to keep the GitHub repository public. The brief expected a private one.
- The research report is not in the repository, because it discusses other companies by name. The brief asked for it in `docs/research/`. Git ignores that folder.
