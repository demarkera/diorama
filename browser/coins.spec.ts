import { expect, open, test } from './test.js';

test('a creature that nobody has made a figure for is its picture, not a person in the color of its token', async ({ page }) => {
  await page.route('**/enemies/great-wyrm.svg', (route) => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" fill="#7b2f33"/><path d="M96 416 256 64l160 352z" fill="#fff"/></svg>' }));
  await page.route('**/enemies/lost.svg', (route) => route.fulfill({ status: 404 }));
  await open(page);
  const shown = (name: string, art: string) => page.evaluate(([n, a]) => engine.shownAs(n!, a!), [name, art]);
  const [wyrm, lost] = [await shown('Great wyrm', 'enemies/great-wyrm'), await shown('Lost one', 'enemies/lost')];
  for (const coin of [wyrm, lost]) expect(coin).toMatchObject({ person: false, figure: false, still: true, one: true });
  expect(wyrm.print, 'the picture is on the coin').not.toEqual(lost.print);
  // One that has a figure is a figure as before, and an unknown enemy is somebody to dress.
  expect((await shown('Wolf', 'wolf-head')).figure).toBe(true);
  expect((await shown('Enemy', 'enemies/hood')).person).toBe(true);
});
