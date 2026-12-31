import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { LARGE_IDS } from '../src/core/large.js';
import { MODEL_IDS } from '../src/core/models.js';
import { ORIGINS } from '../src/core/origins.js';
import { READY_MAPS } from '../src/core/readyMaps.js';
import { READY_PLACES } from '../src/core/readyPlaces.js';
import { GROUND_IDS, THING_IDS } from '../src/core/scenery.js';
import { AIR_THEMES, FAR_THEMES, GROUND_THEMES, LARGE_THEMES, MODEL_THEMES, PLACE_THEMES, THEME_NAMES, THEME_OF_GAME, THEMES, themesFrom, THING_THEMES, WEAPON_THEMES, type Themes } from '../src/core/themes.js';
import { WEAPONS } from '../src/core/weaponNames.js';
import { AIRS } from '../src/stage/air.js';
import * as cephei from '../src/stage/alphaCephei.js';
import { BODY_ORIGINS, READY_CASTS } from '../src/stage/castOrigins.js';
import { BODY_THEMES, castTheme } from '../src/stage/castThemes.js';
import { CREATURES } from '../src/stage/figures/index.js';
import { FAR_IDS } from '../src/stage/surroundings.js';
// @ts-expect-error a script without types
import { bundlesText, PAGE } from '../scripts/bundles.mjs';

it('each asset has one bundle and themes that exist, each once, and no other name has any', () => {
  const all: [string, Readonly<Record<string, Themes | undefined>>, readonly string[]][] = [
    ['things', THING_THEMES, THING_IDS], ['larges', LARGE_THEMES, LARGE_IDS], ['grounds', GROUND_THEMES, GROUND_IDS], ['places', PLACE_THEMES, [...READY_MAPS, ...READY_PLACES].map((p) => p.id)],
    ['models', MODEL_THEMES, MODEL_IDS], ['far views', FAR_THEMES, FAR_IDS], ['airs', AIR_THEMES, Object.keys(AIRS)], ['weapons', WEAPON_THEMES, WEAPONS.filter((w) => w !== 'none')], ['bodies', BODY_THEMES, CREATURES],
  ];
  for (const [what, themes, names] of all) {
    expect(Object.keys(themes).sort(), what).toEqual([...names].sort());
    // `basic` is only ever the bundle: as a second theme it would say nothing.
    expect(names.filter((n) => { const t = themes[n]!; return !t.length || new Set(t).size !== t.length || t.some((x) => !THEMES.includes(x)) || t.indexOf('basic') > 0; }), what).toEqual([]);
  }
  expect(READY_CASTS.flatMap(([, cast]) => cast).filter((who) => !castTheme(who))).toEqual([]);
  expect([Object.keys(THEME_NAMES), Object.keys(THEME_OF_GAME).sort()]).toEqual([[...THEMES], [...ORIGINS].sort()]);
});

it('Alpha Cephei is futuristic, beside Cyberpunk and Outer Space: its people, its creatures and their bodies', () => {
  expect([...cephei.CEPHEI_PEOPLE, ...cephei.CEPHEI_CREATURES].filter((who) => castTheme(who) !== 'futuristic')).toEqual([]);
  expect(Object.keys(BODY_ORIGINS).filter((body) => /^(alphacephei|critrun-cyberpunk|critrun-outer-space)$/.test(BODY_ORIGINS[body]![0]) && BODY_THEMES[body]![0] !== 'futuristic')).toEqual([]);
});

it('a throne is no basic piece, a table is; a grave is horror and stands in a medieval town too; a growth tank is only futuristic', () => {
  expect([THING_THEMES.throne, THING_THEMES.cauldron, THING_THEMES.portcullis].map(([bundle]) => bundle)).toEqual(['medieval', 'medieval', 'medieval']);
  expect([THING_THEMES.table, THING_THEMES.tree, THING_THEMES.cow, GROUND_THEMES.water].map(([bundle]) => bundle)).toEqual(['basic', 'basic', 'basic', 'basic']);
  expect(THING_THEMES.tombstone).toEqual(['horror', 'medieval', 'western']);
  expect(THING_THEMES.growthTank).toEqual(['futuristic']);
  expect(THING_THEMES.cannon).toEqual(['pirates', 'medieval']);
});

it('a name by hand that no asset has is refused: the asset that was meant would stay in the wrong bundle', () => {
  expect(() => themesFrom({ chair: ['general'] }, { medieval: ['chiar'] })).toThrow('No such asset: chiar');
});

it('the page of the bundles is up to date: if not, npm run bundles', async () => {
  const page = await bundlesText((file: string) => import(/* @vite-ignore */ `../src/${file}`));
  expect(readFileSync(PAGE, 'utf8').replaceAll('\r\n', '\n') === page, `${PAGE} is old: npm run bundles, then look there at the bundle of each new name (one of no game is in Basics if nobody says more)`).toBe(true);
});
