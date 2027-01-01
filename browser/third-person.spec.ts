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

/** `far.ts` in the page, by its address there. */
type FarPage = typeof import('./far.js');

test('land round a map is the fen until one says else, and each other one has a horizon and a growth of its own', async ({ page }) => {
  await open(page);
  const { usual, fen, peaks, wood, lake } = await page.evaluate(async () => {
    const { land }: FarPage = await import('/far.ts' as string);
    return { usual: land(), fen: land({ far: 'fen' }), peaks: land({ far: 'peaks' }), wood: land({ far: 'wood' }), lake: land({ far: 'lake' }) };
  });
  expect(usual).toEqual(fen);
  expect(usual.growth).toEqual(['ConeGeometry 2200']);
  expect(peaks.growth).toEqual(['DodecahedronGeometry 260']);
  expect(wood.growth).toEqual(['CylinderGeometry 420', 'ConeGeometry 420', 'ConeGeometry 420']);
  expect(lake.growth).toEqual(['ConeGeometry 260']);
  expect(new Set([fen, peaks, wood, lake].map((f) => f.horizon)).size).toBe(4);
  // Mountains are the highest, and hills beyond a lake the lowest.
  expect(peaks.high).toBeGreaterThan(wood.high);
  expect(wood.high).toBeGreaterThan(fen.high);
  expect(fen.high).toBeGreaterThan(lake.high);
  // Nothing of it lies over the map, where there may be pits.
  expect([fen, peaks, wood, lake].map((f) => f.over)).toEqual([0, 0, 0, 0]);
});

test('the horizon takes the color of the air', async ({ page }) => {
  await open(page);
  const [plain, red] = await page.evaluate(async () => {
    const { land, inAir }: FarPage = await import('/far.ts' as string);
    return [land().horizon, inAir()];
  });
  expect(red).not.toBe(plain);
});

test('a map can stand in a city, high over one, on a plain, among towers of glass, or on a ground without an end', async ({ page }) => {
  await open(page);
  const { city, below, none, plain, towers } = await page.evaluate(async () => {
    const { wide }: FarPage = await import('/far.ts' as string);
    return { city: wide('city'), below: wide('below'), none: wide('none'), plain: wide('plain', 'day'), towers: wide('towers') };
  });
  expect([city.over, below.over, none.over, plain.over, towers.over]).toEqual([0, 0, 0, 0, 0]);
  // Under the map there is the city only where the map is high over it.
  expect([city.deep, none.deep]).toEqual([0, 0]);
  expect(below.deep).toBeLessThan(-5);
  expect(none.parts).toBe(1);
  expect(city.parts).toBeGreaterThan(2);
  expect([plain.deep, towers.deep]).toEqual([0, 0]);
  // Among the towers other things grow than on a plain.
  expect(plain.parts).toBeGreaterThan(1);
  expect(towers.parts).toBeGreaterThan(1);
  expect(towers.corners).not.toBe(plain.corners);
});

test('a crystal shines in the color it is painted with, and in blue or violet without one', async ({ page }) => {
  await open(page);
  const { plain, painted } = await page.evaluate(async () => {
    const { halos }: FarPage = await import('/far.ts' as string);
    return { plain: halos([undefined, undefined, undefined]), painted: halos([undefined, 'red', '#ffb347']) };
  });
  expect(painted.halos[0]).toEqual(plain.halos[0]);
  expect(painted.lamps[0]).toBe(plain.lamps[0]);
  for (const c of [...plain.lamps, painted.lamps[0]]) expect(['#58b8ff', '#a477ff', '#6fe0e6']).toContain(c);
  expect(painted.lamps[2]).toBe('#ffb347');
  for (const [r, , b] of painted.halos.slice(1)) expect(r!).toBeGreaterThan(b! * 1.5);
});
