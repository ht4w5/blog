import { defineConfig } from '@playwright/test';

// Fixed non-default port (astro dev/preview default is 4321).
const PORT = 4322;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: 'tests/browser',
  use: {
    baseURL: BASE_URL,
  },
  // Server lifecycle is managed here: Playwright starts `astro preview`
  // before the tests and tears it down afterwards. Requires a built dist/,
  // which `pnpm test` produces as its first step.
  webServer: {
    // `--ignore-lock`: a one-off foreground server Playwright can supervise
    // and tear down. Astro 7.4+ backgrounds `preview` when it detects a coding
    // agent (withastro/astro#17903), which would make this process exit early
    // and leave a tracked background server behind.
    command: `pnpm run preview --port ${PORT} --ignore-lock`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
  },
});
