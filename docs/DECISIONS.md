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
