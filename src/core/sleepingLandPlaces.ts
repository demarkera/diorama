/**
 * Twelve whole places of a land that fell asleep and of a city of glass: a harbor under a dome of light and the room of its
 * council, a village on market day, a cellar full of roots, a cave by the sea and the bottom of a lake, the court, the hall,
 * the galleries and the library of the city, a ring of stones under giant trees, and a hill with six fires. Ordinary scenery, as
 * in readyPlaces.ts. Under a model that is solid stands something plain, which the model hides; under one that is thin, or that
 * one can see through, stands nothing: it would show. The crowds are only added.
 */
import type { Colors } from './colors.js';
import type { Modeled } from './models.js';
import type { ReadyPlace } from './readyPlaces.js';
import type { Ground, SceneryChange, Thing } from './scenery.js';
import { each, facing, ground, large, ofLetters, paint, put, room, rough, type Letters } from './strokes.js';

interface Box { x: number; y: number; w: number; h: number }
const WHITE: Colors = { primary: 'white', secondary: 'white' }, BROWN: Colors = { primary: 'brown', secondary: 'brown' };
/** Cut out of the walls, with this floor. */
const cut = (floor: Ground, x: number, y: number, w = 1, h = 1): SceneryChange[] => [{ do: 'erase', rect: { x, y, w, h } }, ground(floor, x, y, w, h)];
/** One run for each row of squares for which this is true. */
function runs(cols: number, rows: number, is: (x: number, y: number) => boolean): Box[] {
  const all: Box[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (!is(x, y)) continue;
    const from = x;
    while (x + 1 < cols && is(x + 1, y)) x++;
    all.push({ x: from, y, w: x - from + 1, h: 1 });
  }
  return all;
}

// ---- the harbor: its dome has its middle in the square, and its foot goes round it ----
const DOME = { x: 23, y: 16, r: 16 };
const offDome = (x: number, y: number) => Math.hypot(x + 0.5 - DOME.x, y + 0.5 - DOME.y);

// ---- the village ----
/** A house with its door in the street: one block, since nobody goes in. */
const house = (wall: 'mudWall' | 'timberWall', colors: Colors, x: number, y: number, w: number, h: number, door: number, side: 'south' | 'north'): SceneryChange[] => {
  const at = side === 'south' ? y + h - 1 : y;
  return [ground('dirt', x, y, w, h), put(wall, x, y, w, h), paint(colors, x, y, w, h), { do: 'erase', rect: { x: door, y: at, w: 1, h: 1 } }, ground('wood', door, at), put('door', door, at)];
};

// ---- plans with a letter for each square ----
const CAVE: Letters = {
  '#': { ground: 'cave', thing: 'caveWall' }, '.': { ground: 'cave' }, ',': { ground: 'cave', rough: 'shallows' }, '~': { ground: 'blackWater' }, ':': { ground: 'cave', rough: 'rubble' }, _: { ground: 'sand' },
  s: { ground: 'cave', thing: 'stalagmites' }, i: { ground: 'cave', thing: 'rockSpire' }, w: { ground: 'sand', thing: 'seaweed' }, c: { ground: 'cave', thing: 'coral' },
};
const COLUMNS: [number, number][] = [[10, 9], [18, 9], [3, 12], [26, 12], [7, 12], [22, 12]];
const CELLAR: Letters = { '#': { ground: 'dirt', thing: 'caveWall' }, '.': { ground: 'dirt' }, f: { ground: 'flagstones' }, r: { ground: 'dirt', rough: 'roots' }, x: { ground: 'dirt', thing: 'bones' }, m: { ground: 'dirt', thing: 'mineProp' }, k: { ground: 'dirt', thing: 'sacks' } };
const LAKE: Letters = {
  '~': { ground: 'blackWater' }, '.': { ground: 'gravel' }, g: { ground: 'sand' }, f: { ground: 'flagstones' }, l: { ground: 'gravel', thing: 'lantern' }, b: { ground: 'gravel', thing: 'boulder' }, r: { ground: 'gravel', thing: 'rock' },
};

// ---- the city of glass ----
/** A wall of glass, with bars in it that hold it and that it hides. `way`: the squares of its arch. */
interface Glass extends Box { way?: [number, number][] }
const glass = (floor: Ground, walls: readonly Glass[]): SceneryChange[] => walls.flatMap(({ x, y, w, h, way = [] }) => [...cut(floor, x, y, w, h), put('bars', x, y, w, h), paint(WHITE, x, y, w, h), ...way.flatMap(([a, b]) => cut(floor, a, b))]);
const glassModels = (walls: readonly Glass[], state?: string) => walls.map(({ x, y, w, h, way }): Modeled => ({ model: 'glass-wall', x, y, w, h, ...(way && { text: 'arch' }), ...(state && { state }) }));
const HOLE: Box = { x: 18, y: 12, w: 8, h: 8 };
const COURT: Glass[] = [
  { x: 11, y: 6, w: 9, h: 1 }, { x: 24, y: 6, w: 9, h: 1 }, { x: 11, y: 25, w: 6, h: 1 }, { x: 27, y: 25, w: 6, h: 1 },
  { x: 10, y: 7, w: 1, h: 18, way: [[10, 15], [10, 16]] }, { x: 33, y: 7, w: 1, h: 18, way: [[33, 15], [33, 16]] }, { x: 1, y: 11, w: 1, h: 10, way: [[1, 15], [1, 16]] }, { x: 42, y: 11, w: 1, h: 10, way: [[42, 15], [42, 16]] },
];
const TOWERS: [number, number, string][] = [[3, 4, '2'], [37, 4, '4'], [4, 24, '1']];
const MIRRORS: [number, number, number][] = [[12, 8, 1], [31, 8, 2], [31, 23, 3], [12, 23, 0]];
const PANES: Glass[] = [{ x: 15, y: 1, w: 1, h: 22, way: [[15, 11], [15, 12]] }, { x: 30, y: 1, w: 1, h: 22, way: [[30, 11], [30, 12]] }, { x: 1, y: 16, w: 7, h: 1 }, { x: 10, y: 16, w: 5, h: 1 }];
/** What lies in the open vaults, whose fronts look south. */
const VAULTS: [number, number, string][] = [[1, 1, 'ring'], [5, 1, 'staff'], [10, 1, 'armour'], [1, 17, 'robe'], [5, 17, 'rod'], [12, 17, 'sword']];
const DESKS: [number, number][] = [[37, 7], [41, 8], [43, 9], [42, 15], [40, 17], [37, 17], [34, 16], [33, 14], [33, 8]];
const BEDS = [4, 7, 10, 13, 17, 20, 23, 26];
const offDesk = (x: number, y: number) => Math.hypot(x + 0.5 - 14, y + 0.5 - 10.5);

// ---- the giant trees, and what grows between those in the north ----
const trees = (...at: [number, number][]) => at.map(([x, y]) => large('giantTree', x, y));
const NORTH: [number, number][] = [[3, 9], [12, 9], [18, 9], [24, 9], [33, 9]];
const BETWEEN = Array.from({ length: 46 }, (_, x) => x).filter((x) => (x < 21 || x > 23) && !NORTH.some(([w]) => x >= w && x < w + 3));
const DARK_RED: Colors = { primary: 'red', secondary: 'black' };

/** A fire on wet ground without snow, and what people sit on. */
const fire = (x: number, y: number, ...seats: [Thing, number, number][]): SceneryChange[] => [
  ground('grass', x - 3, y - 2, 7, 5), ground('grass', x - 2, y - 3, 5, 7), ground('dirt', x - 1, y - 1, 3, 3), put('festivalFire', x, y), ...seats.map(([thing, dx, dy]) => put(thing, x + dx, y + dy)),
];

export const SLEEPING_LAND_PLACES: readonly ReadyPlace[] = [
  {
    id: 'wardedHarbor', name: 'Harbor under a dome of light', cols: 46, rows: 32, hero: { x: 23, y: 27 }, monster: { x: 33, y: 11 }, hour: 'day', far: 'plain',
    strokes: [
      ground('snow', 0, 0, 46, 32), ...runs(46, 32, (x, y) => offDome(x, y) < DOME.r - 0.3).map(({ x, y, w }) => ground('wetCobbles', x, y, w)), ...runs(46, 32, (x, y) => (y < 7 && x >= 25) || (x >= 38 && y < 22)).map(({ x, y, w }) => ground('blackWater', x, y, w)),
      // A long room with beds, a window to the north with two chairs before it, and a door to the harbor.
      ...room('timberWall', 'parquet', 12, 5, 10, 10), put('battlement', 14, 5, 5, 1), put('battlement', 21, 6, 1, 2), paint(BROWN, 14, 5, 5, 1), paint(BROWN, 21, 6, 1, 2), ...cut('parquet', 21, 9, 1, 2),
      facing('chair', 15, 6, 0), facing('chair', 17, 6, 0), ...each('candelabra', [13, 6], [19, 6]), large('bunkBed', 13, 8, 1), large('bunkBed', 13, 10, 1), large('bed', 13, 12), large('bed', 15, 12), large('bed', 17, 12),
      ground('rug', 15, 8, 3, 2), put('cauldron', 20, 13), put('wardrobe', 18, 13), put('candles', 14, 13),
      // The sea wall, three quays, and what lies at them. One ship lies outside.
      put('battlement', 24, 1, 1, 3), put('battlement', 24, 5, 1, 3), put('battlement', 25, 7, 2, 1), put('battlement', 29, 7, 3, 1), put('battlement', 34, 7), ground('deck', 27, 1, 2, 8), ground('deck', 32, 4, 2, 5), ground('deck', 34, 8, 4, 6),
      ...each('bollard', [27, 1], [28, 1], [32, 4], [33, 4], [37, 11]), ...each('ropes', [28, 4], [33, 6], [34, 13]), ...each('fishingNet', [35, 12], [26, 9]), ...each('shipLantern', [29, 8], [31, 8], [36, 13]),
      large('fishingBoat', 25, 2), large('fishingBoat', 30, 1), large('fishingBoat', 34, 2), large('fishingBoat', 40, 9), ...each('mast', [30, 5], [36, 4], [39, 10]), large('sailMast', 40, 5), put('stairs', 36, 9), put('desk', 31, 10), put('candles', 32, 10), put('safe', 33, 10),
      // The custom house, with a front to the quays too, and behind it a house with a telescope.
      large('terraceFront', 30, 16, 2), large('terraceFront', 33, 16, 2), large('terraceFront', 30, 17), large('terraceFront', 33, 17), put('banner', 36, 18), large('terraceFront', 35, 21, 1), large('terraceFront', 33, 25, 1), put('magicCircle', 31, 23), put('telescope', 32, 25),
      // The market, stores, the yard of the watch, and a gate that stands open.
      large('marketStall', 19, 16), large('marketStall', 24, 16), large('marketStall', 19, 20, 2), large('marketStall', 24, 20, 2), put('well', 23, 18), ...each('baskets', [22, 16], [27, 21]), ...each('crate', [16, 25], [17, 25], [17, 26], [20, 26]), ...each('barrel', [16, 24], [21, 25]), put('desk', 18, 24), put('books', 19, 24),
      large('tent', 13, 25), large('tent', 27, 25), ...each('bedroll', [13, 27], [29, 23]), ...each('dummy', [11, 18], [11, 20]), put('target', 10, 16), put('weaponRack', 13, 16), ...each('handcart', [11, 22], [13, 23]), ...each('lampPost', [16, 19], [28, 21], [23, 12]),
      put('battlement', 18, 28, 3, 1), put('battlement', 26, 28, 3, 1), ...each('pillar', [21, 28], [25, 28]), ...each('brazier', [20, 29], [26, 29]), put('signpost', 25, 30),
    ],
    models: [
      { model: 'gold-dome', x: 7, y: 0, w: 32, h: 32, text: String(DOME.r), state: 'strong' },
      { model: 'crowd', x: 0, y: 1, w: 8, h: 4, text: 'villagers east', state: 'work' }, { model: 'crowd', x: 0, y: 27, w: 8, h: 4, text: 'villagers east', state: 'work' }, { model: 'crowd', x: 38, y: 27, w: 8, h: 4, text: 'guards west' },
    ],
  },
  {
    id: 'councilRoom', name: 'Room of a council', cols: 16, rows: 12, hero: { x: 12, y: 9 }, monster: { x: 6, y: 8 }, hour: 'dusk',
    strokes: [
      ...room('timberWall', 'wood', 0, 0, 16, 12), ...cut('wood', 12, 11), put('openDoor', 12, 11), put('battlement', 2, 0, 12, 1), paint(BROWN, 2, 0, 12, 1), put('battlement', 2, 11, 9, 1), paint(BROWN, 2, 11, 9, 1),
      ground('rug', 5, 3, 7, 5), put('roundTable', 8, 5), put('chartTable', 3, 2), facing('chair', 8, 3, 4), facing('chair', 6, 5, 2), facing('chair', 10, 5, 6), facing('armchair', 8, 7, 0),
      ...each('candelabra', [1, 1], [14, 1]), ...each('shelf', [1, 5], [1, 6]), put('safe', 14, 5), put('globe', 13, 2), put('stool', 2, 9), put('ropes', 14, 9), put('bell', 1, 9),
    ],
  },
  {
    id: 'villageMarket', name: 'Village on market day', cols: 40, rows: 26, hero: { x: 2, y: 15 }, monster: { x: 28, y: 6 }, hour: 'day', far: 'plain',
    strokes: [
      ground('grass', 0, 0, 40, 26), ground('dirt', 0, 12, 40, 10), ground('cobbles', 0, 14, 40, 4), ground('cobbles', 12, 11, 8, 3),
      ...house('timberWall', { primary: 'tan', secondary: 'brown' }, 1, 7, 4, 5, 2, 'south'), ...house('mudWall', { primary: 'grey', secondary: 'brown' }, 6, 8, 5, 4, 8, 'south'), ...house('mudWall', { primary: 'tan', secondary: 'red' }, 37, 7, 3, 5, 38, 'south'),
      ...house('mudWall', { primary: 'tan', secondary: 'brown' }, 1, 22, 5, 4, 3, 'north'), ...house('timberWall', { primary: 'grey', secondary: 'brown' }, 8, 22, 5, 4, 10, 'north'), ...house('mudWall', { primary: 'white', secondary: 'brown' }, 15, 22, 6, 4, 17, 'north'),
      ...house('timberWall', { primary: 'tan', secondary: 'red' }, 23, 22, 5, 4, 25, 'north'), ...house('mudWall', { primary: 'grey', secondary: 'red' }, 30, 22, 6, 4, 33, 'north'),
      // The church: its flat roof is ground that lies ten feet up, over the wood that is stacked at the wall.
      { do: 'height', rect: { x: 12, y: 4, w: 8, h: 7 }, feet: 10 }, ground('flagstones', 12, 4, 8, 7), put('battlement', 12, 4, 8, 1), put('battlement', 12, 4, 1, 7), put('battlement', 19, 4, 1, 7), put('battlement', 12, 10, 6, 1),
      large('chapelFront', 14, 11), paint({ primary: 'tan', secondary: 'brown' }, 14, 11, 3, 1), put('woodpile', 18, 11), ...each('candles', [13, 11], [17, 11]),
      // The churchyard, open to the street; twelve by eight squares are free in it.
      ground('gravel', 28, 8, 2, 6), ground('crackedEarth', 28, 5, 3, 3), put('ironFence', 22, 2, 14, 1), put('ironFence', 22, 2, 1, 11), put('ironFence', 35, 2, 1, 11), put('ironFence', 22, 12, 5, 1), put('ironFence', 31, 12, 5, 1),
      ...each('tombstone', [23, 3], [25, 3], [29, 3], [33, 3], [23, 7], [34, 6], [34, 10], [23, 11]), ...each('graveCross', [27, 3], [31, 3], [23, 5], [34, 4], [34, 8], [23, 9], [34, 11]), put('deadTree', 24, 11),
      // Eight stalls. What stands between those in the south shuts off the people behind them.
      ...[2, 7].map((x) => large('marketStall', x, 12)), ...[1, 7, 13, 19, 25, 31].map((x) => large('marketStall', x, 18, 2)), ...([[4, 'crate'], [10, 'hay'], [16, 'crate'], [22, 'baskets'], [28, 'crate'], [34, 'hay']] as const).map(([x, thing]) => put(thing, x, 18, 3, 1)),
      put('fence', 37, 18, 3, 1), put('fence', 0, 18), put('fence', 0, 19), put('fence', 34, 19, 6, 1), ...each('sacks', [5, 13], [22, 13]), ...each('barrel', [10, 13], [11, 12]), ...each('baskets', [0, 13], [6, 12]), put('handcart', 37, 13), put('well', 19, 12),
      ...each('lampPost', [11, 13], [36, 13]), ...each('tree', [3, 2], [8, 3], [18, 1], [37, 2], [1, 20], [38, 21]), put('fence', 0, 6, 12, 1), put('fence', 1, 13), put('fence', 6, 13), put('fence', 11, 11), put('fence', 36, 7, 1, 6), ...each('bush', [6, 3], [11, 2], [15, 1], [36, 4]),
    ],
    models: [{ model: 'crowd', x: 1, y: 20, w: 33, h: 2, text: 'villagers north', state: 'work' }],
  },
  {
    id: 'rootCellar', name: 'Cellar between roots', cols: 26, rows: 22, hero: { x: 21, y: 9 }, monster: { x: 10, y: 10 }, hour: 'dark',
    strokes: [
      ...ofLetters([
        '##########################',
        '######.....#######....####',
        '####xr..............rr.###',
        '###.r.................x###',
        '###m..................m###',
        '###...ffffffffffffff...###',
        '###...ffffffffffffff....##',
        '####..ffffffffffffff....##',
        '####..ffffffffffffff....##',
        '#.....ffffffffffffff.....#',
        '#.....ffffffffffffff.....#',
        '#.....ffffffffffffff.....#',
        '#.....ffffffffffffff.....#',
        '####..ffffffffffffff....##',
        '####..ffffffffffffff....##',
        '###...ffffffffffffff....##',
        '###...ffffffffffffff...###',
        '###m..................m###',
        '###.....r............x.###',
        '####k..rr..........r..k###',
        '######.....######....#####',
        '##########################',
      ], CELLAR),
      large('wideStairs', 23, 10, 1), ...each('ropes', [22, 8], [22, 13]), put('stool', 22, 5), ...each('lantern', [4, 10], [20, 4]),
    ],
  },
  {
    id: 'seaCave', name: 'Cave by the sea, with lamps in shells', cols: 30, rows: 24, hero: { x: 15, y: 19 }, monster: { x: 14, y: 4 }, hour: 'dark',
    strokes: [
      // In the south a stair and wet sand; from there it widens; in the north a hollow, with black water on both sides of a dry place.
      ...ofLetters([
        '##############################',
        '#########...........##########',
        '######~~~...........~~~#######',
        '#####~~~.............~~~######',
        '####~~~...............~~~#####',
        '###~~~.................~~~####',
        '###~~~.................~~~####',
        '###~~,.................,~~####',
        '####,,.................,,#####',
        '####,.....i.......i.....,#####',
        '###s.....................s####',
        '####......................####',
        '###i...i..............i...i###',
        '###........................###',
        '###........................###',
        '###,......................,###',
        '####,,..................,,####',
        '#####,,,..............,,,#####',
        '######w,,....____....,,w######',
        '########c..._____....:.#######',
        '#########..____________#######',
        '##########_____________#######',
        '###########____.._____########',
        '##############################',
      ], CAVE),
      ...COLUMNS.map(([x, y]) => paint({ primary: 'grey', secondary: 'black' }, x, y, 1, 1)), paint({ primary: 'grey', secondary: 'tan' }, 9, 18, 15, 5),
      large('wideStairs', 15, 21, 2), large('wreck', 20, 18, 1), facing('rowboat', 10, 20, 1), put('anchor', 13, 20), ...each('driftwood', [9, 19], [18, 22]), put('shells', 19, 20), put('ropes', 12, 21), put('messageBottle', 13, 19),
    ],
    models: ([[11, 18], [18, 18], [8, 14], [21, 14], [15, 12]] as const).map(([x, y]): Modeled => ({ model: 'shell-lamp', x, y, state: 'lit' })),
  },
  {
    id: 'blackLake', name: 'Bottom of a black lake', cols: 30, rows: 24, hero: { x: 15, y: 16 }, monster: { x: 15, y: 5 }, hour: 'dark', far: 'lake',
    strokes: [
      // Water all round, which stands like a wall. In the south a boat, in the north a rock.
      ...ofLetters([
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '~~~~~~~~~...rbb.bbr..~~~~~~~~~',
        '~~~~~~~......gg.gg.....~~~~~~~',
        '~~~~~.........gg........~~~~~~',
        '~~~~...l..............l..~~~~~',
        '~~~~.....................~~~~~',
        '~~~...gg..................~~~~',
        '~~~..ggg.....fffff........~~~~',
        '~~~...g......fffff.........~~~',
        '~~~..........fffff.........~~~',
        '~~~..l.......fffff......l..~~~',
        '~~~..........fffff.....ggg.~~~',
        '~~~......................g.~~~',
        '~~~~.....................~~~~~',
        '~~~~.r...................~~~~~',
        '~~~~.....gg........gg....~~~~~',
        '~~~~~...l...gggggg...l..~~~~~~',
        '~~~~~~......gggggg.....~~~~~~~',
        '~~~~~~~~.....gggg....~~~~~~~~~',
        '~~~~~~~~~~~..gggg..~~~~~~~~~~~',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
        '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      ], LAKE),
      paint({ primary: 'black', secondary: 'grey' }, 0, 0, 30, 24), large('fishingBoat', 14, 20), put('mast', 5, 13), put('log', 5, 14), put('log', 6, 12), put('bones', 23, 6),
    ],
  },
  {
    id: 'glassCourt', name: 'Court of glass, with a hole in its middle', cols: 44, rows: 34, hero: { x: 22, y: 27 }, monster: { x: 22, y: 9 }, hour: 'day', far: 'towers',
    strokes: [
      ground('stone', 0, 0, 44, 34), paint(WHITE, 0, 0, 44, 34), ground('snow', HOLE.x, HOLE.y, HOLE.w, HOLE.h),
      ...[7, 29].flatMap((x) => [put('castleWall', x, 0, 8, 3), paint(BROWN, x, 0, 8, 3)]), ...TOWERS.flatMap(([x, y]) => [put('castleWall', x + 2, y + 2), paint(WHITE, x + 2, y + 2, 1, 1)]), ...glass('stone', COURT), ...COURT.map(({ x, y, w, h }) => paint(WHITE, x, y, w, h)),
      ...MIRRORS.flatMap(([x, y, turn]) => [ground('flagstones', x, y), facing('tallMirror', x, y, turn)]),
      large('wideStairs', 21, 3), large('brokenCart', 37, 27), put('crate', 36, 30), put('handcart', 8, 30), ...each('books', [2, 18], [3, 20], [38, 13]),
    ],
    models: [
      { model: 'broken-floor', x: 15, y: 9, w: 14, h: 14, state: 'open' }, { model: 'beacon-front', x: 7, y: 1, w: 8, h: 2 }, { model: 'beacon-front', x: 29, y: 1, w: 8, h: 2 }, ...TOWERS.map(([x, y, text]): Modeled => ({ model: 'glass-tower', x, y, w: 5, h: 5, text })), ...glassModels(COURT),
      { model: 'crowd', x: 12, y: 28, w: 7, h: 4, text: 'soldiers turn north' }, { model: 'crowd', x: 25, y: 28, w: 7, h: 4, text: 'soldiers turn north' },
    ],
  },
  {
    id: 'longHall', name: 'Long hall with white beds', cols: 30, rows: 20, hero: { x: 2, y: 9 }, monster: { x: 26, y: 9 }, hour: 'day',
    strokes: [
      ...room('timberWall', 'marble', 0, 0, 30, 20), paint(WHITE, 0, 0, 30, 20), ...cut('marble', 0, 9, 1, 2), ...each('openDoor', [0, 9], [0, 10]), ...cut('marble', 29, 9, 1, 2), ...each('door', [29, 9], [29, 10]),
      ...BEDS.flatMap((x) => [large('bed', x, 1), large('bed', x, 17)]), ...each('chair', [5, 2], [11, 2], [18, 17], [24, 2]), ...[3, 14, 21].map((x) => ground('rug', x, 8, 5, 4)), facing('hearth', 15, 1, 0), ...each('candelabra', [1, 6], [1, 13]), ground('tiles', 14, 4, 12, 4), ground('tiles', 14, 12, 12, 4),
    ],
    models: [{ model: 'crowd', x: 14, y: 4, w: 12, h: 4, text: 'children west' }, { model: 'crowd', x: 14, y: 12, w: 12, h: 4, text: 'children west' }],
  },
  {
    id: 'glassHalls', name: 'Halls of glass with open vaults', cols: 46, rows: 24, hero: { x: 2, y: 11 }, monster: { x: 38, y: 11 }, hour: 'dusk',
    strokes: [
      ground('stone', 0, 0, 46, 24), put('castleWall', 0, 0, 46, 24), paint({ primary: 'white' }, 0, 0, 46, 24),
      // Two galleries in one hall; its south end is cut off by a wall of glass with a gap in the middle.
      ...cut('marble', 1, 1, 14, 22), ...cut('marble', 0, 11, 1, 2), ...each('openDoor', [0, 11], [0, 12]), ground('carpet', 8, 3, 2, 20), paint({ primary: 'teal' }, 8, 3, 2, 20), ...each('candelabra', [4, 1], [14, 1], [4, 17], [11, 17]), put('treasureHeap', 13, 3), put('treasureHeap', 9, 22),
      // The library.
      ...cut('parquet', 16, 1, 14, 22), ...[16, 25].map((x) => put('shelf', x, 1, 5, 1)), ...[17, 26].flatMap((x) => [put('shelf', x, 4, 3, 1), put('shelf', x, 19, 3, 1)]), put('shelf', 16, 22, 14, 1), ...each('ladder', [16, 2], [27, 5], [29, 21]), ...each('books', [16, 3], [29, 3], [29, 6], [16, 18], [29, 18]),
      ground('rug', 20, 9, 6, 4), put('desk', 22, 6, 2, 1), ...each('candles', [21, 7], [24, 7]), facing('chair', 23, 7, 0), facing('lectern', 23, 10, 4),
      // The archive: nine desks in a ring, and behind it the stair down.
      ...cut('marble', 31, 5, 14, 14), ground('rug', 36, 10, 5, 4), ...DESKS.map(([x, y]) => put('desk', x, y)), facing('lectern', 38, 12, 6), ...each('shelf', [31, 5], [32, 5], [41, 18], [42, 18], [43, 18], [44, 18]), put('safe', 31, 18), ...each('candelabra', [35, 5], [44, 5]), put('cobwebs', 44, 17), ...cut('stone', 45, 12), put('stairs', 45, 12), large('bench', 13, 22),
      ...glass('marble', PANES),
    ],
    models: [...VAULTS.map(([x, y, text]): Modeled => ({ model: 'open-vault', x, y, w: 3, h: 2, text })), ...glassModels(PANES, 'awake')],
  },
  {
    id: 'roundLibrary', name: 'Round library deep under the ground', cols: 28, rows: 24, hero: { x: 14, y: 20 }, monster: { x: 14, y: 5 }, hour: 'night',
    strokes: [
      ground('stone', 0, 0, 28, 24), put('caveWall', 0, 0, 28, 24), paint({ primary: 'black' }, 0, 0, 28, 24),
      ...runs(28, 24, (x, y) => offDesk(x, y) < 9.2).flatMap(({ x, y, w }) => cut('parquet', x, y, w, 1)), ...runs(28, 24, (x, y) => offDesk(x, y) >= 9.2 && offDesk(x, y) < 10.2).map(({ x, y, w }) => put('shelf', x, y, w, 1)),
      ...cut('parquet', 13, 19, 2, 4), ...cut('stone', 13, 23, 2, 1), ...each('stairs', [13, 23], [14, 23]), ground('rug', 11, 5, 6, 5), put('desk', 14, 6), put('candles', 15, 6), facing('chair', 13, 4, 1), facing('armchair', 14, 8, 0),
      ...each('books', [6, 7], [6, 8], [7, 5], [20, 5], [21, 8], [7, 15], [20, 15], [12, 5], [16, 5], [10, 2], [17, 2], [5, 11], [22, 11]), put('globe', 11, 3), put('candleHeap', 17, 5),
    ],
  },
  {
    id: 'giantTrees', name: 'Ring of stones under giant trees', cols: 46, rows: 34, hero: { x: 23, y: 31 }, monster: { x: 22, y: 6 }, hour: 'dusk', far: 'wood',
    strokes: [
      ground('moss', 0, 0, 46, 34), ground('grass', 19, 23, 10, 9), ground('dirt', 22, 30, 3, 4), ground('cave', 15, 1, 15, 8), ground('dirt', 21, 9, 3, 3),
      ...trees(...NORTH), ...BETWEEN.map((x) => put(x % 3 === 0 ? 'pine' : 'bush', x, 10)), ...BETWEEN.filter((x) => x % 4 === 1).map((x) => put('pine', x, 9)), ...trees([6, 16], [36, 16], [12, 21], [31, 21], [2, 25], [41, 25], [9, 30], [33, 30], [42, 13]),
      ...each('monolith', [20, 24], [26, 24], [19, 28], [27, 28], [21, 31], [25, 31]), ...each('pine', [2, 14], [10, 14], [16, 14], [30, 14], [38, 13], [4, 21], [40, 21], [18, 18], [28, 18], [7, 28], [38, 28], [16, 32], [30, 32]), ...each('tree', [1, 18], [44, 18], [1, 31], [44, 31], [24, 14]),
      ...each('bush', [8, 13], [27, 15], [35, 14], [17, 24], [29, 24], [4, 24], [35, 23], [40, 31]), ...each('rock', [13, 17], [32, 16], [38, 21], [18, 32]),
      // Behind the trees an old altar between dark crystals.
      ...trees([12, 0], [12, 4], [30, 0], [30, 4]), put('altar', 22, 3), ...each('crystals', [21, 2], [23, 2], [20, 3], [24, 3]), ...each('crystalSpires', [22, 1], [19, 1], [25, 1]), paint(DARK_RED, 19, 1, 7, 2), paint(DARK_RED, 20, 3, 1, 1), paint(DARK_RED, 24, 3, 1, 1),
      rough('roots', 18, 4, 9, 2), ...each('monolith', [17, 2], [27, 2]), ...each('mushrooms', [16, 7], [28, 6]),
    ],
  },
  {
    id: 'hillFires', name: 'Hill with six fires', cols: 42, rows: 28, hero: { x: 21, y: 22 }, monster: { x: 21, y: 7 }, hour: 'dusk', far: 'plain',
    strokes: [
      ground('snow', 0, 0, 42, 28), ground('dirt', 20, 0, 2, 28), ground('dirt', 18, 9, 6, 3), ground('gravel', 20, 10, 2, 1), ...each('rock', [2, 0], [5, 1], [9, 0], [16, 0], [35, 0], [39, 1], [7, 20], [34, 21], [3, 12]), put('fence', 6, 0, 2, 1), put('fence', 32, 0, 2, 1), put('signpost', 18, 1),
      // What a camp leaves behind in a year.
      rough('rubble', 20, 10, 2, 1), put('stool', 24, 9), put('woodpile', 23, 17), large('wagon', 35, 16), put('spitRoast', 5, 17), ...each('stump', [12, 19], [30, 19], [37, 5]), rough('deepSnow', 0, 22, 9, 5), rough('deepSnow', 32, 23, 9, 4),
      ...each('pine', [0, 9], [1, 24], [41, 8], [40, 24], [0, 15], [38, 25], [4, 26], [14, 26], [28, 26], [41, 17], [2, 18]),
      ...fire(26, 14, ['kegs', 3, 1], ['log', 0, 2]), ...each('bedroll', [25, 19], [23, 19]), paint({ primary: 'brown', secondary: 'grey' }, 23, 19, 3, 1),
      ...fire(15, 14, ['fishingNet', -3, 1], ['log', 0, 2]), ...fire(10, 9, ['log', 0, 2], ['crate', -3, 0]), ...fire(32, 9, ['pickaxes', 3, 1], ['log', 0, 2]), ...fire(14, 4, ['mushrooms', -3, 1]), ...fire(28, 4, ['lantern', 3, 0], ['log', 0, 2]),
    ],
  },
];
