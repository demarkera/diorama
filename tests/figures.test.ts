import { expect, it, vi } from 'vitest';
import { CITY_OUTFITS, NIGHT_OUTFITS, SEA_OUTFITS, SPACE_OUTFITS, TALE_OUTFITS, WEST_OUTFITS } from '../src/core/recapLooks.js';
import { BESTIARY } from '../src/stage/bestiary.js';
import { CITY_HEROES, FOLK_HEROES, HEROES, NIGHT_HEROES, SEA_HEROES, SPACE_HEROES, WEST_HEROES } from '../src/stage/critAndRun.js';
import { EXTRAS, type Extra, type ExtraName } from '../src/stage/figures/extras.js';
import { buildAnyone, CREATURES, STANCES, type Creature3d, type Somebody, type Stance } from '../src/stage/figures/index.js';
import { figureFrame, Kit } from '../src/stage/figures/kit.js';
import type { Look, Rgb } from '../src/stage/looks.js';

// The figures as they are built, before a photo is taken: that needs no browser.

it('whichever file of the figures loads first, a hand holds the weapons of every setting', async () => {
  for (const file of ['extras', 'seaWear', 'spaceWear', 'taleWear', 'nightWear', 'moreArms', 'westArms', 'seaArms', 'spaceArms', 'taleArms', 'nightArms', 'arms', 'person']) {
    vi.resetModules();
    await import(`../src/stage/figures/${file}.ts`);
    const { holdWeapon } = await import('../src/stage/figures/arms.js');
    const kit = new (await import('../src/stage/figures/kit.js')).Kit();
    for (const weapon of ['trident', 'lasso', 'anchor'] as const) expect(() => holdWeapon(kit, weapon, { hand: [0, 0, 0], d: [0, 1, 0], edge: [1, 0, 0] }), `${file}, ${weapon}`).not.toThrow();
  }
});

it('no figure is much heavier than the others: a table with ten of them stays smooth', () => {
  const triangles = Object.entries(BESTIARY).map(([art, { who }]) => [art, cornersOf(who(ACCENT), 'idle').length / 9] as const);
  expect(triangles.filter(([, n]) => n > 45000)).toEqual([]);
});

const ACCENT: Rgb = [200, 60, 60];
const cornersOf = (who: Somebody | Creature3d, stance: Stance) => {
  const kit = new Kit();
  buildAnyone(kit, who, stance);
  return kit.shapes().figure.getAttribute('position').array as Float32Array;
};

/** How many dots it goes over the edge of its photo, on the worst of the eight sides; less than 0: so many are free. A line of one dot goes round it. */
function over(who: Somebody | Creature3d, stance: Stance): number {
  const { w, h, under, dot, pitch } = figureFrame(stance === 'down');
  const at = cornersOf(who, stance);
  let worst = -Infinity;
  for (let side = 0; side < 8; side++) {
    // Nobody is shown lying with the head or the feet to the camera (figureOf).
    if (stance === 'down' && side % 4 === 0) continue;
    const [cos, sin] = [Math.cos((side / 8) * Math.PI * 2), Math.sin((side / 8) * Math.PI * 2)];
    for (let i = 0; i < at.length; i += 3) {
      const [x, y, z] = [at[i]!, at[i + 1]!, at[i + 2]!];
      const out = Math.abs(x * sin - z * cos) / dot;
      const up = (y * Math.cos(pitch) - (x * cos + z * sin) * Math.sin(pitch)) / dot;
      worst = Math.max(worst, out - w / 2 + 1, up - (h - under) + 1, -up - under + 1);
    }
  }
  return worst;
}

it('no enemy, creature or hero is cut by the edge of its photo, in any pose from any side', () => {
  const all: [string, Somebody | Creature3d][] = [
    ...CREATURES.map((creature): [string, Creature3d] => [creature, { creature, accent: ACCENT }]),
    ...Object.entries(BESTIARY).map(([name, c]): [string, Somebody | Creature3d] => [name, c.who(ACCENT)]),
    ...[...HEROES, ...CITY_HEROES, ...WEST_HEROES, ...SEA_HEROES, ...SPACE_HEROES, ...FOLK_HEROES, ...NIGHT_HEROES].map((r): [string, Somebody] => [r.name, { look: r.look!, accent: ACCENT, ...r.arms! }]),
  ];
  // A dot is as good as full before all of it is: a quarter of one stays free.
  const cut = all.flatMap(([name, who]) => STANCES.flatMap((stance) => { const by = over(who, stance); return by > -0.25 ? [`${name} ${stance}: ${by.toFixed(1)}`] : []; }));
  expect(cut).toEqual([]);
}, 120_000);

const PLAIN: Look = { build: 'average', head: 'person', wears: 'nothing', hair: 'bald', beard: 'none', glasses: false, outfit: 'jacket', skin: '#d9a47a', hairColor: '#4a2f20', cloth: '#6b5138' };
const shapeOf = (look: Partial<Look>, extras: ExtraName[] = [], shield = false) => String(cornersOf({ look: { ...PLAIN, ...look }, accent: ACCENT, weapon: 'none', shield, extras }, 'idle'));

it('each piece of gear, and each new thing to wear, is seen on who has it', () => {
  // Some are seen only as the shield of who has one.
  const [bare, shielded] = [shapeOf({}), shapeOf({}, [], true)];
  expect((Object.keys(EXTRAS) as ExtraName[]).filter((name) => (EXTRAS[name] as Extra).shield ? shapeOf({}, [name], true) === shielded : shapeOf({}, [name]) === bare)).toEqual([]);
  const looks = [...[...CITY_OUTFITS, ...WEST_OUTFITS, ...SEA_OUTFITS, ...SPACE_OUTFITS, ...TALE_OUTFITS, ...NIGHT_OUTFITS].map((outfit) => ({ outfit })), { outfit: 'leather' as const }, { wears: 'visor' as const }, { wears: 'wideHat' as const }, { hair: 'mohawk' as const }, { hair: 'short' as const }];
  expect(new Set(looks.map((look) => shapeOf(look))).size).toBe(looks.length);
  // A cap or a helmet leaves no spikes sticking out of it.
  expect(shapeOf({ hair: 'mohawk' }, ['roundHelmet'])).toBe(shapeOf({}, ['roundHelmet']));
});
