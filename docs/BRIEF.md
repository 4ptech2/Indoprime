# Indoprime website: build prompt for Claude Code

27 December 2026. Everything needed to build www.ipgexports.com from an empty GitHub repository.

You are the designer and the developer of this website. Read this whole file before you write any code. Then follow the build order in [section 13](#13-build-order) and stop where it says STOP.

**Contents**

1. [Start here](#1-start-here)
2. [Rules that outrank everything else](#2-rules-that-outrank-everything-else)
3. [The business and its buyers](#3-the-business-and-its-buyers)
4. [What to borrow from other websites](#4-what-to-borrow-from-other-websites)
5. [Site map](#5-site-map)
6. [Design](#6-design)
7. [Pages and words](#7-pages-and-words)
8. [Features](#8-features)
9. [The kit](#9-the-kit)
10. [Technical plan](#10-technical-plan)
11. [Search and sharing](#11-search-and-sharing)
12. [Quality bar](#12-quality-bar)
13. [Build order](#13-build-order)
14. [Acceptance checks](#14-acceptance-checks)
15. [Going live](#15-going-live)
16. [Questions for the owner](#16-questions-for-the-owner)
17. [After launch](#17-after-launch)
18. [Appendix A: tested code](#appendix-a-tested-code)
19. [Appendix B: CLAUDE.md](#appendix-b-claudemd)
20. [Sources](#sources)

---

## 1. Start here

### What you have been given

| Upload | What it is | What to do with it |
|---|---|---|
| This file | The brief | Save it as `docs/BRIEF.md` |
| `indoprime-website-kit.zip` | Pictures, logo, product data, the catalogue, two design previews | Unpack it as [section 9](#9-the-kit) shows |
| The research report on reference websites, buyers and rules | Background reading | Read it once and save it in `docs/research/`. [Section 4](#using-the-research-report) says what to take from it |

If the kit is missing, ask for it before you build. Don't replace it with stock or generated pictures.

### Who decides

1. [Section 2](#2-rules-that-outrank-everything-else) of this file.
2. What the owner tells you in the chat. If a request breaks section 2, say which rule it breaks and ask.
3. The rest of this file and the data in the kit.
4. The research report.

### How to work

- Most decisions are already made here. Don't reopen them. Ask only about the items in [section 16](#16-questions-for-the-owner).
- Never invent a fact, number, name, promise or certificate. If something is missing, leave the line out of the public page and add it to `docs/OPEN-ITEMS.md`.
- Use the words in [section 7](#7-pages-and-words) as written. You may shorten a line that doesn't fit, but don't add claims.
- If the repository already has a framework or a host, keep it, adapt this plan, and tell the owner what you kept.
- Library versions move quickly. Read the current setup page of each tool before you install it.
- Commit small, working steps. Note each choice that differs from this file in `docs/DECISIONS.md`, with the reason.

### First three actions

1. Check that the GitHub repository is **private**. If it isn't, tell the owner before you add anything.
2. Save the brief, unpack the kit, and create `CLAUDE.md` from [Appendix B](#appendix-b-claudemd).
3. Look at `reference/home-desktop.jpg` and `reference/home-phone.jpg` in the kit. They show the look this file describes, made with the real pictures. Then start stage 1.

---

## 2. Rules that outrank everything else

### 2.1 Company details, on the home page and in every footer

Indian company law (rule 26 of the Companies (Incorporation) Rules 2014) says that a company's website must show these on its home page. Put them in the site footer and in the home page's company section, as real text, not as a picture. The data is in `data/company.json`.

| Item | Text |
|---|---|
| Name | Indoprime Global Exports Pvt. Ltd. |
| Company number | CIN U46909MH2025PTC450223 |
| Registered office | 23, Progressive Ambience, Plot No. 15/5, Sector 11, Koparkhairane, Navi Mumbai, Maharashtra 400709, India |
| Phone and WhatsApp | +91 98333 85579 |
| Email | laveena.belani@ipgexports.com |
| Contact for enquiries and complaints | Laveena Belani, Member of the Board of Directors |

The owner has approved showing the address and this contact name.

### 2.2 Never publish, never commit

- **Names, towns or regions of mills and suppliers, buying prices, margins, target prices or budgets.** The owner has an internal business guide with these. You don't need it. If it turns up in the chat or the repository, don't quote it, don't commit it, and tell the owner.
- **Anything about Laveena Belani beyond her name and role.** No qualifications, experience, age or photograph. Name nobody else.
- **Prices**, price ranges, discounts or payment terms.
- **A minimum order figure**, until the owner gives one. Use the wording in section 7.
- **A name for the range.** The owner dropped the idea. Say "the range" or "bath linen".
- **Free samples.** Samples are sent at cost. Don't say that the cost comes off a later order.
- **Any towel above 800 g**, and any weight in pounds per dozen.
- **Any remark about bathmats and customs.** The owner removed that line from the catalogue.

### 2.3 Claims

Trade advertising in the UK must not mislead, and Indoprime can't prove most of what such sites usually claim. Being exact is also what will set this site apart.

| Say | Don't say |
|---|---|
| "Export company", "from Indian mills" | Manufacturer, factory, factory-direct, our mill, our looms |
| "Terry towels" for the range. "100% cotton" only on the two rows where `products.json` says so | "100% cotton" for the whole range, Egyptian cotton, organic |
| "Weighed and checked before they ship" | Wash counts, "lasts longer", test results |
| "Made in India" | Any number of countries, customers, orders or years in business |
| "Registered in June 2025" | "Established", "trusted by", "leading", reviews, awards, client logos |
| Nothing at all about certificates | OEKO-TEX, GOTS, Better Cotton, ISO, Sedex, BSCI, "certified", their logos |
| Plain facts | Eco-friendly, sustainable, green, world-class, finest |
| "Premium hotel bath towel" and "Luxury hotel bath towel", because they are product names | Premium or luxury as praise |
| Nothing about reply times, until the owner agrees to one | "We reply within 24 hours" |

[Section 14](#14-acceptance-checks) turns this table into an automatic test.

### 2.4 Pictures

- Use only the pictures in the kit. They are 3D illustrations made for Indoprime, and the company may use them freely.
- They are not photographs of stock, so each page that shows them also carries the line "Pictures are illustrative."
- No stock photos, no generated pictures, and nothing copied from another company's site or catalogue.

---

## 3. The business and its buyers

Indoprime is an export company in Navi Mumbai, India. It doesn't own a mill. It buys finished terry towels from Indian mills, checks them, and ships them abroad under its own name. It is new, and the site says so.

| Buyer | What they buy first | What they need from the site |
|---|---|---|
| UK importers and wholesalers of hotel linen | White bath towels of 450 to 600 g, with hand towels and bathmats in the same container | Exact sizes, GSM and weights, UK import duty, FOB and CIF |
| UAE hotel-supply traders | White sets and striped pool towels, in smaller first orders | WhatsApp, quick quotation, UAE import duty |
| Salon, spa and gym suppliers in both countries | Black, coloured and gym towels with a logo | Colour matching, logo options, samples |

**The site has four jobs, in this order:**

1. In ten seconds, make clear what Indoprime sells, that it is an export company, and how to ask for a price.
2. Let a buyer check every size, GSM, weight and border without asking anyone.
3. Turn a visit into an enquiry that has enough detail to quote from.
4. Let a careful buyer check that the company is real.

Research on business buyers backs this order. Most have a shortlist before they contact anyone, missing product details make them doubt a supplier, and forms placed in front of information put them off. So nothing on this site sits behind a form.

**Words to get right.** GSM is grams per square metre. Higher means thicker and heavier. Piece weight is what one finished towel weighs. FOB and CIF are the two ways to quote ([section 7.7](#77-importing-from-india-importing)). In tables, GSM always comes before piece weight.

---

## 4. What to borrow from other websites

These were read live on 27 December 2026, some by the research run. The first four sell in almost the same way as Indoprime.

| Site | Why it matters here | Borrow | Leave |
|---|---|---|---|
| Amstel Linens, amstellinens.com | Young hotel linen supplier that sells by quotation | "Request a quote" and "Request samples" side by side. A short, numbered order process | Buyer cards that repeat one sentence, the scrolling ticker |
| Adalwin Global, adalwinglobal.com | Indian export house that places orders with several mills | "Add to list" on each product, feeding one enquiry. Honest status beside each certificate | Heavy jargon, too much on one page |
| Anabyn, anabyn.com | Indian towel exporter, registered in 2025 | A catalogue page that says plainly there are no prices and explains GSM. A page where buyers can check the company's registrations | Too many tools, search phrases stuffed into headings, calling itself a manufacturer |
| DubaiTowels, dubaitowels.com | UAE towel trader | Choose several towels, then ask for one combined quotation | 19 categories |
| Tulip Towel, tuliptowel.com.pk/hotel-towel | Pakistani exporter to the same buyers | A panel of key facts above the text: GSM, sizes, lead time | Wash-count claims, unrelated products |
| Epitex UK, epitex.co.uk | What a UK hotel buyer sees today | Calm opening, range table with sizes in cm | "Mill-backed" claims, shop prices |
| Dibella, dibellatextiles.com | European supplier of hotel textiles | Catalogue page with PDF downloads that show the file size. A repeated, simple offer of samples or the catalogue. 60 px headings in one sans-serif, square corners, one accent colour | The flipbook viewer, consent walls over content |
| Resuinsa, en.resuinsa.com | Spanish hotel textile maker | "Catalogues" in the main menu. Warm off-white background, charcoal text, square buttons | Long corporate menus |
| Rivolta Carmignani, rivoltacarmignani.com | Italian hotel linen | Large, quiet pictures and very few words on an off-white background | The long strip of hotel logos, the video opening |
| Kvadrat, kvadrat.dk | Trade textiles, very well designed | One typeface, products first, nothing decorative | Its scale |

If you have a browser, open the first seven at 1440 px and 390 px wide before you design. Learn the structure. Don't copy their words, pictures, code or layouts.

**What the good ones share:** a quotation button in the header, numbers before adjectives, specification tables, a clear list of what to send, square corners, one accent colour, and a legal name you can check. **What dates the weak ones:** sliders, tickers, icon grids, certificates of doubtful origin, and long lists of unrelated products.

### Using the research report

| The report suggests | Do this |
|---|---|
| Key facts at the top of each towel page | Yes, see [section 7.4](#74-the-nine-towel-pages) |
| Catalogue as web pages plus an open PDF, no flipbook | Yes, see [section 8.8](#88-catalogue-reader) |
| A "check us" block | Yes, with the CIN now. The GSTIN and export code (IEC) appear when the owner supplies them |
| Two separate forms for quotations and samples | One form with a choice at the top. Two buttons open it with the right choice made |
| Publishing minimum orders and payment terms | Not now. Use the wording in section 7 |
| A path for each kind of buyer | Three entries on the home page, plus the Importing page |
| Six to ten guide pages | After launch, see [section 17](#17-after-launch) |
| A banned-words list | Yes, as an automatic test |
| Analytics | Only the cookieless kind, so the site needs no cookie banner |
| GitHub Pages or Netlify | No. Use [section 10](#10-technical-plan), which has been tested |

The report says itself that much of its legal part comes from secondary sources. Treat it as background.

---

## 5. Site map

| Page | Address | Job |
|---|---|---|
| Home | `/` | Say who Indoprime is, show the range, start an enquiry |
| Towels | `/towels/` | The whole range in one table, sizes to scale, the GSM check |
| White bath towels | `/towels/white-bath-towels/` | Every specification, "Add to enquiry" on each row |
| Bath sheets | `/towels/bath-sheets/` | Same |
| Hand towels | `/towels/hand-towels/` | Same |
| Face towels and washcloths | `/towels/face-towels/` | Same |
| Bathmats | `/towels/bathmats/` | Same |
| Pool towels | `/towels/pool-towels/` | Same |
| Gym towels | `/towels/gym-towels/` | Same |
| Dark salon and spa towels | `/towels/dark-salon-and-spa-towels/` | Same |
| Coloured towels | `/towels/coloured-towels/` | Same |
| Borders | `/borders/` | The nine woven finishes, close up |
| Made to order | `/made-to-order/` | What can be customised, the five steps, common questions |
| Importing from India | `/importing/` | Duty, FOB and CIF, papers |
| Catalogue | `/catalogue/` | Read the eight pages or download the PDF |
| About | `/about/` | Who runs it, what is checked, company details |
| Enquiry | `/enquiry/` | Form, WhatsApp, email |
| Privacy | `/privacy/` | What happens to an enquiry |
| Not found | `/404.html` | Three useful links |

**Main menu:** Towels, Borders, Made to order, Importing, Catalogue, About, then the button "Request a quotation".

English only for now, in British spelling (`en-GB`). Use logical CSS properties such as `margin-inline-start`, so that an Arabic version can be added later without rebuilding the layout.

---

## 6. Design

### 6.1 The idea

The website is the printed catalogue brought to life: deep navy, warm paper white, a little gold, large quiet pictures of towels, and exact numbers. The owner likes the catalogue's look and wants to keep it.

One thing should be memorable: **the towels do the explaining.** The buyer picks a weight by touching a real stack of towels, and the nine borders run edge to edge as one length of cloth. Everything around those two moments stays calm.

### 6.2 Colour

| Name | Value | Use |
|---|---|---|
| `--navy` | `#061643` | Headings, buttons, hero, closing band, footer |
| `--ink` | `#232A40` | Body text on light backgrounds |
| `--grey` | `#545B70` | Labels and secondary text |
| `--paper` | `#F8F5EF` | Page background, and the main button on navy |
| `--tint` | `#EFE9DE` | One quiet section per page, table heads, panels |
| `--white` | `#FFFFFF` | Background of the range section and forms |
| `--rule` | `#D9CFBF` | Hairlines. Never text |
| `--gold` | `#A0824F` | Thin lines, step numerals, underlines. Large text only |
| `--gold-dark` | `#7C602E` | Small gold text on light backgrounds |
| `--gold-light` | `#D9C49A` | Gold on navy |
| `--pale` | `#C3C9D8` | Labels on navy |

Measured contrast: navy on paper 16.0 to 1, ink on paper 13.1, grey on paper 6.2, dark gold on paper 5.4, light gold on navy 10.2, pale on navy 10.5. Gold on paper is only 3.3, so use it for lines and for text of 24 px or more.

There is one light theme. Set `color-scheme: light`.

### 6.3 Type

| Role | Typeface | Size | Notes |
|---|---|---|---|
| H1 | Jost 400 | `clamp(2.35rem, 5vw, 4.5rem)`, line height 1.05 | Letter spacing -0.018em |
| H2 | Jost 400 | `clamp(1.9rem, 3.3vw, 2.9rem)`, line height 1.1 | `text-wrap: balance` |
| H3 | Jost 500 | 1.18 to 1.35rem | |
| Text | Figtree 400 | 1.0625rem, line height 1.6 | Lines of 60 to 75 characters, `text-wrap: pretty` |
| Labels, captions | Figtree 400 or 500 | 0.9 to 0.95rem | Sentence case |
| Tables | Figtree | 0.97rem | `font-variant-numeric: tabular-nums` |

Both typefaces are free and open. Host them on the site (`@fontsource-variable/jost` and `@fontsource-variable/figtree`), Latin subset only. No request may go to Google's font servers. Write sizes with a true multiplication sign and spaces, "70 × 140 cm", and keep each size on one line.

### 6.4 Layout and shape

- Content width 1320 px, side margin `clamp(20px, 5vw, 72px)`, space between sections `clamp(64px, 8.5vw, 128px)`.
- Text starts from the left. Nothing is centred except the numbers inside small controls.
- Section openings use a 7 to 5 split on wide screens: heading on the left, one or two sentences on the right.
- **Square corners everywhere.** No shadows. Structure comes from hairlines and from blocks of paper, white, tint and navy.
- Backgrounds change to mark a new subject, not in strict turns.
- Lists of towels are lists or tables with rules, not rows of identical cards.

### 6.5 Pictures

- Large, and never cropped so tightly that a towel loses its edge. Product pictures keep their own shape (about 1.28 to 1).
- The hero picture sits at the bottom of a navy section. A gradient fades its top edge into the navy, so the headline can sit over the dark wall. On phones use the portrait version from the kit.
- The nine border close-ups have the same light and the same scale, so they can stand side by side with no gap.

### 6.6 Parts

| Part | Rule |
|---|---|
| Main button | Navy on light, paper on navy. At least 50 px high, weight 600, no icon, no arrow |
| Second button | One-pixel outline, no fill |
| Text link | Navy, weight 600, with a gold underline 5 px below the text |
| Table | Navy one-pixel line on top, `--rule` hairlines between rows, piece weight in navy 600, no zebra stripes |
| Facts panel | A definition list: grey label, navy value |
| Form field | White box, one-pixel `--grey` border, label above, help text below, 50 px high |
| Error | A sentence under the field, with an icon, in `#9B2C1F` |
| Focus | 3 px outline: navy on light, light gold on navy, 2 px away from the element |

### 6.7 Movement

Only when it answers something the visitor did: the picture changes with the towel, the panel updates, a row turns to "In your enquiry". Keep it under 200 ms, and switch it off for `prefers-reduced-motion`. Nothing fades in on scroll and nothing moves by itself.

### 6.8 Avoid

Rounded cards with soft shadows. Rows of icons in circles. Small capital labels above headings. Middle dots between facts. Arrows in buttons. Giant statistics. One coloured word in a headline. Gradients as decoration. World maps, flags, handshakes, containers at sunset. Sliders that move by themselves. Chat bubbles, pop-ups and a cookie banner. Testimonials and logos. Em dashes and exclamation marks in the text.

---

## 7. Pages and words

Voice: exact, calm and plain. Short sentences. "We" is Indoprime, "you" is the buyer. Say what a thing is before you say why it is good.

### 7.1 Parts shared by every page

**Header.** Logo on the left, linked to the home page. Menu, then the button. On the home page it sits over the navy hero with the white logo. Elsewhere it is paper with the navy logo. It stays at the top when the visitor scrolls. When the enquiry list has towels in it, the button reads "Your enquiry (2)".

**Phone header.** Logo, "Enquiry (2)" if the list isn't empty, and a "Menu" button. The menu fills the screen in navy, lists the pages in large type, then "Chat on WhatsApp" and the email address.

**Breadcrumb** on inner pages: "Towels / Pool towels".

**Closing band** on every page except Enquiry, Privacy and Not found, in navy:

> **Tell us what you buy now**
> Size, weight, border and a rough quantity are enough to start. Samples can be sent at cost.
> [Request a quotation] [Chat on WhatsApp]

**Footer**, in navy: the company details from [section 2.1](#21-company-details-on-the-home-page-and-in-every-footer), the page links, then "HS 6302.60 for cotton terry towels. Made in India. Pictures are illustrative." and "© 2026 Indoprime Global Exports Pvt. Ltd." with a link to Privacy.

### 7.2 Home

In this order:

**1. Hero** (navy, picture `hero-towels-navy`)

> # Hotel towels from Indian mills, weighed and checked before they ship
> White, coloured, pool, gym and salon towels for importers, wholesalers and hotel suppliers. Tell us the size and weight you buy, and we quote FOB or CIF in your currency.
> [Request a quotation] [Open the catalogue]

**2. Four facts**, in one row with hairlines between them, in text of ordinary size:

| Label | Value |
|---|---|
| Bath towels | 320 to 800 g |
| Borders | Nine, woven in |
| Production | Generally 45 to 60 days |
| Samples | Sent at cost |

**3. Weight picker** ([section 8.1](#81-weight-picker))

> ## Choose a bath towel by weight
> Seven white bath towels and a bath sheet, from the lightest at the top to the heaviest at the bottom, each with its border.

**4. The range** ([section 8.2](#82-range-list)), on white

> ## Nine kinds of towel, every size and weight listed
> All products are available in colours matched to a Pantone number, subject to product specifications.

**5. Borders** ([section 8.3](#83-border-band)), edge to edge

> ## The border sets the character of the towel
> Nine finishes, each one woven in, not sewn on. Ask for any of them on other sizes and weights, subject to product specifications.

**6. How an order works.** Five steps in a row, numbered because they are a real sequence. Use the short texts:

| Step | Text |
|---|---|
| 1. Choose your range | Start from any size, weight and border here, or send us your own target specification. |
| 2. Define your configuration | Fibre, colour, GSM, dimensions, logo embroidery and wash-care labels, subject to the minimum order quantity (MOQ). |
| 3. Review samples | Samples can be sent at cost. Check the size, weight, colour, feel and finish for yourself. |
| 4. Confirm quantity and terms | Products are made to order. We work through the MOQ with you. |
| 5. Receive the quotation and production plan | FOB or CIF, in the currency you ask for. Production is generally planned within 45–60 days. |

**7. Who we supply**, on tint. Three short entries, each with one link:

| Heading | Text | Link |
|---|---|---|
| UK importers and wholesalers | White bath towels with matching hand towels and bathmats, together in one container. | Importing into the UK, `/importing/#uk` |
| UAE hotel suppliers | White sets and striped pool towels, quoted FOB or CIF Jebel Ali. | Importing into the UAE, `/importing/#uae` |
| Salon, spa and gym suppliers | Black, coloured and gym towels, with your logo if you want it. | See dark salon and spa towels |

**8. Catalogue.** Picture `catalogue-mockup` on the left, edge to edge.

> ## The whole range on eight pages
> Read the catalogue here, or download the PDF. No form to fill in.
> [Read the catalogue] Download the PDF (3 MB)

**9. Company**, on navy. This replaces the closing band on the home page. Text on the left, the details from section 2.1 on the right.

> ## An export company, not a mill
> Indoprime is based in Navi Mumbai. We buy finished towels from Indian mills to an agreed specification, weigh and check them, and ship them under our own name.
> You deal with one person from the first question to the shipping papers.
> [Request a quotation] [Chat on WhatsApp]

### 7.3 Towels, `/towels/`

> # The range at a glance
> White bath towels from 320 to 800 g with matching hand towels, face towels and bathmats, plus pool, gym and salon towels.

1. **Table of the nine types**, from `products.json`: product (linked), sizes in cm, sizes in inches, GSM, piece weight. On phones it becomes the picture list from section 8.2.
2. **Sizes to scale** ([section 8.4](#84-sizes-to-scale)). Heading: "Main sizes, drawn to the same scale".
3. **GSM check** ([section 8.5](#85-gsm-check)). Heading: "Check a weight".
4. **Three definitions:**
   - GSM: "Grams per square metre. Higher means thicker and heavier."
   - Piece weight: "What one finished towel weighs."
   - Tolerances: "Sizes and weights are nominal. We confirm tolerances with each order."

### 7.4 The nine towel pages

One template, filled from `products.json`:

1. Breadcrumb, H1, lead, two buttons ("Request a quotation" and "Request samples") on the left. The product picture on the right.
2. **Key facts**, as a definition list: Sizes, GSM, Piece weight, Border or Design, then these four, which are the same on every page:
   - Colour: "Matched to a Pantone number, subject to product specifications"
   - Production: "Generally planned within 45–60 days"
   - Terms: "FOB or CIF, in the currency you ask for"
   - Minimum order: "On request. A standard minimum generally applies, with possible flexibility on regular products"
3. **Table of every row**: Size (cm), Size (in), GSM, Piece weight, the detail column (its heading is in the data), and a button "Add to enquiry". On phones each row becomes a block: size and weight on the first line, GSM and border on the second, then the button.
4. The line "GSM is calculated from piece weight and size, to the nearest 5. Sizes and weights are nominal, and tolerances are confirmed with each order."
5. The page's own note, if it has one.
6. The border or borders used, as close-ups linked to `/borders/`.
7. "Goes with": two or three related towel pages, as text links with small pictures.
8. Closing band.

| Page | H1 | Lead | Note | Goes with |
|---|---|---|---|---|
| White bath towels | White bath towels | Ten towels from 320 to 800 g, for guest rooms, bathrooms and professional hospitality use. | "Need something in between? Share your intended application, preferred feel and order volume, and we can discuss a suitable configuration." | Bath sheets, Hand towels, Bathmats |
| Bath sheets | Bath sheets | A 90 × 180 cm sheet, from 565 to 800 g, with a four-line border. | "Combed or carded cotton, logo embroidery and custom wash-care labels are also available." | White bath towels, Pool towels |
| Hand towels | Hand towels | Five sizes and weights from 33 × 50 to 50 × 100 cm, to complete the guest-room set. | "Other weights and sizes can be made to order." | White bath towels, Face towels |
| Face towels | Face towels and washcloths | Four small squares from 26 × 26 to 31 × 31 cm, 400 to 625 GSM, with a plain hem. | "Other weights and sizes can be made to order." | Hand towels, Bathmats |
| Bathmats | Bathmats | Two thick terry mats of 300 g: one with a Greek key design, one plain. | "Available in colours matched to a Pantone number and with your logo, subject to product specifications." | White bath towels, Hand towels |
| Pool towels | Pool towels | Striped towels from 500 to 800 g, in two sizes. | "Stripe colours can be customised, subject to product specifications." | Bath sheets, Coloured towels |
| Gym towels | Gym towels | A narrow towel that drapes over a bench or a shoulder. | "Choose the border, and add your logo if you want it." | Coloured towels, Dark salon and spa towels |
| Dark salon and spa towels | Dark salon and spa towels | Black and dark towels for places where white is not the practical choice. | "A tone-on-tone rib border keeps the look plain. Ask us about colour fastness for your wash process." | Coloured towels, Face towels |
| Coloured towels | Coloured towels | Five sizes from 25 × 40 to 70 × 140 cm, in the colour you name. | "Colour, by Pantone number, and border as per your preference." | Pool towels, Dark salon and spa towels |

On the white bath towels page, the weight picker from the home page replaces the plain product picture, and the premium and luxury rows show their yarn details from the data.

### 7.5 Borders, `/borders/`

> # Nine finishes, woven into the towel
> The border sets the character of the towel. Each one is woven in, not sewn on.

Show the nine close-ups large, in the order of `borders.json`, with name, description and "Used on". Three across on wide screens, one on phones. Each has its own anchor, such as `#diamond`. Then two short texts side by side:

> **Your border, your towel**
> Ask for any of these borders on other sizes and weights, subject to product specifications. Dobby patterns can be made to your design.

> **Your name on it**
> Logo embroidery and custom wash-care labels can be added to your order.

Last line: "Pictures are illustrative. Ask for a sample to check a border before you order."

### 7.6 Made to order, `/made-to-order/`

> # Build your bath linen programme
> Choose from the illustrated range or discuss a programme configured around your requirements.

Picture `logo-embroidery` on the right. Then the five steps in full, in the catalogue's words:

1. **Choose your range.** Start from any size, weight and border in the catalogue, or send us your own target specification.
2. **Define your configuration.** We can discuss fibre composition, colour, GSM and piece weight, dimensions and finishing. Brand-name or logo embroidery and custom wash-care labels are available, subject to the minimum order quantity (MOQ). Share your estimated quantity and we will work through the MOQ with you.
3. **Review samples.** Samples can be sent at cost. Check the size, weight, colour, feel and finish for yourself. Adjustments can be discussed before you confirm the order.
4. **Confirm quantity and order terms.** Products are made to order. A standard MOQ generally applies, with possible flexibility on regular products. New developments and special compositions have their own MOQ.
5. **Receive the quotation and production plan.** Rates change weekly, so each enquiry is quoted individually, in the currency you ask for, FOB at the agreed port of loading or CIF to your destination port. Production is generally planned within 45–60 days, and the quotation confirms the schedule.

**What you can customise:** colour, GSM and piece weight, fibre composition, dimensions, border and hem finish, brand-name or logo embroidery, custom wash-care labels, individual packs, bulk or master cartons.

**What to send us:** product and intended use, size and GSM or piece weight, border and hem finish, fibre composition, colour or Pantone reference, estimated quantities, embroidery, labels and packing, destination port and delivery window, currency and FOB or CIF terms. Introduce it with "A short brief is enough to begin. Tell us what you can from this list, and we will work out the rest with you."

**Common questions** (plain headings and text, not an accordion):

| Question | Answer |
|---|---|
| What is the minimum order? | A standard minimum order quantity generally applies, with possible flexibility on regular products. New developments and special compositions have their own. Tell us your estimated quantity and we will work through it with you. |
| Can I see samples first? | Yes. Samples can be sent at cost, so you can check the size, weight, colour, feel and finish for yourself. |
| Why are there no prices here? | Rates change weekly, so we quote each enquiry individually, in the currency you ask for. |
| How long does production take? | Production is generally planned within 45–60 days, and the quotation confirms the schedule. |
| Can different towels share a container? | Yes. Bath towels, hand towels and bathmats can travel in one container. |
| Do you own a mill? | No. We are an export company. We place your order with an Indian mill, check the goods and ship them under our own name. |

### 7.7 Importing from India, `/importing/`

The owner reads and approves this page before launch, because buyers will act on it.

> # Importing towels from India
> What you pay at your border, who pays the freight, and which papers come with the goods.

**Into the UK** (`id="uk"`)

| | |
|---|---|
| Import duty | 0% for Indian cotton towels that meet the origin rules of the UK–India trade agreement, in force since 15 July 2026. The standard rate is 12%. |
| Import VAT | 20% |
| Proof of origin | An origin declaration with the shipping papers |
| We quote | FOB, or CIF to the UK port you name |

**Into the UAE** (`id="uae"`)

| | |
|---|---|
| Import duty | 0% with a certificate of origin under the India–UAE trade agreement (CEPA), 5% without one. |
| VAT | 5% |
| Proof of origin | A CEPA certificate of origin |
| We quote | FOB, or CIF Jebel Ali or another port you name |

Under the two tables: "Rates checked on 27 December 2026." Link "UK Trade Tariff" to `https://www.trade-tariff.service.gov.uk/commodities/6302600090?country=IN`.

**FOB or CIF**
- **FOB (free on board):** our price covers everything until the towels are on the ship at the port of loading. You arrange and pay for the sea freight.
- **CIF (cost, insurance and freight):** our price also covers sea freight and insurance to your port.

**Papers with each shipment:** commercial invoice, packing list, bill of lading, and the origin declaration or certificate.

**Filling a container:** "Bath towels, hand towels and bathmats can share one container. For a smaller first order, ask us about a shared container."

**Customs code and origin:** "HS 6302.60 for cotton terry towels. Made in India." Add nothing to this line.

### 7.8 Catalogue, `/catalogue/`

> # Bath linen catalogue
> Eight pages: the range, white hospitality towels, pool, gym, salon and coloured towels, the nine borders, and how to order.
> [Download the PDF (3 MB)] Request samples

Then the reader from [section 8.8](#88-catalogue-reader).

### 7.9 About, `/about/`

> # An export company in Navi Mumbai
> Indoprime Global Exports Pvt. Ltd. sells bath linen made in India to importers, wholesalers and hotel suppliers in other countries. The company was registered in June 2025.
> We do not own a mill. We agree a specification with you, place the order with an Indian mill that makes that kind of towel, check the goods before they leave, and ship them under our own name, FOB or CIF.

Picture: `towel-stack-tall`, portrait, on the right.

**What we check before an order ships** (the owner confirms each line first, see [section 16](#16-questions-for-the-owner)):

| | |
|---|---|
| Weight | A sample of towels on the scale, against the agreed piece weight |
| Size | Width and length, laid flat |
| Finish | Borders, hems and stitching |
| Colour | Against the approved sample or Pantone number |
| Count | Pieces and cartons, against the packing list |

**Who you deal with**

> Laveena Belani, Member of the Board of Directors
> Write to Laveena for quotations, samples, questions or complaints.

Then email, phone and WhatsApp. Text only: no portrait and no empty picture frame.

**Check the company:** legal name, CIN, date of registration (10 June 2025) and registered office, with the sentence "Look us up by name or CIN on the website of India's Ministry of Corporate Affairs" linked to `https://www.mca.gov.in/`. Rows for the GSTIN and the export code (IEC) appear only when `company.json` has them.

### 7.10 Enquiry, `/enquiry/`

> # Request a quotation or samples
> A short brief is enough to begin. Tell us what you can, and we will work out the rest with you.

The form ([section 8.7](#87-enquiry-form)) takes the wide column. Beside it: WhatsApp, phone, email and the contact name, for people who prefer to write directly.

### 7.11 Privacy, `/privacy/`

A draft for the owner to approve. The parts in square brackets are open.

> # Privacy
> **Who we are.** Indoprime Global Exports Pvt. Ltd., at the registered office shown below. Write to Laveena Belani at laveena.belani@ipgexports.com about anything on this page.
>
> **What we receive.** When you send the form: your name, company, email address, country, and whatever else you choose to write. When you write by email or WhatsApp: what you send us. The form's spam check looks at technical details of your browser and connection to tell people from bots. Your list of chosen towels stays in your own browser until you send it.
>
> **Visits.** We count page visits without cookies. We use no advertising trackers.
>
> **Why.** To answer you, to prepare a quotation or samples, and to carry out an order if you place one. We don't add you to a mailing list.
>
> **Who handles it for us.** Cloudflare hosts this website, runs the spam check and counts visits. Resend delivers the form to our mailbox. Google runs our email. WhatsApp carries your message if you use it. They may handle data outside your country.
>
> **How long.** We keep enquiries for [24 months] after our last contact, and order records for as long as Indian tax and company law requires.
>
> **Your choices.** Ask us for a copy of your details, to correct them or to delete them. We answer within one month. If you are unhappy with our answer, you can complain to your data protection authority. In the UK that is the Information Commissioner's Office.
>
> Last updated [date].

### 7.12 Not found

> # This page isn't here
> Try the towels, the borders or the catalogue.

### 7.13 Small texts

| Moment | Text |
|---|---|
| Add a towel | Add to enquiry |
| After adding | In your enquiry. Remove |
| Spoken to screen readers | "Bath towel, 72 × 145 cm, 500 g, added. 2 towels in your enquiry." |
| Empty list on the enquiry page | No towels chosen yet. Add them from any towel page, or just describe what you need. |
| Form errors | "Enter your name." "Enter your company." "Enter an email address we can reply to." "Enter your country." "Choose a towel, or tell us what you need." |
| Sending | Sending… |
| Sent | "Enquiry sent. We will reply to {email}." Then a summary of what was sent |
| Not sent | "Your enquiry was not sent. Nothing is lost: send the same text by WhatsApp or email." Then both buttons, already filled in |

---

## 8. Features

Every feature must work with a keyboard and a screen reader, and every page must make sense without JavaScript.

### 8.1 Weight picker

The signature of the site. Data: `data/weight-picker.json`. Picture: `bath-towels-by-weight`.

- **Wide screens:** the picture on the left, a navy panel on the right, side by side and not overlapping. Eight buttons sit on the picture's bright right side, each joined to its towel by a thin gold line. `x` and `y` in the data mark the right-hand edge of each towel. Line up the labels in one column at about 71% of the picture's width.
- Each button shows the weight and the border name. The panel shows the weight in large type, then size, GSM and border, and "Add to enquiry".
- **Phones:** the picture first, cropped to its left two-thirds so that the whole stack stays visible, then the eight buttons as a grid of four by two, then the panel.
- It opens on 500 g. Use a radio group, or buttons with `aria-pressed`, and announce the panel's change politely.
- Without JavaScript the panel is replaced by a small table of the eight rows.

### 8.2 Range list

- **Wide screens:** on the left, nine rows with name, sizes and piece weight. On the right, one picture that changes when a row gets the pointer or the focus, with GSM and "See pool towels" below it. The picture keeps its own 1.28 to 1 shape and doesn't stretch to the height of the list. The whole row is one link.
- **Phones:** nine linked pictures in two columns, with name, sizes and weight below each.

### 8.3 Border band

Nine close-ups in one row, edge to edge, with no gaps, so they read as one length of cloth. The visitor scrolls it sideways with touch, trackpad, keyboard or two plain buttons. Use CSS scroll snapping. It never moves by itself. Name and "Used on" stand below each picture, which links to that border on `/borders/`.

### 8.4 Sizes to scale

Draw the 15 rectangles in `sizes-to-scale.json` as SVG, all at one scale, standing on one line, with the size below each and the group name below that. Bath and hand towels show two thin gold lines where the borders sit. On phones the drawing scrolls sideways inside its own frame. Give it a text alternative that lists the sizes.

### 8.5 GSM check

A buyer types a width, a length and a piece weight and sees the GSM. A second tab does the reverse. Offer the 15 sizes as quick choices.

- GSM = piece weight in grams ÷ (width in metres × length in metres), rounded to the nearest 5.
- Piece weight = GSM × width in metres × length in metres, rounded to the nearest 5 g from 200 g up, and to the nearest gram below that.
- Accept widths and lengths of 20 to 200 cm. Above 800 g add: "Our heaviest towel is 800 g."

| Size (cm) | Given | Answer |
|---|---|---|
| 72 × 145 | 500 g | 480 GSM |
| 70 × 140 | 400 g | 410 GSM |
| 90 × 180 | 800 g | 495 GSM |
| 34 × 90 | 116 g | 380 GSM |
| 75 × 150 | 450 GSM | 505 g |
| 26 × 26 | 400 GSM | 27 g |

### 8.6 Enquiry list

- "Add to enquiry" on every table row and in the weight picker. The header shows the count.
- Keep it in `localStorage` under `indoprime-enquiry-v1` as `[{ "id": "bath-72x145-500", "quantity": "" }]`. Wrap every read and write in `try`/`catch`, ignore ids that aren't in `products.json`, and stop at 40.
- On the enquiry page each towel shows its full label, a quantity field and "Remove".

### 8.7 Enquiry form

| Field | Type | Needed |
|---|---|---|
| What would you like? | Choice: a quotation, samples at cost, both. `?for=samples` in the address preselects samples | Yes, a quotation is preset |
| Towels | The enquiry list, with quantities | This or the message |
| What do you need? | Text area. Hint: "Sizes, weights, quantities, when you need them" | This or the list |
| Name | Text, `autocomplete="name"` | Yes |
| Company | Text, `autocomplete="organization"` | Yes |
| Email | Email, `autocomplete="email"` | Yes |
| Country | Text with suggestions, `autocomplete="country-name"` | Yes |
| Phone or WhatsApp | Tel | No |
| More details, closed at first | Colour or Pantone number, logo and labels, packing, destination port, delivery window, currency (US dollar, pound sterling, euro, UAE dirham, other), terms (FOB, CIF, not sure) | No |

- Below the button: "We use your details to answer this enquiry. Read our privacy page." No newsletter tick box.
- Check fields when the visitor leaves them and again on sending. On an error, move the focus to the first wrong field and show a summary at the top.
- Send JSON to `/api/enquiry/`. The tested handler is in [Appendix A](#appendix-a-tested-code). It checks the origin, size, fields and spam token, then emails Laveena with the buyer's address as the reply address. It stores nothing.
- Load Cloudflare Turnstile only when the visitor reaches the form.
- **If the keys aren't set yet, don't show a send button that fails.** Show "Send by WhatsApp" and "Send by email", both filled in with the form's text. The site can launch that way.
- No file uploads. For artwork say "Send your logo by email."

### 8.8 Catalogue reader

- Show the eight page pictures in order. On wide screens: the cover alone, then pages 2 and 3, 4 and 5, 6 and 7 side by side, then the back. On phones: one page after another.
- A page opens larger in a dialog, with next and previous.
- Beside or below each page, a one-line summary and links to the matching web pages:

| Page | Summary | Links |
|---|---|---|
| 1 | Cover | |
| 2 | The range at a glance: nine types with sizes, GSM and weights | Towels |
| 3 | White bath towels and bath sheets | White bath towels, Bath sheets |
| 4 | Hand towels, face towels and bathmats | Hand towels, Face towels, Bathmats |
| 5 | Pool, gym, salon and coloured towels | Pool, Gym, Dark salon and spa, Coloured |
| 6 | The nine border finishes | Borders |
| 7 | Customisation and the five steps of an order | Made to order |
| 8 | Contact details | Enquiry |

- The PDF is open to everyone, at an address that never changes: `/catalogue/indoprime-bath-linen-catalogue.pdf`. Show its size beside the link.
- No flipbook library.

### 8.9 WhatsApp

Link to `https://wa.me/919833385579?text=…` with the text encoded. Without a list the text is "Bath linen enquiry". With a list:

```text
Bath linen enquiry
- Bath towel, 72 × 145 cm, 480 GSM, 500 g, diamond border: 5,000
- Pool towel, 90 × 180 cm, 430 GSM, 700 g, bold stripe
I would like: a quotation and samples at cost
Company:
Country and port:
```

After 12 towels write "and 3 more". It is a normal link with words on it, not a floating bubble.

---

## 9. The kit

```text
indoprime-website-kit/
  images/        pictures, plus images/borders/ with nine close-ups
  logo/          logo-navy.svg, logo-white.svg, symbol-navy.svg, symbol-white.svg, favicon.svg, icons
  data/          products.json, borders.json, company.json, weight-picker.json, sizes-to-scale.json
  catalogue/     indoprime-bath-linen-catalogue.pdf, pages/page-1.jpg to page-8.jpg
  reference/     home-desktop.jpg, home-phone.jpg (design previews, not for publishing)
```

Put `images/`, `logo/` and `catalogue/pages/` in `src/assets/` so that the build makes small versions, `data/` in `src/data/`, and the PDF and icons in `public/`.

`products.json` was generated from the catalogue's own source, so its 36 rows match the printed pages. **Don't retype a number anywhere.** Every size, GSM and weight on the site comes from that file.

### Pictures and their text alternatives

| File | Where | Text alternative |
|---|---|---|
| `hero-towels-navy.jpg` | Home, hero on wide screens | Folded and rolled white towels on a wooden counter against a navy wall, beside a round lamp |
| `hero-towels-navy-phone.jpg` | Home, hero on phones | Rolled white towels on a wooden counter against a navy wall, beside a round lamp |
| `bath-towels-by-weight.jpg` | Weight picker | Seven white bath towels stacked by weight, from 320 g at the top to 600 g, on a bath sheet with a four-line border |
| `white-bath-towels.jpg` | White bath towels | Folded white bath towels with three-line borders and a rolled towel on top |
| `bath-sheets.jpg` | Bath sheets | Three folded white bath sheets with four-line borders and a sprig of eucalyptus |
| `hand-towels.jpg` | Hand towels | White hand towel with a rib border on a brass rail, with folded hand towels below |
| `face-towels.jpg` | Face towels | Rolled and folded white face towels with eucalyptus, a bottle and a candle |
| `bathmats.jpg` | Bathmats | White bathmat with a raised Greek key frame on a stone floor |
| `pool-towels.jpg` | Pool towels | Rolled and folded navy and white striped towels beside a pool |
| `gym-towels.jpg` | Gym towels | Folded and rolled gym towels on a bench with a dumbbell and a water bottle |
| `dark-salon-and-spa-towels.jpg` | Dark salon and spa towels | Stack of black towels with a tone-on-tone rib border |
| `coloured-towels.jpg` | Coloured towels | Stack of coloured towels with three-line borders |
| `logo-embroidery.jpg` | Made to order | White towel embroidered with the words Your Logo, on navy and sand towels |
| `towel-stack-tall.jpg` | About | Stack of white, navy and sand towels with a woven diamond border, beside eucalyptus |
| `white-towels-wide.jpg` | Spare wide picture, for the top of Towels | Folded and rolled white towels on a marble counter in a bright bathroom |
| `catalogue-mockup.jpg` | Home, catalogue section | The printed catalogue: the cover, and an open spread with the range table |
| `share-image.jpg` | Link previews in WhatsApp, LinkedIn and email | Not shown on a page |

The border close-ups use "{name} border, close up" as their text alternative. Product pictures inside a link that already names the product use an empty one.

---

## 10. Technical plan

The combination below was built and run locally on 27 December 2026, with stand-ins for the email and spam-check services. Pages, redirects, headers, the not-found page and the form handler all worked.

| Part | Choice | Why |
|---|---|---|
| Framework | Astro 7 (7.5.3 that day), static output, TypeScript | Plain HTML pages, very little script, good picture handling |
| Styling | Plain CSS with custom properties, one tokens file, styles beside each component | The look is specific. A component library would pull it towards a template |
| Script | Small modules in plain TypeScript. No React, Vue or jQuery | Only the picker, list, GSM check, dialog and form need any |
| Host | Cloudflare Workers with static files, plus one small handler for the form | Free at this size, fast in the UK and the Gulf |
| Form email | Resend, from `send.ipgexports.com` | Free for 3,000 emails a month and 100 a day. Its records sit on a subdomain, away from the company's Google mailbox |
| Spam check | Cloudflare Turnstile and a hidden field | Free, no picture puzzles |
| Visits | Cloudflare Web Analytics | No cookies, so no banner |
| Tests | Vitest for the data and the form, Playwright with axe for pages | |

**Four things that would have cost you time:**

- Astro 7.5.3 needs Node 22.23.4 or newer. Set it in `.nvmrc` and in the host's build settings.
- `astro check` doesn't run with TypeScript 7 yet. Install `typescript@6`.
- **Set `quality={80}` on every `<Picture>`.** Astro's default blurs the terry loops, and the owner has already rejected soft and grainy pictures once. At 80 the hero is still only 34 KB on a phone and 209 KB on a wide screen (AVIF).
- To keep a strict content security policy, stop Astro from inlining: `inlineStylesheets: 'never'` and `assetsInlineLimit: 0`.

### Repository

```text
docs/            BRIEF.md, DECISIONS.md, OPEN-ITEMS.md, GO-LIVE.md, research/
public/          _headers, robots.txt, favicon.svg, icons, catalogue/*.pdf, share-image.jpg
src/
  assets/        images/, logo/, catalogue-pages/
  components/    Header, Footer, CompanyDetails, SpecTable, WeightPicker, RangeList, BorderBand,
                 SizesToScale, GsmCheck, EnquiryButton, EnquiryForm, CatalogueReader, ClosingBand
  data/          the five JSON files, plus towel-pages.ts with the texts from section 7.4
  layouts/       Base.astro
  lib/           enquiry-list.ts, whatsapp.ts, gsm.ts, format.ts
  pages/         as in section 5, with towels/[slug].astro for the nine towel pages
  styles/        tokens.css, base.css
tests/           data.test.ts, worker.test.ts, words.spec.ts, pages.spec.ts, enquiry.spec.ts
worker/          index.ts
astro.config.mjs, wrangler.jsonc, tsconfig.json, .nvmrc, CLAUDE.md, README.md
```

### Settings

| Name | Where | Secret |
|---|---|---|
| `PUBLIC_TURNSTILE_SITE_KEY` | Build variable | No |
| `TURNSTILE_SECRET_KEY` | Worker secret | Yes |
| `RESEND_API_KEY` | Worker secret | Yes |
| `ENQUIRY_TO`, `ENQUIRY_FROM` | `wrangler.jsonc` | No |

The owner types secrets straight into Cloudflare. Never ask for them in the chat, and never commit them. Keep `.dev.vars` and `.env` in `.gitignore`. Use Cloudflare's published test keys while you build.

### Keeping it easy to run

The owner isn't a developer. `README.md` explains in plain words how to start the site, change a text, replace the catalogue and publish. When the catalogue changes, the PDF, the eight page pictures and `products.json` change together.

---

## 11. Search and sharing

- One H1 on each page, headings in order, breadcrumbs, a sitemap, `robots.txt`, canonical addresses on `https://www.ipgexports.com`.
- Structured data: `Organization` with the legal name, logo, address, email, phone and the CIN as an identifier, `WebSite` on the home page, and `BreadcrumbList`. No `Product` markup without prices, no ratings, no `FAQPage`.
- Share picture: `share-image.jpg`, 1200 × 630, on every page, with the page's own title and description.
- Preview addresses must stay out of search engines. Send `X-Robots-Tag: noindex` on every host except the live one.
- No search phrases stuffed into headings or alt texts. The specification tables are what this site can win with.

| Page | Title | Description |
|---|---|---|
| `/` | Hotel towels and bath linen from India \| Indoprime | Hotel, pool, gym and salon towels from Indian mills for importers and hotel suppliers. Every size, GSM and weight listed. Samples sent at cost. |
| `/towels/` | Towel range: sizes, GSM and weights \| Indoprime | Nine kinds of terry towel in one table, with sizes in cm and inches, GSM and piece weight. Colours matched to a Pantone number. |
| `/towels/white-bath-towels/` | White hotel bath towels, 320 to 800 g \| Indoprime | Ten white bath towels from 65 × 130 to 75 × 150 cm, 325 to 710 GSM, with rib, diamond, herringbone and other woven borders. Quoted FOB or CIF. |
| `/towels/bath-sheets/` | Hotel bath sheets, 90 × 180 cm \| Indoprime | White terry bath sheets, 90 × 180 cm, 350 to 495 GSM, 565 to 800 g, with a four-line border. Made to order in India, quoted FOB or CIF. |
| `/towels/hand-towels/` | Hotel hand towels, 70 to 175 g \| Indoprime | White hand towels from 33 × 50 to 50 × 100 cm, 350 to 625 GSM, with rib, cross, three-line or Greek key borders. Samples sent at cost. |
| `/towels/face-towels/` | Face towels and washcloths for hotels \| Indoprime | White face towels from 26 × 26 to 31 × 31 cm, 400 to 625 GSM, with a plain hem. Made to order in India for hotel suppliers. |
| `/towels/bathmats/` | Hotel bathmats in 300 g terry \| Indoprime | White terry bathmats, 50 × 70 and 51 × 76 cm, 300 g each, plain or with a Greek key design. Made to order, quoted FOB or CIF. |
| `/towels/pool-towels/` | Striped pool towels, 500 to 800 g \| Indoprime | Pool towels, 70 × 140 and 90 × 180 cm, in five stripe designs. Stripe colours can be customised, subject to product specifications. |
| `/towels/gym-towels/` | Gym towels, 34 × 90 cm \| Indoprime | A narrow 34 × 90 cm gym towel, 380 GSM, 116 g, with the border of your choice and your logo. Made to order in India. |
| `/towels/dark-salon-and-spa-towels/` | Dark salon and spa towels \| Indoprime | Black and dark towels for salons and spas, 40 × 60 to 70 × 140 cm, 100 to 480 g, with a tone-on-tone rib border. Samples sent at cost. |
| `/towels/coloured-towels/` | Coloured towels matched to Pantone \| Indoprime | Coloured terry towels in five sizes from 25 × 40 to 70 × 140 cm, matched to a Pantone number, with the border you choose. |
| `/borders/` | Nine woven towel borders \| Indoprime | Rib, cross, three-line, four-line, herringbone, diamond, Greek key crepe, fine-line crepe and borderless, shown close up. Woven in, not sewn on. |
| `/made-to-order/` | Custom towels with your logo \| Indoprime | How to order towels made to your size, GSM, colour and border, with logo embroidery and wash-care labels, subject to a minimum order quantity. |
| `/importing/` | Importing towels from India: UK and UAE \| Indoprime | What UK and UAE buyers pay in import duty on Indian cotton towels, how FOB and CIF differ, and which papers come with each shipment. |
| `/catalogue/` | Bath linen catalogue (PDF) \| Indoprime | Read the eight-page Indoprime bath linen catalogue online or download the PDF: sizes, GSM, weights, borders and how to order. No form to fill in. |
| `/about/` | About Indoprime Global Exports | An export company in Navi Mumbai, registered in June 2025. We buy finished towels from Indian mills, weigh and check them, and ship them abroad. |
| `/enquiry/` | Request a quotation or samples \| Indoprime | Send the sizes, weights and quantities you need by form, email or WhatsApp. We quote FOB or CIF in your currency. Samples are sent at cost. |
| `/privacy/` | Privacy \| Indoprime | What this website receives when you send an enquiry, why, who handles it for us, and how to have it deleted. |

---

## 12. Quality bar

**Accessibility:** WCAG 2.2 AA. Everything works by keyboard, the focus is always visible, targets are at least 44 px high, text can be enlarged to 200%, and nothing scrolls sideways at 320 px except the frames that are meant to. Tables use real `<th scope>` headers. A "Skip to content" link comes first.

**Speed**, measured on a mid-range phone profile with slow 4G:

| Measure | Limit |
|---|---|
| Largest Contentful Paint | 2.5 s |
| Layout shift | 0.05 |
| Script sent on a towel page | 30 KB compressed |
| Hero picture on a phone | 160 KB |
| Lighthouse, all four scores, home and one towel page | 95 |

Serve AVIF and WebP with a JPG fallback, set width and height on every picture, load the hero first and the rest when needed, and preload only the two font files used above the fold.

**Privacy and safety:** no cookies, no third-party requests except Turnstile on the enquiry page and the visit counter. Strict headers as in Appendix A. The handler never logs what a buyer writes.

**Browsers:** current Safari, Chrome, Edge and Firefox, plus Safari and Chrome from the last two years on phones. Test inside WhatsApp's own browser too, because many UAE buyers will open the link there.

---

## 13. Build order

| Stage | Build | Then |
|---|---|---|
| 1. Look | Set-up, tokens, header, footer, the whole home page with the weight picker, range list and border band | **STOP.** Show the owner screenshots at 1440 and 390 px. Change what they ask for |
| 2. Range | `/towels/`, the nine towel pages, `/borders/`, `/made-to-order/`, the size drawing, the GSM check, data tests | Carry on |
| 3. Enquiry | The enquiry list, `/enquiry/`, the form with test keys, WhatsApp, `/importing/`, `/catalogue/`, `/about/`, `/privacy/`, not found | **STOP.** The owner reads every word, above all Importing, About and Privacy |
| 4. Finish | Search, sharing, accessibility, speed, the full test run | Carry on |
| 5. Preview | Publish to a preview address, hidden from search engines | **STOP.** The owner tries it on their own phone and sends a real test enquiry |
| 6. Live | [Section 15](#15-going-live) | Check the live site with section 14 |

At each stop, say in a few plain sentences what works, what is missing and what you need. Attach pictures, not code.

Starting message for a later session: "Read CLAUDE.md, docs/BRIEF.md, docs/DECISIONS.md and docs/OPEN-ITEMS.md, then continue with the next stage."

---

## 14. Acceptance checks

Automate these, and run them before every STOP.

1. **Company details.** Every page has all six items from section 2.1 as text in the footer.
2. **Words.** No page contains any of these, ignoring case: `manufactur`, `factory`, `our mill`, `our looms`, `oeko`, `gots`, `organic`, `better cotton`, `iso 9001`, `sedex`, `bsci`, `certified`, `egyptian`, `eco-`, `sustainab`, `world-class`, `finest`, `leading`, `trusted by`, `free sample`, `per dozen`, `lb/doz`, `our collection`. "Premium" and "luxury" appear only in the two product names and their yarn details.
3. **Numbers.** Every size, GSM and weight in the built pages exists in `products.json`. All 36 rows appear on the site. No weight is above 800 g.
4. **GSM check.** The six examples in section 8.5 give the listed answers.
5. **Links.** No broken links. The PDF opens, and its address is the one in section 8.8. The email, phone and WhatsApp links are right.
6. **Enquiry list.** Add on one page, see it on another, reload, change a quantity, remove. It survives blocked storage without an error.
7. **Form.** Empty, wrong email, spam check failed, email service down, and success each show the right text. After a failure the text is still there, and the WhatsApp and email buttons carry it.
8. **Handler.** The cases listed under [Appendix A](#appendix-a-tested-code).
9. **Accessibility.** axe finds nothing on any page. Each feature is tried once with the keyboard alone.
10. **Width.** No sideways scrolling at 320, 390, 768, 1024, 1440 and 1920 px.
11. **Outside requests.** None, apart from the two allowed in section 12.
12. **Pictures.** Each has a text alternative and fixed dimensions. "Pictures are illustrative" is on every page that shows them.
13. **Titles and descriptions.** Each is unique. Titles have at most 60 characters, descriptions at most 155.
14. **No leftovers.** No placeholder text, no `TODO` and no square brackets in the built pages.

Then look at every page yourself at 1440 and 390 px and compare the home page with the previews in the kit.

---

## 15. Going live

Today www.ipgexports.com shows the domain seller's adverts, and the printed catalogue already carries the address. The company's email runs on the same domain, through Google. **A mistake here can stop the company's email**, so write these steps out in `docs/GO-LIVE.md`, go through them with the owner one at a time, and don't change a record without a clear yes.

**Email records that must survive** (public records, read on 27 December 2026):

| Type | Name | Starts with |
|---|---|---|
| MX | `@` | `1 smtp.google.com` |
| TXT | `@` | `v=spf1 include:_spf.google.com` |
| TXT | `google._domainkey` | `v=DKIM1` |
| TXT | `_dmarc` | `v=DMARC1` |
| TXT | `@` | `google-site-verification=` |

**Steps**

1. The owner creates Cloudflare and Resend accounts with a company email address, and connects the GitHub repository to Cloudflare.
2. At Namecheap, take a screenshot of the whole "Advanced DNS" page. That is the way back.
3. Add ipgexports.com to Cloudflare on the free plan. It copies the records it finds, but it can miss some. Compare every line with the screenshot and with the table above, and add what is missing. Leave out the parking page's records.
4. Change the nameservers at Namecheap to the two that Cloudflare gives.
5. When Cloudflare shows the domain as active, send one email to laveena.belani@ipgexports.com from outside, and one from it to a Gmail address. Go on only when both arrive.
6. Attach `www.ipgexports.com` to the website. Send `ipgexports.com` to `https://www.ipgexports.com` with a permanent redirect.
7. Add `send.ipgexports.com` in Resend and copy its records to Cloudflare. They all belong to the subdomain. Don't touch the MX record of the main name.
8. Set the secrets, publish, and send a real enquiry through the live form.
9. Try `ipgexports.com`, `www.ipgexports.com`, with and without `https://`, on a phone. Scan the QR code on the last page of the catalogue.
10. Add the site to Google Search Console and submit the sitemap.

**If the owner doesn't want to move the nameservers:** use Cloudflare Pages in place of Workers, and add one CNAME record at Namecheap for `www` only. The catch is that Namecheap can't forward `https://ipgexports.com` securely, so people who type the short address may see an error. Never add a CNAME for `@`: it hides the email records.

---

## 16. Questions for the owner

**Before launch**

1. Compare the company number (CIN) with the certificate of incorporation. It came from a public company register.
2. Are the five checks on the About page what really happens on each order? Change or remove any that isn't.
3. Read and approve the Importing page.
4. How long should enquiries be kept? The draft says 24 months. Who else reads the mailbox?
5. Who has the Namecheap login?

**Whenever they are ready.** Leave the line out until then:

6. GSTIN, export code (IEC) and export council membership, for the company details.
7. A minimum order figure.
8. A promise about reply times, if someone can always keep it.
9. A LinkedIn page.
10. Photographs of real towels, to replace the illustrations.
11. Certificates or test reports, with the towel and the date they cover.

---

## 17. After launch

- **Guides**, one at a time, each useful by itself: how to choose a towel weight for hotels, gyms and pools; hotel towel sizes in centimetres and inches; woven borders explained; FOB and CIF for towel buyers; how to check a towel sample. Facts need a source, and the claims rules apply.
- Replace illustrations with photographs of approved samples, and then remove the "illustrative" line from those pages.
- An Arabic version, if UAE buyers ask for it.
- Every six months, check the duty lines on the Importing page and the company details.

---

## Appendix A: tested code

Run on 27 December 2026 with Astro 7.5.3 and Wrangler 4.177.0. Keep the behaviour if you restructure it. Set `compatibility_date` to the day you start.

**`wrangler.jsonc`**

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "indoprime-website",
  "main": "worker/index.ts",
  "compatibility_date": "2026-12-25",
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS",
    "html_handling": "force-trailing-slash",
    "not_found_handling": "404-page",
    "run_worker_first": ["/api/*"]
  },
  "vars": {
    "ENQUIRY_TO": "laveena.belani@ipgexports.com",
    "ENQUIRY_FROM": "Indoprime website <enquiry@send.ipgexports.com>"
  }
}
```

**`astro.config.mjs`**

```js
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.ipgexports.com',
  output: 'static',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
});
```

**`public/_headers`**

```text
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; frame-src https://challenges.cloudflare.com; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
```

**`worker/index.ts`**

```ts
import catalogue from '../src/data/products.json';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  ENQUIRY_TO: string;
  ENQUIRY_FROM: string;
  RESEND_API_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_URL?: string; // tests only
  TURNSTILE_URL?: string; // tests only
}

const labels = new Map(catalogue.types.flatMap((t) => t.items.map((i) => [i.id, i.label] as const)));
const json = (body: object, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const line = (v: unknown, max: number) => text(v, max).replace(/[\r\n\t]+/g, ' ');

const WANTS: Record<string, string> = { quotation: 'a quotation', samples: 'samples at cost', both: 'a quotation and samples at cost' };
const OPTIONAL: [string, string][] = [
  ['phone', 'Phone or WhatsApp'], ['quantity', 'Quantity'], ['colour', 'Colour'], ['branding', 'Logo and labels'],
  ['packing', 'Packing'], ['port', 'Destination port'], ['delivery', 'Delivery window'], ['currency', 'Currency'], ['terms', 'Terms'],
];

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== '/api/enquiry/' && url.pathname !== '/api/enquiry') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
    if (request.headers.get('Origin') !== url.origin) return json({ ok: false, error: 'origin' }, 403);
    if (!env.RESEND_API_KEY || !env.TURNSTILE_SECRET_KEY) return json({ ok: false, error: 'not_configured' }, 503);

    const raw = await request.text();
    if (raw.length > 20_000) return json({ ok: false, error: 'too_large' }, 413);
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(raw);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error();
    } catch {
      return json({ ok: false, error: 'bad_request' }, 400);
    }
    if (text(data.website, 200)) return json({ ok: true }); // hidden field: only bots fill it in

    const name = line(data.name, 80), company = line(data.company, 120), email = line(data.email, 254), country = line(data.country, 60);
    const message = text(data.message, 3000);
    const items = (Array.isArray(data.items) ? data.items : []).slice(0, 40)
      .map((i) => ({ label: labels.get(String(i?.id)), quantity: line(i?.quantity, 40) })).filter((i) => i.label);
    const fields: Record<string, string> = {};
    if (name.length < 2) fields.name = 'required';
    if (company.length < 2) fields.company = 'required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) fields.email = 'invalid';
    if (country.length < 2) fields.country = 'required';
    if (message.length < 2 && items.length === 0) fields.message = 'required';
    if (Object.keys(fields).length) return json({ ok: false, error: 'fields', fields }, 422);

    const check = await fetch(env.TURNSTILE_URL ?? 'https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: text(data.token, 2048), remoteip: request.headers.get('CF-Connecting-IP') ?? '' }),
    }).then((r) => r.json() as Promise<{ success: boolean }>).catch(() => ({ success: false }));
    if (!check.success) return json({ ok: false, error: 'challenge' }, 403);

    const body = [
      `Would like: ${WANTS[String(data.wants)] ?? WANTS.quotation}`, `Name: ${name}`, `Company: ${company}`, `Email: ${email}`, `Country: ${country}`,
      ...OPTIONAL.map(([k, l]) => [l, line(data[k], 200)]).filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`),
      '', 'Towels:', ...(items.length ? items.map((i) => `- ${i.label}${i.quantity ? `, quantity ${i.quantity}` : ''}`) : ['- none chosen']),
      '', 'Message:', message || '(none)',
    ].join('\n');
    const sent = await fetch(env.RESEND_URL ?? 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.ENQUIRY_FROM, to: [env.ENQUIRY_TO], reply_to: email, subject: `Website enquiry: ${company}, ${country}`, text: body }),
    }).catch(() => null);
    if (!sent?.ok) {
      console.error('enquiry email failed', sent?.status ?? 'network'); // status only: never log what the buyer wrote
      return json({ ok: false, error: 'send_failed' }, 502);
    }
    return json({ ok: true });
  },
};
```

**What was tested, with stand-ins for Turnstile and Resend**

| Request | Answer |
|---|---|
| GET | 405 |
| Sent from another website | 403 |
| Empty form | 422, with the five fields named |
| Broken JSON, or a list instead of an object | 400 |
| Longer than 20,000 characters | 413 |
| Hidden field filled in | 200, and nothing is sent |
| Spam check failed | 403 |
| Line breaks in the country field | 200, and the subject stays on one line |
| Unknown towel ids | 200, and they are left out |
| Email service down | 502, and only the status is logged |
| Good enquiry | 200, one email to Laveena, reply address set to the buyer |

Turn these into `tests/worker.test.ts`.

---

## Appendix B: CLAUDE.md

Save this as `CLAUDE.md` in the root of the repository.

```md
# Indoprime website

Read docs/BRIEF.md before any work. Its section 2 outranks everything else.

- Indoprime is an export company. Never call it a manufacturer, a mill or a factory.
- Never publish or commit mill names, towns, buying prices, margins or anything from the internal business guide.
- The only person named is Laveena Belani, Member of the Board of Directors. Nothing about qualifications or experience.
- Never invent a fact, figure, certificate, customer or promise. Missing facts go to docs/OPEN-ITEMS.md.
- Sizes, GSM and weights come only from src/data/products.json. GSM comes before piece weight. Nothing above 800 g.
- Samples are sent at cost. No prices, no payment terms, no free samples.
- Company details (name, CIN, address, phone, email, contact) stay in every footer: Indian law requires them.
- Only the pictures from the kit, with "Pictures are illustrative."
- Square corners, no shadows, no sliders, no pop-ups, no cookies. Tokens are in src/styles/tokens.css.
- British spelling. Plain, short sentences. No em dashes or exclamation marks in site text.
- Don't change a DNS record without the owner's clear yes. The company's email depends on the same domain.
- Before calling anything done: npm run check && npm test && npm run build && npm run test:e2e
- Look at the page at 1440 and 390 px before you show it.
```

---

## Sources

Read on 27 December 2026.

**Rules and duty**
- Companies (Incorporation) Rules 2014, rule 26: https://ca2013.com/rule-26-companies-incorporation-rules-2014/
- UK Trade Tariff, code 6302600090 from India: https://www.trade-tariff.service.gov.uk/commodities/6302600090?country=IN
- UK Government, the UK–India trade agreement: https://www.business.gov.uk/campaign/alive-with-opportunity/the-uk-india-trade-deal/
- Indian Trade Portal, India–UAE CEPA: https://indiantradeportal.in/vs.jsp?lang=0&id=0,959,10581,28177,28189
- Company register entry: https://www.zaubacorp.com/INDOPRIME-GLOBAL-EXPORTS-PRIVATE-LIMITED-U46909MH2025PTC450223

**Technical**
- Astro on Cloudflare: https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/
- Static files and handler settings: https://developers.cloudflare.com/workers/static-assets/binding/
- Pages and Workers compared: https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/
- Pages with an outside DNS provider: https://developers.cloudflare.com/pages/configuration/custom-domains/
- Cloudflare Web Analytics: https://www.cloudflare.com/web-analytics/
- Resend plans: https://resend.com/pricing
- Namecheap on forwarding and https: https://www.namecheap.com/support/knowledgebase/article.aspx/385/2237/how-to-set-up-a-url-redirect-for-a-domain/
- Namecheap on CNAME for the bare name: https://www.namecheap.com/support/knowledgebase/article.aspx/9604/2237/types-of-domain-redirects-301-302-url-redirects-url-frame-and-cname/

**Reference websites:** the ten in section 4, plus the research report's own list.
