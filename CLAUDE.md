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
