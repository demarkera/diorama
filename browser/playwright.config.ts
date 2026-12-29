import { defineConfig, devices } from '@playwright/test';

/** Another port where several run side by side. */
const port = Number(process.env.DIORAMA_PORT ?? 5181);

export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  workers: process.env.CI ? 4 : 3,
  timeout: 420_000,
  forbidOnly: !!process.env.CI,
  outputDir: '../test-results',
  use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${port}` },
  webServer: { command: 'npx vite . --config vite.config.ts', url: `http://localhost:${port}`, reuseExistingServer: false },
});
