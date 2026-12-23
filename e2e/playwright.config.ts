import { defineConfig } from '@playwright/test';

// Not 5173, which is the port of `pnpm dev`.
const PORT = Number(process.env.E2E_PORT ?? 4318);

export default defineConfig({
  testDir: 'app',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  outputDir: 'node_modules/e2e-results',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
    // The app is tested as it ships: built, not served by the dev server.
  },
  webServer: {
    command: `pnpm --filter @dsg/web build && pnpm --filter @dsg/web exec vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
