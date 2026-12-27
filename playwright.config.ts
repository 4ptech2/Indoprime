import { defineConfig } from '@playwright/test';

// The tests run on the built site, on Cloudflare's own local server, with the live site's headers
// and the real handler for the form (tests/support/serve.ts).
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  fullyParallel: true,
  reporter: 'list',
  timeout: 20_000,
  // A missing element shows up after three seconds, so a failing run doesn't take minutes.
  expect: { timeout: 3_000 },
  use: { baseURL: 'http://localhost:4321', viewport: { width: 1440, height: 900 }, actionTimeout: 3_000 },
  webServer: {
    command: 'node tests/support/serve.ts',
    url: 'http://localhost:4321/robots.txt',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
