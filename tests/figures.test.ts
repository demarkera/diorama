import { expect, it, vi } from 'vitest';
import { CITY_OUTFITS, NIGHT_OUTFITS, SEA_OUTFITS, SPACE_OUTFITS, TALE_OUTFITS, WEST_OUTFITS } from '../src/core/recapLooks.js';
import { BESTIARY } from '../src/stage/bestiary.js';
import { EXTRAS, type Extra, type ExtraName } from '../src/stage/figures/extras.js';
import { buildAnyone, type Creature3d, type Somebody, type Stance } from '../src/stage/figures/index.js';
import { Kit } from '../src/stage/figures/kit.js';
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
