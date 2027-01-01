/**
 * The kind of world that a piece of art suits, so that an app can filter by it, and sell it in bundles. The first theme of a list is
 * its bundle, exactly one; the others say where it fits too. Few themes on purpose: a bundle has to be worth its name.
 * It follows origins.ts and the tags, with the exceptions by hand. Creatures and heroes are in stage/castThemes.ts, which players must not get.
 */
import { LARGES, type Large } from './large.js';
import type { ModelId } from './models.js';
import { eachOnce, GROUND_ORIGINS, LARGE_ORIGINS, PLACE_ORIGINS, TAG_GAMES, THING_ORIGINS, type Origin, type Origins } from './origins.js';
import { GROUNDS, THINGS, type Ground, type Tag, type Thing } from './scenery.js';
import type { Weapon } from './weaponNames.js';

/** `basic`: what each world has, a table, a tree, water, a cow. It is only ever a bundle: that it fits everywhere needs no word. */
export const THEMES = ['basic', 'medieval', 'futuristic', 'pirates', 'western', 'horror', 'folklore'] as const;
export type Theme = (typeof THEMES)[number];
export const THEME_NAMES: Readonly<Record<Theme, string>> = {
  basic: 'Basics', medieval: 'Medieval fantasy', futuristic: 'Futuristic', pirates: 'Pirates', western: 'Wild West', horror: 'Horror', folklore: 'Folklore',
};
/** Never empty. The first is its bundle. */
export type Themes = readonly [Theme, ...Theme[]];

export const THEME_OF_GAME: Readonly<Record<Origin, Theme>> = {
  general: 'basic', dnd5e: 'medieval', 'critrun-medieval': 'medieval', epico: 'medieval', 'critrun-cyberpunk': 'futuristic', 'critrun-outer-space': 'futuristic', alphacephei: 'futuristic',
  'critrun-buccaneering': 'pirates', 'critrun-wild-west': 'western', 'critrun-nightmare': 'horror', 'critrun-folclore': 'folklore',
};

/** The places of no setting that still say a world. A town, a mine or a temple does not: each world has one. */
const TAG_FITS: Partial<Record<Tag, Theme>> = {
  Dungeon: 'medieval', Castle: 'medieval', 'Throne room': 'medieval', 'Guard house': 'medieval', Arena: 'medieval', "Wizard's lab": 'medieval', Harbor: 'pirates', Graveyard: 'horror',
};
const fitOf = (tag: Tag): Theme => TAG_FITS[tag] ?? THEME_OF_GAME[TAG_GAMES[tag]];

/** `hand`: in another bundle than that of its game. `fits`: more themes than its games and tags say. A name that is nowhere is a mistake: its asset would stay in the wrong bundle in silence. */
export function themesFrom(origins: Readonly<Record<string, Origins | undefined>>, hand: Partial<Record<Theme, readonly string[]>>, fits: Partial<Record<Theme, readonly string[]>> = {}, tagsOf: (id: string) => readonly Tag[] = () => []): Record<string, Themes> {
  const byHand = eachOnce(Object.entries(hand).flatMap(([theme, ids]) => ids.map((id) => [id, theme as Theme] as const)));
  const more = Object.entries(fits) as [Theme, readonly string[]][];
  const unknown = [...Object.keys(byHand), ...more.flatMap(([, ids]) => ids)].filter((id) => !origins[id]);
  if (unknown.length) throw new Error(`No such asset: ${unknown.join(', ')}`);
  return Object.fromEntries(Object.entries(origins).map(([id, games]): [string, Themes] => {
    const bundle = byHand[id] ?? THEME_OF_GAME[games![0]];
    // What no setting brought was drawn for castles and taverns first.
    const all = [...(String(games) === 'general' ? ['medieval' as const] : games!.map((g) => THEME_OF_GAME[g])), ...tagsOf(id).map(fitOf), ...more.flatMap(([theme, ids]) => (ids.includes(id) ? [theme] : []))];
    return [id, [bundle, ...new Set(all.filter((t) => t !== bundle && t !== 'basic'))]];
  }));
}

export const THING_THEMES = themesFrom(THING_ORIGINS, {
  medieval: [
    'timberWall', 'castleWall', 'battlement', 'portcullis', 'openPortcullis', 'brazier', 'torch', 'cage', 'sarcophagus', 'altar', 'throne', 'banner', 'armor', 'weaponRack', 'candelabra', 'alchemy', 'cauldron',
    'magicCircle', 'crystalBall', 'telescope', 'planetModel', 'lectern', 'urn', 'dummy', 'target', 'spikes', 'spectators', 'font', 'incense', 'idol',
    // In the clothes of a medieval town.
    'guard', 'merchant', 'clerk', 'priest', 'townsman', 'townswoman', 'child', 'farmer', 'blacksmith', 'innkeeper', 'noble', 'minstrel',
  ],
  pirates: ['bollard', 'anchor', 'shipWheel', 'capstan', 'cannon', 'shipRail', 'mast', 'hullWall', 'rigging', 'shipLantern', 'cannonballs', 'treasureHeap', 'openChest', 'sailor'],
  horror: ['tombstone', 'graveCross', 'openGrave', 'graveMound', 'standingCoffin', 'candleHeap', 'cobwebs'],
} satisfies Partial<Record<Theme, readonly Thing[]>>, {}, (id) => THINGS[id as Thing].tags) as Readonly<Record<Thing, Themes>>;

export const LARGE_THEMES = themesFrom(LARGE_ORIGINS, {
  medieval: ['marketStall', 'carriage', 'pew', 'organ', 'curtainedBed'],
  pirates: ['crane', 'gangplank', 'sailMast'],
  horror: ['coffin'],
} satisfies Partial<Record<Theme, readonly Large[]>>, {}, (id) => LARGES[id as Large].tags) as Readonly<Record<Large, Themes>>;

export const GROUND_THEMES = themesFrom(GROUND_ORIGINS, {
  medieval: ['flagstones', 'carpet'],
  pirates: ['deck'],
} satisfies Partial<Record<Theme, readonly Ground[]>>, {}, (id) => GROUNDS[id as Ground].tags) as Readonly<Record<Ground, Themes>>;

/** By their id, as PLACE_ORIGINS. Those for every game are of a medieval world too; only where nobody built is it any world. */
const WILD_PLACES = 'logRoad reedMaze crystalCave winterRoad winterValley hillCamp greatCrystal crystalCavern darkWood northRoad whiteLand seaCave blackLake giantTrees hillFires'.split(' ');
const HARBOR_PLACES = ['nightQuays', 'smallHarbor', 'wardedHarbor'];
export const PLACE_THEMES: Readonly<Record<string, Themes | undefined>> = themesFrom(PLACE_ORIGINS, {
  basic: WILD_PLACES, pirates: HARBOR_PLACES, medieval: Object.keys(PLACE_ORIGINS).filter((id) => PLACE_ORIGINS[id]![0] === 'general' && ![...WILD_PLACES, ...HARBOR_PLACES].includes(id)),
}, {
  horror: 'witchHut floodedCloister longCrypt darkWood barrowGuard barrowThrone barrowKing lampHouse burntQuarter ringCrypts roundCells rootCellar blackLake'.split(' '),
  pirates: ['harborStreets', 'fishCellar', 'seaCave', 'blackLake'],
  folklore: ['witchHut'],
  futuristic: ['whiteLand'],
});

export const MODEL_THEMES: Readonly<Record<ModelId, Themes>> = {
  anvil: ['medieval', 'western'], forge: ['medieval', 'western'], harness: ['medieval', 'western'], crowd: ['medieval'], 'far-city': ['medieval'], 'church-front': ['medieval', 'horror'], 'swinging-bells': ['medieval', 'horror'],
  'big-crystal': ['medieval', 'futuristic'], 'crystal-figure': ['medieval', 'horror'], 'lamp-rack': ['medieval'], 'beacon-front': ['medieval'], 'caged-stone': ['medieval'], 'stone-heap': ['medieval'],
  'glass-stair': ['medieval', 'futuristic'], 'light-wheel': ['medieval'], 'light-planks': ['medieval', 'futuristic'], 'spike-tower': ['medieval', 'horror'], 'tower-foot': ['medieval', 'horror'],
  'core-cage': ['medieval'], 'ward-post': ['medieval'], 'script-wall': ['medieval', 'horror'], 'slit-view': ['medieval'], 'white-lamp': ['medieval', 'horror'], 'great-lamp': ['medieval', 'pirates'],
  'talking-door': ['medieval', 'horror'], 'white-threads': ['medieval', 'futuristic'], 'far-wings': ['medieval', 'horror'], 'sky-hole': ['medieval', 'futuristic'],
  'sea-chain': ['pirates', 'medieval'], 'strap-chair': ['horror', 'medieval'], scratches: ['horror', 'medieval'], 'ghost-house': ['horror', 'medieval'], 'iron-crack': ['horror', 'medieval'],
  'gold-dome': ['medieval', 'futuristic'], 'glass-tower': ['medieval', 'futuristic'], 'glass-wall': ['medieval', 'futuristic'], 'broken-floor': ['medieval'], 'open-vault': ['medieval'], 'young-crystals': ['medieval', 'futuristic'],
  'splinter-ring': ['medieval', 'horror'], 'shell-lamp': ['medieval', 'pirates'],
};

// The names of the next two are in stage/, with three.js, which core never loads. A test compares them.
/** By the names of `FAR_IDS` (stage/surroundings.ts). */
export const FAR_THEMES = {
  fen: ['basic'], peaks: ['basic'], wood: ['basic'], lake: ['basic'], none: ['basic'], city: ['medieval', 'horror'], below: ['medieval'], plain: ['basic'], towers: ['medieval', 'futuristic'],
} as const satisfies Record<string, Themes>;
/** By the names of `AIRS` (stage/air.ts). Weather and light are of every world. */
export const AIR_THEMES = {
  forge: ['basic', 'medieval'], coldMine: ['basic'], amberCave: ['basic'], redGlow: ['basic', 'horror'], redHaze: ['basic', 'futuristic'], greenWood: ['basic'], warmGlade: ['basic'], roseDusk: ['basic'],
  greyRain: ['basic'], greyAsh: ['basic', 'horror'], whiteGlare: ['basic', 'futuristic'], cleanWhite: ['basic', 'futuristic'], snowfall: ['basic'], warmDusk: ['basic'], greySmoke: ['basic', 'horror'],
  whiteLamps: ['basic', 'futuristic'], blueNight: ['basic'], warmRoom: ['basic'], ashNight: ['basic', 'horror'], goldenDay: ['basic'], violetNight: ['basic', 'futuristic'], yellowLight: ['basic'], windyNight: ['basic'],
  coldCrypt: ['basic', 'horror'], blackCellar: ['basic', 'horror'], battleDusk: ['basic'], paleStair: ['basic', 'horror'], paleHall: ['basic', 'futuristic'], dimHall: ['basic', 'horror'], endlessWhite: ['basic', 'futuristic'],
  quiet: ['basic', 'horror'], quietNight: ['basic', 'horror'], wardLight: ['basic'], goldWood: ['basic'], lampCellar: ['basic'], deepWater: ['basic'], deepDark: ['basic', 'horror'], blackShore: ['basic', 'horror'], glassDay: ['basic', 'futuristic'], glassHall: ['basic', 'futuristic'],
} as const satisfies Record<string, Themes>;

/** The weapons that a figure can hold. The basic ones are tools. A name that is in none is an error of the types below. */
const ARMS = {
  basic: [
    'club', 'handaxe', 'crook', 'sling', 'net', 'machete', 'fireAxe', 'steelPipe', 'woodAxe', 'pitchfork', 'cane', 'scythe', 'pickaxe', 'slingshot', 'shovel', 'fryingPan', 'tableFork', 'ladle', 'wrench', 'screwdriver',
    'pocketKnife', 'rollingPin', 'walkingStick', 'umbrella', 'cleaver', 'kitchenKnife', 'crowbar',
  ],
  medieval: [
    'axe', 'sword', 'greatsword', 'rapier', 'mace', 'staff', 'bow', 'crossbow', 'dagger', 'sickle', 'spear', 'halberd', 'greataxe', 'skullStaff', 'shortsword', 'flail', 'throwingKnives', 'handCrossbow', 'javelin', 'throwingAxe',
    'longbow', 'heavyCrossbow', 'bolas', 'greatclub', 'lightHammer', 'warhammer', 'maul', 'morningstar', 'warPick', 'scimitar', 'glaive', 'pike', 'lance', 'trident', 'quarterstaff', 'dart', 'whip', 'blowgun',
  ],
  futuristic: [
    'switchblade', 'baton', 'katana', 'shockSpear', 'powerFist', 'chainsaw', 'plasmaBlade', 'arcGlaive', 'monowire', 'shockHammer', 'throwingStars', 'silencedPistol', 'magnum', 'smg', 'snareGun', 'assaultRifle', 'railCarbine',
    'shotgun', 'sniperRifle', 'railgun', 'laserKnife', 'hullCutter', 'clawGlove', 'laserSword', 'laserAxe', 'energySpear', 'gravityStaff', 'magnetMace', 'asteroidDrill', 'giantLaserSword', 'dockingHook', 'needleBlade', 'cometFlail',
    'throwingDiscs', 'dartGun', 'pocketLaser', 'laserRifle', 'rayGun', 'plasmaRifle', 'scatterGun', 'longLaser', 'plasmaCannon', 'tangleOrbs',
  ],
  pirates: [
    'belayingPin', 'hookHand', 'guttingKnife', 'cutlass', 'boatHook', 'oar', 'anchor', 'frozenSwordfish', 'ballAndChain', 'flintlock', 'braceOfPistols', 'harpoon', 'blunderbuss', 'cannonball', 'giantSlingshot', 'musket', 'palmTree', 'shipBell',
  ],
  western: ['bowieKnife', 'saber', 'brandingIron', 'twoManSaw', 'derringer', 'repeater', 'carbine', 'longRifle', 'buffaloRifle', 'lasso', 'treeTrunk'],
  horror: [
    'letterOpener', 'candlestick', 'firePoker', 'museumSword', 'whalingLance', 'swordCane', 'silverKnives', 'revolver', 'armyRifle', 'sawedOff', 'elephantGun', 'harpoonGun', 'curtainRope', 'bigScissors', 'curtainPole', 'watchHook',
  ],
  folklore: ['caneCutter', 'fishingSpear', 'giantPestle', 'canoePaddle', 'greasyPole', 'coconutRope', 'spinningTops', 'firecracker', 'bottleRocket', 'horseshoe', 'rocketTube', 'spareBone'],
} as const satisfies Record<Theme, readonly Weapon[]>;
const ARMS_FIT: Partial<Record<Weapon, readonly Theme[]>> = {
  whip: ['western', 'folklore'], trident: ['pirates'], scimitar: ['pirates'], rapier: ['pirates'], blowgun: ['folklore'], shotgun: ['western', 'horror'], magnum: ['western'], chainsaw: ['horror'], harpoon: ['horror'],
  saber: ['pirates', 'horror'], derringer: ['horror'], longRifle: ['horror', 'folklore'], revolver: ['western'], armyRifle: ['western'], sawedOff: ['western'], whalingLance: ['pirates'], harpoonGun: ['pirates'], horseshoe: ['western'],
  crook: ['medieval'], sling: ['medieval'], handaxe: ['medieval'], club: ['medieval'], net: ['medieval', 'pirates'], scythe: ['medieval', 'horror'], cleaver: ['horror'], kitchenKnife: ['horror'], crowbar: ['horror'], machete: ['folklore', 'pirates'],
};
/** All of `WEAPONS` but the empty hand. */
export const WEAPON_THEMES: Readonly<Record<Exclude<Weapon, 'none'>, Themes>> = eachOnce(Object.entries(ARMS).flatMap(([bundle, ids]) => ids.map((id) => [id, [bundle as Theme, ...(ARMS_FIT[id] ?? [])] as Themes] as const))) as Record<(typeof ARMS)[Theme][number], Themes>;
