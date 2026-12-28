import { expect, it } from 'vitest';
import { LARGES } from '../src/core/large.js';
import { THINGS } from '../src/core/scenery.js';
import { CEPHEI_CREATURES, CEPHEI_PEOPLE } from '../src/stage/alphaCephei.js';
import { BESTIARY } from '../src/stage/bestiary.js';
import { actorOf, CITY_ENEMIES, ENEMIES, FOLK_ENEMIES, NIGHT_ENEMIES, SEA_ENEMIES, SPACE_ENEMIES, WEST_ENEMIES } from '../src/stage/critAndRun.js';
import { buildAnyone, CREATURES, figureOf, type Stance } from '../src/stage/figures/index.js';
import { Kit } from '../src/stage/figures/kit.js';
import type { Rgb } from '../src/stage/looks.js';

const bodyOf = (art: string | null) => BESTIARY[art!.replace('enemies/', '')];

it('everybody of the book has a body of their own: one without would stand there as a plain person', () => {
  expect([CEPHEI_PEOPLE.length, CEPHEI_CREATURES.length]).toEqual([20, 24]);
  const cast = [...CEPHEI_PEOPLE, ...CEPHEI_CREATURES];
  expect(cast.filter((r) => !bodyOf(r.art)).map((r) => r.name)).toEqual([]);
  // A picture that Crit and Run has too would give one of them the body of the other.
  const others = [ENEMIES, CITY_ENEMIES, WEST_ENEMIES, SEA_ENEMIES, SPACE_ENEMIES, FOLK_ENEMIES, NIGHT_ENEMIES].flat().map((r) => r.art);
  expect(new Set([...cast.map((r) => r.art), ...others]).size).toBe(44 + others.length);
  expect(CEPHEI_CREATURES.filter((r) => !('creature' in bodyOf(r.art)!.who([0, 0, 0]))).map((r) => r.name)).toEqual([]);
});

it('what every page loads has no name of a creature of the book: a player would read what comes', () => {
  const plain = (text: string) => text.toLowerCase().replace(/[^a-z]+/g, '');
  const open = [...CREATURES, ...Object.keys(BESTIARY), ...[THINGS, LARGES].flatMap((all) => Object.entries(all).flatMap(([id, { name }]) => [id, name]))].map(plain);
  expect(CEPHEI_CREATURES.map((r) => plain(r.name)).filter((name) => open.some((text) => text.includes(name)))).toEqual([]);
});

it('they hold what the book gives them, and what flies there is in the air', () => {
  const holds = (name: string) => (bodyOf(CEPHEI_PEOPLE.find((r) => r.name === name)!.art)!.who([0, 0, 0]) as { weapon: string }).weapon;
  expect(Object.fromEntries(CEPHEI_PEOPLE.map((r) => [r.name, holds(r.name)]))).toEqual({
    Belter: 'sword', Bodyguard: 'silencedPistol', Diplomat: 'derringer', Entertainer: 'none', 'Gang Boss': 'magnum', Guard: 'assaultRifle', 'Guard, Veteran': 'assaultRifle', Journalist: 'derringer', 'Local Guide': 'armyRifle',
    'Mercenary Gunman': 'plasmaRifle', Noble: 'saber', 'Police Detective': 'magnum', 'Police Officer': 'dartGun', Scientist: 'none', 'Spacer Crew': 'silencedPistol', 'Spacer, Ship Officer': 'cutlass', 'Spacer, Veteran': 'magnum',
    Technician: 'wrench', Thug: 'baton', Trader: 'none',
  });
  expect(CEPHEI_CREATURES.filter((r) => bodyOf(r.art)!.flies).map((r) => r.name)).toEqual(['Cliffwatch', 'Silkwing', 'Snapbeak']);
  expect(actorOf(CEPHEI_CREATURES[0]!, 'c', { x: 0, y: 0 }).art).toBe('enemies/evil-wings');
});

const cornersOf = (art: string | null, accent: Rgb, stance: Stance) => {
  const kit = new Kit();
  buildAnyone(kit, bodyOf(art)!.who(accent), stance);
  const { figure } = kit.shapes();
  return { at: figure.getAttribute('position').array as Float32Array, inks: figure.getAttribute('color').array as Float32Array };
};

it('a dead creature lies on the ground, with nothing far under it', () => {
  const lowest = (art: string | null) => cornersOf(art, [0, 0, 0], 'down').at.reduce((low, v, i) => (i % 3 === 1 ? Math.min(low, v) : low), 0);
  expect(CEPHEI_CREATURES.map((r) => `${r.name} ${lowest(r.art).toFixed(0)}`).filter((line) => Number(line.split(' ')[1]) < -10)).toEqual([]);
});

it('two tokens of other colors are told apart: the color is on the body, and they share no photos', () => {
  const [red, blue]: [Rgb, Rgb] = [[220, 40, 40], [40, 60, 220]];
  const same = CEPHEI_CREATURES.filter((r) => String(cornersOf(r.art, red, 'idle').inks) === String(cornersOf(r.art, blue, 'idle').inks) || figureOf(bodyOf(r.art)!.who(red)) === figureOf(bodyOf(r.art)!.who(blue)));
  expect(same.map((r) => r.name)).toEqual([]);
});
