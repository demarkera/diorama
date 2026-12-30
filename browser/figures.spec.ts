import { expect, open, test } from './test.js';
import type { Page } from '@playwright/test';
import type { Engine } from './page.js';

// The small figures of people and creatures: photographed from eight sides, and the side that is seen is the one that is shown.

const ready = open;
const sheet = (page: Page, who: object, stances?: string[]) => page.evaluate(([w, s]) => engine.sheet(w, s as Parameters<Engine['sheet']>[1]), [who, stances] as const);

test('a shield is on the left arm: right in the picture from the front, near from the left, hidden from the right', async ({ page }) => {
  await ready(page);
  // Nothing on furs is in the token's colour: what is pink is the shield.
  const seen = await sheet(page, { weapon: 'sword', shield: true, look: { outfit: 'fur' } }, ['idle']);
  expect(seen[0]!.pink).toBeGreaterThan(8);
  // From their left it is on the near arm, which they hold ahead of them.
  expect(seen[6]!.pink).toBeLessThan(-8);
  // From their right the body is before it.
  expect(seen[2]!.pink).toBeNull();
});

// In halves: the processors of GitHub's computers are slow, but there are four.
for (const half of [0, 1]) test(`nobody is cut by the edge of a photo, or sinks into the ground: every weapon, build, head and pose, half ${half + 1}`, async ({ page }) => {
  await ready(page);
  const weapons = ['axe', 'sword', 'greatsword', 'rapier', 'mace', 'staff', 'bow', 'crossbow', 'dagger', 'sickle', 'club', 'spear', 'halberd', 'greataxe', 'crook', 'skullStaff', 'none'];
  const builds = ['small', 'stout', 'slim', 'average', 'strong', 'huge'];
  const long = ['greatsword', 'staff', 'spear', 'halberd'];
  const everybody: object[] = [
    ...weapons.map((weapon) => ({ weapon })),
    ...builds.flatMap((b) => long.map((weapon) => ({ weapon, cape: true, look: { build: b, outfit: weapon === 'staff' ? 'robe' : 'plate' } }))),
    ...['person', 'elf', 'dragon', 'orc', 'horned', 'beast', 'skull'].map((head) => ({ shield: true, cape: true, look: { head, hair: 'long', outfit: 'fur', build: 'huge' } })),
    ...['hood', 'hat', 'helmet', 'mask', 'visor', 'wideHat'].map((wears) => ({ look: { wears, beard: 'long', glasses: true, outfit: 'mail', build: 'small' } })),
    ...(await page.evaluate(() => engine.OUTFITS)).map((outfit) => ({ shield: true, look: { outfit, hair: 'mohawk', build: 'huge' } })),
    ...['bandana', 'shadow', 'glow', 'kettle', 'feather', 'greatHelm', 'crown'].map((gear) => ({ gear, weapon: 'halberd' })),
    ...builds.map((build) => ({ extras: ['looseChains', 'barkFace'], look: { build } })),
    ...(await page.evaluate(() => engine.PEOPLE)),
  ];
  const wrong: string[] = [];
  for (const who of everybody.filter((_, i) => i % 2 === half)) {
    for (const { stance, side, body, edge, lowest } of await sheet(page, who)) {
      const where = `${JSON.stringify(who)} ${stance} ${side}`;
      if (body < 1200) wrong.push(`${where}: only ${body} dots`);
      if (edge) wrong.push(`${where}: cut`);
      // A foot nearer to who looks is a little lower in the picture.
      if (stance !== 'down' && (lowest < -9 || lowest > 4)) wrong.push(`${where}: its lowest dot is ${lowest} from the ground`);
    }
  }
  expect(wrong).toEqual([]);
});

// In five parts: each has to be done in time on GitHub's computers.
for (const part of [0, 1, 2, 3, 4]) test(`every creature has all poses from all sides, none cut or sunk, part ${part + 1} of 5`, async ({ page }) => {
  await ready(page);
  const names = await page.evaluate(() => engine.CREATURES);
  expect(names.length).toBeGreaterThan(30);
  const wrong: string[] = [];
  for (const creature of names.filter((_, i) => i % 5 === part)) {
    const photos = await sheet(page, { creature });
    for (const { stance, side, body, edge, lowest } of photos) {
      const where = `${creature} ${stance} ${side}`;
      if (body < 600) wrong.push(`${where}: only ${body} dots`);
      if (edge) wrong.push(`${where}: cut`);
      // A dragon's near foot is far ahead of its middle, and so lower in the picture.
      if (stance !== 'down' && lowest < -13) wrong.push(`${where}: its lowest dot is ${lowest} from the ground`);
    }
    const of = (stance: string, side: number) => photos.find((p) => p.stance === stance && p.side === side)!.print;
    for (const [a, b] of [[of('idle', 0), of('idle', 4)], [of('idle', 2), of('idle', 6)], [of('step1', 2), of('step2', 2)], [of('windup', 2), of('strike', 2)]]) if (a === b) wrong.push(`${creature}: two photos are the same`);
  }
  expect(wrong).toEqual([]);
});

test('no creature looks like another', async ({ page }) => {
  await ready(page);
  const names = await page.evaluate(() => engine.CREATURES);
  const standing = new Map<string, string>();
  const twins: string[] = [];
  for (const creature of names) {
    const { print } = (await sheet(page, { creature }, ['idle']))[1]!;
    const twin = standing.get(print);
    if (twin) twins.push(`${creature} looks like ${twin}`);
    standing.set(print, creature);
  }
  expect(twins).toEqual([]);
});

test('a satyr walks and a sprite flies under one picture, and who serves a kraken is a person, not its sign', async ({ page }) => {
  await ready(page);
  const seen = await page.evaluate(() => Promise.all(([['Satyr', 'fairy'], ['Sprite', 'fairy'], ['Kraken priest', 'squid']] as const).map(([name, art]) => engine.standing(name, art))));
  expect(seen).toEqual([{ flies: 0, still: false }, { flies: 0.45, still: false }, { flies: 0, still: false }]);
});

test('a photo that fails is made again when the browser has taken the drawing context away', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    const made: WebGL2RenderingContext[] = [];
    Object.assign(window, { made });
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: Parameters<typeof get>) {
      const c = get.apply(this, a);
      if (a[0] === 'webgl2' && c && !made.includes(c as WebGL2RenderingContext)) made.push(c as WebGL2RenderingContext);
      return c;
    } as typeof get;
  });
  await ready(page);
  await sheet(page, { weapon: 'axe' }, ['idle']);
  await page.evaluate(() => (window as unknown as { made: WebGL2RenderingContext[] }).made.at(-1)!.getExtension('WEBGL_lose_context')!.loseContext());
  for (const { body } of await sheet(page, { weapon: 'axe' }, ['strike'])) expect(body).toBeGreaterThan(1200);
});
