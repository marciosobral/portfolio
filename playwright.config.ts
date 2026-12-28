import { defineConfig, devices } from '@playwright/test';

const port = 4173;

// Runs against the built site, served by the Worker as in production.
export default defineConfig({
  testDir: './src/tests/browser',
  timeout: 15_000,
  globalTimeout: 180_000,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
    locale: 'en-US',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
  webServer: {
    command: `pnpm start --port ${port}`,
    port,
    timeout: 30_000,
  },
});
