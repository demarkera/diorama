import { expect, open, test } from './test.js';

// A game master's own piece that is made of parts (core/ownParts.ts) is solid in 3D; without good parts it is its picture.
test('a piece made of parts stands on the map, turned, under half a fog, many times and with another content', async ({ page }) => {
  await open(page);
  const { turns, half, many, blue, again, bad, none, held } = await page.evaluate(() => engine.ownParts());
  for (const [turn, t] of turns.entries()) {
    expect(t.dots, `turn ${turn}`).toBeGreaterThan(1500);
    expect(t.red, `turn ${turn}`).toBeGreaterThan(300);
    expect([t.picture, t.draws], `turn ${turn}`).toEqual([0, 1]);
  }
  expect(new Set(turns.map((t) => t.print)).size).toBe(4);
  // The blanket is on the square under the fog; the pillow is not.
  expect(half.red).toBe(0);
  expect(half.dots).toBeGreaterThan(500);
  expect(many.draws).toBe(1);
  expect(many.red).toBeGreaterThan(turns[0]!.red * 3);
  // The same number with other parts: at once the new ones, and the graphics card holds no more than before.
  expect([blue.red, blue.dots > 1500]).toEqual([0, true]);
  expect(again.print).toBe(turns[0]!.print);
  expect(held[1]).toEqual(held[0]);
  // Bad parts are as none: its picture lies there, as before.
  expect(none.picture).toBeGreaterThan(1000);
  expect(bad.print).toBe(none.print);
});
