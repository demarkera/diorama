import { expect, open, test } from './test.js';

test('the wall before a hero is left out while one asks for it, the lines go on and off, and night falls and goes', async ({ page }) => {
  await open(page);
  const { whole, cut, plain, again, dark, room } = await page.evaluate(() => engine.behindWall());
  // The rug lies behind the wall: with the wall cut there is much more of it.
  expect(cut.red).toBeGreaterThan(whole.red * 1.5 + 500);
  expect(plain.print).not.toBe(cut.print);
  expect(again.print).toBe(whole.print);
  expect(dark.light).toBeLessThan(whole.light / 3);
  expect(room.print).toBe(whole.print);
});

test('a shield bears what it is told: a cross, a nail, a boss or nothing', async ({ page }) => {
  await open(page);
  const prints = await page.evaluate(() => (['cross', 'nail', 'boss', 'none'] as const).map((emblem) => engine.sheet({ shield: true, emblem, look: { outfit: 'mail' } } as Parameters<typeof engine.sheet>[0], ['idle'])[0]!.print));
  expect(new Set(prints).size).toBe(4);
  const usual = await page.evaluate(() => engine.sheet({ shield: true, look: { outfit: 'mail' } } as Parameters<typeof engine.sheet>[0], ['idle'])[0]!.print);
  expect(usual).toBe(prints[0]);
});
