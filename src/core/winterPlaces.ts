/**
 * Sixteen whole places of a cold land: a walled market town and four of its rooms, a road through a wood, a ring of stones,
 * a barrow in three halls, a cavern with a crystal, a bridge. Ordinary scenery, as in readyPlaces.ts.
 */
import type { Cell } from './cells.js';
import type { ReadyPlace } from './readyPlaces.js';
import type { SceneryChange, Thing } from './scenery.js';
import { each, facing, ground, large, put, room, rough } from './strokes.js';

/** A house of walls all through, with a door in one of them. */
interface House { x: number; y: number; w: number; h: number; door?: Cell }
const house = ({ x, y, w, h, door }: House): SceneryChange[] => [put('timberWall', x, y, w, h), ...(door ? [put('openDoor', door.x, door.y)] : [])];
/** As many as asked, by chance but the same each time, and never two side by side: a wood that one can walk through. */
const scatter = (thing: Thing, seed: number, count: number, x: number, y: number, w: number, h: number, not: (x: number, y: number) => boolean): SceneryChange[] => {
  const out: SceneryChange[] = [];
  for (let i = 0, n = seed; out.length < count && i < count * 20; i++) {
    n = (n * 1103515245 + 12345) % 2147483648;
    const at = { x: x + (n >> 8) % w, y: y + (n >> 16) % h };
    if (!not(at.x, at.y) && !out.some((o) => o.do === 'put' && Math.abs(o.rect.x - at.x) + Math.abs(o.rect.y - at.y) < 2)) out.push(put(thing, at.x, at.y));
  }
  return out;
};

/** Winter grass: snow with holes of moss and grass in it, each of a few squares. */
const winter = (seed: number, cols: number, rows: number, holes: number): SceneryChange[] => {
  const out = [ground('snow', 0, 0, cols, rows)];
  for (let i = 0, n = seed; i < holes; i++) {
    n = (n * 1103515245 + 12345) % 2147483648;
    const [x, y, w] = [(n >> 8) % cols, (n >> 16) % rows, 2 + (n >> 5) % 4];
    const g = i % 3 ? 'grass' : 'moss';
    out.push(ground(g, x, y, Math.min(w, cols - x), 1), ...(y + 1 < rows ? [ground(g, Math.max(0, x - 1), y + 1, Math.min(w, cols - x), 1)] : []), ...(y + 2 < rows && w > 3 ? [ground(g, x, y + 2, Math.min(w - 2, cols - x), 1)] : []));
  }
  return out;
};

const HOUSES: House[] = [
  { x: 4, y: 3, w: 6, h: 5, door: { x: 7, y: 7 } }, { x: 25, y: 3, w: 8, h: 6, door: { x: 28, y: 8 } }, { x: 25, y: 23, w: 5, h: 4, door: { x: 27, y: 23 } },
  { x: 11, y: 2, w: 4, h: 7 }, { x: 21, y: 2, w: 3, h: 7 }, { x: 2, y: 11, w: 9, h: 3 }, { x: 25, y: 11, w: 9, h: 3 }, { x: 2, y: 20, w: 8, h: 3 }, { x: 31, y: 21, w: 3, h: 6 },
  { x: 12, y: 25, w: 3, h: 6 }, { x: 21, y: 25, w: 3, h: 6 }, { x: 25, y: 28, w: 9, h: 3 },
];
const NINE: [number, number][] = [[15, 7], [19, 8], [22, 11], [22, 15], [19, 18], [15, 19], [11, 18], [8, 15], [9, 10]];

export const WINTER_PLACES: readonly ReadyPlace[] = [
  {
    id: 'marketTown', name: 'Walled market town with a gallows', cols: 46, rows: 34, hero: { x: 17, y: 31 }, monster: { x: 19, y: 12 }, hour: 'day',
    strokes: [
      ground('snow', 0, 0, 46, 34), ground('cobbles', 1, 1, 34, 32), ...room('castleWall', 'cobbles', 0, 0, 36, 34),
      ground('wetCobbles', 12, 11, 12, 12), ground('snow', 1, 1, 3, 9), ground('dirt', 2, 24, 9, 8),
      // Three gates: south, west, and east to the camp.
      put('openDoor', 17, 33), put('openDoor', 18, 33), put('openDoor', 0, 16), put('openDoor', 0, 17), put('openDoor', 35, 16), put('openDoor', 35, 17),
      ...HOUSES.flatMap(house),
      // The gallows, and the three cages beside it. Wood for market day.
      large('stage', 14, 12), ...each('cage', [21, 13], [21, 16], [21, 19]), ...each('woodpile', [17, 14], [18, 14], [19, 14]), put('well', 14, 20), facing('wantedBoard', 12, 18, 2),
      ...each('lampPost', [12, 11], [23, 11], [12, 22], [23, 22], [15, 5], [20, 5], [15, 29], [20, 29], [5, 15], [30, 15], [5, 18], [30, 18]),
      large('marketStall', 14, 17), ...each('barrel', [24, 9], [33, 9], [11, 9]), ...each('crate', [24, 10], [10, 3], [10, 4]), ...each('banner', [34, 14], [34, 19]),
      // A cart behind the shop.
      facing('handcart', 2, 6, 2), ...each('kegs', [3, 3], [2, 3]),
      // The cattle pens.
      put('fence', 2, 24, 9, 1), put('fence', 2, 31, 9, 1), put('fence', 10, 25, 1, 2), put('fence', 10, 29, 1, 2), ...each('hay', [3, 25], [8, 30]), ...each('cow', [4, 27], [7, 26]), put('waterTrough', 5, 30), put('pig', 8, 28),
      // A winter camp of soldiers, from the gate.
      ground('dirt', 36, 15, 10, 4), ...[1, 4, 7, 10, 21, 24, 27, 30].flatMap((y) => [large('tent', 38, y), large('tent', 42, y)]), ...each('campfire', [40, 13], [40, 20]), ...each('weaponRack', [38, 13], [38, 20]), put('fence', 41, 15), put('fence', 41, 18),
    ],
  },
  {
    id: 'candleShop', name: "Candle maker's shop", cols: 13, rows: 10, hero: { x: 6, y: 8 }, monster: { x: 5, y: 5 }, hour: 'day',
    strokes: [
      ...room('timberWall', 'wood', 0, 0, 13, 10), put('openDoor', 6, 9), put('counter', 3, 4, 5, 1), put('shelf', 2, 1, 4, 1), put('shelf', 11, 3, 1, 4), put('wineRack', 1, 4), ...each('kegs', [1, 7], [1, 8]), put('cauldron', 9, 1),
      ...each('candleHeap', [7, 1], [11, 1], [10, 5]), ...each('candles', [1, 1], [8, 4], [11, 8]), put('trapdoor', 10, 2), put('roundTable', 8, 7), ...each('stool', [7, 7], [9, 7]), ground('rug', 7, 6, 3, 3),
    ],
  },
  {
    id: 'innWithBeds', name: 'Inn with a bedroom', cols: 20, rows: 14, hero: { x: 9, y: 12 }, monster: { x: 7, y: 9 }, hour: 'dusk',
    strokes: [
      ...room('timberWall', 'wood', 0, 0, 20, 14), put('openDoor', 9, 13), put('timberWall', 14, 1, 1, 8), put('doorway', 14, 5), ground('rug', 3, 6, 5, 5),
      facing('hearth', 1, 7, 2), put('counter', 4, 2, 5, 1), put('shelf', 4, 1, 3, 1), ...each('kegs', [7, 1], [8, 1]), put('trapdoor', 11, 1), put('candelabra', 13, 12),
      ...each('roundTable', [5, 8], [10, 6], [11, 10]), ...each('stool', [4, 8], [6, 8], [5, 7], [9, 6], [11, 6], [10, 11], [12, 10]), large('bench', 2, 11), put('coatStand', 1, 12), put('grandClock', 12, 1),
      large('bed', 16, 1), large('bed', 18, 1), large('bed', 16, 6), large('bed', 18, 6), put('candles', 17, 4), put('wardrobe', 18, 9), put('barrel', 18, 12),
    ],
  },
  {
    id: 'innCellar', name: 'Cellar of an inn', cols: 17, rows: 13, hero: { x: 2, y: 2 }, monster: { x: 14, y: 4 }, hour: 'dark',
    strokes: [
      ...room('wall', 'flagstones', 0, 0, 17, 13), put('stairs', 2, 1), ...each('pillar', [5, 4], [11, 4], [5, 8], [11, 8]), ...each('kegs', [1, 6], [1, 7], [1, 8], [1, 9]), ...each('barrel', [7, 1], [8, 1], [15, 1], [15, 2]), ...each('crate', [3, 11], [4, 11], [15, 11], [14, 11], [15, 10]),
      ...each('sacks', [9, 11], [1, 11]), put('wineRack', 12, 1), put('wineRack', 13, 1), ...each('bones', [12, 6], [9, 7], [13, 9]), ...each('cobwebs', [15, 5]), put('candles', 3, 3),
    ],
  },
  {
    id: 'scribeOffice', name: "Scribe's office", cols: 11, rows: 9, hero: { x: 5, y: 7 }, monster: { x: 5, y: 2 }, hour: 'day',
    strokes: [
      ...room('paintedWall', 'parquet', 0, 0, 11, 9), put('openDoor', 5, 8), ground('carpet', 3, 3, 5, 4), put('desk', 4, 3, 3, 1), put('shelf', 1, 1, 3, 1), put('shelf', 7, 1, 3, 1), put('armchair', 5, 5), put('books', 9, 4), put('globe', 1, 5), put('lectern', 9, 6), put('candelabra', 1, 7), put('tallMirror', 9, 2),
    ],
  },
  {
    id: 'winterRoad', name: 'Road through a winter wood', cols: 36, rows: 22, hero: { x: 34, y: 10 }, monster: { x: 14, y: 4 }, hour: 'night',
    strokes: [
      ...winter(5, 36, 22, 12), ground('dirt', 0, 10, 36, 2), ground('dirt', 14, 5, 2, 6), ground('dirt', 11, 3, 8, 3), rough('deepSnow', 20, 2, 8, 6), rough('undergrowth', 4, 14, 8, 4),
      ...scatter('pine', 7, 40, 0, 0, 36, 22, (x, y) => (y > 7 && y < 14) || (x > 9 && x < 21 && y > 1 && y < 13) || (x > 23 && y > 12 && y < 18)),
      ...each('deadTree', [9, 8], [22, 13], [31, 7]), ...each('rock', [12, 13], [25, 8]), ...each('boulder', [19, 14], [8, 13]), large('brokenCart', 16, 12), ...each('bones', [18, 11], [13, 6]), ...each('blood', [17, 11], [15, 7]), put('signpost', 33, 9), facing('log', 20, 8, 2),
    ],
  },
  {
    id: 'stoneRing', name: 'Ring of nine stones', cols: 32, rows: 28, hero: { x: 15, y: 27 }, monster: { x: 13, y: 8 }, hour: 'night',
    strokes: [
      ...winter(9, 32, 28, 8),
      // Snow does not lie inside the nine.
      ...[[13, 7, 6], [11, 8, 10], [10, 9, 12], [9, 10, 14], [9, 11, 14], [9, 12, 14], [9, 13, 14], [9, 14, 14], [9, 15, 14], [9, 16, 14], [10, 17, 12], [11, 18, 10], [13, 19, 6]].map(([x, y, w]) => ground('moss', x!, y!, w!, 1)),
      ground('dirt', 15, 0, 2, 28), ground('stone', 13, 11, 5, 5), ...each('monolith', ...NINE.filter(([x]) => x !== 15)), put('monolith', 14, 7), put('monolith', 17, 19),
      rough('rubble', 3, 3, 4, 4), rough('rubble', 25, 20, 4, 4), ...each('graveMound', [4, 9], [27, 8], [5, 21], [26, 17], [24, 4], [7, 4]), ...each('boulder', [12, 3], [20, 24], [2, 14], [29, 12]), ...each('rock', [18, 4], [11, 23], [24, 24]), ...each('deadTree', [3, 24], [28, 3]), ...each('grass', [6, 12], [25, 13], [10, 25], [21, 2], [13, 24], [19, 13], [11, 13]),
      put('candles', 19, 26),
    ],
  },
  {
    id: 'caveHome', name: 'Home for children in a cave', cols: 28, rows: 22, hero: { x: 13, y: 20 }, monster: { x: 23, y: 8 }, hour: 'dusk',
    strokes: [
      ...room('caveWall', 'wood', 0, 0, 28, 22), put('openDoor', 13, 21), ground('rug', 10, 6, 8, 11), put('table', 11, 8, 1, 8), put('table', 16, 8, 1, 8), ...[8, 10, 12, 14].flatMap((y) => each('stool', [10, y], [12, y], [15, y], [17, y])),
      facing('hearth', 14, 1, 4), put('armchair', 11, 3), ...each('candles', [1, 1], [26, 1], [1, 20], [26, 20], [9, 19], [18, 19]), ...each('lantern', [10, 5], [18, 5], [8, 12], [20, 12]), put('candleHeap', 6, 19), put('cauldron', 17, 2), put('kegs', 19, 1), put('sacks', 20, 1),
      // Where the children sleep.
      put('caveWall', 7, 1, 1, 6), put('doorway', 7, 4), ...[1, 4, 7, 10, 13, 16].map((y) => large('bunkBed', 1, y)), ...[9, 12, 15].map((y) => large('bunkBed', 5, y)), put('rockingHorse', 4, 19), put('dollHouse', 3, 7),
      // A corner to study in, and a stair behind it.
      put('caveWall', 20, 4, 1, 7), put('doorway', 20, 8), put('caveWall', 20, 11, 7, 1), put('shelf', 22, 4, 4, 1), put('desk', 23, 7, 2, 1), put('alchemy', 26, 5), put('crystalBall', 25, 7), put('books', 26, 8), put('globe', 21, 5), put('stairs', 25, 18), put('caveWall', 22, 15, 1, 6), put('caveWall', 22, 15, 5, 1), put('openDoor', 22, 18),
    ],
  },
  {
    id: 'barrowGuard', name: 'Barrow: hall of the guard', cols: 24, rows: 16, hero: { x: 2, y: 7 }, monster: { x: 18, y: 7 }, hour: 'dark',
    strokes: [
      ...room('castleWall', 'flagstones', 0, 0, 24, 16), put('stairs', 1, 7), put('castleWall', 5, 1, 1, 5), put('castleWall', 5, 10, 1, 5), ...each('pillar', [9, 4], [14, 4], [9, 11], [14, 11]), ...each('sarcophagus', [7, 2], [12, 2], [17, 2], [7, 13], [12, 13], [17, 13]),
      ...each('weaponRack', [3, 1], [3, 14]), ...each('brazier', [6, 6], [6, 9]), ground('rug', 6, 7, 16, 2), put('castleWall', 20, 1, 1, 6), put('castleWall', 20, 9, 1, 6), ...each('banner', [19, 5], [19, 10]), put('stairs', 22, 7), ...each('bones', [10, 6], [16, 10], [3, 9]),
    ],
  },
  {
    id: 'barrowThrone', name: 'Barrow: throne of the queen', cols: 22, rows: 18, hero: { x: 10, y: 14 }, monster: { x: 10, y: 4 }, hour: 'dusk',
    strokes: [
      ...room('castleWall', 'marble', 0, 0, 22, 18), put('stairs', 10, 16), ground('carpet', 10, 4, 2, 12), put('throne', 10, 2), put('throne', 11, 2), ...each('pillar', [6, 5], [15, 5], [6, 10], [15, 10]), ...each('statue', [4, 2], [17, 2]), ...each('candelabra', [8, 3], [13, 3]),
      ...each('urn', [2, 14], [19, 14], [2, 8], [19, 8]), large('coffin', 3, 10), large('coffin', 18, 10), put('fountain', 3, 5), put('harp', 17, 5), put('door', 20, 1), put('castleWall', 19, 1, 1, 2),
      put('castleWall', 20, 3), put('stairs', 20, 2), put('openDoor', 19, 2), put('castleWall', 20, 1),
    ],
  },
  {
    id: 'barrowKing', name: 'Barrow: hall of the king', cols: 26, rows: 20, hero: { x: 12, y: 16 }, monster: { x: 12, y: 6 }, hour: 'dark',
    strokes: [
      ...room('castleWall', 'stone', 0, 0, 26, 20), put('stairs', 12, 18), put('castleWall', 1, 12, 9, 1), put('castleWall', 16, 12, 9, 1), ...each('pillar', [5, 4], [20, 4], [5, 9], [20, 9]), ground('flagstones', 9, 2, 8, 9), large('wideStairs', 12, 2), put('castleWall', 9, 1, 3, 2), put('castleWall', 14, 1, 3, 2),
      ...each('candelabra', [9, 4], [16, 4]), ...each('candles', [3, 2], [22, 2], [3, 10], [22, 10], [10, 13], [15, 13]), ...each('sarcophagus', [2, 6], [23, 6], [7, 2], [18, 2]), ...each('chest', [2, 15]), ...each('bones', [8, 7], [17, 8]), put('treasureHeap', 22, 16), put('armor', 1, 14), put('armor', 24, 14),
      put('doorway', 12, 1), put('doorway', 13, 1), ground('cave', 12, 0, 2, 1),
    ],
  },
  {
    id: 'greatCrystal', name: 'Cavern of the great crystal', cols: 28, rows: 26, hero: { x: 13, y: 22 }, monster: { x: 13, y: 16 }, hour: 'dusk',
    strokes: [
      ...room('caveWall', 'cave', 0, 0, 28, 26), put('caveWall', 1, 1, 6, 3), put('caveWall', 21, 1, 6, 4), put('caveWall', 1, 21, 5, 4), put('caveWall', 22, 20, 5, 5), put('caveWall', 1, 4, 2, 4), put('caveWall', 25, 5, 2, 4), put('caveWall', 1, 17, 2, 4),
      ground('stone', 10, 8, 8, 6), ground('stone', 11, 7, 6, 8),
      ...each('crystalSpires', [5, 5], [22, 7], [4, 11], [23, 12], [6, 17], [20, 18], [8, 3], [18, 3]), ...each('crystals', [4, 8], [24, 10], [3, 14], [22, 16], [9, 20], [18, 21], [11, 2], [16, 2], [7, 7], [20, 6]), ...each('stalagmites', [3, 9], [24, 14], [8, 23], [19, 23]),
      put('stairs', 13, 24),
      put('crystalSpires', 12, 9, 4, 4),
    ],
  },
  {
    id: 'longWayOut', name: 'Four halls and a way out', cols: 52, rows: 14, hero: { x: 6, y: 7 }, monster: { x: 46, y: 6 }, hour: 'dusk',
    strokes: [
      put('caveWall', 0, 0, 52, 14),
      ...([[1, 4, 12, 6], [14, 2, 10, 10], [26, 3, 9, 8], [37, 2, 11, 9], [49, 5, 3, 3]] as const).map(([x, y, w, h]): SceneryChange => ({ do: 'erase', rect: { x, y, w, h } })),
      ...([[13, 6], [24, 6], [25, 6], [35, 6], [36, 6], [48, 6]] as const).map(([x, y]): SceneryChange => ({ do: 'erase', rect: { x, y, w: 1, h: 2 } })),
      ground('cave', 1, 4, 12, 6), ground('stone', 13, 2, 12, 10), ground('marble', 25, 3, 11, 8), ground('flagstones', 36, 2, 13, 9), ground('dirt', 49, 5, 3, 3),
      ...([13, 24, 35, 48] as const).flatMap((x) => [put('doorway', x, 6), put('doorway', x, 7)]),
      rough('rubble', 4, 5, 3, 4), rough('rubble', 17, 7, 3, 4), rough('rubble', 29, 3, 3, 5), rough('rubble', 41, 6, 3, 5), ...each('boulder', [8, 5], [20, 5], [31, 9], [44, 4]), ...each('pillar', [16, 4], [21, 9], [28, 9], [33, 4], [39, 4], [45, 8]), ...each('crystals', [2, 4], [6, 9], [11, 4]), ...each('sarcophagus', [18, 2], [40, 10]), ...each('candles', [15, 11], [34, 10], [38, 2], [47, 10]),
    ],
  },
  {
    id: 'winterValley', name: 'Winter valley under a ridge', cols: 48, rows: 24, hero: { x: 1, y: 11 }, monster: { x: 33, y: 11 }, hour: 'dusk',
    strokes: [
      ...winter(3, 48, 24, 26), ground('dirt', 0, 11, 48, 2), rough('undergrowth', 8, 14, 7, 5), rough('mud', 24, 9, 6, 3), rough('undergrowth', 33, 5, 6, 4),
      // The ridge: nobody climbs it.
      put('caveWall', 14, 0, 16, 3), ...each('boulder', [13, 4], [20, 5], [31, 3], [36, 14], [10, 9], [26, 16]), ...each('rock', [17, 8], [23, 14], [40, 9], [6, 6]), ...each('graveMound', [4, 4], [8, 6], [3, 17]), ...each('monolith', [2, 9], [2, 14]),
      ...each('bush', [12, 16], [18, 17], [28, 18], [34, 17], [42, 6], [44, 15], [22, 7]), ...each('pine', [38, 3], [41, 2], [44, 4], [46, 7], [39, 19], [42, 20], [45, 18], [30, 21], [20, 21], [11, 21]), ...each('deadTree', [16, 13], [32, 8]), large('brokenCart', 27, 13),
    ],
  },
  {
    id: 'longBridge', name: 'Long bridge over black water', cols: 40, rows: 16, hero: { x: 1, y: 7 }, monster: { x: 19, y: 7 }, hour: 'dusk',
    strokes: [
      ...winter(11, 40, 16, 12), ground('dirt', 0, 7, 40, 2), ground('blackWater', 12, 0, 16, 16), ground('wood', 12, 6, 16, 4), put('fence', 12, 5, 16, 1), put('fence', 12, 10, 16, 1),
      ground('blackWater', 12, 5, 16, 1), ground('blackWater', 12, 10, 16, 1), put('barrel', 27, 9), put('powderKeg', 27, 6), ...each('lampPost', [11, 5], [28, 5]), ...each('reeds', [11, 2], [11, 13], [28, 2], [28, 13], [29, 14]), ...each('pine', [31, 2], [34, 4], [37, 2], [33, 12], [36, 13], [39, 11], [30, 11], [38, 5]), ...each('bush', [4, 3], [6, 12], [32, 5]), ...each('rock', [8, 3], [3, 13]),
    ],
  },
  {
    id: 'hillCamp', name: 'Camp on a winter hill', cols: 32, rows: 24, hero: { x: 15, y: 5 }, monster: { x: 15, y: 20 }, hour: 'night',
    strokes: [
      ...winter(21, 32, 24, 14), ground('dirt', 11, 2, 9, 4), rough('undergrowth', 3, 3, 8, 5), rough('undergrowth', 20, 4, 8, 6), ground('dirt', 14, 9, 5, 15), ...each('boulder', [12, 8], [15, 7], [19, 9]), put('campfire', 15, 4), facing('log', 13, 4, 2), facing('log', 17, 4, 6), ...each('bedroll', [11, 2], [13, 1], [16, 1], [18, 2], [20, 1]),
      ...each('pine', [2, 1], [6, 1], [26, 1], [29, 3], [1, 8], [30, 11], [2, 15], [28, 18], [4, 21], [25, 22]), ...each('rock', [9, 13], [23, 14], [11, 19]), ...each('bush', [6, 11], [25, 12], [21, 19], [8, 17]), ...each('grass', [7, 15], [22, 11], [12, 14], [20, 16], [10, 22], [23, 20]), put('deadTree', 4, 12),
    ],
  },
];
