import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  fullyParallel: true,
  workers: process.env.CI ? 4 : 3,
  timeout: 420_000,
  forbidOnly: !!process.env.CI,
  outputDir: '../test-results',
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:5181' },
  webServer: { command: 'npx vite . --config vite.config.ts', url: 'http://localhost:5181', reuseExistingServer: false },
});
