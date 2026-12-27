import { expect, test, type Page } from '@playwright/test';
import type { Engine } from './page.js';

declare global {
  // The page has it: what is written in `evaluate` runs there.
  const engine: Engine;
}

export { expect, test };
export async function open(page: Page) {
  await page.goto('/');
  await page.waitForFunction(() => 'engine' in window);
}
