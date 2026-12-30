/**
 * Eleven whole places of a mountain land in winter: a hall with its smithy, a mine and the cavern under it, a dark wood, a
 * stair of black glass, a tower on wheels, a castle by a lake with its cells, and the road north. Ordinary scenery, as in
 * readyPlaces.ts. Under a model that is solid stands something plain of its size, which the model hides;
 * the wheel, the crowds and what is flat are only added.
 */
import type { Colors } from './colors.js';
import type { Modeled } from './models.js';
import type { ReadyPlace } from './readyPlaces.js';
import type { Ground, SceneryChange, Thing } from './scenery.js';
import { each, facing, ground, large, ofLetters, paint, put, rough, type Letters } from './strokes.js';

/** Cut out of the rock or the wall, with this floor. */
const cut = (floor: Ground, x: number, y: number, w = 1, h = 1): SceneryChange[] => [{ do: 'erase', rect: { x, y, w, h } }, ground(floor, x, y, w, h)];
const way = (thing: Thing, ...cells: [number, number][]) => cells.flatMap(([x, y]) => [...cut('flagstones', x, y), put(thing, x, y)]);
const trees = (...cells: [number, number][]) => cells.map(([x, y]) => large('giantTree', x, y));
const painted = (thing: Thing, colors: Colors, x: number, y: number, w = 1, h = 1) => [put(thing, x, y, w, h), paint(colors, x, y, w, h)];
/** A hearth and its coals between two blocks of stone: what stands under a forge of 3 by 2. */
const forge = (x: number, y: number) => [put('battlement', x, y, 1, 2), put('battlement', x + 2, y, 1, 2), facing('hearth', x + 1, y, 4), put('campfire', x + 1, y + 1)];

const [PALE, GOLD, BLACK, EMBER, BLOOD]: Colors[] = [{ primary: 'white', secondary: 'yellow' }, { primary: 'tan', secondary: 'yellow' }, { primary: 'black', secondary: 'grey' }, { primary: 'orange', secondary: 'red' }, { primary: 'red', secondary: 'black' }];

const ROCK: Letters = {
  '#': { ground: 'cave', thing: 'caveWall' }, '.': { ground: 'cave' }, ':': { ground: 'cave', rough: 'rubble' }, ',': { ground: 'cave', rough: 'shallows' }, '~': { ground: 'blackWater' }, _: { ground: 'gravel' }, '=': { ground: 'wood' },
  i: { ground: 'cave', thing: 'mineProp' }, l: { ground: 'cave', thing: 'lantern' }, o: { ground: 'cave', thing: 'ore' }, c: { ground: 'cave', thing: 'crystals' }, C: { ground: 'cave', thing: 'crystalSpires' }, s: { ground: 'cave', thing: 'stalagmites' },
  b: { ground: 'cave', thing: 'boulder' }, x: { ground: 'cave', thing: 'bones' }, p: { ground: 'cave', thing: 'pickaxes' }, u: { ground: 'cave', thing: 'stairs' },
};
const VOLCANO: Letters = { '#': { ground: 'stone', thing: 'caveWall' }, '.': { ground: 'stone' }, '%': { ground: 'stone', thing: 'stairs' }, L: { ground: 'lava' }, '~': { ground: 'blackWater' }, v: { ground: 'stone', thing: 'steamVent' }, K: { ground: 'stone', thing: 'rockSpire' }, D: { ground: 'stone', thing: 'openDoor' } };

/** Twelve racks of lamps in two rows. */
const RACKS = [4, 7, 10, 13, 16, 19].flatMap((y) => [33, 37].map((x) => ({ x, y })));
/** Statues on the two landings of the stair, all with their face to it. */
const STATUES: [number, number][] = [[7, 11], [20, 11], [10, 12], [17, 12], [7, 13], [20, 13], [7, 19], [10, 19], [17, 19], [20, 19], [7, 21], [17, 21], [20, 21]];

export const MOUNTAIN_PLACES: readonly ReadyPlace[] = [
  {
    id: 'mountainHall', name: 'Hall in a mountain, with a smithy and a stream', cols: 46, rows: 34, hero: { x: 22, y: 30 }, monster: { x: 21, y: 9 }, hour: 'dusk',
    strokes: [
      ground('cave', 0, 0, 46, 34), put('caveWall', 0, 0, 46, 34),
      // The hall, with a gallery of wood along its west side, and a store of arms behind a door.
      ...cut('flagstones', 10, 1, 22, 11), ground('wood', 10, 2, 3, 9), ...cut('stone', 33, 2, 6, 6), ...way('doorway', [32, 5], [20, 12], [21, 12]),
      // The yard behind the north gate, and a small mine.
      ...cut('cobbles', 40, 1, 5, 11), ...cut('cobbles', 41, 12, 3, 1), ...cut('cave', 2, 4, 7, 8), ...cut('cave', 5, 12),
      // The street, the stream with its three bridges, and the south bank.
      ...cut('cobbles', 1, 13, 44, 7), ...cut('water', 1, 20, 44, 2), ...cut('cobbles', 1, 22, 44, 4), ...[9, 21, 35].map((x) => ground('stone', x, 20, 3, 2)),
      // A coal cellar, a room of beds, the way to the south gate, an office, a bedroom.
      ...cut('dirt', 1, 27, 8, 6), ...cut('wood', 11, 27, 8, 6), ...cut('cobbles', 21, 26, 4, 8), ...cut('parquet', 27, 27, 7, 6), ...cut('wood', 36, 27, 9, 6), ...way('doorway', [4, 26], [14, 26], [30, 26], [40, 26]),
      ...cut('cobbles', 41, 0, 2, 1), ...each('openDoor', [41, 0], [42, 0]), ...cut('cobbles', 45, 4, 1, 2), ...cut('cobbles', 45, 8, 1, 2), ...each('openDoor', [22, 32], [23, 32]), ...each('caveWall', [21, 32], [24, 32]), ground('snow', 21, 33, 4, 1), ...cut('cave', 45, 14, 1, 2), ...cut('cave', 45, 17, 1, 2),
      ...painted('throne', { primary: 'grey', secondary: 'black' }, 21, 1), ...each('banner', [18, 1], [24, 1]), facing('hearth', 28, 1, 4), ...each('pillar', [16, 4], [26, 4], [16, 9], [26, 9]), ...each('brazier', [18, 3], [24, 3], [14, 11], [29, 11]),
      put('fence', 13, 2, 1, 7), put('desk', 29, 7), put('stool', 30, 7), put('shelf', 31, 9, 1, 2), large('bench', 27, 3), put('stool', 24, 10),
      ...each('weaponRack', [34, 2], [36, 2], [12, 13]), ...each('armor', [33, 7], [38, 7]), put('chest', 38, 3), put('torch', 33, 2),
      ...each('brazier', [40, 1], [44, 1]), put('signpost', 44, 7), ...each('sacks', [40, 10], [40, 11]), put('sled', 44, 11),
      ...each('ore', [2, 4], [4, 4], [8, 6], [2, 9]), put('crystals', 6, 4), large('bench', 3, 7), put('lantern', 8, 10), ...each('mineProp', [2, 11], [8, 4], [44, 16], [44, 19]),
      // The smithy: two forges and two anvils on the street, two more anvils in the hall.
      ...forge(2, 13), ...forge(8, 13), ...each('stump', [3, 16], [9, 16], [15, 6], [27, 6]), put('waterTrough', 6, 13), put('barrel', 1, 18), put('pickaxes', 13, 13),
      large('marketStall', 26, 13), ...each('crate', [29, 13], [30, 13]), ...each('lantern', [16, 13], [33, 13], [39, 13], [13, 25], [26, 25], [38, 25]), put('rails', 36, 17, 9, 1), put('mineCart', 37, 17), put('mineWinch', 44, 13), put('ropes', 43, 13), put('kegs', 18, 13), put('table', 33, 18, 3, 1), ...each('stool', [33, 19], [35, 19], [32, 18]),
      ...each('sacks', [1, 27], [2, 27], [1, 28], [8, 27], [8, 32]), put('candles', 4, 32), ...each('garbage', [7, 32], [1, 32]), put('stool', 3, 31),
      ...[11, 13, 16, 18].map((x) => large('bed', x, 31)), ...[11, 18].map((x) => large('bed', x, 27)), facing('hearth', 16, 27, 4), put('roundTable', 14, 29), ...each('stool', [13, 29], [15, 29]),
      ground('carpet', 28, 29, 5, 3), put('desk', 29, 30, 3, 1), put('shelf', 27, 27, 2, 1), put('candelabra', 33, 27), put('armchair', 30, 28), put('books', 33, 32),
      large('bed', 36, 31), large('bed', 44, 31), put('armchair', 39, 31), put('candles', 36, 27), put('wardrobe', 44, 27), ground('rug', 39, 29, 3, 3),
    ],
    models: [{ model: 'forge', x: 2, y: 13, w: 3, h: 2 }, { model: 'forge', x: 8, y: 13, w: 3, h: 2 }, { model: 'light-wheel', x: 15, y: 20, w: 3, h: 2 }, ...([[3, 16], [9, 16], [15, 6], [27, 6]] as const).map(([x, y]): Modeled => ({ model: 'anvil', x, y }))],
  },
  {
    id: 'floodedMine', name: 'Flooded gallery of a mine', cols: 40, rows: 28, hero: { x: 3, y: 5 }, monster: { x: 28, y: 6 }, hour: 'dark',
    strokes: [
      ...ofLetters([
        '########################################',
        '#.....i.b==============...............##',
        '#p......###############..l.l.l.l.l.l..##',
        '#.........,,,,,,,,,,,##...............##',
        '#.........,,,~~,,,,,,.....l.l.l.l.l...##',
        '#.........,,,~~,,,,,,.................##',
        '#.........,,,,,,,,,,,.................##',
        '#.......##,,,,,,~~,,,##...............##',
        '#oo....i##,,,,,,~~,,,##...l.l.l.l.l.x.##',
        '##########,,,,,,,,,,,##...............##',
        '##########,,,,,,,,,,,##..l.l.l.l.l.l..##',
        '#######################...............##',
        '#################################i.i####',
        '#################################...####',
        '#################################...####',
        '###........###.c......c...C..........c##',
        '###.........##............C...........##',
        '##..s.....................:...........##',
        '##........................:.....x.....##',
        '##......::..##............C..........c##',
        '##......::s.##c.c.........C..c......c###',
        '##..........############################',
        '##....:::...############################',
        '##....:::...############################',
        '##..........############################',
        '##.........#############################',
        '##.uu.....##############################',
        '########################################',
      ], ROCK),
      ...each('ropes', [1, 7], [5, 8], [7, 25]), put('mineWinch', 5, 25), put('rails', 2, 4, 5, 1), put('mineCart', 4, 1), ...each('slime', [12, 8], [18, 4], [15, 3]), paint(GOLD!, 14, 14, 26, 7),
    ],
    // A bridge of light over the deepest part of the water.
    models: [{ model: 'light-planks', x: 12, y: 4, w: 4, h: 2, state: 'laid' }],
  },
  {
    id: 'crystalCavern', name: 'Cavern with a crystal as large as a house', cols: 30, rows: 26, hero: { x: 14, y: 21 }, monster: { x: 14, y: 11 }, hour: 'dusk',
    strokes: [
      ...ofLetters([
        '##############################',
        '#######................#######',
        '#####....................#####',
        '####......................####',
        '###........................###',
        '##..........................##',
        '##..........................##',
        '##..........................##',
        '##..........................##',
        '##..........................##',
        '###........................###',
        '###........................###',
        '##..........................##',
        '##.........................###',
        '####......................####',
        '#####....................#####',
        '#############____#############',
        '#############____#############',
        '########..............########',
        '######..................######',
        '#####....................#####',
        '#####u...................#####',
        '#####u...................#####',
        '######..................######',
        '#######..............#########',
        '##############################',
      ], ROCK),
      put('crystalSpires', 13, 4, 4, 4), rough('rubble', 11, 3, 8, 1), rough('rubble', 12, 8, 6, 1),
      ...each('crystalSpires', [5, 3], [23, 3], [3, 10], [25, 11], [7, 15], [21, 15], [6, 20], [23, 19]), ...each('crystals', [8, 2], [20, 2], [2, 8], [26, 8], [5, 14], [24, 13], [16, 24], [12, 23]), paint(GOLD!, 0, 0, 30, 26),
      put('mineWinch', 24, 20), ...each('grate', [23, 21], [23, 22]), put('ropes', 22, 23),
    ],
    models: [{ model: 'big-crystal', x: 13, y: 4, w: 4, h: 4, color: '#c49a62' }],
  },
  {
    id: 'darkWood', name: 'Edge of a dark wood, with a felled glade', cols: 40, rows: 20, hero: { x: 2, y: 11 }, monster: { x: 29, y: 11 }, hour: 'dusk', far: 'wood',
    strokes: [
      ground('moss', 0, 0, 40, 20), ground('dirt', 0, 10, 9, 3), ground('dirt', 24, 3, 15, 17), ground('moss', 24, 18, 5, 2), ground('dirt', 38, 9, 2, 4), ground('straw', 30, 10, 6, 4),
      ...trees(...Array.from({ length: 13 }, (_, i): [number, number] => [i * 3, 0])), ...each('tree', [39, 0], [39, 1], [39, 2]),
      ...trees([3, 3], [11, 4], [17, 4], [21, 3], [21, 6], [6, 15], [12, 13], [17, 14], [21, 13], [21, 16]), ...each('pine', [21, 19], [22, 19], [23, 19], [15, 4], [8, 5], [1, 5], [9, 15], [0, 17], [15, 18], [19, 12], [39, 5], [39, 7], [39, 14], [39, 17]),
      ...each('bush', [0, 6], [9, 8], [20, 3], [10, 18], [16, 13]), ...each('rock', [7, 13], [18, 9], [13, 11]), rough('roots', 7, 7, 4, 2), rough('roots', 14, 8, 3, 3), rough('roots', 14, 16, 3, 2), rough('undergrowth', 8, 16, 3, 3),
      // What the woodcutters have made of it.
      ...each('stump', [26, 5], [29, 4], [33, 7], [37, 5], [25, 15], [31, 17], [37, 17]), ...each('log', [27, 6], [34, 4], [36, 8], [26, 17]), ...each('woodpile', [35, 6], [32, 18], [38, 15]), ...each('kegs', [28, 16], [29, 17], [30, 16]), ...each('barrel', [28, 17], [27, 15]),
      large('wagon', 34, 14), large('tent', 30, 3), put('horse', 35, 10), ...each('festivalFire', [33, 11], [26, 7], [36, 12]), ...each('campfire', [27, 11], [31, 7], [32, 15]),
    ],
  },
  {
    id: 'woodRing', name: 'Ring of stones in a dark wood', cols: 46, rows: 34, hero: { x: 23, y: 30 }, monster: { x: 23, y: 24 }, hour: 'night', far: 'wood',
    strokes: [
      ground('moss', 0, 0, 46, 34), ground('grass', 19, 23, 10, 9), ground('dirt', 22, 30, 3, 4), ground('cave', 15, 1, 15, 8), ground('dirt', 21, 9, 3, 3),
      // A row of trees from side to side, with one gap in it, between hanging vines.
      ...trees(...Array.from({ length: 15 }, (_, i): [number, number] => [i * 3, 9]).filter(([x]) => x !== 21)), put('caveWall', 45, 9, 1, 3), ...each('hangingVines', [21, 11], [23, 11]),
      ...trees([0, 12], [10, 12], [29, 12], [43, 12], [0, 22], [43, 21], [0, 31], [12, 31], [30, 31], [43, 31], [6, 17], [13, 20], [20, 16], [27, 19], [36, 17], [6, 26], [14, 26], [32, 25], [38, 26]),
      ...each('monolith', [20, 24], [26, 24], [19, 28], [27, 28], [21, 31], [25, 31]),
      ...each('pine', [5, 14], [16, 14], [25, 13], [35, 14], [40, 15], [3, 19], [10, 23], [17, 18], [31, 22], [41, 23], [34, 29], [3, 29], [10, 29], [33, 19]),
      ...each('bush', [8, 13], [27, 15], [38, 13], [17, 24], [4, 24], [29, 24], [40, 31], [23, 14], [35, 23]), ...each('rock', [13, 17], [32, 16], [9, 21], [38, 21], [18, 32], [36, 32]),
      // The oldest grove, with an altar among red crystals.
      ...trees([12, 0], [12, 3], [12, 6], [30, 0], [30, 3], [30, 6]), put('altar', 22, 3), ...each('crystals', [21, 2], [23, 2], [20, 3], [24, 3]), ...each('crystalSpires', [22, 1], [19, 1], [25, 1]), paint(BLOOD!, 19, 1, 7, 2), paint(BLOOD!, 20, 3, 1, 1), paint(BLOOD!, 24, 3, 1, 1), rough('roots', 18, 4, 9, 2), ...each('monolith', [17, 2], [27, 2]), ...each('mushrooms', [16, 7], [28, 6]),
    ],
  },
  {
    id: 'glassStair', name: 'Stair of black glass in a dead volcano', cols: 28, rows: 34, hero: { x: 13, y: 30 }, monster: { x: 13, y: 20 }, hour: 'dusk', far: 'peaks',
    strokes: [
      ...ofLetters([
        '############################',
        '########............########',
        '######................######',
        '#####.LL............LL.#####',
        '####..LLL..........LLL..####',
        '####...LL..........LL...####',
        '#####..v............v..#####',
        '######................######',
        '########............########',
        '#############D##############',
        '######................######',
        '#####..................#####',
        '#####..................#####',
        '#####..................#####',
        '######................######',
        '############%%%%############',
        '############%%%%############',
        '############%%%%############',
        '######................######',
        '#####..................#####',
        '#####..................#####',
        '#####..................#####',
        '######................######',
        '############%%%%############',
        '############%%%%############',
        '############%%%%############',
        '########............########',
        '####................K...####',
        '###..~~~~...............####',
        '###.~~~~~~..............####',
        '###.~~~~~~.............#####',
        '#####..................#####',
        '########............########',
        '############################',
      ], VOLCANO),
      ground('crackedEarth', 11, 1, 6, 5), ...STATUES.map(([x, y]) => facing('statue', x, y, 4)), paint(BLACK!, 0, 0, 28, 34), ...painted('crystalSpires', EMBER!, 12, 1, 4, 4),
      ...each('bones', [21, 12], [6, 20]), put('brazier', 18, 28), put('signpost', 9, 31),
    ],
    models: [{ model: 'big-crystal', x: 12, y: 1, w: 4, h: 4, color: '#e0572a' }, { model: 'glass-stair', x: 12, y: 15, w: 4, h: 3 }, { model: 'glass-stair', x: 12, y: 23, w: 4, h: 3 }],
  },
  {
    id: 'wheeledTower', name: 'Tower on wheels in a pass full of snow', cols: 40, rows: 22, hero: { x: 19, y: 20 }, monster: { x: 19, y: 10 }, hour: 'dusk', far: 'peaks',
    strokes: [
      ground('snow', 0, 0, 40, 22), ground('dirt', 13, 5, 14, 17), ground('gravel', 15, 6, 2, 12), ground('gravel', 23, 6, 2, 12), rough('mud', 13, 18, 3, 2), rough('mud', 24, 18, 3, 2),
      // Rock on both sides of the pass, the tower in the middle, two more behind it.
      put('caveWall', 0, 0, 8, 1), put('caveWall', 14, 0, 12, 1), put('caveWall', 32, 0, 8, 1), put('caveWall', 0, 20, 8, 2), put('caveWall', 32, 20, 8, 2),
      put('plankWall', 15, 2, 10, 4), put('plankWall', 9, 1, 4, 2), put('plankWall', 27, 1, 4, 2), ...each('door', [19, 5], [20, 5], [10, 2], [28, 2]),
      put('spikes', 10, 7, 1, 11), put('spikes', 29, 7, 1, 11), ...[1, 4, 33, 36].map((x) => large('tent', x, 11)), large('tent', 34, 2), large('tent', 3, 2),
      ...each('banner', [30, 5], [9, 5]), ...each('rock', [11, 19], [28, 20], [12, 6]), ...each('ropes', [13, 17], [26, 7]), put('barrel', 27, 17), put('crate', 27, 16), ...each('brazier', [17, 6], [22, 6], [15, 20], [24, 20]), ...each('campfire', [8, 12], [31, 12]), ...each('weaponRack', [7, 6], [32, 6]),
    ],
    models: [
      { model: 'beacon-front', x: 15, y: 2, w: 10, h: 4 }, { model: 'beacon-front', x: 9, y: 1, w: 4, h: 2 }, { model: 'beacon-front', x: 27, y: 1, w: 4, h: 2 },
      ...[9, 12, 15].map((y): Modeled => ({ model: 'harness', x: 14, y, w: 12 })),
      // Two armies on each side of the way, before and behind the tents.
      ...[0, 32].map((x): Modeled => ({ model: 'crowd', x, y: 7, w: 8, h: 4 })), ...[0, 32].map((x): Modeled => ({ model: 'crowd', x, y: 13, w: 8, h: 6, text: 'miners north' })),
    ],
  },
  {
    id: 'towerFloors', name: 'Inside a tower on wheels: three floors', cols: 46, rows: 18, hero: { x: 2, y: 8 }, monster: { x: 36, y: 9 }, hour: 'dusk', far: 'peaks',
    strokes: [
      ground('snow', 0, 0, 46, 18), put('plankWall', 0, 3, 46, 12), ...each('pine', [3, 1], [38, 0], [42, 16]), ...each('boulder', [12, 0], [31, 16]), ...each('spikes', [20, 1], [21, 1], [8, 16], [9, 16]),
      // The floors lie side by side, with a stair between each two: a choir, a store of arms, a treasury.
      ...cut('wood', 1, 4, 13, 10), ...cut('metalFloor', 17, 4, 13, 10), ...cut('marble', 33, 4, 12, 10), ...cut('wood', 14, 8, 3, 2), ...cut('wood', 30, 8, 3, 2), ...each('stairs', [15, 8], [15, 9], [31, 8], [31, 9]), ...([0, 14, 30] as const).flatMap((x) => [...cut('wood', x, 8, 1, 2), ...each('openDoor', [x, 8], [x, 9])]),
      ...each('musicStand', [6, 5], [6, 7], [6, 10], [6, 12], [8, 6], [8, 11]), facing('bell', 12, 4, 4), ...each('candelabra', [10, 4], [10, 13]), put('chest', 13, 13), ground('rug', 10, 8, 2, 2), ...each('ropes', [1, 13], [1, 4]),
      ...each('armor', [21, 5], [21, 12], [25, 5], [25, 12]), ...each('weaponRack', [18, 4], [23, 4], [27, 4], [18, 13], [23, 13]), ...each('banner', [29, 4], [29, 13]), put('barrel', 26, 13), put('crate', 17, 13),
      put('battlement', 38, 7, 3, 3), ...painted('crystalSpires', PALE!, 39, 8), put('stairs', 39, 9), paint(PALE!, 38, 7, 3, 3), ...each('pillar', [36, 5], [36, 12], [43, 5], [43, 12]), put('railing', 38, 4, 4, 1), put('railing', 38, 13, 4, 1), put('table', 33, 13), put('stool', 34, 13), put('desk', 33, 4),
    ],
    models: [{ model: 'caged-stone', x: 38, y: 7, w: 3, h: 3 }],
  },
  {
    id: 'lakeCastle', name: 'Castle by a black lake', cols: 40, rows: 30, hero: { x: 22, y: 27 }, monster: { x: 22, y: 12 }, hour: 'dusk', far: 'lake',
    strokes: [
      ground('snow', 0, 0, 40, 30), ground('blackWater', 0, 0, 9, 30), ground('gravel', 9, 24, 31, 6), ground('dirt', 20, 24, 6, 6), ground('blackWater', 0, 27, 11, 3),
      put('castleWall', 9, 0, 28, 24), ...cut('cobbles', 10, 9, 26, 14), ...cut('dirt', 21, 9, 4, 14), ...way('openDoor', [22, 8], [23, 8], [22, 23], [23, 23]),
      // The great hall behind the yard.
      ...cut('flagstones', 14, 1, 18, 7), ground('carpet', 22, 3, 2, 5), ...each('throne', [22, 2], [23, 2]), ...each('banner', [20, 1], [25, 1]), ...each('pillar', [19, 3], [26, 3], [19, 6], [26, 6]), put('table', 15, 4, 3, 1), put('table', 28, 4, 3, 1), ...[15, 17, 28, 30].flatMap((x) => each('stool', [x, 3], [x, 5])), facing('hearth', 15, 1, 4), facing('hearth', 30, 1, 4), ...each('candelabra', [21, 2], [24, 2]), ...each('armor', [14, 7], [31, 7]),
      // A kennel between the yard and the landing.
      put('castleWall', 10, 9, 6, 7), ...cut('straw', 10, 10, 5, 5), ...way('openDoor', [15, 12], [9, 12]), ground('deck', 5, 11, 4, 3), put('bedroll', 11, 14), put('bones', 13, 14), put('ropes', 5, 11), facing('rowboat', 8, 11, 1), put('sacks', 10, 10),
      large('wagon', 32, 12), ...each('woodpile', [35, 18], [35, 19]), ...each('crate', [35, 10], [34, 10]), put('well', 31, 20), put('hay', 35, 22), ...each('brazier', [20, 9], [25, 9]), ...each('barrel', [10, 17], [10, 18], [10, 22]), put('handcart', 12, 20), ...each('banner', [18, 9], [27, 9]), rough('rubble', 13, 22, 2, 1),
      ...each('brazier', [19, 25], [26, 25]), put('signpost', 27, 28), ...each('deadTree', [12, 25], [34, 26], [37, 28]), ...each('rock', [15, 29], [31, 29]), put('fence', 28, 25, 5, 1),
    ],
    models: [{ model: 'scratches', x: 11, y: 10, w: 3, mount: 'wall' }],
  },
  {
    id: 'lampHouse', name: 'House of cells, with a store of lamps', cols: 44, rows: 28, hero: { x: 21, y: 25 }, monster: { x: 21, y: 8 }, hour: 'day',
    strokes: [
      ground('stone', 0, 0, 44, 28), put('castleWall', 0, 0, 44, 28),
      // Books in the south, a surgery in the north, cells in the west, the lamps in the east.
      ...cut('parquet', 14, 18, 16, 9), ...cut('tiles', 14, 3, 16, 13), ...cut('stone', 1, 3, 12, 20), ...cut('wood', 31, 3, 12, 21), ...way('openDoor', [21, 27], [22, 27], [21, 16], [22, 16], [21, 17], [22, 17], [13, 11], [13, 12], [30, 11], [30, 12]),
      put('shelf', 14, 18, 6, 1), put('shelf', 24, 18, 6, 1), put('shelf', 14, 20, 1, 5), put('shelf', 29, 20, 1, 5), put('shelf', 17, 22, 1, 3), put('shelf', 26, 22, 1, 3), put('ladder', 20, 18), put('desk', 20, 21, 4, 1), put('candelabra', 19, 21), put('chainedBook', 24, 21), large('bench', 15, 26), put('chest', 28, 26), put('stool', 25, 19),
      put('stool', 18, 10), put('font', 18, 11), put('strapTable', 25, 11), put('desk', 18, 6, 8, 1), put('stool', 24, 5), put('alchemy', 14, 3), put('jarShelf', 15, 3, 3, 1), put('jarShelf', 26, 3, 3, 1), put('flowers', 29, 3), ...each('candelabra', [14, 8], [29, 8]), put('cauldron', 29, 14),
      ...[3, 8, 13, 18].flatMap((y) => [put('castleWall', 1, y, 6, 1), put('bars', 6, y + 1, 1, 4), ...way('openDoor', [6, y + 2]), put('bedroll', 1, y + 2)]), put('castleWall', 1, 22, 6, 1), ...each('torch', [12, 5], [12, 18]), put('bigLever', 12, 21), put('table', 11, 3), put('stool', 10, 3),
      ...RACKS.map(({ x, y }) => put('lantern', x, y, 4, 1)), ...each('lantern', [31, 3], [31, 23]), put('ladder', 42, 3), ...each('hay', [42, 23], [41, 23]), ...each('crate', [34, 22], [35, 22], [38, 22], [40, 23]),
    ],
    models: [{ model: 'strap-chair', x: 18, y: 10 }, ...RACKS.map(({ x, y }): Modeled => ({ model: 'lamp-rack', x, y, w: 4, text: 'west' }))],
  },
  {
    id: 'northRoad', name: 'Mountain road in the north', cols: 40, rows: 18, hero: { x: 32, y: 8 }, monster: { x: 14, y: 8 }, hour: 'dusk', far: 'peaks',
    strokes: [
      ground('snow', 0, 0, 40, 18), ground('dirt', 0, 7, 40, 4), ...[3, 11, 22, 31].map((x) => ground('gravel', x, 8, 3, 2)),
      // Rock on both sides, with a gap in each to look through; a ditch along the road, and what is left of a fence.
      put('caveWall', 0, 0, 15, 2), put('caveWall', 25, 0, 15, 2), put('caveWall', 0, 16, 5, 2), put('caveWall', 13, 16, 27, 2), rough('shallows', 12, 12, 16, 1), rough('deepSnow', 3, 3, 8, 3), rough('deepSnow', 28, 12, 8, 3), put('fence', 14, 5, 5, 1), put('fence', 22, 5, 4, 1),
      ...each('pine', [2, 3], [6, 4], [10, 3], [29, 4], [33, 3], [37, 4], [3, 14], [8, 13], [30, 14], [36, 13]), ...each('rock', [13, 14], [20, 3], [26, 14]), ...each('deadTree', [17, 14], [24, 3]), put('boulder', 12, 4), put('signpost', 38, 6), large('brokenCart', 20, 13),
    ],
  },
];
