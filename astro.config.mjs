import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.ipgexports.com',
  output: 'static',
  trailingSlash: 'always',
  // Astro 7 drops the space between neighbouring inline elements unless this is on.
  compressHTML: true,
  // Everything stays in its own file, so the content security policy can stay strict.
  build: { inlineStylesheets: 'never' },
  vite: {
    build: {
      assetsInlineLimit: 0,
      // Keeps the CSS that phones from the last two years still need.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    },
  },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
});
