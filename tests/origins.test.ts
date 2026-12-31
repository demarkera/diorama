import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { ALL_ART } from '../src/core/art.js';
import { LARGES } from '../src/core/large.js';
import { eachOnce, GROUND_ORIGINS, LARGE_ORIGINS, ORIGIN_NAMES, ORIGINS, PLACE_ORIGINS, THING_ORIGINS, type Origin, type Origins } from '../src/core/origins.js';
import { READY_MAPS } from '../src/core/readyMaps.js';
import { READY_PLACES } from '../src/core/readyPlaces.js';
import { GROUNDS, THINGS } from '../src/core/scenery.js';
import * as cephei from '../src/stage/alphaCephei.js';
import { BESTIARY, kinOf } from '../src/stage/bestiary.js';
import { BODY_ORIGINS, READY_CASTS } from '../src/stage/castOrigins.js';
import { CITY_DRAW } from '../src/stage/cityLarges.js';
import { CITY_ABOVES, CITY_GROUNDS } from '../src/stage/cityPlaces.js';
import * as cast from '../src/stage/critAndRun.js';
import { BEAST_SHAPES } from '../src/stage/figures/beast.js';
import { CITY } from '../src/stage/figures/city.js';
import { CITY_BUILDS } from '../src/stage/figures/cityThings.js';
import { DREADS } from '../src/stage/figures/dread.js';
import { FAR } from '../src/stage/figures/farWorlds.js';
import { CREATURES } from '../src/stage/figures/index.js';
import { LEGENDS } from '../src/stage/figures/legends.js';
import { MORE_BODIES } from '../src/stage/figures/moreBodies.js';
import { NIGHT_BUILDS } from '../src/stage/figures/nightThings.js';
import { OLD_BEASTS } from '../src/stage/figures/oldBeasts.js';
import { OLD_FOLK } from '../src/stage/figures/oldFolk.js';
import { SEA } from '../src/stage/figures/sea.js';
import { SEA_BUILDS } from '../src/stage/figures/seaThings.js';
import { SPACE } from '../src/stage/figures/space.js';
import { SPACE_BUILDS } from '../src/stage/figures/spaceThings.js';
import { TALE_BUILDS } from '../src/stage/figures/taleThings.js';
import { WEST } from '../src/stage/figures/west.js';
import { WEST_BUILDS } from '../src/stage/figures/westThings.js';
import { NIGHT_DRAW } from '../src/stage/nightLarges.js';
import { NIGHT_ABOVES, NIGHT_GROUNDS } from '../src/stage/nightPlaces.js';
import { SEA_DRAW } from '../src/stage/seaLarges.js';
import { SEA_ABOVES, SEA_GROUNDS } from '../src/stage/seaPlaces.js';
import { SPACE_DRAW } from '../src/stage/spaceLarges.js';
import { SPACE_ABOVES, SPACE_GROUNDS } from '../src/stage/spacePlaces.js';
import { TALE_DRAW } from '../src/stage/taleLarges.js';
import { TALE_ABOVES, TALE_GROUNDS } from '../src/stage/talePlaces.js';
import { WEST_DRAW } from '../src/stage/westLarges.js';
import { WEST_ABOVES, WEST_GROUNDS } from '../src/stage/westPlaces.js';

type Lists = Readonly<Record<string, Origins | undefined>>;
const sorted = (all: Iterable<string>) => [...all].sort();
const named = (names: string) => Object.fromEntries(names.split(' ').map((name) => [name, true]));
/** The monsters of the D&D rules in figures/srdMore.ts, once that file is there. */
const srdMore = '../src/stage/figures/srdMore.ts';
const { SRD_MORE, SRD_KINDS }: { SRD_MORE: object; SRD_KINDS: [string, string, number][] } = existsSync(new URL(srdMore, import.meta.url)) ? await import(srdMore) : { SRD_MORE: {}, SRD_KINDS: [] };

/** The game of each setting by the file that draws it, and by hand what stands in a file for all: people (stage/folk.ts) and a door. */
const DRAWN: [Origin, { things: object[]; larges: object; grounds: object; bodies: object }][] = [
  ['critrun-cyberpunk', { things: [CITY_BUILDS, CITY_ABOVES, named('bartender scientist officeWorker')], larges: CITY_DRAW, grounds: CITY_GROUNDS, bodies: CITY }],
  ['critrun-wild-west', { things: [WEST_BUILDS, WEST_ABOVES, named('swingDoors cowhand sheriff prospector')], larges: WEST_DRAW, grounds: WEST_GROUNDS, bodies: WEST }],
  ['critrun-buccaneering', { things: [SEA_BUILDS, SEA_ABOVES, named('sailor seaCaptain shipCook')], larges: SEA_DRAW, grounds: SEA_GROUNDS, bodies: SEA }],
  ['critrun-outer-space', { things: [SPACE_BUILDS, SPACE_ABOVES, named('astronaut pilot starTraveler')], larges: SPACE_DRAW, grounds: SPACE_GROUNDS, bodies: SPACE }],
  ['critrun-folclore', { things: [TALE_BUILDS, TALE_ABOVES, named('accordionist festivalDancer foodSeller riverFisher')], larges: TALE_DRAW, grounds: TALE_GROUNDS, bodies: LEGENDS }],
  ['critrun-nightmare', { things: [NIGHT_BUILDS, NIGHT_ABOVES, named('constable lamplighter newsSeller chimneySweep sleepwalker crossLady')], larges: NIGHT_DRAW, grounds: NIGHT_GROUNDS, bodies: DREADS }],
];
const byFile = (part: 'things' | 'larges' | 'grounds') => new Map(DRAWN.flatMap(([game, files]) => [files[part]].flat().flatMap((all) => Object.keys(all).map((id) => [id, game] as const))));

it('each thing, larger piece, ground, ready map, place and body has origins that exist, and no other name has any', () => {
  const all: [Lists, string[]][] = [
    [THING_ORIGINS, Object.keys(THINGS)], [LARGE_ORIGINS, Object.keys(LARGES)], [GROUND_ORIGINS, Object.keys(GROUNDS)],
    [PLACE_ORIGINS, [...READY_MAPS, ...READY_PLACES].map((p) => p.id)], [BODY_ORIGINS, CREATURES],
  ];
  for (const [origins, names] of all) {
    expect(sorted(Object.keys(origins))).toEqual(sorted(names));
    expect(names.filter((n) => { const o = origins[n]!; return !o.length || new Set(o).size !== o.length || o.some((x) => !ORIGIN_NAMES[x]); })).toEqual([]);
  }
  expect(Object.keys(ORIGIN_NAMES)).toEqual([...ORIGINS]);
});

it('what a file of a setting draws is of that setting, a plain one of all games too; what none of them draws is only general', () => {
  for (const [part, origins] of [['things', THING_ORIGINS], ['larges', LARGE_ORIGINS], ['grounds', GROUND_ORIGINS]] as [Parameters<typeof byFile>[0], Lists][]) {
    const game = byFile(part);
    const wrong = Object.entries(origins).filter(([id, list]) => {
      const own = game.get(id);
      return own ? list!.find((o) => o !== 'general') !== own || list!.indexOf('general') > 0 : String(list) !== 'general';
    });
    expect(wrong, part).toEqual([]);
  }
});

it('each body is of the game whose file or whose enemy it is', () => {
  const inCast = new Map(READY_CASTS.flatMap(([game, all]) => all.flatMap(({ art }) => {
    const who = art && BESTIARY[art.replace('enemies/', '')]!.who([0, 0, 0]);
    return who && 'creature' in who ? [[who.creature as string, game] as const] : [];
  })));
  expect(inCast.size).toBeGreaterThan(160);
  const files: [Origin, object][] = [...DRAWN.map(([game, { bodies }]) => [game, bodies] as [Origin, object]), ['alphacephei', FAR], ['dnd5e', OLD_BEASTS], ['dnd5e', OLD_FOLK], ['dnd5e', SRD_MORE]];
  const inFile = new Map(files.flatMap(([game, bodies]) => Object.keys(bodies).map((body) => [body, game] as const)));
  // The rest stands in files for all: the animals of D&D, two that fly there, and those of no game of the list.
  const rest = new Map<string, Origin>([...Object.keys(BEAST_SHAPES), 'imp', 'wyvern'].map((body) => [body, 'dnd5e']));
  for (const body of ['toad', 'frog', 'mimic', 'coins', 'angel', ...Object.keys(MORE_BODIES)]) rest.set(body, 'general');
  // One has the body of another setting's file, or of none: then both say the same.
  expect([...inCast].filter(([body, game]) => (inFile.get(body) ?? game) !== game)).toEqual([]);
  expect(CREATURES.filter((body) => BODY_ORIGINS[body]![0] !== (inFile.get(body) ?? inCast.get(body) ?? rest.get(body)))).toEqual([]);
});

it('the ready maps are of Crit & Run: Medieval, and the ready places of every game', () => {
  expect(READY_MAPS.map((m) => String(PLACE_ORIGINS[m.id]))).toEqual(READY_MAPS.map(() => 'critrun-medieval'));
  expect(READY_PLACES.map((p) => String(PLACE_ORIGINS[p.id]))).toEqual(READY_PLACES.map(() => 'general'));
});

it('a name in two lists is refused by its name: the last one would win without a word', () => {
  expect(() => eachOnce([['sofa', 1], ['chair', 1], ['sofa', 2]])).toThrow('In two lists: sofa');
});

it('the filter of a game master: a neon sign is of the city and not general, a tree is only general, a sofa is both', () => {
  expect(THING_ORIGINS.neonSign[0]).toBe('critrun-cyberpunk');
  expect(THING_ORIGINS.neonSign).not.toContain('general');
  expect([THING_ORIGINS.tree, THING_ORIGINS.chair, GROUND_ORIGINS.grass]).toEqual([['general'], ['general'], ['general']]);
  expect(THING_ORIGINS.sofa.slice(0, 2)).toEqual(['general', 'critrun-cyberpunk']);
  // It grows on the ranches of Folclore too. A desert is of no setting: a meteorite lies there.
  expect(THING_ORIGINS.cactus).toEqual(['critrun-wild-west', 'critrun-folclore']);
  expect([THING_ORIGINS.meteorite, LARGE_ORIGINS.crashedShip, THING_ORIGINS.pharaohCase].flat()).not.toContain('critrun-wild-west');
});

it('a goblin is found under D&D, Crit & Run: Medieval and Épico RPG; Épico RPG is never the first, for no body was built for it', () => {
  expect(BODY_ORIGINS['goblin-head']).toEqual(['critrun-medieval', 'dnd5e', 'epico']);
  expect(Object.values(BODY_ORIGINS).filter((list) => list![0] === 'epico')).toEqual([]);
});

it('every body that a monster of D&D gets is found under D&D, also one that is lent from another game', () => {
  // By their picture, and by their name where the picture is shared with others.
  const by = [...ALL_ART.map((art) => [art, 'Somebody']), ['frog', 'Giant Toad'], ['lizardman', 'Crocodile'], ['dinosaur-rex', 'Triceratops'], ['robot-golem', 'Animated Armor'], ['hydra', 'Mimic'], ['angel-wings', 'Deva']] as [string, string][];
  const bodies = [...by.flatMap(([art, name]) => kinOf(art, name, [0, 0, 0])?.who.creature ?? []), ...SRD_KINDS.map(([, creature]) => creature)];
  expect(new Set(bodies).size).toBeGreaterThan(40);
  expect(bodies.filter((body) => !BODY_ORIGINS[body]?.includes('dnd5e'))).toEqual([]);
});

it('everybody of the ready casts is of their own game', () => {
  const games: Record<string, Origin> = { '': 'critrun-medieval', CITY_: 'critrun-cyberpunk', WEST_: 'critrun-wild-west', SEA_: 'critrun-buccaneering', SPACE_: 'critrun-outer-space', FOLK_: 'critrun-folclore', NIGHT_: 'critrun-nightmare', CEPHEI_: 'alphacephei' };
  // Every list of the two files, by its name: a new setting has none here and fails.
  const casts = Object.entries({ ...cast, ...cephei }).filter((e): e is [string, cast.Ready[]] => Array.isArray(e[1]));
  expect(casts).toHaveLength(16);
  const of = new Map(READY_CASTS.flatMap(([game, all]) => all.map((r) => [r, game] as const)));
  expect(casts.flatMap(([name, all]) => all.filter((r) => of.get(r) !== games[name.replace(/(ENEMIES|HEROES|PEOPLE|CREATURES)$/, '')]).map((r) => `${name} ${r.name}`))).toEqual([]);
});
