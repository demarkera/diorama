import { expect, open, test } from './test.js';

// The photos with all their light, of things too. With a graphics card where there is one. CI has none, and only the small
// browser: there each sharp photo takes ten times as long, so a few things stand for all of them.
const card = !process.env.CI;
if (card) test.use({ channel: 'chromium', launchOptions: { args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] } });
// One after the other: two pages at once on one card is as much as it stands.
test.describe.configure({ mode: 'serial' });
let errors: string[] = [];
test.beforeEach(({ page }) => {
  errors = [];
  page.on('console', (m) => { if (m.type() === 'error' && /shader|program|WebGL/i.test(m.text())) errors.push(m.text().slice(0, 200)); });
});
test.afterEach(() => expect(errors).toEqual([]));

test('the studio is made beside the page, and once ready the first photo does not stop it', async ({ page }) => {
  test.skip(!card, 'no graphics card on CI: how long a photo takes there says nothing');
  await open(page);
  const { at, then, first } = await page.evaluate(() => engine.warming());
  expect({ at, then }).toEqual({ at: false, then: true });
  // Without the dummy photo it waited 1.7 s here for the programs, with "ready" said.
  expect(first).toBeLessThan(600);
});

for (const [loaded, how] of [[true, 'loaded on the page'], [false, 'put on a new stage']] as const) test(`the first token of a page does not stop the table: ${how}`, async ({ page }) => {
  test.skip(!card, 'no graphics card on CI: how long a photo takes there says nothing');
  await open(page);
  const { longest, shown } = await page.evaluate((loaded) => engine.cold(loaded), loaded);
  expect(shown, 'the token has its photo').toBe(true);
  // The card of this test needs 1.5 s for the programs of the light: the table may not stand that long.
  expect(longest).toBeLessThan(600);
});

const PARTS = card ? 4 : 40;
for (let part = 0; part < (card ? PARTS : 1); part++) test(card ? `every thing has a sharp photo that is whole, part ${part + 1} of ${PARTS}` : 'some things have a sharp photo that is whole (all of them only with a graphics card)', async ({ page }) => {
  await open(page);
  expect(await page.evaluate(([part, parts]) => engine.sharpThings(part, parts), [part, PARTS] as const)).toEqual([]);
});

test('each material of a creature or a thing looks its own way', async ({ page }) => {
  await open(page);
  const prints = await page.evaluate(() => engine.materials(['cloth', 'leather', 'metal', 'fur', 'hide', 'scale', 'feather', 'wood', 'stone', 'leaf', 'slime', 'paint', 'glow']));
  expect(new Set(prints).size).toBe(prints.length);
});

test('what gives light is not darker with all its light than without', async ({ page }) => {
  await open(page);
  const all = await page.evaluate(() => engine.lit(['lampPost', 'neonSign', 'lightTube', 'orbLamp', 'fairLights', 'paperBalloon']));
  expect(all.filter(({ plain, sharp }) => sharp < plain * 0.9)).toEqual([]);
});

test('a white thing is white, not beige, and a light grey one light grey', async ({ page }) => {
  await open(page);
  const [white, grey, paint] = await page.evaluate(() => engine.whites());
  // What is painted is not darker than its own color where the light falls.
  [40, 90, 170].forEach((own, k) => expect(paint![k]!).toBeGreaterThanOrEqual(own));
  expect(Math.min(...white!)).toBeGreaterThan(235);
  expect(Math.min(...grey!)).toBeGreaterThan(185);
  // The warm light left blue far behind red.
  for (const [r, , b] of [white!, grey!]) expect(r! - b!).toBeLessThan(10);
});

test('with room for little, the photos on a map stay and old ones go', async ({ page }) => {
  await open(page);
  expect(await page.evaluate(() => engine.memory())).toEqual({ chair: true, cage: false });
});

test('after the browser takes its drawing context away, the photos are taken anew', async ({ page }) => {
  await open(page);
  expect(await page.evaluate(() => engine.lose())).toEqual({ kept: { thing: false, figure: false }, again: true });
  // The loss that the test makes is no fault of a shader.
  errors = errors.filter((e) => !/context lost/i.test(e));
});

test('a thing that is taken off the map is taken off the card too', async ({ page }) => {
  await open(page);
  expect(await page.evaluate(() => engine.dropped())).toBeGreaterThan(0);
});
