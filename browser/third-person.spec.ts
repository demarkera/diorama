import { expect, open, test } from './test.js';

test('the wall before a hero is left out while one asks for it, the lines go on and off, and night falls and goes', async ({ page }) => {
  await open(page);
  const { whole, cut, plain, again, dark, lit } = await page.evaluate(() => engine.behindWall());
  // The rug lies behind the wall: with the wall cut there is much more of it.
  expect(cut.red).toBeGreaterThan(whole.red * 1.5 + 500);
  expect(plain.print).not.toBe(cut.print);
  expect(again.print).toBe(whole.print);
  expect(dark.light).toBeLessThan(whole.light / 3);
  expect(lit.print).toBe(whole.print);
});

test('a lens that also looks higher does not stretch the picture', async ({ page }) => {
  await open(page);
  const { before, after, sized } = await page.evaluate(() => engine.lens());
  expect(after.print).not.toBe(before.print);
  expect(after.print).toBe(sized.print);
});

test("a wall of the app's own opens too, also on the next stage, and as one of many", async ({ page }) => {
  const broken: string[] = [];
  page.on('console', (m) => m.type() === 'error' && /shader|program/i.test(m.text()) && broken.push(m.text()));
  await open(page);
  expect(await page.evaluate(() => engine.ownWall())).toEqual([{ stands: true, left: 0 }, { stands: true, left: 0 }]);
  expect(broken).toEqual([]);
});

test('land round a map does not cover its pits', async ({ page }) => {
  await open(page);
  const { alone, around } = await page.evaluate(() => engine.pit());
  expect(alone).toBeGreaterThan(1000);
  expect(around).toEqual([alone, alone]);
});

test('a shield bears what it is told: a cross, a nail, a boss or nothing', async ({ page }) => {
  await open(page);
  const [usual, ...told] = await page.evaluate(() => Promise.all([undefined, 'cross', 'nail', 'boss', 'none'].map((emblem) => engine.guard(emblem as 'cross' | undefined))));
  expect(new Set(told).size).toBe(4);
  expect(usual).toBe(told[0]);
});

test('a wolf of light is another one than the wolf, which stays as it was', async ({ page }) => {
  await open(page);
  const { before, lit, after, again } = await page.evaluate(() => engine.light());
  expect(lit).not.toBe(before);
  expect([after, again]).toEqual([before, before]);
});
