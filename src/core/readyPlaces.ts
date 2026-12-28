/**
 * Whole places, built of Diorama's own things: a fen with its village, an inn, a chapel, a flooded cloister, a crypt, a
 * cave of crystals. No picture goes with them: `sceneryOf` gives what stands there, and paintMap (stage/mapPicture.ts)
 * the ground. They are ordinary scenery: an app can change every square.
 */
import type { Cell } from './cells.js';
import type { Colors } from './colors.js';
import { LARGES } from './large.js';
import { changeScenery, type Ground, type Rough, type Scenery, type SceneryChange, type Thing, type Wall } from './scenery.js';

export interface ReadyPlace {
  id: string;
  name: string;
  cols: number;
  rows: number;
  strokes: readonly SceneryChange[];
  /** Where two sides can start. One can walk from one to the other. */
  hero: Cell;
  monster: Cell;
  /** The time of day it was made for: `Stage.hour`. */
  hour: 'day' | 'dusk' | 'night' | 'dark';
}

const ground = (g: Ground, x: number, y: number, w = 1, h = 1): SceneryChange => ({ do: 'ground', rect: { x, y, w, h }, ground: g });
const rough = (r: Rough | null, x: number, y: number, w = 1, h = 1): SceneryChange => ({ do: 'rough', rect: { x, y, w, h }, rough: r });
const put = (thing: Thing, x: number, y: number, w = 1, h = 1): SceneryChange => ({ do: 'put', rect: { x, y, w, h }, thing });
const facing = (thing: Thing, x: number, y: number, turn: number): SceneryChange => ({ do: 'put', rect: { x, y, w: 1, h: 1 }, thing, turn });
const each = (thing: Thing, ...cells: [number, number][]) => cells.map(([x, y]) => put(thing, x, y));
const room = (wall: Wall, floor: Ground, x: number, y: number, w: number, h: number): SceneryChange[] => [ground(floor, x, y, w, h), { do: 'put', rect: { x, y, w, h }, thing: wall, hollow: true }];
/** A quarter turn changes its width and its depth. */
function large(piece: keyof typeof LARGES, x: number, y: number, turn: 0 | 1 | 2 | 3 = 0): SceneryChange {
  const { w, h } = LARGES[piece];
  return { do: 'large', piece, turn, rect: { x, y, w: turn % 2 ? h : w, h: turn % 2 ? w : h } };
}

/** What is there already in these colors. */
const paint = (colors: Colors, x: number, y: number, w: number, h: number): SceneryChange => ({ do: 'color', rect: { x, y, w, h }, colors });


/** The road is drawn, a letter for each square. */
const LETTERS: Record<string, { ground: Ground; thing?: Thing; rough?: Rough }> = {
  '~': { ground: 'blackWater' }, R: { ground: 'blackWater', thing: 'reeds' }, l: { ground: 'blackWater', thing: 'lilies' },
  ',': { ground: 'dirt', rough: 'shallows' }, '.': { ground: 'dirt' }, '=': { ground: 'wood' }, r: { ground: 'dirt', thing: 'reeds' }, t: { ground: 'dirt', thing: 'deadTree' },
};
const ofLetters = (plan: string[]): SceneryChange[] => plan.flatMap((row, y) => [...row].flatMap((c, x) => {
  const { ground: g, thing, rough: r } = LETTERS[c]!;
  return [ground(g, x, y), ...(r ? [rough(r, x, y)] : []), ...(thing ? [put(thing, x, y)] : [])];
}));

export const READY_PLACES: readonly ReadyPlace[] = [
  {
    id: 'logRoad', name: 'Log road through a fen', cols: 34, rows: 14, hero: { x: 2, y: 7 }, monster: { x: 20, y: 7 }, hour: 'dusk',
    strokes: [
      ...ofLetters([
        'RR~~l~~RRR~~~~RRRR~~~~~l~~RRR~~~RR',
        'R~~~~~~~RR~~~~~RR~~~~~~~~~~RR~~~~R',
        '~~~t.~~~~~~~R~~~~~~~RR~~~~~~~~~l~~',
        '~~~..r~~l~~~~~~~r..,,~~~~R~~~~~~~~',
        'RR~~~~~~~~~~~~~....,,,~~~~~~~~RR~~',
        'RRR~~~~~~~R~~~~.....,,,~~~~~RRRRR~',
        '~~~~~~~~~~~~=============~~~~~~~~~',
        '============================~~~~~~',
        '=============~~~.,,,,=============',
        '~~~~~~~~~~~~~~~,,,,,,~~~==========',
        '~~l~~~RR~~~~~~~~,,,,~~~~~~~~~~~~~~',
        '~~~~~RRRR~~~~t..,,~~~~~RR~~~l~~~~~',
        'R~~~~~RR~~~~~...~~~~~~RRRR~~~~~~~R',
        'RR~~~~~~~~l~~~~~~~~~~~~RR~~~~~~~RR',
      ]),
      facing('scarecrow', 17, 5, 4), facing('signpost', 18, 5, 4), put('lampPost', 9, 6),
    ],
  },
  {
    id: 'fenVillage', name: 'Fen village', cols: 40, rows: 30, hero: { x: 0, y: 14 }, monster: { x: 15, y: 15 }, hour: 'day',
    strokes: [
      ground('blackWater', 0, 0, 40, 30),
      ground('wood', 0, 14, 39, 2), ground('wood', 13, 10, 13, 10),
      ground('wood', 19, 2, 2, 8), ground('wood', 16, 2, 8, 3), ground('wood', 31, 13, 7, 1),
      ground('wood', 18, 20, 2, 8), ground('wood', 14, 25, 9, 3),
      ground('wood', 6, 16, 2, 10), ground('wood', 4, 23, 7, 3),
      ground('wood', 34, 16, 2, 10), ground('wood', 32, 24, 6, 2),
      large('chapelFront', 18, 1), paint({ primary: 'tan', secondary: 'brown' }, 18, 1, LARGES.chapelFront.w, LARGES.chapelFront.h),
      ...([[33, 10], [5, 26], [33, 26], [2, 10], [8, 10], [9, 17], [27, 10], [28, 17], [22, 20], [14, 6], [23, 6]] as const).map(([x, y]) => large('stiltHouse', x, y)),
      large('windPump', 9, 26),
      put('well', 19, 14), facing('bell', 21, 3, 4),
      ...each('lampPost', [13, 13], [25, 16], [18, 9], [33, 16], [8, 22], [17, 24]),
      ...each('barrel', [14, 10], [15, 10], [25, 19], [32, 13], [22, 27]), ...each('baskets', [14, 19], [14, 25], [37, 24]), ...each('crate', [24, 10], [25, 10], [15, 25]),
      facing('fishingNet', 22, 25, 4), facing('fishingNet', 37, 25, 4), put('hay', 10, 23),
      ...each('rowboat', [13, 26], [23, 26], [17, 28]),
      ...each('reeds', [0, 12], [1, 17], [4, 18], [12, 22], [26, 22], [30, 20], [38, 18], [11, 4], [28, 5], [36, 7], [2, 28], [27, 27]), ...each('lilies', [6, 12], [29, 25], [16, 22], [4, 6], [30, 8]),
    ],
  },
  {
    id: 'timberInn', name: 'Timber inn', cols: 14, rows: 11, hero: { x: 6, y: 7 }, monster: { x: 8, y: 2 }, hour: 'dusk',
    strokes: [
      ...room('timberWall', 'wood', 0, 0, 14, 11), put('openDoor', 6, 10), facing('hearth', 11, 1, 4),
      put('counter', 2, 3, 4, 1), put('shelf', 2, 1, 3, 1), put('kegs', 5, 1), ground('rug', 7, 4, 4, 4),
      put('roundTable', 8, 5), ...each('stool', [7, 5], [9, 5], [8, 4]), put('table', 2, 7, 2, 1), ...each('stool', [2, 8], [3, 6]),
      large('bed', 11, 7), large('bed', 9, 8), put('barrel', 1, 9), put('candles', 12, 5),
    ],
  },
  {
    id: 'woodChapel', name: 'Wooden chapel', cols: 12, rows: 13, hero: { x: 5, y: 8 }, monster: { x: 6, y: 4 }, hour: 'day',
    strokes: [
      ...room('timberWall', 'wood', 0, 0, 12, 13), put('openDoor', 5, 12), ground('rug', 5, 3, 2, 9),
      put('altar', 5, 3, 2, 1), put('lampPost', 3, 2), put('trapdoor', 8, 1), facing('lectern', 8, 3, 4),
      ...([5, 7, 9] as const).flatMap((y) => [large('pew', 2, y), large('pew', 8, y)]), ...each('candles', [1, 1], [10, 1], [4, 3], [7, 3]), facing('banner', 1, 4, 2),
    ],
  },
  {
    id: 'millRoom', name: 'Room in a mill', cols: 10, rows: 9, hero: { x: 4, y: 6 }, monster: { x: 6, y: 3 }, hour: 'day',
    strokes: [...room('timberWall', 'wood', 0, 0, 10, 9), put('openDoor', 4, 8), large('bed', 7, 1), put('stool', 6, 2), put('candles', 8, 3), ...each('sacks', [1, 1], [2, 1], [1, 2], [1, 6]), ground('stone', 2, 4, 3, 2), put('barrel', 8, 7), put('stairs', 4, 1), facing('hearth', 8, 5, 6)],
  },
  {
    id: 'fishCellar', name: 'Flooded fish cellar', cols: 18, rows: 13, hero: { x: 3, y: 9 }, monster: { x: 14, y: 6 }, hour: 'dark',
    strokes: [
      ...room('timberWall', 'wood', 0, 0, 18, 13), put('stairs', 2, 11), ground('stone', 7, 1, 10, 11), rough('shallows', 9, 3, 8, 9),
      put('timberWall', 6, 1, 1, 7), put('timberWall', 6, 10, 1, 2),
      ...each('barrel', [1, 1], [2, 1], [1, 2], [8, 1], [16, 11]), ...each('baskets', [4, 1], [5, 5], [11, 2]), ...each('fish', [4, 6], [13, 5]), facing('fishingNet', 1, 5, 2), facing('fishingNet', 16, 6, 6),
      facing('cage', 15, 2, 4), ...each('bones', [12, 7], [14, 9], [10, 10]), put('table', 12, 1, 2, 1),
    ],
  },
  {
    id: 'bridgeDyke', name: 'Dyke with a bridge', cols: 32, rows: 14, hero: { x: 1, y: 7 }, monster: { x: 25, y: 7 }, hour: 'night',
    strokes: [
      ground('blackWater', 0, 0, 32, 14), ground('grass', 0, 5, 32, 4), ground('dirt', 0, 6, 32, 2), ground('grass', 7, 1, 8, 4),
      large('stiltHouse', 8, 1), large('windPump', 12, 1), ground('blackWater', 21, 0, 3, 14), ground('wood', 21, 6, 3, 2), large('woodBridge', 21, 6, 1),
      put('lampPost', 19, 5), put('fence', 24, 5, 5, 1), put('fence', 24, 8, 4, 1), facing('handcart', 26, 8, 2), put('barrel', 19, 8),
      ...each('reeds', [0, 4], [3, 9], [4, 9], [17, 9], [18, 10], [28, 10], [29, 3], [17, 3], [5, 3]), ...each('bush', [2, 5], [16, 5], [13, 8]), put('deadTree', 30, 5), put('rowboat', 1, 9),
    ],
  },
  {
    id: 'reedMaze', name: 'Reed maze', cols: 38, rows: 26, hero: { x: 0, y: 12 }, monster: { x: 27, y: 16 }, hour: 'night',
    strokes: [
      ground('blackWater', 0, 0, 38, 26),
      // The true way, on the dykes.
      ground('dirt', 0, 12, 10, 2), ground('dirt', 8, 4, 2, 10), ground('dirt', 8, 4, 11, 2), ground('dirt', 17, 4, 2, 13), ground('dirt', 17, 15, 9, 2),
      // The camp: a dry mound.
      ground('grass', 24, 14, 8, 7), put('campfire', 28, 17), facing('log', 28, 19, 4), facing('log', 26, 17, 2), ...each('bedroll', [30, 16], [30, 18]), put('deadTree', 25, 20),
      ground('dirt', 28, 7, 2, 8), ground('dirt', 28, 7, 10, 2),
      // A side arm that leads nowhere.
      ground('dirt', 5, 14, 9, 8), rough('shallows', 5, 14, 9, 8), ...each('reeds', [5, 16], [6, 21], [13, 15], [13, 20], [9, 21], [5, 19]), facing('log', 11, 19, 1),
      ...each('reeds', [2, 11], [5, 11], [7, 8], [10, 7], [12, 6], [15, 3], [16, 8], [19, 9], [20, 13], [22, 17], [27, 11], [30, 11], [33, 6], [35, 9], [36, 6], [3, 3], [12, 11], [20, 21], [33, 20], [22, 4], [25, 6]),
      ...each('deadTree', [11, 9], [19, 7], [34, 14], [3, 7], [15, 23]), ...each('lilies', [13, 9], [22, 10], [33, 12], [27, 23], [5, 6]), large('giantTree', 33, 1),
    ],
  },
  {
    id: 'witchHut', name: "Witch's hut in the fen", cols: 16, rows: 14, hero: { x: 7, y: 13 }, monster: { x: 8, y: 4 }, hour: 'night',
    strokes: [
      ground('dirt', 0, 0, 16, 14), ...room('timberWall', 'wood', 2, 0, 12, 9), put('openDoor', 7, 8), ground('rug', 6, 3, 4, 3),
      facing('hearth', 12, 3, 6), put('cauldron', 11, 2), facing('herbRack', 4, 1, 4), facing('herbRack', 6, 1, 4), put('table', 4, 4, 2, 1), ...each('stool', [4, 5], [5, 3]), put('candles', 3, 2), put('mortarPestle', 9, 1), put('mushrooms', 3, 7), put('shelf', 10, 1), put('armchair', 9, 4),
      ...each('plant', [5, 9], [6, 9], [9, 9], [10, 9]), ...each('deadTree', [1, 4], [14, 9], [1, 11]), ...each('reeds', [0, 13], [3, 13], [12, 13], [0, 8]), ...each('grass', [4, 12], [11, 11]),
    ],
  },
  {
    id: 'floodedCloister', name: 'Flooded cloister', cols: 36, rows: 31, hero: { x: 17, y: 30 }, monster: { x: 19, y: 22 }, hour: 'night',
    strokes: [
      ground('blackWater', 0, 0, 36, 31), ground('dirt', 14, 27, 8, 4),
      ...room('wall', 'flagstones', 13, 20, 10, 8), ...room('wall', 'flagstones', 10, 8, 16, 13), ...room('wall', 'flagstones', 0, 8, 11, 13), ...room('wall', 'flagstones', 25, 8, 11, 8), ...room('wall', 'flagstones', 14, 0, 9, 9),
      ...([[17, 27], [18, 27], [17, 20], [18, 20], [10, 13], [10, 14], [25, 11], [25, 12], [17, 8], [18, 8], [25, 18]] as const).map(([x, y]) => put('doorway', x, y)),
      put('portcullis', 12, 8), rough('shallows', 11, 9, 14, 11), rough('shallows', 1, 9, 5, 4),
      // The court.
      ...each('pillar', [13, 11], [22, 11], [13, 17], [22, 17]), ground('grass', 16, 12, 4, 4), put('well', 17, 13), put('plant', 19, 15), facing('statue', 23, 9, 4), facing('lectern', 21, 9, 4),
      // Gatehouse.
      put('weaponRack', 14, 21), put('barrel', 21, 21), facing('banner', 14, 24, 2), put('brazier', 21, 26), put('bones', 20, 24),
      // A room of beds.
      large('bed', 3, 9), large('bed', 5, 9), large('bed', 7, 9), large('bed', 5, 18), large('bed', 7, 18), put('table', 2, 18, 2, 1), put('candles', 8, 16), put('urn', 1, 19),
      // Bell tower.
      facing('bell', 28, 9, 4), facing('bell', 31, 9, 4), facing('bell', 34, 9, 4), put('stairs', 34, 14), put('bones', 27, 14),
      // A room of books, with a stair down.
      put('shelf', 15, 1, 4, 1), put('shelf', 15, 3, 1, 4), put('desk', 18, 4, 2, 1), put('books', 17, 6), put('candles', 20, 4), put('stairs', 21, 1),
      // Landing.
      ground('wood', 26, 17, 6, 3), put('rowboat', 30, 20), put('lampPost', 31, 17),
      ...each('reeds', [12, 28], [23, 29], [6, 24], [28, 24], [33, 22], [3, 5], [28, 4], [9, 29]), ...each('deadTree', [15, 30], [33, 27]), ...each('tombstone', [21, 28], [21, 30]),
    ],
  },
  {
    id: 'longCrypt', name: 'Crypt with six tombs', cols: 22, rows: 17, hero: { x: 10, y: 13 }, monster: { x: 11, y: 3 }, hour: 'dark',
    strokes: [
      ...room('wall', 'flagstones', 0, 0, 22, 17), put('stairs', 10, 15), ...each('pillar', [6, 5], [15, 5], [6, 11], [15, 11]),
      ...each('sarcophagus', [3, 4], [3, 8], [3, 12], [18, 4], [18, 8], [18, 12]), put('table', 8, 4, 6, 1), ...each('candles', [7, 4], [14, 4], [7, 14], [14, 14]), ...each('chest', [5, 2], [16, 2]), ...each('crate', [1, 1], [2, 1], [20, 1], [1, 15]), ...each('urn', [19, 1], [20, 15]), ...each('books', [9, 3], [13, 6]),
      put('wall', 10, 1), put('wall', 12, 1), put('stairs', 11, 1), ground('rug', 10, 6, 2, 8),
    ],
  },
  {
    id: 'crystalCave', name: 'Crystal cave with a pit', cols: 22, rows: 20, hero: { x: 10, y: 17 }, monster: { x: 11, y: 3 }, hour: 'dark',
    strokes: [
      ...room('caveWall', 'cave', 0, 0, 22, 20), put('caveWall', 1, 1, 4, 2), put('caveWall', 17, 1, 4, 3), put('caveWall', 1, 16, 5, 3), put('caveWall', 16, 17, 5, 2), put('caveWall', 1, 3, 1, 4), put('caveWall', 20, 12, 1, 5),
      // The pit.
      ground('blackWater', 8, 7, 6, 6), ground('blackWater', 7, 8, 8, 4), ground('blackWater', 9, 6, 4, 8),
      ...each('crystalSpires', [3, 5], [4, 13], [18, 6], [17, 14], [6, 3], [15, 3], [2, 8], [19, 8], [7, 1], [14, 1], [19, 4], [2, 14], [13, 18], [8, 1]), ...each('crystals', [2, 9], [3, 10], [19, 9], [18, 10], [6, 15], [15, 16], [9, 2], [12, 2], [19, 11], [2, 12], [2, 7], [3, 4], [19, 5], [5, 2], [16, 2], [18, 15], [3, 15], [14, 17], [7, 18], [19, 7]), ...each('stalagmites', [5, 7], [16, 12], [7, 17]),
      put('stairs', 10, 18), put('stairs', 11, 1),
    ],
  },
  {
    id: 'tollDyke', name: 'Toll post on a dyke', cols: 40, rows: 14, hero: { x: 1, y: 6 }, monster: { x: 20, y: 6 }, hour: 'dusk',
    strokes: [
      ground('blackWater', 0, 0, 40, 14), ground('grass', 0, 4, 40, 6), ground('dirt', 0, 6, 40, 2), ground('wood', 19, 3, 3, 2),
      put('signpost', 21, 5), put('lampPost', 18, 5), put('fence', 22, 5, 3, 1), put('crate', 19, 3), put('barrel', 21, 3), facing('handcart', 27, 9, 2), put('stairs', 1, 5),
      ...each('reeds', [3, 3], [7, 10], [12, 11], [15, 2], [26, 11], [30, 2], [35, 10], [9, 1], [22, 12], [38, 3]), ...each('bush', [6, 4], [13, 9], [30, 4], [34, 9]), ...each('rock', [10, 4], [25, 9]), put('deadTree', 37, 9), ...each('lilies', [18, 11], [5, 12], [33, 1]),
    ],
  },
];

export const sceneryOf = ({ cols, rows, strokes }: Pick<ReadyPlace, 'cols' | 'rows' | 'strokes'>): Scenery | null => strokes.reduce<Scenery | null>((s, change) => changeScenery(s, cols, rows, change), null);
