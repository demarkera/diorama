/**
 * Maps that are ready to fight on, for Crit and Run: a picture, its zones, and where the two sides start.
 * The pictures are in `maps/` of the repo: your app serves them. What a zone costs or gives is the game's to say.
 */
import type { Cell, FogRect } from './cells.js';

export interface MapZone extends FogRect {
  name: string;
  /** Something to hide behind. */
  cover?: true;
  /** Hard to walk on. */
  difficult?: true;
}
export interface ReadyMap {
  id: string;
  name: string;
  /** The file in `maps/`. */
  picture: string;
  cols: number;
  rows: number;
  /** Every square is in one of them. */
  zones: readonly MapZone[];
  hero: Cell;
  monster: Cell;
  /** Where the picture's colours look like fire or like something high, and there is only ground: for 3D, `seen: 'flat'` and no guessed lights (example/main.ts). */
  flat?: FogRect;
}

type Area = [name: string, x: number, y: number, w: number, h: number, is?: { cover?: true; difficult?: true }];
const map = (id: string, name: string, hero: Cell, monster: Cell, areas: Area[], flat?: FogRect): ReadyMap =>
  ({ id, name, picture: `${id}.svg`, cols: 24, rows: 16, zones: areas.map(([zone, x, y, w, h, is]) => ({ name: zone, x, y, w, h, ...is })), hero, monster, ...(flat && { flat }) });

export const READY_MAPS: readonly ReadyMap[] = [
  map('arena', 'Arena', { x: 3, y: 7 }, { x: 20, y: 7 }, [
    ['West gate', 0, 0, 8, 16],
    ['East gate', 16, 0, 8, 16],
    ['Center', 8, 5, 8, 6],
    ['Pillars', 8, 0, 8, 5, { cover: true }],
    ['Loose sand', 8, 11, 8, 5, { difficult: true }],
  ], { x: 8, y: 5, w: 8, h: 11 }),
  map('forest', 'Forest clearing', { x: 3, y: 8 }, { x: 20, y: 7 }, [
    ['Trail', 0, 0, 7, 16],
    ['Clearing', 7, 4, 10, 8],
    ['Thicket', 7, 0, 10, 4, { cover: true, difficult: true }],
    ['Fallen trunk', 7, 12, 10, 4, { cover: true }],
    ['Old oak', 17, 0, 7, 16],
  ]),
  map('cave', 'Cave', { x: 2, y: 8 }, { x: 19, y: 11 }, [
    ['Entrance', 0, 0, 7, 16],
    ['Rubble', 7, 0, 6, 8, { cover: true, difficult: true }],
    ['Dry path', 7, 8, 6, 8],
    ['Stalagmites', 13, 0, 11, 8, { cover: true }],
    ['Den', 13, 8, 11, 8],
  ]),
  map('tavern', 'Tavern', { x: 3, y: 12 }, { x: 20, y: 4 }, [
    ['Front door', 0, 8, 8, 8],
    ['Bar', 0, 0, 8, 8, { cover: true }],
    ['Tables', 8, 5, 8, 11, { difficult: true }],
    ['Dance floor', 8, 0, 8, 5],
    ['Hearth', 16, 0, 8, 8],
    ['Stairs', 16, 8, 8, 8, { cover: true }],
  ]),
  map('bridge', 'Old bridge', { x: 4, y: 7 }, { x: 19, y: 8 }, [
    ['West bank', 0, 0, 9, 10],
    ['Boulders', 0, 10, 9, 6, { cover: true }],
    ['Bridge', 9, 6, 6, 4],
    ['River', 9, 0, 6, 6, { difficult: true }],
    ['Shallows', 9, 10, 6, 6, { difficult: true }],
    ['East bank', 15, 6, 9, 10],
    ['Ruined wall', 15, 0, 9, 6, { cover: true }],
  ]),
];

export const isIn = ({ x, y, w, h }: FogRect, at: Cell): boolean => at.x >= x && at.x < x + w && at.y >= y && at.y < y + h;
/** The zone a square is in. */
export const zoneOn = (zones: readonly MapZone[], at: Cell): MapZone | undefined => zones.find((z) => isIn(z, at));
