/**
 * Which way a built thing looks, on the flat map and in 3D: as the game master turned it or, where nobody did, as it makes
 * sense beside a table or a wall. Each page works it out from the scenery it was sent: worked out on the server, a chair
 * would tell a player of a table under the fog.
 */
import { FRONTS, isWall, seenAt, shapeAt, thingAt, turnAt, type Scenery, type Thing } from './scenery.js';

const SEATS: readonly Thing[] = ['chair', 'armchair', 'throne', 'rockingChair', 'captainChair', 'eggChair', 'foldingChair'];
const TABLES: readonly (Thing | null)[] = ['table', 'desk', 'counter', 'alchemy', 'roundTable', 'barCounter', 'labBench', 'computerDesk', 'cardTable', 'chartTable', 'barrelTable', 'helmConsole'];
/** They stand with their back to a wall, or to a bookshelf. */
const AGAINST: readonly Thing[] = ['wardrobe', 'hearth', 'weaponRack', 'banner', 'armor', 'throne', 'armchair', 'ladder', 'chest', 'openChest', 'kegs', 'vending', 'arcade', 'steamPipes', 'cryoPod', 'growShelf', 'suitRack', 'ticketMachine', 'coffeeMachine', 'wallScreen', 'airCon', 'bottleShelf', 'speakers', 'sofa', 'synthPod', 'powerBox', 'securityCamera', 'piano', 'safe', 'wantedBoard', 'woodStove', 'streetShrine', 'clayFilter', 'herbRack', 'grandClock', 'oldPortrait', 'tallMirror', 'wineRack', 'standingCoffin', 'robeRack', 'costumeRack', 'bigLever', 'jarShelf', 'pharaohCase', 'velvetCurtain'];
/** One of their three shapes is drawn the other way round (sceneryArt.ts). */
const MIRRORED: readonly Thing[] = ['rat', 'cat', 'dog', 'pig', 'sheep', 'cow', 'horse', 'rabbit'];
/** What a crowd stands behind to look over it. */
const WATCHED: readonly (Thing | null)[] = ['battlement', 'fence'];
/** In a corner north and south go first: so both corners of a hall look alike. */
const BESIDE = [[0, -1, 0], [0, 1, 4], [1, 0, 2], [-1, 0, 6]] as const;
const AROUND = [...BESIDE, [1, -1, 1], [1, 1, 3], [-1, 1, 5], [-1, -1, 7]] as const;

/** Which way its picture from above looks, as it is drawn for this square; null for what has no front. */
export function drawnLook(thing: Thing, x: number, y: number): number | null {
  const look = FRONTS[thing];
  return look === undefined ? null : MIRRORED.includes(thing) && shapeAt(x, y, 3) === 1 ? (look + 4) % 8 : look;
}

/** Which way it looks there by itself. */
export function ownLook(s: Scenery | null, cols: number, x: number, y: number, thing: Thing): number | null {
  if (thing === 'spectators' && s) return AROUND.find(([dx, dy]) => WATCHED.includes(thingAt(s, cols, x + dx, y + dy)))?.[2] ?? drawnLook(thing, x, y);
  // One after the other they are one line.
  if ((thing === 'barrier' || thing === 'energyFence' || thing === 'bunting' || thing === 'hangingVines' || thing === 'velvetCurtain' || thing === 'fairLights' || thing === 'footlights' || thing === 'redSeats' || thing === 'cobwebs') && s && ![-1, 1].some((d) => thingAt(s, cols, x + d, y) === thing) && [-1, 1].some((d) => thingAt(s, cols, x, y + d) === thing)) return 2;
  const beside = (test: (x: number, y: number) => boolean) => (s ? BESIDE.find(([dx, dy]) => test(x + dx, y + dy))?.[2] : undefined);
  const table = SEATS.includes(thing) ? beside((bx, by) => TABLES.includes(thingAt(s!, cols, bx, by))) : undefined;
  if (table !== undefined) return table;
  const wall = AGAINST.includes(thing) ? beside((bx, by) => { const is = thingAt(s!, cols, bx, by); return isWall(is) || is === 'shelf' || seenAt(s!, cols, bx, by) === 'wall'; }) : undefined;
  return wall !== undefined ? (wall + 4) % 8 : drawnLook(thing, x, y);
}

/** Which of eight ways what is on this square looks, clockwise from north; null for what has no front. */
export function lookOf(s: Scenery, cols: number, x: number, y: number): number | null {
  const thing = thingAt(s, cols, x, y);
  return thing && (turnAt(s, cols, x, y) ?? ownLook(s, cols, x, y, thing));
}
