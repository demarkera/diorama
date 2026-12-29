import { expect, it } from 'vitest';
import { ALL_ART } from '../src/core/art.js';
import { LARGES } from '../src/core/large.js';
import { GROUND_ORIGINS, LARGE_ORIGINS, ORIGIN_NAMES, ORIGINS, PLACE_ORIGINS, SIDE_ORIGINS, THING_ORIGINS, type Origin, type Origins } from '../src/core/origins.js';
import { READY_MAPS } from '../src/core/readyMaps.js';
import { READY_PLACES } from '../src/core/readyPlaces.js';
import { GROUNDS, SIDES, THINGS, type Thing } from '../src/core/scenery.js';
import * as cephei from '../src/stage/alphaCephei.js';
import { kinOf } from '../src/stage/bestiary.js';
import { BODY_ORIGINS, originsOfReady } from '../src/stage/castOrigins.js';
import * as cast from '../src/stage/critAndRun.js';
import { CITY_BUILDS } from '../src/stage/figures/cityThings.js';
import { CREATURES } from '../src/stage/figures/index.js';
import { NIGHT_BUILDS } from '../src/stage/figures/nightThings.js';
import { SEA_BUILDS } from '../src/stage/figures/seaThings.js';
import { SPACE_BUILDS } from '../src/stage/figures/spaceThings.js';
import { TALE_BUILDS } from '../src/stage/figures/taleThings.js';
import { WEST_BUILDS } from '../src/stage/figures/westThings.js';

const sorted = (all: Iterable<string>) => [...all].sort();

it('each thing, larger piece, ground, side, ready map, place and body has origins that exist, and no other name has any', () => {
  const all: [Readonly<Record<string, Origins>>, string[]][] = [
    [THING_ORIGINS, Object.keys(THINGS)], [LARGE_ORIGINS, Object.keys(LARGES)], [GROUND_ORIGINS, Object.keys(GROUNDS)], [SIDE_ORIGINS, [...SIDES]],
    [PLACE_ORIGINS, [...READY_MAPS, ...READY_PLACES].map((p) => p.id)], [BODY_ORIGINS, CREATURES],
  ];
  for (const [origins, names] of all) {
    expect(sorted(Object.keys(origins))).toEqual(sorted(names));
    expect(names.filter((n) => { const o = origins[n]!; return !o.length || new Set(o).size !== o.length || o.some((x) => !ORIGIN_NAMES[x]); })).toEqual([]);
  }
  expect(Object.keys(ORIGIN_NAMES)).toEqual([...ORIGINS]);
});

it('a thing with its body in the file of a setting is of that setting, or plain and found there too; no other thing with a body is', () => {
  const files: [Origin, object][] = [['critrun-cyberpunk', CITY_BUILDS], ['critrun-wild-west', WEST_BUILDS], ['critrun-buccaneering', SEA_BUILDS], ['critrun-outer-space', SPACE_BUILDS], ['critrun-folclore', TALE_BUILDS], ['critrun-nightmare', NIGHT_BUILDS]];
  const wrong = files.flatMap(([game, builds]) => (Object.keys(builds) as Thing[]).filter((t) => THING_ORIGINS[t].find((o) => o !== 'general') !== game));
  expect(wrong).toEqual([]);
  const general = Object.values(THING_ORIGINS).filter(([first]) => first === 'general').length;
  expect(general).toBeLessThan(Object.keys(THINGS).length / 2);
});

it('the filter of a game master: a neon sign is of the city and not general, a tree is only general, a sofa is both', () => {
  expect(THING_ORIGINS.neonSign[0]).toBe('critrun-cyberpunk');
  expect(THING_ORIGINS.neonSign).not.toContain('general');
  expect([THING_ORIGINS.tree, THING_ORIGINS.chair, GROUND_ORIGINS.grass]).toEqual([['general'], ['general'], ['general']]);
  expect(THING_ORIGINS.sofa.slice(0, 2)).toEqual(['general', 'critrun-cyberpunk']);
  // It grows on the ranches of Folclore too.
  expect(THING_ORIGINS.cactus).toEqual(['critrun-wild-west', 'critrun-folclore']);
});

it('a goblin is found under D&D, Crit & Run: Medieval and Épico RPG; Épico RPG is never the first, for no body was built for it', () => {
  expect(BODY_ORIGINS['goblin-head']).toEqual(['critrun-medieval', 'dnd5e', 'epico']);
  expect(Object.values(BODY_ORIGINS).filter(([first]) => first === 'epico')).toEqual([]);
});

it('every body that a monster of D&D gets is found under D&D', () => {
  // By their picture, and by their name where the picture is shared with others.
  const by = [...ALL_ART.map((art) => [art, 'Somebody']), ['frog', 'Giant Toad'], ['lizardman', 'Crocodile'], ['dinosaur-rex', 'Triceratops'], ['robot-golem', 'Animated Armor'], ['hydra', 'Mimic'], ['angel-wings', 'Deva']] as [string, string][];
  const bodies = by.flatMap(([art, name]) => kinOf(art, name, [0, 0, 0])?.who.creature ?? []);
  expect(new Set(bodies).size).toBeGreaterThan(40);
  expect(bodies.filter((body) => !BODY_ORIGINS[body]!.includes('dnd5e'))).toEqual([]);
});

it('everybody of the ready casts is of their own game', () => {
  const lists = { ...cast, ...cephei };
  const games: Record<string, Origin> = { '': 'critrun-medieval', CITY_: 'critrun-cyberpunk', WEST_: 'critrun-wild-west', SEA_: 'critrun-buccaneering', SPACE_: 'critrun-outer-space', FOLK_: 'critrun-folclore', NIGHT_: 'critrun-nightmare', CEPHEI_: 'alphacephei' };
  // Every list of the two files, by its name: a new setting has none here and fails.
  const casts = Object.entries(lists).filter((e): e is [string, cast.Ready[]] => Array.isArray(e[1]));
  expect(casts).toHaveLength(16);
  expect(casts.flatMap(([name, all]) => all.filter((r) => originsOfReady(r)?.[0] !== games[name.replace(/(ENEMIES|HEROES|PEOPLE|CREATURES)$/, '')]).map((r) => `${name} ${r.name}`))).toEqual([]);
});
