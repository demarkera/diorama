import { expect, open, test } from './test.js';

// What is in the hand of a hero, and how their attacks move: as the scene shows it.

test('the scene shows each blow with its own weapon and movement, and the weapon stays in the hand after it', async ({ page }) => {
  await open(page);
  const seen = await page.evaluate(() => engine.blows([['Longsword', 'slash'], ['Longbow', 'arrow'], ['Fire Bolt', 'fire'], ['Unarmed strike', 'blunt'], ['Dagger', 'throw'], ['Flaming longsword', 'fire']], 'sword'));
  expect(seen).toEqual([
    'first idle',
    'Longsword blow 1', 'Longsword blow 4', 'Longsword idle',
    // The arrow is in the air when it lands: the hand let go before.
    'Longbow blow 1', 'Longbow blow 5', 'Longbow idle',
    // A spell and a fist leave the bow where it is.
    'Longbow spell 1', 'Longbow spell 4', 'Longbow idle',
    'Longbow fist 1', 'Longbow fist 4', 'Longbow idle',
    'Dagger throw 1', 'Dagger throw 5', 'Dagger idle',
    'Flaming longsword blow 1', 'Flaming longsword blow 4', 'Flaming longsword idle',
  ]);
});

test('a figure of an app of its own is the one that is shown, and one that knows only poses can strike', async ({ page }) => {
  await open(page);
  expect(await page.evaluate(() => engine.blows([['Longsword', 'slash']], 'sword', 'wrapped'))).toEqual(['first idle', 'Longsword blow 1', 'Longsword blow 4', 'Longsword idle']);
  expect(await page.evaluate(() => engine.blows([['Longsword', 'slash'], ['Fire Bolt', 'fire']], 'sword', 'poses only'))).toEqual(['first idle', 'Longsword windup', 'Longsword strike', 'Longsword idle', 'Longsword cast', 'Longsword cast', 'Longsword idle']);
});

test('a film begins with the first weapon, known from the sheet or from the first blow, and not with the last', async ({ page }) => {
  await open(page);
  const { sword, bow, known, unknown, struck } = await page.evaluate(() => engine.atTheStart());
  expect(sword).not.toBe(bow);
  expect([known, unknown]).toEqual([sword, sword]);
  expect(struck).toBe(bow);
});

test('a sharp photo has twice the dots, whole and on the ground, and the moments of an attack are six pictures; a wolf has its two poses', async ({ page }) => {
  await open(page);
  const acts = [1, 2, 3, 4, 5, 6].map((step) => ({ does: 'blow', step }));
  const of = (who: object, does: unknown[]) => page.evaluate(([w, d]) => engine.sharp(w as object, d as never, [1]), [who, does] as const);
  const hero = await of({ weapon: 'sword', shield: true, look: { outfit: 'mail', muscle: 2 } }, ['idle', ...acts]);
  for (const p of hero) expect(p).toMatchObject({ wide: 448, edge: false });
  expect(Math.min(...hero.map((p) => p.body))).toBeGreaterThan(8000);
  expect(Math.max(...hero.map((p) => Math.abs(p.lowest)))).toBeLessThan(9);
  expect(new Set(hero.map((p) => p.print)).size).toBe(7);
  const wolf = await of({ creature: 'wolf' }, ['windup', 'strike', ...acts]);
  expect(new Set(wolf.map((p) => p.print)).size).toBe(2);
});

test('without what the light needs the plain photos come, and the drawing of the table is not lost', async ({ page }) => {
  await open(page);
  expect(await page.evaluate(() => engine.noFloats(24))).toEqual({ taken: 24, wide: 224, lost: false });
});
