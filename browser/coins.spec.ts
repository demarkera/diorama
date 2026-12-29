import { expect, open, test } from './test.js';

test('a creature that nobody has made a figure for is its picture, not a person in the color of its token', async ({ page }) => {
  await open(page);
  expect(await page.evaluate(() => engine.shownAs('Great wyrm', 'enemies/no-such-figure'))).toEqual({ person: false, figure: false, still: true, one: true });
  // One that has a figure is a figure as before.
  expect((await page.evaluate(() => engine.shownAs('Wolf', 'wolf-head'))).figure).toBe(true);
});
