import { expect, open, test } from './test.js';
import type { Page } from '@playwright/test';
import type { Engine } from './page.js';

// What is built on a map: photographed from eight sides, and shown from the side the camera is on.

const ready = open;
const stage = (page: Page, ...args: Parameters<Engine['stage']>) => page.evaluate((a) => engine.stage(...a), args);

const PARTS = 3;
for (let part = 0; part < PARTS; part++) test(`every thing and every larger piece can be seen, part ${part + 1} of ${PARTS}`, async ({ page }) => {
  await ready(page);
  const { things, larges } = await page.evaluate(([part, parts]) => engine.seen(part, parts), [part, PARTS] as const);
  expect(Math.min(things.length, larges.length)).toBeGreaterThan(10);
  expect(things.filter(([, dots]) => dots < 40)).toEqual([]);
  expect(larges.filter(({ dots }) => dots < 100)).toEqual([]);
  // Its boards, roofs or deck: a bed with seven pillows shows little of its head.
  expect(larges.filter(({ standing }) => standing !== null && standing < 10)).toEqual([]);
  // What has no body is seen by them alone, but for an eye that lies in the floor.
  expect(larges.filter(({ piece, bodiless, standing }) => bodiless && standing !== null && standing < 100 && piece !== 'sleepingEye')).toEqual([]);
});

test('every thing is whole in each of its photos, and what has a front has another back', async ({ page }) => {
  await ready(page);
  const all = await page.evaluate(() => engine.photos());
  expect(all.flatMap(({ name, sides }) => sides.flatMap((s, k) => (s.body < 60 || s.edge ? [`${name}, side ${k}: ${s.body} dots${s.edge ? ', cut' : ''}`] : [])))).toEqual([]);
  // A clock with two faces, a trough, a post under a beam, a lantern, a grating, a sign, an energy fence and a string of lights have no back: a quarter of a turn is what shows.
  const alike = ['waterTrough', 'porchPost', 'townClock', 'shipLantern', 'deckHatch', 'parkingSign', 'energyFence', 'fairLights'];
  const same = all.filter(({ name, sides }) => sides.length > 1 && sides[0]!.print === sides[alike.some((a) => name.startsWith(`${a} `)) ? 2 : 4]!.print).map(({ name }) => name);
  expect(same).toEqual([]);
  // Three kinds of bush are three bushes; what has one kind is photographed once.
  const seen = new Map<string, { name: string; picture: number }>();
  const twice = all.filter(({ name, picture, sides }) => { const print = sides.map((s) => s.print).join(); const was = seen.get(print); seen.set(print, { name, picture }); return was && was.picture !== picture; });
  expect(twice.map(({ name }) => name)).toEqual([]);
});

test('a throne that is turned shows another side, and so it does to who walks round it', async ({ page }) => {
  await ready(page);
  const [front, back] = [await stage(page, [{ thing: 'throne', x: 10, y: 10, turn: 4 }]), await stage(page, [{ thing: 'throne', x: 10, y: 10, turn: 0 }])];
  expect(front.then).not.toBe(back.then);
  const [fromSouth, fromEast] = [await stage(page, [{ thing: 'barrel', x: 10, y: 10 }]), await stage(page, [{ thing: 'throne', x: 10, y: 10, turn: 4 }], 0)];
  expect(new Set([front.then, fromEast.then, fromSouth.then]).size).toBe(3);
});

test('at once there is the drawing, and then its photo', async ({ page }) => {
  await ready(page);
  const two = [{ thing: 'statue', x: 10, y: 10 }, { thing: 'chest', x: 12, y: 10 }];
  const fresh = await stage(page, two);
  expect(fresh.more).toBe(true);
  expect(fresh.first).not.toBe(fresh.then);
  // Once taken, they are there from the first moment on.
  const again = await stage(page, two);
  expect([again.more, again.first]).toEqual([false, fresh.then]);
});

test('without a second drawing context the drawings stay, and nothing waits in a loop; a film takes the photos as soon as it can', async ({ page }) => {
  await ready(page);
  const made = await page.evaluate(() => engine.without([{ thing: 'statue', x: 10, y: 10 }]));
  expect(made.more).toBe(false);
  expect(made.still).toBe(made.drawing);
  expect(made.then).not.toBe(made.drawing);
});

test('a forest is as quick to draw as a tree of each kind', async ({ page }) => {
  await ready(page);
  expect((await stage(page, [{ thing: 'tree', x: 0, y: 0, w: 20, h: 10 }, { thing: 'pine', x: 0, y: 11, w: 20, h: 4 }])).calls).toBeLessThanOrEqual(6);
});

test('the fire of a hearth is seen from the front, and not through its back', async ({ page }) => {
  await ready(page);
  const from = async (turn: number) => (await stage(page, [{ thing: 'hearth', x: 10, y: 10, turn }])).flame;
  const [front, back] = [await from(4), await from(0)];
  expect(front).toBeGreaterThan(back + 40);
});
