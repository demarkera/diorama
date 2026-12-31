/**
 * Fourteen whole places of an old city on black water and of the tower in its middle: the camp on the hills before it, its
 * streets, its quays by night and its burnt quarter, a great church with its dome and the crypts below, the causeway, the
 * stair and the round hall of an iron tower, a land of nothing but white, and a small harbor. Ordinary scenery, as in
 * readyPlaces.ts. Under a model that is solid stands something plain of its size, which the model hides. Under one that is
 * thin, or that one can see through, stands nothing: it would show. The crowds, what hangs on a wall and what stands far
 * outside the map are only added.
 */
import type { Colors } from './colors.js';
import type { Modeled } from './models.js';
import type { ReadyPlace } from './readyPlaces.js';
import type { Ground, SceneryChange } from './scenery.js';
import { each, facing, ground, large, ofLetters, paint, put, rough, type Letters } from './strokes.js';

/** Cut out of the walls, with this floor. */
const cut = (floor: Ground, x: number, y: number, w = 1, h = 1): SceneryChange[] => [{ do: 'erase', rect: { x, y, w, h } }, ground(floor, x, y, w, h)];
const door = (x: number, y: number) => [...cut('flagstones', x, y), put('doorway', x, y)];
const wayOut = (x: number, y: number) => [...cut('wood', x, y), put('openDoor', x, y)];
/** Fronts of houses in a wall, side by side. `turn` 0 looks south, 2 north. */
const fronts = (turn: 0 | 2, y: number, ...xs: number[]) => xs.flatMap((x) => [...cut('wetCobbles', x, y, 3, 1), large('terraceFront', x, y, turn)]);
const models = (model: Modeled['model'], more: Partial<Modeled>, ...cells: [number, number][]) => cells.map(([x, y]): Modeled => ({ model, x, y, ...more }));
const IRON: Colors = { primary: 'black', secondary: 'grey' };
const soot = (...rects: [number, number, number, number][]) => rects.map((r) => paint(IRON, ...r));
/** All squares of a map for which this is true. */
const where = (cols: number, rows: number, is: (x: number, y: number) => boolean): [number, number][] => Array.from({ length: cols * rows }, (_, i): [number, number] => [i % cols, Math.floor(i / cols)]).filter(([x, y]) => is(x, y));

const LAMPS: [number, number][] = [[18, 12], [25, 16], [5, 16], [35, 8]];
const QUAY_LAMPS: [number, number][] = [[9, 8], [5, 12], [8, 16], [18, 8], [22, 12], [19, 16], [35, 8], [31, 12], [34, 16]];

const BURNT: Letters = {
  '.': { ground: 'cobbles' }, _: { ground: 'cobbles', rough: 'rubble' }, ',': { ground: 'gravel' }, ':': { ground: 'gravel', rough: 'rubble' },
  // What a fire left at the edges of the street: low, so that one sees over it.
  n: { ground: 'gravel', thing: 'battlement' }, '%': { ground: 'gravel', thing: 'log' }, o: { ground: 'gravel', thing: 'woodpile' }, t: { ground: 'gravel', thing: 'deadTree' }, '#': { ground: 'gravel', thing: 'mudWall' },
  c: { ground: 'flagstones', thing: 'castleWall' }, m: { ground: 'flagstones', thing: 'battlement' }, f: { ground: 'flagstones' }, r: { ground: 'flagstones', rough: 'rubble' }, P: { ground: 'flagstones', thing: 'pillar' }, K: { ground: 'flagstones', thing: 'shelf' }, B: { ground: 'flagstones', thing: 'books' },
  u: { ground: 'dirt', thing: 'stairs' }, W: { ground: 'dirt', thing: 'wall' }, d: { ground: 'dirt' },
  // A cellar that the fire did not find.
  h: { ground: 'parquet', thing: 'paperWall' }, i: { ground: 'parquet' },
};
/** Six burnt houses; the street goes through the fourth. */
const HOUSES: [number, number][] = [[2, 20], [3, 26], [23, 9], [24, 16], [18, 22], [34, 25]];
const CIRCLE: [number, number, number][] = [[10, 4, 4], [12, 4, 4], [14, 4, 4], [10, 10, 0], [12, 10, 0], [14, 10, 0], [8, 5, 2], [8, 7, 2], [8, 9, 2], [16, 5, 6], [16, 7, 6], [16, 9, 6]];

/** The roof round a great lamp, its railing, and the gate to the stair. */
const fromLamp = (x: number, y: number) => (x < 30 ? 99 : Math.hypot(x - 37.5, y - 10.5));
const isGate = (x: number, y: number) => x <= 31 && (y === 10 || y === 11);
const ROOF = where(46, 22, (x, y) => fromLamp(x, y) <= 6.6);
const RAILING = where(46, 22, (x, y) => fromLamp(x, y) > 6.6 && fromLamp(x, y) <= 7.55 && !isGate(x, y));
/** Arches in the wall of a gallery: the door, the way into the wall, and round the corner. A pier stands on one side of the door and a censer on the other. */
const ARCHES = ([[5, 2, 0, -1, 1, 0], [10, 2, 0, -1, 1, 0], [13, 19, 0, 1, -1, 0], [8, 19, 0, 1, -1, 0], [1, 15, -1, 0, 0, -1], [1, 6, -1, 0, 0, -1], [17, 6, 1, 0, 0, 1], [17, 15, 1, 0, 0, 1]] as const).flatMap(([x, y, inX, inY, byX, byY]) => [
  ...cut('marble', x, y), ...cut('marble', x + inX, y + inY), ...cut('marble', x + inX + byX, y + inY + byY), put('castleWall', x - inX - byX, y - inY - byY), put('incense', x - inX + byX, y - inY + byY),
]);

const coffins = (x: number, ...ys: number[]) => ys.map((y) => large('coffin', x, y));
/** A round room in the rock, and the cells behind it: five in the west, six in the east. */
const fromChair = (x: number, y: number) => (x < 24 ? Math.hypot(x - 11, y - 13) : 99);
const [WEST, EAST] = [[10, 13, 16, 19, 22], [7, 10, 13, 16, 19, 22]];

/** Suits of armor on both sides of a nave. */
const SUITS = [5, 6, 8, 9, 11, 12].flatMap((y): [number, number][] => [[8, y], [31, y]]);

/** The round floor of the hall on the tower, and its low wall. */
const fromHall = (x: number, y: number) => Math.hypot(x - 13.5, y - 13.5);
const RIM = where(28, 28, (x, y) => fromHall(x, y) > 12.5 && fromHall(x, y) <= 13.6);

export const OLD_CITY_PLACES: readonly ReadyPlace[] = [
  {
    id: 'siegeCamp', name: 'Camp on the hills before a city', cols: 42, rows: 28, hero: { x: 21, y: 21 }, monster: { x: 21, y: 6 }, hour: 'dusk', far: 'lake',
    strokes: [
      ground('snow', 0, 0, 42, 28),
      // The road down, the trodden ground round the great fire, and the lanes between the tents.
      ground('dirt', 20, 0, 2, 28), ground('dirt', 16, 7, 11, 8), ground('dirt', 17, 6, 9, 10), ground('dirt', 6, 15, 30, 3), ground('dirt', 8, 11, 8, 2), ground('dirt', 27, 10, 8, 2), ground('dirt', 9, 18, 4, 3), ground('dirt', 29, 18, 6, 4),
      ground('straw', 3, 11, 5, 4), ground('straw', 32, 4, 7, 6), ground('straw', 13, 20, 4, 3),
      // The north is the edge of the hill: nothing tall stands there, so that one sees the city from the great fire.
      ...each('rock', [2, 0], [5, 1], [9, 0], [13, 1], [16, 0], [27, 0], [31, 1], [35, 0], [39, 1]), put('fence', 6, 0, 2, 1), put('fence', 32, 0, 2, 1), put('signpost', 18, 1),
      put('campfire', 21, 10), put('chartTable', 23, 11), ...each('stool', [19, 12], [22, 13], [24, 13], [18, 9]), put('woodpile', 17, 7),
      large('tent', 26, 6), put('chair', 25, 9), put('table', 26, 10), put('banner', 25, 6), put('brazier', 29, 8),
      ...each('ladder', [12, 8], [13, 8], [14, 8]), put('pickaxes', 11, 10), ...each('sacks', [15, 7], [10, 8]), large('tent', 7, 7), large('wagon', 4, 7), ...each('cow', [4, 12], [6, 13], [4, 14]), put('hay', 3, 13), put('waterTrough', 7, 12),
      large('tent', 2, 17), large('tent', 2, 21), large('tent', 8, 23), large('tent', 25, 23), large('tent', 36, 20), large('coveredWagon', 14, 23), large('oxCart', 38, 11), put('cow', 37, 15),
      put('cardTable', 9, 20), put('stool', 11, 20), put('brazier', 8, 21),
      put('campfire', 14, 17), put('campfire', 27, 17), put('spitRoast', 28, 13), ...each('stool', [13, 16], [15, 18], [26, 18], [28, 18]), ...each('weaponRack', [32, 13], [33, 13]), put('woodpile', 12, 14),
      large('marketStall', 30, 18), ...each('crate', [33, 18], [33, 19]), put('lantern', 29, 19), put('suitcases', 35, 22),
      ...[33, 35, 37].map((x) => large('bed', x, 5)), large('bed', 38, 8, 1), put('lantern', 34, 5), put('brazier', 32, 8), put('backpack', 36, 5),
      rough('deepSnow', 0, 25, 7, 2), ...each('pine', [0, 9], [1, 24], [41, 8], [40, 24], [0, 15]),
    ],
    models: [
      { model: 'far-city', x: -9, y: -37, w: 60, h: 14 }, { model: 'spike-tower', x: 21, y: -30, text: '14' },
      { model: 'crowd', x: 0, y: 3, w: 4, h: 3, text: 'clans north' }, { model: 'crowd', x: 38, y: 1, w: 3, h: 3, text: 'clans north' }, { model: 'crowd', x: 7, y: 26, w: 9, h: 2, text: 'clans north', state: 'sit' }, { model: 'crowd', x: 30, y: 25, w: 9, h: 2, text: 'miners north', state: 'sit' },
    ],
  },
  {
    id: 'harborStreets', name: 'Streets between a city gate and a harbor', cols: 44, rows: 28, hero: { x: 21, y: 24 }, monster: { x: 21, y: 3 }, hour: 'dusk', far: 'city',
    strokes: [
      // One wall of houses, and three streets across three streets: there is always a second way.
      ground('wetCobbles', 0, 0, 44, 28), put('sootWall', 1, 1, 34, 26),
      ...cut('wetCobbles', 19, 0, 6, 26), ...cut('wetCobbles', 3, 12, 36, 5), ...cut('cobbles', 3, 4, 3, 21), ...cut('cobbles', 3, 4, 33, 3), ...cut('cobbles', 3, 22, 33, 3),
      // The harbor, and the sea gate in the north of it.
      ...cut('deck', 35, 1, 4, 24), ...cut('blackWater', 39, 1, 5, 24), put('castleWall', 35, 0, 9, 1), ...cut('blackWater', 40, 0, 3, 1), ...each('portcullis', [40, 0], [41, 0], [42, 0]), put('castleWall', 35, 25, 8, 2),
      // The city gate, and the street that is open to the north.
      put('castleWall', 16, 26, 12, 1), ...cut('cobbles', 21, 26, 2, 1), ...each('portcullis', [21, 26], [22, 26]), put('battlement', 19, 0, 6, 1),
      ...fronts(0, 11, 7, 10, 13, 26, 29), ...fronts(2, 17, 7, 10, 13, 26, 29), ...fronts(0, 3, 8, 11, 14, 27, 30), ...fronts(0, 21, 8, 13, 28), ...fronts(2, 25, 10, 30),
      ...cut('flagstones', 2, 14), facing('openDoor', 2, 14, 6),
      facing('streetShrine', 24, 11, 4), put('well', 22, 9), large('marketStall', 28, 12), ...each('barrel', [6, 16], [34, 12], [24, 4]), ...each('crate', [33, 12], [24, 5], [33, 23]), ...each('sacks', [19, 7], [31, 12]), ...each('baskets', [27, 12], [12, 16]),
      ...each('fishingNet', [35, 3], [36, 20], [35, 14]), ...each('bollard', [38, 6], [38, 11], [38, 16], [38, 21]), put('ropes', 37, 6), put('anchor', 36, 24), large('fishingBoat', 40, 13), large('fishingBoat', 41, 19),
      put('handcart', 24, 24), ...each('garbage', [6, 4], [32, 22]), put('cat', 13, 5), put('mopBucket', 3, 12),
    ],
    models: [{ model: 'spike-tower', x: 21, y: -30, text: '14' }, ...models('white-lamp', {}, ...LAMPS), { model: 'sea-chain', x: 40, y: 2, w: 3 }],
  },
  {
    id: 'almshouse', name: 'Almshouse with twelve beds', cols: 26, rows: 20, hero: { x: 4, y: 17 }, monster: { x: 20, y: 9 }, hour: 'dusk', far: 'city',
    strokes: [
      ground('stone', 0, 0, 26, 20), put('castleWall', 0, 0, 26, 20),
      // Two rows of beds; the linen room and the kitchen; the yard with the well; a passage with the back doors.
      ...cut('wood', 1, 1, 17, 7), ...cut('wood', 1, 9, 9, 6), ...cut('flagstones', 11, 9, 7, 6), ...cut('cobbles', 19, 1, 6, 14), ...cut('flagstones', 1, 16, 24, 2), ...cut('flagstones', 21, 18),
      ...door(5, 8), ...door(14, 8), ...door(10, 12), ...door(18, 4), ...door(18, 12), ...door(5, 15), ...door(14, 15), ...door(22, 15),
      ...wayOut(4, 18), ...wayOut(21, 19), ...wayOut(25, 4), ...wayOut(22, 0), ...wayOut(0, 12),
      ...[1, 3, 5, 7, 9, 11].flatMap((x) => [large('bed', x, 1), large('bed', x, 6, 2)]), ...each('candles', [2, 1], [8, 1], [4, 7], [10, 7]), put('wardrobe', 17, 1), put('hearth', 14, 1), large('bench', 15, 7), ground('rug', 13, 3, 3, 2),
      put('table', 3, 11, 3, 1), ...each('sheetChair', [1, 9], [3, 9], [8, 9]), ...each('wardrobe', [2, 9], [7, 9]), ...each('sacks', [6, 11], [2, 14], [3, 14]), put('sheetChair', 9, 14), put('clawBath', 8, 14), put('candles', 1, 14), put('pillowPile', 7, 14),
      put('cauldron', 13, 9), put('woodStove', 12, 9), put('herbRack', 11, 11), put('table', 13, 12, 3, 1), ...each('stool', [12, 12], [14, 13], [16, 12]), ...each('jarShelf', [16, 9], [17, 9]), put('barrel', 11, 14), put('milkCans', 17, 14),
      put('well', 21, 8), put('grate', 21, 9), put('woodpile', 24, 13), put('handcart', 1, 13), put('waterTrough', 23, 8), put('fence', 19, 1), put('mopBucket', 24, 17), put('lantern', 12, 16), put('lantern', 1, 17),
    ],
  },
  {
    id: 'nightQuays', name: 'Three quays by night', cols: 40, rows: 20, hero: { x: 4, y: 2 }, monster: { x: 36, y: 17 }, hour: 'night', far: 'city',
    strokes: [
      ground('blackWater', 0, 0, 40, 20), ground('wetCobbles', 0, 0, 40, 7),
      ...[0, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36].map((x) => large('terraceFront', x, 0)), put('sootWall', 39, 0),
      // A barge and rafts tie the quays together at their far ends, so that there are always two ways.
      ground('deck', 4, 7, 7, 11), ground('deck', 17, 7, 7, 11), ground('deck', 30, 7, 7, 11), ground('deck', 11, 12, 6, 3), ground('deck', 24, 13, 6, 2),
      // Boxes higher than a person, and lower things.
      ...each('plankWall', [7, 10], [8, 10], [7, 14], [6, 14], [20, 10], [21, 10], [20, 14], [21, 14], [33, 10], [34, 10], [33, 14], [32, 14], [12, 4], [13, 4], [26, 4], [27, 4]), put('bell', 20, 4),
      ...each('crate', [5, 9], [9, 15], [19, 11], [20, 11], [18, 14], [34, 11], [31, 16], [14, 4], [28, 4], [17, 1]), ...each('kegs', [4, 15], [22, 15], [35, 10], [25, 4], [9, 1]), ...each('fish', [6, 7], [21, 7], [32, 7], [29, 1]),
      ...each('bollard', [4, 7], [4, 11], [4, 17], [7, 17], [20, 7], [33, 7], [21, 17], [33, 17], [15, 14], [26, 13]), ...each('ropes', [9, 17], [18, 17], [35, 11], [6, 12], [16, 12]), ...each('fishingNet', [11, 1], [32, 1]), put('anchor', 38, 3), put('capstan', 1, 5),
      large('crane', 36, 1), ...([[1, 8], [13, 7], [27, 7], [38, 9]] as const).map(([x, y]) => large('fishingBoat', x, y)), facing('rowboat', 20, 18, 2), put('rowboat', 12, 16),
    ],
    models: [...models('white-lamp', {}, ...QUAY_LAMPS), { model: 'sea-chain', x: 9, y: 19, w: 22 }, { model: 'spike-tower', x: 20, y: -30, text: '22' }],
  },
  {
    id: 'burntQuarter', name: 'Burnt quarter of a city', cols: 46, rows: 32, hero: { x: 10, y: 29 }, monster: { x: 12, y: 8 }, hour: 'night', far: 'city',
    strokes: [
      ...ofLetters([
        ',,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,',
        ',,,ccccccmmmmmmccccc,,,,,,,,,hhhhhhhhhhhhhhh,,',
        ',,,cKKKKffffffffKKKKc,,,,,,,,hiiiiiiiiiiiiih,,',
        ',,,cfffffffffffBffffc,,,,,,,,hiiiiiiiiiiiiih,,',
        ',,,cBfffffffffffffffc,,,,,t,,hiiiiiiiiiiiiih,,',
        ',,,cffffffffffffffffc,,,,,,,,hiiiiiiiiiiiiih,,',
        ',,,cfPffffffffffffPfc,,,,,,,,hiiiiiiiiiiiiih,,',
        ',,,cKfffffffffffffffc,t,,,,,,hiiiiiiiiiiiiih,,',
        ',,,cKffffffffffffffrm,,,,,,,,hiiiiiiiiiiiiih,,',
        ',,,cfPffffffffffffPrm,,,,,,,,hiiiiiiiiiiiiih,,',
        ',,,cffffffffffffffrfm,,,,,,,,hiiiiiiiiiiiiih,,',
        ',,,cfrffffffffffffffc,,,,,,,,hhhhhhiihhhhhhh,,',
        ',,,cBfffffffffffffffc,,,,,,,,,,,,,hiih,,,,,,,,',
        ',,,ccccccccffcccccccc,,,,,,,,,,,,,WddW,,,,,,,,',
        ',,,,,,,,,,cffc,,,,,,,,,,,,,,,,,,,,#dd#,,,,,,,,',
        ',,,nn#nn%n#ff#nntnn#nn%nnon#nntnn##uu#non#,,,,',
        ',,,n.........._..........................n,,,,',
        ',,,n.................._..................n,,,,',
        ',,,t.._........................_.........#non#',
        ',,,nn%nno...,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,n',
        ',,,,,,,,n...,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,n',
        ',,,,,,,,#...,,,,,,,,,,:,,,,,,,t,,,,,,,:,,,,,,t',
        ',,,,,,,,n...,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,t,n',
        ',,,,,,,,n...,,,,,,,,,,,,,,,,:,,,,,,,,,t,,,,,,n',
        ',,t,,,,,t...,,:,,,,,,,,,,,,,,,##,,,,,,,,,,,,,#',
        ',,,,,,,,n...,,,,,,,,,,,,,t,,,,,,,,,,,,,,,,,,,n',
        ',,,,,,,,n...,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,n',
        ',,,,,,,,#...,n,,,,,,,,,:,,,,,,,,,,,,,,,,,,,,,%',
        ',,,,,,,,n...,,,,:,,,,,,,,,,,,:,,,,,,,,,,,:,,,n',
        ',t,,,,,,n...,,t,,,,,,#,,##,,,,,,,,,,nn,,,,,,,n',
        ',,,,,,,,%...,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,o',
        ',,,,,,,,n...n#nntnn#nn%nnon#nntnn#nn%nnon#nntn',
      ], BURNT),
      ...soot([3, 15, 39, 1], [8, 19, 1, 13], [12, 31, 34, 1], [3, 1, 18, 1], [41, 15, 5, 17], [30, 24, 2, 1], [21, 29, 5, 1]),
      // A hall without a roof: two rounds of chairs, so that who sits there sees the middle.
      ...CIRCLE.map(([x, y, turn]) => facing('chair', x, y, turn)), put('lectern', 13, 7), ...each('candleHeap', [11, 7], [6, 4], [17, 12]), ...each('books', [7, 3], [14, 2], [5, 12], [17, 3]), put('armchair', 19, 11),
      // The cellar, with supper on the stove.
      ground('rug', 33, 5, 7, 5), put('woodStove', 30, 2), put('cornPot', 31, 2), put('table', 41, 9), facing('chair', 40, 9, 2), put('armchair', 42, 3), put('candles', 42, 9), put('shelf', 30, 6), put('crystalSpires', 36, 2, 2, 2),
    ],
    models: [{ model: 'spike-tower', x: 22, y: -28, text: '22' }, ...HOUSES.map(([x, y], i): Modeled => ({ model: 'ghost-house', x, y, w: 4, h: 3, text: String((i % 3) + 1), state: 'faint' })), { model: 'big-crystal', x: 36, y: 2, w: 2, h: 2, color: '#8a9098', state: 'clear' }],
  },
  {
    id: 'churchSquare', name: 'Great church and the square before it', cols: 40, rows: 34, hero: { x: 20, y: 30 }, monster: { x: 20, y: 5 }, hour: 'day', far: 'city',
    strokes: [
      ground('cobbles', 0, 0, 40, 34), ground('flagstones', 16, 20, 8, 14), put('castleWall', 1, 0, 38, 15),
      // The nave; the side chapel in the west, a stair down and a stair up, and the small door beside the front.
      ...cut('marble', 8, 1, 24, 13), ...cut('flagstones', 2, 5, 4, 5), ...cut('flagstones', 6, 7, 2, 1), put('doorway', 7, 7),
      ...cut('flagstones', 6, 2, 2, 2), ...each('stairs', [7, 2], [7, 3]), ...cut('flagstones', 32, 2, 2, 2), ...each('stairs', [32, 2], [32, 3]), ...cut('flagstones', 30, 14, 2, 1), ...each('openDoor', [30, 14], [31, 14]),
      ground('carpet', 18, 4, 4, 10), put('altar', 19, 3, 2, 1), ...each('candelabra', [17, 3], [22, 3]), ...each('incense', [15, 3], [24, 3]), facing('openChest', 19, 1, 0), put('treasureHeap', 21, 1), put('lectern', 17, 1), put('statue', 14, 1), put('statue', 25, 1),
      ...each('ropes', [9, 1], [10, 1], [11, 1]), large('organ', 27, 1), ...each('musicStand', [27, 3], [29, 3]),
      ...[6, 8, 10].flatMap((y) => [12, 14, 24, 26].map((x) => large('pew', x, y))), ...each('pillar', [11, 5], [11, 12], [28, 5], [28, 12]), ...each('candles', [16, 12], [23, 12]), ...each('armor', ...SUITS),
      large('bench', 3, 5), put('streetShrine', 2, 5), ...each('candleHeap', [5, 5], [5, 9]), put('stool', 2, 9),
      // The square, and the front of the church.
      put('castleWall', 12, 15, 16, 2),
      large('marketStall', 5, 21), large('marketStall', 32, 21), put('fountain', 13, 25), ...each('candleHeap', [9, 20], [10, 20], [29, 20]), ...each('banner', [11, 21], [28, 21]), ...each('barrel', [8, 21], [35, 21]),
      ...each('lampPost', [15, 30], [24, 30]), put('streetShrine', 9, 31),
    ],
    models: [{ model: 'church-front', x: 12, y: 15, w: 16, h: 5, state: 'day figures' }, { model: 'spike-tower', x: 34, y: -26, text: '28' }, { model: 'crowd', x: 2, y: 25, w: 6, h: 4, text: 'pilgrims north' }, { model: 'crowd', x: 32, y: 25, w: 6, h: 4, text: 'pilgrims north' }],
  },
  {
    id: 'domeRoof', name: 'Gallery in a dome, and its roof', cols: 46, rows: 22, hero: { x: 3, y: 10 }, monster: { x: 40, y: 10 }, hour: 'night', far: 'below',
    // Where no floor is drawn there is only air.
    strokes: [
      { do: 'height', rect: { x: 6, y: 7, w: 7, h: 8 }, feet: -20 },
      ground('marble', 0, 1, 19, 6), ground('marble', 0, 15, 19, 6), ground('marble', 0, 7, 6, 8), ground('marble', 13, 7, 6, 8),
      put('castleWall', 0, 0, 19, 3), put('castleWall', 0, 19, 19, 3), put('castleWall', 0, 3, 2, 16), put('castleWall', 17, 3, 2, 16),
      put('railing', 5, 6, 9, 1), put('railing', 5, 15, 9, 1), put('railing', 5, 7, 1, 8), put('railing', 13, 7, 1, 8), ...each('pillar', [2, 3], [16, 3], [2, 18], [16, 18]), ...ARCHES,
      ...cut('flagstones', 0, 10, 2, 2), ...each('doorway', [1, 10], [1, 11]), ...cut('flagstones', 17, 10, 2, 2), ...each('doorway', [17, 10], [17, 11]),
      // The stair outside, along the wall of the dome.
      ground('stone', 19, 7, 12, 6), put('castleWall', 19, 7, 11, 2), ...cut('stone', 23, 8, 3, 1), ...[21, 23, 25, 27].map((x) => large('wideStairs', x, 10)), ...each('ropes', [20, 12], [24, 12], [28, 12]),
      ...ROOF.map(([x, y]) => ground('flagstones', x, y)), ...RAILING.flatMap(([x, y]) => [ground('stone', x, y), put('railing', x, y)]),
      ...cut('flagstones', 30, 10, 2, 2), ...each('pillar', [35, 8], [40, 8], [35, 13], [40, 13]),
    ],
    models: [{ model: 'great-lamp', x: 37, y: 10, w: 2, h: 2, state: 'lit' }, { model: 'swinging-bells', x: 23, y: 8, w: 3 }, { model: 'spike-tower', x: 26, y: -26, text: '28' }],
  },
  {
    id: 'ringCrypts', name: 'Crypts in four rings, and a drain', cols: 42, rows: 28, hero: { x: 2, y: 4 }, monster: { x: 19, y: 14 }, hour: 'dark',
    strokes: [
      ground('stone', 0, 0, 42, 28), put('caveWall', 0, 0, 42, 28), put('castleWall', 0, 0, 42, 10), put('castleWall', 0, 0, 15, 18), put('wall', 0, 17, 15, 11),
      // The drain.
      ...cut('flagstones', 1, 18, 13, 9), ...cut('sewage', 1, 22, 14, 2), put('bars', 14, 22, 1, 2), ground('flagstones', 7, 22, 2, 2), ground('water', 1, 18, 2, 2), put('ladder', 3, 18), facing('drainPipe', 13, 19, 6), facing('drainPipe', 1, 25, 2), ...each('grate', [10, 20], [5, 25]),
      ...each('slime', [4, 24], [11, 24], [9, 21]), put('bones', 2, 24), ...each('barrel', [13, 26], [12, 26]), put('lantern', 5, 18), ...cut('flagstones', 7, 17, 2, 1), ...each('portcullis', [7, 17], [8, 17]),
      // The first ring: marble, candles, and names that one can still read.
      ...cut('marble', 1, 1, 13, 16), large('wideStairs', 1, 1), ...coffins(3, 6, 9, 12), ...coffins(11, 6, 9, 12), ...each('candles', [4, 5], [4, 14], [10, 5], [10, 14]), ...each('pillar', [6, 4], [9, 4]), facing('statue', 13, 1, 4), facing('statue', 13, 8, 6), facing('statue', 13, 15, 6), facing('statue', 1, 8, 2), facing('statue', 1, 15, 2), ...each('flowers', [2, 5], [12, 11]),
      // The second: flagstones, with coffins that stand along both walls.
      ...cut('flagstones', 15, 1, 26, 8), ...cut('flagstones', 14, 4, 1, 2), ...[17, 20, 23, 26, 29, 32, 35, 38].map((x) => facing('standingCoffin', x, 1, 4)), ...[17, 23, 29, 35].map((x) => facing('standingCoffin', x, 8, 0)),
      ...each('candles', [18, 1], [21, 8]), facing('cobwebs', 40, 1, 4), ...each('urn', [15, 1], [15, 8], [40, 4]),
      // The third: bare stone, and no lamp burns.
      ...cut('stone', 25, 10, 16, 17), ...cut('stone', 33, 9, 2, 1), ...coffins(27, 11, 14, 17, 20), ...coffins(38, 11, 14, 17, 20), ...each('pillar', [31, 14], [35, 14], [31, 20], [35, 20]), ...each('bones', [30, 12], [37, 17], [29, 24]), ...each('urn', [25, 10], [40, 26], [40, 10]), facing('cobwebs', 40, 25, 4), rough('rubble', 26, 25, 3, 1), rough('rubble', 36, 24, 2, 2),
      ...soot([25, 10, 16, 17]),
      // The fourth: a hole in the rock, with water in the cracks. A door ends it.
      ...cut('cave', 16, 12, 7, 15), ...cut('cave', 15, 14, 9, 11), put('caveWall', 15, 21, 1, 4), ...cut('cave', 24, 20, 1, 2), ground('blackWater', 16, 18, 3, 1), ground('blackWater', 18, 19, 3, 1), ground('blackWater', 20, 24, 1, 3), ground('blackWater', 16, 23, 3, 1), ...each('bones', [16, 25], [15, 16], [22, 26]), rough('rubble', 21, 24, 2, 1), ...each('tombstone', [15, 20], [16, 21]), put('candles', 22, 13), put('bedroll', 22, 16),
      ...cut('stone', 19, 10), put('stairs', 19, 10), ...cut('stone', 19, 11), put('lockedDoor', 19, 11),
    ],
    models: [{ model: 'talking-door', x: 19, y: 11 }],
  },
  {
    id: 'roundCells', name: 'Round room with eleven cells', cols: 36, rows: 26, hero: { x: 11, y: 22 }, monster: { x: 28, y: 14 }, hour: 'dark',
    strokes: [
      ground('stone', 0, 0, 36, 26), put('castleWall', 0, 0, 36, 26),
      ...where(36, 26, (x, y) => fromChair(x, y) < 9.7).flatMap(([x, y]) => cut('tiles', x, y)), ...where(36, 26, (x, y) => fromChair(x, y) >= 2 && fromChair(x, y) < 3).map(([x, y]) => ground('marble', x, y)),
      // One chair, a drain, and eight lamps by the wall.
      put('grate', 11, 14), ...each('candles', [9, 13], [13, 13]), ...each('lantern', [2, 11], [2, 15], [20, 16], [3, 8], [19, 8], [6, 21], [16, 21], [11, 4]), ...each('desk', [8, 4], [9, 4]), put('jarShelf', 14, 4), facing('bigLever', 20, 12, 6),
      ...cut('stone', 11, 23), put('stairs', 11, 23),
      // The passage, with straw and bars on both sides.
      ...cut('stone', 19, 7, 9, 2), ...cut('stone', 28, 6, 2, 18), ...WEST!.flatMap((y) => [...cut('straw', 23, y, 4, 2), put('bars', 27, y, 1, 2), put('portcullis', 27, y), put('bedroll', 23, y)]), ...EAST!.flatMap((y) => [...cut('straw', 31, y, 4, 2), put('bars', 30, y, 1, 2), put('portcullis', 30, y), put('bedroll', 34, y)]),
      ...each('mopBucket', [23, 11], [34, 8], [34, 17], [23, 20]), ...each('torch', [29, 23], [29, 6]), put('stool', 28, 23), put('bones', 32, 23),
      // One cell is clean: a bed, books, and a chair for a visitor.
      ...cut('flagstones', 23, 1, 12, 4), ...cut('stone', 28, 5), put('openDoor', 28, 5), ground('rug', 27, 2, 4, 2), large('bed', 34, 1), put('shelf', 23, 1, 4, 1), put('books', 23, 3), put('armchair', 28, 2), put('chair', 30, 2), put('table', 29, 1), ...each('candles', [33, 1], [25, 4]), put('stool', 24, 4),
    ],
    models: [{ model: 'strap-chair', x: 11, y: 13 }],
  },
  {
    id: 'towerCauseway', name: 'Causeway to an iron tower', cols: 40, rows: 22, hero: { x: 19, y: 20 }, monster: { x: 19, y: 6 }, hour: 'dusk', far: 'lake',
    strokes: [
      ground('blackWater', 0, 0, 40, 22), ground('dirt', 0, 18, 40, 4), rough('mud', 14, 18, 2, 1),
      // Before the door a floor of stone, and the way to it: six squares wide, over the water.
      ground('flagstones', 10, 4, 20, 8), ground('flagstones', 17, 12, 6, 10),
      // The wall of the tower is a piece of a circle, so its squares are fewer toward the front.
      ground('metalFloor', 13, 0, 14, 4), ...([[14, 12], [15, 10], [18, 4]] as const).flatMap(([x, w], y) => [put('castleWall', x, y, w, 1), paint(IRON, x, y, w, 1)]),
      ...each('brazier', [17, 5], [22, 5], [11, 10], [28, 10]), ...each('banner', [15, 4], [24, 4]), ...each('spikes', [13, 11], [14, 11], [25, 11], [26, 11]), rough('rubble', 10, 4, 3, 1), rough('rubble', 28, 7, 2, 2), rough('rubble', 15, 18, 2, 1),
      ground('gravel', 0, 18, 14, 4), ground('gravel', 26, 18, 14, 4), large('wagon', 23, 19, 1), ...each('barrel', [15, 20], [10, 11], [29, 11]), ...each('crate', [24, 18], [14, 21], [24, 21], [25, 21]), ...each('brazier', [16, 21], [25, 18]),
    ],
    models: [{ model: 'tower-foot', x: 13, y: 0, w: 14, h: 4 }, { model: 'crowd', x: 0, y: 19, w: 14, h: 2, text: 'clans' }, { model: 'crowd', x: 26, y: 19, w: 14, h: 2, text: 'soldiers' }],
  },
  {
    id: 'ironStair', name: 'Three floors in an iron tower', cols: 46, rows: 24, hero: { x: 2, y: 17 }, monster: { x: 38, y: 11 }, hour: 'dark',
    strokes: [
      ground('metalFloor', 0, 0, 46, 24), put('castleWall', 0, 0, 46, 24),
      ...cut('metalFloor', 1, 5, 12, 16), ...cut('metalFloor', 13, 12, 4, 2), ...cut('metalFloor', 17, 5, 13, 16), ...cut('metalFloor', 30, 12, 3, 2), ...cut('metalFloor', 33, 5, 12, 16),
      ...cut('metalFloor', 42, 4, 2, 1), ...each('lockedDoor', [42, 4], [43, 4]), ...cut('metalFloor', 0, 17, 1, 2), ...each('lockedDoor', [0, 17], [0, 18]), ...[14, 15, 31].flatMap((x) => [facing('stairs', x, 12, 2), facing('stairs', x, 13, 2)]),
      ...soot([0, 0, 46, 24]),
      ...each('shipLantern', [1, 6], [12, 7], [2, 13], [12, 19]), rough('rubble', 11, 19, 2, 2), rough('rubble', 1, 20, 3, 1), put('candleHeap', 6, 6), ...each('pillar', [10, 8], [10, 17]),
      ...each('shipLantern', [17, 7], [29, 7], [17, 18], [29, 18]), ...each('pillar', [20, 9], [20, 16], [26, 9], [26, 16]), ...each('banner', [28, 5], [17, 5]),
      ...each('shipLantern', [33, 7], [33, 18], [41, 19], [44, 13]), ...each('pillar', [41, 5], [44, 5]), put('stool', 34, 19), facing('candelabra', 39, 6, 4),
    ],
    models: [
      { model: 'script-wall', x: 5, y: 5, w: 7, mount: 'wall', state: 'old' }, { model: 'script-wall', x: 22, y: 5, w: 3, mount: 'wall', state: 'fresh' }, { model: 'script-wall', x: 36, y: 5, w: 4, mount: 'wall', state: 'space' },
      ...([[2, 'walls'], [19, 'ships'], [26, 'wings'], [34, 'steps']] as const).map(([x, text]): Modeled => ({ model: 'slit-view', x, y: 5, mount: 'wall', text })),
    ],
  },
  {
    id: 'crownHall', name: 'Round hall on the top of a tower', cols: 28, rows: 28, hero: { x: 9, y: 23 }, monster: { x: 13, y: 14 }, hour: 'day', far: 'below',
    strokes: [
      ground('metalFloor', 0, 0, 28, 28), ...each('battlement', ...RIM), ...soot([0, 0, 28, 28]),
      large('wideStairs', 13, 10), paint({ primary: 'black' }, 13, 10, 2, 2), put('desk', 12, 13, 3, 1), put('candles', 11, 13), ...each('books', [15, 13], [16, 12], [10, 12]),
    ],
    models: [{ model: 'core-cage', x: 10, y: 2, w: 8, h: 8, state: 'blue gold clear' }, ...models('ward-post', {}, [2, 13], [25, 13], [17, 25]), { model: 'iron-crack', x: 14, y: 10, text: '0.6', state: 'eyes' }],
  },
  {
    id: 'whiteLand', name: 'Nothing but white', cols: 30, rows: 30, hero: { x: 15, y: 19 }, monster: { x: 15, y: 12 }, hour: 'day', far: 'none',
    strokes: [ground('snow', 0, 0, 30, 30)],
    models: [{ model: 'white-threads', x: 0, y: 0, w: 30, h: 30, text: 'a 8,12; b 4,20 thick; c 12,9 lying; d 18,10 bright; e 22,8 slack; f 24,20', state: 'grown-2' }],
  },
  {
    id: 'smallHarbor', name: 'Small harbor with one pier', cols: 24, rows: 20, hero: { x: 12, y: 15 }, monster: { x: 12, y: 7 }, hour: 'day', far: 'lake',
    strokes: [
      ground('blackWater', 0, 0, 24, 14), ground('wetCobbles', 0, 14, 24, 6), ground('deck', 11, 6, 3, 8),
      ...each('bollard', [11, 6], [13, 6], [4, 14], [20, 14]), ...each('ropes', [13, 9], [5, 15]), ...each('fishingNet', [18, 15], [7, 16]), ...each('crate', [2, 16], [2, 17], [21, 17]), put('barrel', 3, 17), large('fishingBoat', 16, 8),
    ],
    models: [{ model: 'sky-hole', x: 4, y: 0, w: 16, text: '15' }],
  },
];
