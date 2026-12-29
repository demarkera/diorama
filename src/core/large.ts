/**
 * The pieces of the Build tool that take more than one square, and can be turned. Each is a few boxes: the 3D view stands
 * those up, and the flat map draws the piece from above (recap/largeArt.ts). Where they are is a layer of the scenery
 * (scenery.ts): one letter on the piece's top left square, which says what it is and how it is turned.
 */
import type { Kind, Side, Tag } from './scenery.js';
import { Shape, type Face } from './largeShapes.js';
import { SOLIDS } from './largeSolids.js';

/** Quarter turns, with the clock. */
export type Turn = 0 | 1 | 2 | 3;

/** In squares from the piece's top left corner, before it is turned; tenths of a square, as fine as the 3D ground is. `z`: how high its top is. */
export interface Box { x: number; y: number; w: number; h: number; z: number; side: Side }
/** An upright picture that has holes, from one place to another. */
export interface Board { picture: 'wheel' | 'rail' | 'parapet' | 'pole' | 'bunk' | 'coach' | 'coachEnd' | 'hull' | 'sail' | 'pipes' | 'beam' | 'hook' | 'tentEnd' | 'tentFlap' | 'carSide' | 'carNose' | 'carTail' | 'taxiSide' | 'taxiEnd' | 'pod' | 'billboard' | 'steelPole' | 'lanterns' | 'engineSide' | 'boiler' | 'engineNose' | 'cabFront' | 'chimney' | 'dome' | 'railCarSide' | 'railCarEnd' | 'tank' | 'lattice' | 'vanes' | 'vane' | 'hoopEnd' | 'squareSail' | 'lightTower' | 'lightRoom' | 'rib' | 'brokenSide' | 'ropeSide' | 'raftSail' | 'shipSide' | 'shipNose' | 'shipTail' | 'shipFin' | 'wreckSide' | 'hutEnd' | 'hutSide' | 'roverSide' | 'roverFront' | 'roverWheel' | 'dishFace' | 'dishBack' | 'dishSide' | 'bandRail' | 'bandGable' | 'bandPost' | 'chapelWall' | 'chapelBack' | 'chapelEnd' | 'reedWall' | 'bigTrunk' | 'oxWheel' | 'cartStakes' | 'boatSide' | 'boatEnd' | 'bedHead' | 'terraceWall' | 'terraceBack' | 'terraceEnd' | 'cabSide' | 'cabBack' | 'cabApron' | 'cabWheel' | 'rideHorses' | 'rideTrim' | 'rideMast' | 'bedDrapes' | 'bedPost' | 'eyelid' | 'boneSide' | 'boneJaw' | 'boneHoop' | 'cabShaft' | 'rideGable' | 'stormCoil'; x0: number; y0: number; x1: number; y1: number; low: number; high: number }

/** A slope over the ground, `from` this high at its top edge `to` this high at its lower one: nobody stands on it. */
export interface Roof { /** Round and thick parts (largeSolids.ts), in place of one slope. */ make?: () => readonly Face[]; picture: `skin ${string}` | 'awning' | 'cartBed' | 'canvas' | 'redAwning' | 'boilerTop' | 'engineRoof' | 'carRoof' | 'cowcatcher' | 'whiteCanvas' | 'boardRoof' | 'thatch' | 'redRoof' | 'shipTop' | 'shipGlass' | 'leftWing' | 'rightWing' | 'burntTop' | 'hutTop' | 'solarPanel' | 'clayTiles' | 'slateTiles' | 'stripedTop' | 'velvetTop' | 'cabTop'; x: number; y: number; w: number; h: number; from: number; to: number }

interface LargeInfo {
  /** For ever: maps already built are read with it. */
  number: number;
  name: string;
  kind: Kind;
  tags: readonly Tag[];
  /** Squares across and down, before it is turned. */
  w: number;
  h: number;
  /** One stands on them, so each is lower than a square: a higher one is a wall, and who is there stands inside it. */
  boxes: readonly Box[];
  boards?: readonly Board[];
  roofs?: readonly Roof[];
  /** Of a bridge, from bank to bank. It lies over the ground, so high: what is under it is still there, and one walks over it. */
  deck?: number;
  /** What a bridge is made of; planks without. */
  edge?: Side;
}

const box = (x: number, y: number, w: number, h: number, z: number, side: Side = 'planks'): Box => ({ x, y, w, h, z, side });
const wheel = (x: number, y: number): Board => ({ picture: 'wheel', x0: x, y0: y - 0.35, x1: x, y1: y + 0.35, low: 0, high: 0.7 });
const upright = (picture: Board['picture'], x0: number, y0: number, x1: number, y1: number, low: number, high: number): Board => ({ picture, x0, y0, x1, y1, low, high });
const rail = (x: number, picture: 'rail' | 'parapet' = 'rail'): Board => upright(picture, x, 0, x, 3, 0.1, 0.75);
/** Seen from every side. */
const pole = (x: number, y: number, high: number, picture: 'pole' | 'steelPole' | 'bandPost' | 'bedPost' = 'pole', half = 0.05): Board[] => [upright(picture, x - half, y, x + half, y, 0, high), upright(picture, x, y - half, x, y + half, 0, high)];
/** One picture from two sides that cross in the middle of a round thing: seen from everywhere. */
const crossed = (picture: Board['picture'], x: number, y: number, half: number, low: number, high: number): Board[] => [upright(picture, x - half, y, x + half, y, low, high), upright(picture, x, y - half, x, y + half, low, high)];
/** What turns under a taxi of the air, seen from every side. */
const pod = (x: number, y: number): Board[] => [upright('pod', x - 0.4, y - 0.36, x + 0.4, y - 0.36, 0.1, 0.55), upright('pod', x - 0.4, y + 0.36, x + 0.4, y + 0.36, 0.1, 0.55), upright('pod', x - 0.36, y - 0.4, x - 0.36, y + 0.4, 0.1, 0.55), upright('pod', x + 0.36, y - 0.4, x + 0.36, y + 0.4, 0.1, 0.55)];

/** The faces of its round and thick parts, made when they are first asked for. They go with its slopes, so that whatever looks at those finds them. */
const solid = (id: string, build: (s: Shape) => void): Roof => {
  let faces: readonly Face[] | undefined;
  const make = () => faces ?? (faces = (() => { const s = new Shape(); build(s); return s.faces; })());
  return { picture: `skin ${id}`, x: 0, y: 0, w: 0, h: 0, from: 0, to: 0, make };
};
const list = <T extends Record<string, LargeInfo>>(pieces: T): { readonly [K in keyof T]: LargeInfo } =>
  Object.fromEntries(Object.entries(pieces).map(([id, p]) => [id, SOLIDS[id] ? { ...p, roofs: [...(p.roofs ?? []), solid(id, SOLIDS[id])] } : p])) as { readonly [K in keyof T]: LargeInfo };
export const LARGES = list({
  bed: { number: 0, name: 'Bed', kind: 'Furniture', tags: ['Tavern', 'Castle', 'Town', 'Guard house', 'City', 'Old West'], w: 1, h: 2, boxes: [box(0.1, 0.1, 0.8, 1.8, 0.35), box(0.1, 0, 0.8, 0.1, 0.8), box(0.1, 1.9, 0.8, 0.1, 0.5)] },
  bench: { number: 1, name: 'Bench', kind: 'Furniture', tags: ['Tavern', 'Castle', 'Town', 'Guard house', 'Arena', 'Camp', 'City', 'Old West', 'Railway'], w: 2, h: 1, boxes: [box(0.1, 0.3, 1.8, 0.4, 0.3)] },
  stage: { number: 2, name: 'Stage', kind: 'Architecture', tags: ['Tavern', 'Town', 'Bar', 'Saloon'], w: 3, h: 2, boxes: [box(0, 0, 3, 2, 0.4)] },
  wideStairs: { number: 3, name: 'Wide stairs', kind: 'Architecture', tags: ['Dungeon', 'Castle', 'Town', 'Throne room', 'Temple'], w: 2, h: 2, boxes: [box(0, 0, 2, 0.5, 0.8, 'ashlar'), box(0, 0.5, 2, 0.5, 0.6, 'ashlar'), box(0, 1, 2, 0.5, 0.4, 'ashlar'), box(0, 1.5, 2, 0.5, 0.2, 'ashlar')] },
  woodBridge: { number: 4, name: 'Wooden bridge', kind: 'Architecture', tags: ['Dungeon', 'Town', 'Wilds', 'River', 'Mine', 'Sewer'], w: 2, h: 3, boxes: [], boards: [rail(0.05), rail(1.95)], deck: 0.15 },
  wagon: {
    number: 5, name: 'Wagon', kind: 'Vehicles', tags: ['Town', 'Wilds', 'Market', 'River', 'Camp', 'Harbor', 'Old West'], w: 2, h: 3,
    boxes: [box(0.4, 0.8, 1.2, 2, 0.5), box(0.4, 0.8, 0.1, 2, 0.8), box(1.5, 0.8, 0.1, 2, 0.8), box(0.4, 2.7, 1.2, 0.1, 0.8), box(0.4, 0.7, 1.2, 0.1, 0.8), box(0.9, 0, 0.2, 0.7, 0.3)],
  },
  bunkBed: { number: 6, name: 'Bunk bed', kind: 'Furniture', tags: ['Castle', 'Town', 'Guard house'], w: 1, h: 2, boxes: [box(0.1, 0.1, 0.8, 1.8, 0.9)], boards: [upright('bunk', 0.09, 0.1, 0.09, 1.9, 0, 0.92), upright('bunk', 0.91, 0.1, 0.91, 1.9, 0, 0.92)] },
  stoneBridge: { number: 7, name: 'Stone bridge', kind: 'Architecture', tags: ['Castle', 'Town', 'Wilds', 'River'], w: 2, h: 3, boxes: [], boards: [rail(0.05, 'parapet'), rail(0.13, 'parapet'), rail(1.87, 'parapet'), rail(1.95, 'parapet')], deck: 0.15, edge: 'ashlar' },
  marketStall: {
    number: 8, name: 'Market stall', kind: 'Outdoors', tags: ['Town', 'Market'], w: 3, h: 2,
    boxes: [box(0.2, 1.2, 2.6, 0.6, 0.5)],
    boards: [...pole(0.15, 0.95, 1.85), ...pole(2.85, 0.95, 1.85), ...pole(0.15, 1.9, 1.5), ...pole(2.85, 1.9, 1.5)],
    roofs: [{ picture: 'awning', x: 0, y: 0.9, w: 3, h: 1.1, from: 1.85, to: 1.45 }],
  },
  carriage: {
    number: 9, name: 'Carriage', kind: 'Vehicles', tags: ['Castle', 'Town', 'Old West'], w: 2, h: 3,
    boxes: [box(0.4, 0.9, 1.2, 1.8, 0.95), box(0.5, 0.5, 1, 0.4, 0.6), box(0.9, 0, 0.2, 0.5, 0.3)],
    boards: [upright('coach', 0.39, 0.9, 0.39, 2.7, 0.15, 0.97), upright('coach', 1.61, 0.9, 1.61, 2.7, 0.15, 0.97), upright('coachEnd', 0.4, 0.89, 1.6, 0.89, 0.15, 0.97), upright('coachEnd', 0.4, 2.71, 1.6, 2.71, 0.15, 0.97), wheel(0.3, 1), wheel(1.7, 1), wheel(0.3, 2.5), wheel(1.7, 2.5)],
  },
  brokenCart: {
    number: 10, name: 'Broken cart', kind: 'Vehicles', tags: ['Town', 'Wilds', 'Arena', 'River'], w: 2, h: 2,
    boxes: [box(0.5, 0.3, 1, 0.3, 0.3), box(0.9, 1.5, 0.2, 0.5, 0.1)],
    boards: [wheel(0.35, 0.75)],
    roofs: [{ picture: 'cartBed', x: 0.45, y: 0.25, w: 1.1, h: 1.3, from: 0.6, to: 0.05 }],
  },
  fishingBoat: {
    number: 11, name: 'Fishing boat', kind: 'Vehicles', tags: ['Town', 'Wilds', 'River', 'Harbor'], w: 2, h: 4,
    boxes: [box(0.8, 0.1, 0.4, 0.3, 0.65), box(0.5, 0.4, 1, 0.4, 0.6), box(0.3, 0.8, 1.4, 2.7, 0.3), box(0.3, 0.8, 0.1, 2.7, 0.55), box(1.6, 0.8, 0.1, 2.7, 0.55), box(0.4, 3.5, 1.2, 0.3, 0.6), box(0.4, 2.7, 1.2, 0.2, 0.45)],
    boards: [upright('hull', 0.29, 0.8, 0.29, 3.5, 0, 0.57), upright('hull', 1.71, 0.8, 1.71, 3.5, 0, 0.57), upright('hull', 0.4, 3.81, 1.6, 3.81, 0, 0.62), upright('hull', 0.5, 0.39, 1.5, 0.39, 0, 0.62), ...pole(1, 1.4, 2.7), upright('sail', 1, 1.45, 1, 3.1, 0.95, 2.5)],
  },
  pew: { number: 12, name: 'Pew', kind: 'Furniture', tags: ['Temple'], w: 2, h: 1, boxes: [box(0.1, 0.3, 1.8, 0.4, 0.3), box(0.1, 0.7, 1.8, 0.1, 0.7)] },
  organ: {
    number: 13, name: 'Pipe organ', kind: 'Decor', tags: ['Temple'], w: 3, h: 1,
    boxes: [box(0.1, 0.1, 2.8, 0.5, 0.9), box(0.8, 0.6, 1.4, 0.2, 0.6)],
    boards: [upright('pipes', 0.2, 0.2, 2.8, 0.2, 0.85, 2.5), upright('pipes', 0.2, 0.5, 2.8, 0.5, 0.85, 2)],
  },
  crane: {
    number: 14, name: 'Harbor crane', kind: 'Vehicles', tags: ['Harbor'], w: 2, h: 2,
    boxes: [box(0.6, 1.1, 0.8, 0.8, 0.3)],
    boards: [...pole(1, 1.5, 2.8), upright('pole', 0.9, 1.5, 1.1, 1.5, 0, 2.8), upright('beam', 1, 1.7, 1, 0.3, 2.5, 2.7), upright('hook', 0.7, 0.4, 1.3, 0.4, 0.7, 2.55), upright('hook', 1, 0.1, 1, 0.7, 0.7, 2.55)],
  },
  gangplank: { number: 15, name: 'Gangplank', kind: 'Architecture', tags: ['Harbor', 'River'], w: 1, h: 3, boxes: [], deck: 0.15 },
  tent: {
    number: 16, name: 'Tent', kind: 'Outdoors', tags: ['Camp', 'Wilds'], w: 3, h: 2, boxes: [],
    boards: [upright('tentEnd', 0.15, 0.05, 0.15, 1, 0, 1.6), upright('tentEnd', 0.15, 1.95, 0.15, 1, 0, 1.6), upright('tentFlap', 2.85, 0.05, 2.85, 1, 0, 1.6), upright('tentFlap', 2.85, 1.95, 2.85, 1, 0, 1.6)],
    roofs: [{ picture: 'canvas', x: 0.1, y: 0, w: 2.8, h: 1, from: 0.02, to: 1.62 }, { picture: 'canvas', x: 0.1, y: 1, w: 2.8, h: 1, from: 1.62, to: 0.02 }],
  },
  coffin: { number: 17, name: 'Coffin', kind: 'Decor', tags: ['Graveyard', 'Temple', 'Dungeon', 'Old West'], w: 1, h: 2, boxes: [box(0.3, 0.1, 0.4, 0.2, 0.4), box(0.2, 0.3, 0.6, 0.6, 0.4), box(0.3, 0.9, 0.4, 0.9, 0.4)] },
  car: {
    number: 18, name: 'Car', kind: 'Vehicles', tags: ['City'], w: 2, h: 3,
    boxes: [box(0.3, 0.1, 1.4, 2.8, 0.5, 'glass'), box(0.4, 1, 1.2, 1.4, 0.85, 'glass')],
    boards: [upright('carSide', 0.28, 0.1, 0.28, 2.9, 0, 0.87), upright('carSide', 1.72, 0.1, 1.72, 2.9, 0, 0.87), upright('carNose', 0.3, 0.08, 1.7, 0.08, 0, 0.52), upright('carTail', 0.3, 2.92, 1.7, 2.92, 0, 0.52)],
  },
  airTaxi: {
    number: 19, name: 'Air taxi', kind: 'Vehicles', tags: ['City'], w: 3, h: 3,
    boxes: [box(0.9, 0.4, 1.2, 2.2, 0.9, 'glass'), box(0.2, 0.2, 0.6, 0.7, 0.5, 'glass'), box(2.2, 0.2, 0.6, 0.7, 0.5, 'glass'), box(0.2, 2.1, 0.6, 0.7, 0.5, 'glass'), box(2.2, 2.1, 0.6, 0.7, 0.5, 'glass')],
    boards: [upright('taxiSide', 0.88, 0.4, 0.88, 2.6, 0.05, 0.95), upright('taxiSide', 2.12, 0.4, 2.12, 2.6, 0.05, 0.95), upright('taxiEnd', 0.9, 0.38, 2.1, 0.38, 0.05, 0.95), upright('taxiEnd', 0.9, 2.62, 2.1, 2.62, 0.05, 0.95), ...pod(0.5, 0.55), ...pod(2.5, 0.55), ...pod(0.5, 2.45), ...pod(2.5, 2.45)],
  },
  dumpster: { number: 20, name: 'Dumpster', kind: 'Storage', tags: ['City'], w: 2, h: 1, boxes: [box(0.1, 0.1, 1.8, 0.8, 0.9, 'ribbed')] },
  noodleStall: {
    number: 21, name: 'Noodle stall', kind: 'Outdoors', tags: ['City', 'Bar'], w: 3, h: 2,
    boxes: [box(0.2, 1.1, 2.6, 0.7, 0.6), box(0.4, 1.2, 0.4, 0.4, 0.8, 'glass'), box(1, 1.2, 0.4, 0.4, 0.8, 'glass'), box(0.3, 0.2, 0.7, 0.4, 0.5)],
    boards: [...pole(0.15, 0.85, 1.95), ...pole(2.85, 0.85, 1.95), ...pole(0.15, 1.9, 1.6), ...pole(2.85, 1.9, 1.6), upright('lanterns', 0.2, 1.97, 2.8, 1.97, 1.15, 1.56)],
    roofs: [{ picture: 'redAwning', x: 0, y: 0.8, w: 3, h: 1.2, from: 1.95, to: 1.55 }],
  },
  billboard: {
    number: 22, name: 'Billboard', kind: 'Decor', tags: ['City'], w: 3, h: 1, boxes: [],
    boards: [...pole(0.5, 0.5, 1.2, 'steelPole', 0.08), ...pole(2.5, 0.5, 1.2, 'steelPole', 0.08), upright('billboard', 0.1, 0.5, 2.9, 0.5, 1.1, 2.8)],
  },
  skylight: { number: 23, name: 'Skylight', kind: 'Architecture', tags: ['City'], w: 2, h: 2, boxes: [box(0.1, 0.1, 1.8, 1.8, 0.3, 'steel')] },
  locomotive: {
    number: 24, name: 'Locomotive', kind: 'Vehicles', tags: ['Railway', 'Old West'], w: 2, h: 4,
    boxes: [box(0.4, 0.5, 1.2, 3.3, 0.65, 'glass'), box(0.6, 2.7, 0.8, 1.1, 0.95, 'glass')],
    boards: [
      upright('engineSide', 0.28, 0.5, 0.28, 3.9, 0, 1.8), upright('engineSide', 1.72, 0.5, 1.72, 3.9, 0, 1.8), upright('boiler', 0.55, 0.65, 0.55, 2.65, 0.6, 1.35), upright('boiler', 1.45, 0.65, 1.45, 2.65, 0.6, 1.35),
      upright('engineNose', 0.5, 0.62, 1.5, 0.62, 0.35, 1.45), upright('cabFront', 0.28, 2.6, 1.72, 2.6, 0.6, 1.75), upright('cabFront', 0.28, 3.9, 1.72, 3.9, 0.5, 1.75), ...crossed('chimney', 1, 1.02, 0.3, 1.33, 2.2), ...crossed('dome', 1, 1.75, 0.22, 1.33, 1.75),
    ],
    roofs: [{ picture: 'cowcatcher', x: 0.3, y: 0.05, w: 1.4, h: 0.57, from: 0.04, to: 0.55 }, { picture: 'boilerTop', x: 0.55, y: 0.65, w: 0.9, h: 2, from: 1.35, to: 1.35 }, { picture: 'engineRoof', x: 0.2, y: 2.52, w: 1.6, h: 1.46, from: 1.82, to: 1.82 }],
  },
  railCar: {
    number: 25, name: 'Railway car', kind: 'Vehicles', tags: ['Railway', 'Old West'], w: 2, h: 4,
    boxes: [box(0.3, 0.2, 1.4, 3.6, 0.9, 'glass')],
    boards: [upright('railCarSide', 0.28, 0.1, 0.28, 3.9, 0, 1.72), upright('railCarSide', 1.72, 0.1, 1.72, 3.9, 0, 1.72), upright('railCarEnd', 0.28, 0.1, 1.72, 0.1, 0, 1.72), upright('railCarEnd', 0.28, 3.9, 1.72, 3.9, 0, 1.72)],
    roofs: [{ picture: 'carRoof', x: 0.2, y: 0.04, w: 1.6, h: 3.92, from: 1.74, to: 1.74 }],
  },
  waterTower: {
    number: 26, name: 'Water tower', kind: 'Architecture', tags: ['Railway', 'Old West'], w: 2, h: 2, boxes: [],
    boards: [
      ...pole(0.35, 0.35, 1.5, 'pole', 0.07), ...pole(1.65, 0.35, 1.5, 'pole', 0.07), ...pole(0.35, 1.65, 1.5, 'pole', 0.07), ...pole(1.65, 1.65, 1.5, 'pole', 0.07),
      upright('beam', 0.3, 0.35, 1.7, 0.35, 0.75, 0.9), upright('beam', 0.3, 1.65, 1.7, 1.65, 0.75, 0.9), upright('beam', 0.35, 0.3, 0.35, 1.7, 0.75, 0.9), upright('beam', 1.65, 0.3, 1.65, 1.7, 0.75, 0.9),
      upright('tank', 0.28, 0.28, 1.72, 0.28, 1.45, 2.5), upright('tank', 0.28, 1.72, 1.72, 1.72, 1.45, 2.5), upright('tank', 0.28, 0.28, 0.28, 1.72, 1.45, 2.5), upright('tank', 1.72, 0.28, 1.72, 1.72, 1.45, 2.5),
    ],
    roofs: [{ picture: 'boardRoof', x: 0.15, y: 0.15, w: 1.7, h: 0.85, from: 2.46, to: 2.85 }, { picture: 'boardRoof', x: 0.15, y: 1, w: 1.7, h: 0.85, from: 2.85, to: 2.46 }],
  },
  coveredWagon: {
    number: 27, name: 'Covered wagon', kind: 'Vehicles', tags: ['Old West', 'Desert', 'Camp', 'Wilds'], w: 3, h: 2,
    boxes: [box(0.3, 0.45, 1.9, 1.1, 0.6), box(2.2, 0.9, 0.7, 0.2, 0.3)],
    boards: [
      ...[0.65, 1.9].flatMap((x) => [0.34, 1.66].map((y) => upright('wheel', x - 0.36, y, x + 0.36, y, 0, 0.72))),
      upright('hoopEnd', 0.24, 0.42, 0.24, 1.58, 0.6, 1.62), upright('hoopEnd', 2.26, 0.42, 2.26, 1.58, 0.6, 1.62),
    ],
    roofs: ([[0.38, 0.14, 0.6, 1.2], [0.52, 0.2, 1.2, 1.5], [0.72, 0.28, 1.5, 1.63], [1, 0.28, 1.63, 1.5], [1.28, 0.2, 1.5, 1.2], [1.48, 0.14, 1.2, 0.6]] as const).map(([y, h, from, to]) => ({ picture: 'whiteCanvas', x: 0.22, y, w: 2.06, h, from, to })),
  },
  windPump: {
    number: 28, name: 'Wind pump', kind: 'Outdoors', tags: ['Old West', 'Town', 'Wilds'], w: 2, h: 2, boxes: [box(0.8, 0.8, 0.4, 0.4, 0.2, 'steel')],
    boards: [
      upright('lattice', 0.35, 0.4, 1.65, 0.4, 0, 2.4), upright('lattice', 0.35, 1.6, 1.65, 1.6, 0, 2.4), upright('lattice', 0.4, 0.35, 0.4, 1.65, 0, 2.4), upright('lattice', 1.6, 0.35, 1.6, 1.65, 0, 2.4),
      upright('vanes', 0.1, 0.3, 1.9, 0.3, 1.5, 3.3), upright('vane', 1, 0.3, 1, 1.95, 2.1, 2.75),
    ],
  },
  /** As wide as a train, which brings its own under it: one square has one larger piece. Rails of one square are for mine carts. */
  trainTrack: { number: 29, name: 'Train track', kind: 'Architecture', tags: ['Railway', 'Old West'], w: 2, h: 2, boxes: [] },
  /** A mast is one square; this one has its yard and its sail, as wide as the deck. */
  sailMast: {
    number: 30, name: 'Mast with a sail', kind: 'Architecture', tags: ['Ship', 'Harbor'], w: 3, h: 1, boxes: [box(1.3, 0.3, 0.4, 0.4, 0.2)],
    boards: [...pole(1.5, 0.5, 4.4, 'pole', 0.09), upright('squareSail', 0.05, 0.42, 2.95, 0.42, 1.2, 3.8)],
  },
  lighthouse: {
    number: 31, name: 'Lighthouse', kind: 'Architecture', tags: ['Harbor', 'Island'], w: 2, h: 2, boxes: [box(0.1, 0.1, 1.8, 1.8, 0.3, 'ashlar')],
    boards: [
      upright('lightTower', 0.25, 0.4, 1.75, 0.4, 0.3, 3.7), upright('lightTower', 0.25, 1.6, 1.75, 1.6, 0.3, 3.7), upright('lightTower', 0.4, 0.25, 0.4, 1.75, 0.3, 3.7), upright('lightTower', 1.6, 0.25, 1.6, 1.75, 0.3, 3.7),
      upright('lightRoom', 0.4, 0.5, 1.6, 0.5, 3.68, 4.4), upright('lightRoom', 0.4, 1.5, 1.6, 1.5, 3.68, 4.4), upright('lightRoom', 0.5, 0.4, 0.5, 1.6, 3.68, 4.4), upright('lightRoom', 1.5, 0.4, 1.5, 1.6, 3.68, 4.4),
    ],
    roofs: [{ picture: 'redRoof', x: 0.35, y: 0.35, w: 1.3, h: 0.65, from: 4.36, to: 4.9 }, { picture: 'redRoof', x: 0.35, y: 1, w: 1.3, h: 0.65, from: 4.9, to: 4.36 }],
  },
  wreck: {
    number: 32, name: 'Shipwreck', kind: 'Outdoors', tags: ['Island', 'Sea cave', 'Harbor'], w: 3, h: 4, boxes: [box(1.4, 0.1, 0.2, 3.8, 0.3)],
    boards: [...[0.56, 1.21, 1.86, 2.56, 3.26].map((y, i) => upright('rib', i % 2 ? 0.1 : 0.3, y, i % 2 ? 2.9 : 2.7, y, 0, [1, 1.4, 1.5, 1.3, 0.9][i]!)), upright('brokenSide', 0.36, 0.4, 0.36, 3.5, 0, 0.95), upright('brokenSide', 2.64, 3.5, 2.64, 0.4, 0, 0.8)],
  },
  ropeBridge: { number: 33, name: 'Rope bridge', kind: 'Architecture', tags: ['Island', 'Sea cave', 'Wilds'], w: 1, h: 3, boxes: [], boards: [upright('ropeSide', 0.1, 0, 0.1, 3, 0.1, 0.8), upright('ropeSide', 0.9, 0, 0.9, 3, 0.1, 0.8)], deck: 0.15 },
  raft: {
    number: 34, name: 'Raft', kind: 'Vehicles', tags: ['Island', 'River', 'Harbor'], w: 2, h: 2, boxes: [box(0.1, 0.1, 1.8, 1.8, 0.2)],
    boards: [...pole(1, 0.95, 2.1), upright('raftSail', 0.35, 0.9, 1.65, 0.9, 0.6, 2)],
  },
  palmHut: {
    number: 35, name: 'Palm hut', kind: 'Architecture', tags: ['Island'], w: 3, h: 3, boxes: [],
    boards: [...pole(0.31, 0.31, 1.7, 'pole', 0.06), ...pole(2.71, 0.31, 1.7, 'pole', 0.06), ...pole(0.31, 2.71, 1.7, 'pole', 0.06), ...pole(2.71, 2.71, 1.7, 'pole', 0.06), upright('beam', 0.3, 0.31, 2.7, 0.31, 1.55, 1.7), upright('beam', 0.3, 2.71, 2.7, 2.71, 1.55, 1.7)],
    roofs: [{ picture: 'thatch', x: 0, y: 0, w: 3, h: 1.5, from: 1.55, to: 2.6 }, { picture: 'thatch', x: 0, y: 1.5, w: 3, h: 1.5, from: 2.6, to: 1.55 }],
  },
  starship: {
    number: 36, name: 'Small starship', kind: 'Vehicles', tags: ['Space station', 'Starship', 'Alien planet'], w: 3, h: 4,
    boxes: [box(0.9, 0.4, 1.2, 0.7, 0.7, 'glass'), box(0.9, 1.1, 1.2, 2.6, 0.95, 'glass')],
    boards: [
      upright('shipSide', 0.88, 0.2, 0.88, 3.8, 0.06, 1.26), upright('shipSide', 2.12, 0.2, 2.12, 3.8, 0.06, 1.26), upright('shipNose', 0.88, 0.3, 2.12, 0.3, 0.06, 0.82), upright('shipTail', 0.88, 3.78, 2.12, 3.78, 0.06, 1.24),
      upright('shipFin', 0.06, 2.5, 0.06, 3.55, 0.36, 1.26), upright('shipFin', 2.94, 2.5, 2.94, 3.55, 0.36, 1.26),
    ],
    roofs: [{ picture: 'shipGlass', x: 0.88, y: 0.3, w: 1.24, h: 0.77, from: 0.81, to: 1.25 }, { picture: 'shipTop', x: 0.88, y: 1.07, w: 1.24, h: 2.73, from: 1.25, to: 1.25 }, { picture: 'leftWing', x: 0, y: 1.75, w: 0.9, h: 1.8, from: 0.48, to: 0.48 }, { picture: 'rightWing', x: 2.1, y: 1.75, w: 0.9, h: 1.8, from: 0.48, to: 0.48 }],
  },
  crashedShip: {
    number: 37, name: 'Crashed ship', kind: 'Outdoors', tags: ['Alien planet', 'Desert'], w: 3, h: 3,
    boxes: [box(1, 0.4, 1, 0.9, 0.9, 'glass'), box(1, 1.3, 1, 0.9, 0.4, 'glass')],
    boards: [upright('wreckSide', 0.9, 0.2, 0.9, 2.8, 0, 1.5), upright('wreckSide', 2.1, 0.2, 2.1, 2.8, 0, 1.5), upright('shipTail', 0.9, 0.2, 2.1, 0.2, 0.45, 1.5)],
    roofs: [{ picture: 'burntTop', x: 0.9, y: 0.2, w: 1.2, h: 2.6, from: 1.5, to: 0.1 }, { picture: 'rightWing', x: 2.1, y: 1, w: 0.85, h: 1.3, from: 0.75, to: 0.12 }],
  },
  moonHut: {
    number: 38, name: 'Moon hut', kind: 'Architecture', tags: ['Alien planet', 'Space station'], w: 3, h: 3,
    boxes: [box(0.2, 0.2, 2.6, 2.6, 0.6, 'glass'), box(0.2, 0.7, 2.6, 1.6, 0.95, 'glass')],
    boards: [upright('hutEnd', 0.14, 0.15, 0.14, 2.85, 0, 1.9), upright('hutEnd', 2.86, 0.15, 2.86, 2.85, 0, 1.9), upright('hutSide', 0.15, 0.17, 2.85, 0.17, 0, 0.66), upright('hutSide', 0.15, 2.83, 2.85, 2.83, 0, 0.66)],
    roofs: ([[0.17, 0.25, 0.62, 1.12], [0.42, 0.33, 1.12, 1.52], [0.75, 0.4, 1.52, 1.81], [1.15, 0.35, 1.81, 1.9], [1.5, 0.35, 1.9, 1.81], [1.85, 0.4, 1.81, 1.52], [2.25, 0.33, 1.52, 1.12], [2.58, 0.25, 1.12, 0.62]] as const).map(([y, h, from, to]) => ({ picture: 'hutTop', x: 0.12, y, w: 2.76, h, from, to })),
  },
  moonRover: {
    number: 39, name: 'Moon rover', kind: 'Vehicles', tags: ['Alien planet', 'Space station'], w: 2, h: 3,
    boxes: [box(0.42, 0.3, 1.16, 2.4, 0.5, 'glass'), box(0.55, 0.9, 0.9, 0.5, 0.75, 'panels')],
    boards: [
      upright('roverSide', 0.4, 0.3, 0.4, 2.7, 0.25, 0.85), upright('roverSide', 1.6, 0.3, 1.6, 2.7, 0.25, 0.85), upright('roverFront', 0.4, 0.29, 1.6, 0.29, 0.25, 0.85), upright('roverFront', 0.4, 2.71, 1.6, 2.71, 0.25, 0.85),
      ...[0.53, 1.5, 2.47].flatMap((y) => [0.24, 1.76].map((x) => upright('roverWheel', x, y - 0.36, x, y + 0.36, 0, 0.72))), ...pole(0.55, 2, 1.5, 'steelPole', 0.03), ...pole(1.45, 2, 1.5, 'steelPole', 0.03),
    ],
    roofs: [{ picture: 'solarPanel', x: 0.42, y: 1.5, w: 1.16, h: 0.95, from: 1.35, to: 1.62 }],
  },
  landingPad: { number: 40, name: 'Landing pad', kind: 'Architecture', tags: ['Space station', 'Alien planet', 'City'], w: 3, h: 3, boxes: [box(0, 0, 3, 3, 0.12, 'steel')] },
  bigDish: {
    number: 41, name: 'Large dish', kind: 'Architecture', tags: ['Alien planet', 'Space station'], w: 2, h: 2, boxes: [box(0.6, 0.6, 0.8, 0.8, 0.4, 'steel')],
    boards: [...pole(1, 0.95, 2, 'steelPole', 0.1), upright('dishFace', 0.05, 1.2, 1.95, 1.2, 1.1, 3), upright('dishBack', 0.05, 1.17, 1.95, 1.17, 1.1, 3), upright('dishSide', 1, 0.6, 1, 1.95, 1.1, 3)],
  },
  bandstand: {
    number: 42, name: 'Bandstand', kind: 'Architecture', tags: ['Festival', 'Town'], w: 3, h: 3, boxes: [box(0.12, 0.12, 2.76, 2.76, 0.35, 'ashlar')],
    boards: [
      ...[0.24, 2.76].flatMap((x) => [0.24, 1.5, 2.76].flatMap((y) => pole(x, y, 2, 'bandPost'))), ...pole(1.5, 0.24, 2, 'bandPost'),
      upright('bandRail', 0.2, 0.22, 2.8, 0.22, 0.35, 0.95), upright('bandRail', 0.22, 0.2, 0.22, 2.8, 0.35, 0.95), upright('bandRail', 2.78, 0.2, 2.78, 2.8, 0.35, 0.95), upright('bandGable', 0.12, 0.1, 0.12, 2.9, 2, 2.7), upright('bandGable', 2.88, 0.1, 2.88, 2.9, 2, 2.7),
    ],
    roofs: [{ picture: 'clayTiles', x: 0.02, y: 0.02, w: 2.96, h: 1.48, from: 1.94, to: 2.72 }, { picture: 'clayTiles', x: 0.02, y: 1.5, w: 2.96, h: 1.48, from: 2.72, to: 1.94 }],
  },
  chapelFront: {
    // The wall is at the back of its squares, so who stands there is on the steps before it.
    number: 43, name: 'Chapel front', kind: 'Architecture', tags: ['Town', 'Festival', 'Temple'], w: 3, h: 1, boxes: [box(0.04, 0.32, 2.92, 0.5, 0.3, 'ashlar')],
    boards: [upright('chapelBack', 0.02, 0.05, 2.98, 0.05, 0, 3.5), upright('chapelWall', 0.02, 0.31, 2.98, 0.31, 0, 3.5), upright('chapelEnd', 0.03, 0.05, 0.03, 0.31, 0, 2.15), upright('chapelEnd', 2.97, 0.05, 2.97, 0.31, 0, 2.15)],
    roofs: [{ picture: 'clayTiles', x: 0.03, y: 0.05, w: 2.94, h: 0.26, from: 2.14, to: 2.14 }],
  },
  stiltHouse: {
    number: 44, name: 'House on stilts', kind: 'Architecture', tags: ['River', 'Rainforest'], w: 3, h: 3, boxes: [box(0.12, 0.12, 2.76, 2.76, 0.4)],
    boards: [...[0.3, 2.7].flatMap((x) => [0.3, 2.2].flatMap((y) => pole(x, y, 1.9))), upright('reedWall', 0.2, 0.24, 2.8, 0.24, 0.4, 1.9), upright('reedWall', 0.24, 0.2, 0.24, 2.3, 0.4, 1.9), upright('rail', 2.76, 0.2, 2.76, 2.8, 0.4, 1)],
    roofs: [{ picture: 'thatch', x: 0, y: 0, w: 3, h: 1.25, from: 1.75, to: 2.7 }, { picture: 'thatch', x: 0, y: 1.25, w: 3, h: 1.25, from: 2.7, to: 1.75 }],
  },
  giantTree: { number: 45, name: 'Giant tree', kind: 'Outdoors', tags: ['Rainforest', 'Wilds'], w: 3, h: 3, boxes: [], boards: crossed('bigTrunk', 1.5, 1.5, 1.5, 0, 4.2) },
  oxCart: {
    number: 46, name: 'Ox cart', kind: 'Vehicles', tags: ['Ranch', 'Market', 'Town'], w: 2, h: 3, boxes: [box(0.42, 0.8, 1.16, 1.9, 0.6), box(0.92, 0.02, 0.16, 0.78, 0.5), box(0.4, 0.08, 1.2, 0.12, 0.6)],
    boards: [upright('oxWheel', 0.3, 1.25, 0.3, 2.25, 0, 1), upright('oxWheel', 1.7, 1.25, 1.7, 2.25, 0, 1), upright('cartStakes', 0.42, 0.8, 0.42, 2.7, 0.55, 1.25), upright('cartStakes', 1.58, 0.8, 1.58, 2.7, 0.55, 1.25)],
  },
  riverBoat: {
    number: 47, name: 'River boat', kind: 'Vehicles', tags: ['River', 'Rainforest', 'Harbor'], w: 2, h: 4,
    boxes: [box(0.8, 0.08, 0.4, 0.3, 0.6), box(0.5, 0.38, 1, 0.34, 0.55), box(0.32, 0.72, 1.36, 2.9, 0.3), box(0.42, 0.9, 1.16, 0.16, 0.45)],
    boards: [upright('boatSide', 0.31, 0.72, 0.31, 3.62, 0, 0.6), upright('boatSide', 1.69, 0.72, 1.69, 3.62, 0, 0.6), upright('boatEnd', 0.4, 3.64, 1.6, 3.64, 0, 0.6), upright('boatEnd', 0.5, 0.37, 1.5, 0.37, 0, 0.6), ...[0.36, 1.64].flatMap((x) => [1.56, 3.14].flatMap((y) => pole(x, y, 1.6)))],
    roofs: [{ picture: 'thatch', x: 0.24, y: 1.46, w: 1.52, h: 0.9, from: 1.6, to: 1.85 }, { picture: 'thatch', x: 0.24, y: 2.36, w: 1.52, h: 0.9, from: 1.85, to: 1.6 }],
  },
  pillowBed: { number: 48, name: 'Bed with seven pillows', kind: 'Furniture', tags: ["Witch's cave", 'Castle', 'Town'], w: 2, h: 2, boxes: [box(0.08, 0.1, 1.84, 1.84, 0.45)], boards: [upright('bedHead', 0.08, 0.1, 1.92, 0.1, 0, 1.25)] },
  terraceFront: {
    // As the chapel: the wall is at the back of its squares, and who stands there is on the steps.
    number: 49, name: 'Old city house front', kind: 'Architecture', tags: ['Foggy street', 'Haunted house'], w: 3, h: 1, boxes: [box(1.08, 0.32, 0.84, 0.6, 0.25, 'ashlar')],
    boards: [upright('terraceBack', 0.02, 0.05, 2.98, 0.05, 0, 3.5), upright('terraceWall', 0.02, 0.31, 2.98, 0.31, 0, 3.5), upright('terraceEnd', 0.03, 0.05, 0.03, 0.31, 0, 3.3), upright('terraceEnd', 2.97, 0.05, 2.97, 0.31, 0, 3.3)],
    roofs: [{ picture: 'slateTiles', x: 0.03, y: 0.05, w: 2.94, h: 0.26, from: 3.28, to: 3.28 }],
  },
  hansomCab: {
    number: 50, name: 'Hansom cab', kind: 'Vehicles', tags: ['Foggy street'], w: 2, h: 3, boxes: [box(0.5, 1, 1, 0.4, 0.35), box(0.42, 1.3, 1.16, 1.1, 0.4), box(0.7, 2.42, 0.6, 0.36, 0.95)],
    boards: [upright('cabShaft', 0.64, 0.04, 0.64, 1.24, 0.3, 0.6), upright('cabShaft', 1.34, 0.04, 1.34, 1.24, 0.3, 0.6), upright('cabSide', 0.42, 1.25, 0.42, 2.45, 0.25, 1.75), upright('cabSide', 1.58, 1.25, 1.58, 2.45, 0.25, 1.75), upright('cabBack', 0.42, 2.41, 1.58, 2.41, 0.25, 1.75), upright('cabApron', 0.42, 1.29, 1.58, 1.29, 0.25, 1.75), upright('cabWheel', 0.24, 1.25, 0.24, 2.45, 0, 1.2), upright('cabWheel', 1.76, 1.25, 1.76, 2.45, 0, 1.2)],
    roofs: [{ picture: 'cabTop', x: 0.38, y: 1.22, w: 1.24, h: 1.22, from: 1.68, to: 1.76 }],
  },
  carousel: {
    number: 51, name: 'Merry-go-round', kind: 'Decor', tags: ['Night fair', 'Festival'], w: 3, h: 3, boxes: [box(0.35, 0.1, 2.3, 2.8, 0.25), box(0.1, 0.35, 0.25, 2.3, 0.25), box(2.65, 0.35, 0.25, 2.3, 0.25)],
    boards: [
      ...crossed('rideMast', 1.5, 1.5, 0.4, 0.25, 2.25), upright('rideHorses', 0.2, 0.42, 2.8, 0.42, 0.25, 1.85), upright('rideHorses', 0.2, 2.58, 2.8, 2.58, 0.25, 1.85), upright('rideHorses', 0.42, 0.2, 0.42, 2.8, 0.25, 1.85), upright('rideHorses', 2.58, 0.2, 2.58, 2.8, 0.25, 1.85),
      upright('rideTrim', 0.1, 0.1, 2.9, 0.1, 1.75, 2.25), upright('rideTrim', 0.1, 2.9, 2.9, 2.9, 1.75, 2.25), upright('rideTrim', 0.1, 0.1, 0.1, 2.9, 1.75, 2.25), upright('rideTrim', 2.9, 0.1, 2.9, 2.9, 1.75, 2.25), upright('rideGable', 0.1, 0.1, 0.1, 2.9, 2.22, 2.95), upright('rideGable', 2.9, 0.1, 2.9, 2.9, 2.22, 2.95),
    ],
    roofs: [{ picture: 'stripedTop', x: 0.08, y: 0.08, w: 2.84, h: 1.42, from: 2.22, to: 2.95 }, { picture: 'stripedTop', x: 0.08, y: 1.5, w: 2.84, h: 1.42, from: 2.95, to: 2.22 }],
  },
  curtainedBed: {
    number: 52, name: 'Bed with curtains', kind: 'Furniture', tags: ['Haunted house', 'Castle'], w: 2, h: 2, boxes: [box(0.08, 0.1, 1.84, 1.84, 0.45)],
    boards: [upright('bedDrapes', 0.06, 0.08, 1.94, 0.08, 0, 2), ...[0.12, 1.88].flatMap((x) => pole(x, 1.86, 1.95, 'bedPost'))], roofs: [{ picture: 'velvetTop', x: 0.04, y: 0.04, w: 1.92, h: 0.7, from: 2, to: 1.94 }],
  },
  sleepingEye: { number: 53, name: 'Huge eye, nearly shut', kind: 'Decor', tags: ['Cult cellar', 'Sea cave'], w: 3, h: 3, boxes: [], boards: [upright('eyelid', 0.2, 0.78, 2.8, 0.78, 0, 0.5), upright('eyelid', 0.2, 2.24, 2.8, 2.24, 0, 0.5)] },
  dinosaurBones: { number: 54, name: 'Skeleton of a dinosaur', kind: 'Decor', tags: ['Library', 'Mad laboratory', 'Desert'], w: 2, h: 4, boxes: [box(0.1, 0.06, 1.8, 3.88, 0.2)], boards: [upright('boneSide', 1, 0.1, 1, 3.9, 0.2, 2.7), upright('boneJaw', 0.6, 0.62, 1.4, 0.62, 0.2, 2.7), ...[1.5, 1.8, 2.1].map((y) => upright('boneHoop', 0.64, y, 1.36, y, 0.95, 1.72))] },
  stormMachine: { number: 55, name: 'Lightning machine', kind: 'Decor', tags: ['Mad laboratory'], w: 2, h: 2, boxes: [box(0.1, 0.1, 1.8, 1.8, 0.4, 'steel')], boards: crossed('stormCoil', 1, 0.92, 0.9, 0.4, 3.3) },
});
export type Large = keyof typeof LARGES;
export const LARGE_IDS = Object.keys(LARGES) as [Large, ...Large[]];

/**
 * One of a game master's own pictures (ownThings.ts): its number among theirs, and its size. The number is never given
 * again, so on every map, in every kept place and in every old fight of theirs it is the same thing for ever.
 */
export type Own = `own:${number}:${number}x${number}`;
export type Piece = Large | Own;
/** How many numbers there are for each person. */
export const OWN_NUMBERS = 800;
/** In squares. */
export const MAX_OWN_SIDE = 4;
export const ownPiece = (number: number, w: number, h: number): Own => `own:${number}:${w}x${h}`;
/** Null for a piece of the app, and for what is none. */
export function ownOf(piece: Piece): { number: number; w: number; h: number } | null {
  const is = /^own:(0|[1-9]\d{0,2}):([1-9])x([1-9])$/.exec(piece);
  if (!is) return null;
  const [number, w, h] = [Number(is[1]), Number(is[2]), Number(is[3])];
  return number < OWN_NUMBERS && w <= MAX_OWN_SIDE && h <= MAX_OWN_SIDE ? { number, w, h } : null;
}
export const isOwn = (piece: Piece): piece is Own => !!ownOf(piece);
/** An own one has no boxes: it is a picture, which lies or stands (ownThings.ts). */
export function infoOf(piece: Piece): LargeInfo {
  const own = ownOf(piece);
  return own ? { number: own.number, name: 'One of your own', kind: 'Decor', tags: [], w: own.w, h: own.h, boxes: [] } : LARGES[piece as Large];
}
/** No piece is longer. */
export const LONGEST = Math.max(...LARGE_IDS.map((id) => Math.max(LARGES[id].w, LARGES[id].h)));

/** The squares it takes, turned like this. */
export const largeSize = (piece: Piece, turn: Turn): { w: number; h: number } => {
  const { w, h } = infoOf(piece);
  return turn % 2 ? { w: h, h: w } : { w, h };
};

/** Where a place of the piece goes when it is turned. */
export function turnedAt(piece: Piece, turn: Turn, x: number, y: number): [number, number] {
  const { w, h } = infoOf(piece);
  return turn === 0 ? [x, y] : turn === 1 ? [h - y, x] : turn === 2 ? [w - x, h - y] : [y, w - x];
}
/** And a rectangle of it. */
export function turnedRect<R extends { x: number; y: number; w: number; h: number }>(piece: Piece, turn: Turn, r: R): R {
  const [[ax, ay], [bx, by]] = [turnedAt(piece, turn, r.x, r.y), turnedAt(piece, turn, r.x + r.w, r.y + r.h)];
  return { ...r, x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(bx - ax), h: Math.abs(by - ay) };
}
export const boxesOf = (piece: Piece, turn: Turn): Box[] => infoOf(piece).boxes.map((b) => turnedRect(piece, turn, b));
export const boardsOf = (piece: Piece, turn: Turn): Board[] =>
  (infoOf(piece).boards ?? []).map((b) => {
    const [[x0, y0], [x1, y1]] = [turnedAt(piece, turn, b.x0, b.y0), turnedAt(piece, turn, b.x1, b.y1)];
    return { ...b, x0, y0, x1, y1 };
  });

const solidOf = (piece: Piece) => infoOf(piece).roofs?.find((r) => r.make);
/** The pictures that the round and thick parts of a piece are made of, and how many are beside and under each other on its one canvas. */
export function skinsOf(piece: Piece): { skins: string[]; cols: number; rows: number } {
  const skins = [...new Set(solidOf(piece)?.make!().map((f) => f.skin))];
  const cols = Math.ceil(Math.sqrt(skins.length));
  return { skins, cols, rows: Math.ceil(skins.length / cols) };
}
/** So much of each picture's edge is left out, or the one beside it shows from far. */
const EDGE = 3 / 128;

/**
 * The slopes and the faces as they are turned, a slope square by square, since a part may be under the fog: corners from
 * the bottom left round, and their places on the picture.
 */
export const roofsOf = (piece: Piece, turn: Turn): { picture: Roof['picture']; corners: [number, number, number][]; uv: [number, number, number, number] }[] =>
  (infoOf(piece).roofs ?? []).flatMap((r) => {
    if (r.make) {
      const { skins, cols, rows } = skinsOf(piece);
      return r.make().map((f) => {
        const i = skins.indexOf(f.skin);
        const [u, v] = [i % cols, rows - 1 - Math.floor(i / cols)];
        const inside = (k: number) => EDGE + k * (1 - EDGE * 2);
        return {
          picture: r.picture,
          corners: f.at.map(([x, y, z]): [number, number, number] => [...turnedAt(piece, turn, x, y), z]),
          uv: [(u + inside(f.uv[0])) / cols, (v + inside(f.uv[1])) / rows, (u + inside(f.uv[2])) / cols, (v + inside(f.uv[3])) / rows] as [number, number, number, number],
        };
      });
    }
    const [n, m] = [Math.ceil(r.w), Math.ceil(r.h)];
    return Array.from({ length: n * m }, (_, i) => {
      const [u0, v0] = [(i % n) / n, Math.floor(i / n) / m];
      const [u1, v1] = [u0 + 1 / n, v0 + 1 / m];
      const at = (u: number, v: number): [number, number, number] => [...turnedAt(piece, turn, r.x + u * r.w, r.y + v * r.h), r.from + (r.to - r.from) * v];
      return { picture: r.picture, corners: [at(u0, v1), at(u1, v1), at(u1, v0), at(u0, v0)], uv: [u0, 1 - v1, u1, 1 - v0] as [number, number, number, number] };
    });
  });

/** Four letters for each, from here on: none that a thing or a ground has. */
const FIRST = 0x100;
/** Of one's own: number, size and turn in one letter, up to the last there is before the halves of pairs (U+D800). */
const FIRST_OWN = 0x1000;
const OWN_LETTERS = MAX_OWN_SIDE * MAX_OWN_SIDE * 4;
export function largeLetter(piece: Piece, turn: Turn): string {
  const own = ownOf(piece);
  return String.fromCharCode(own ? FIRST_OWN + own.number * OWN_LETTERS + ((own.w - 1) * MAX_OWN_SIDE + own.h - 1) * 4 + turn : FIRST + infoOf(piece).number * 4 + turn);
}
export const LARGE_LETTERS: ReadonlyMap<string, { piece: Large; turn: Turn }> = new Map(LARGE_IDS.flatMap((piece) => ([0, 1, 2, 3] as const).map((turn) => [largeLetter(piece, turn), { piece, turn }] as const)));

/** What a letter says; undefined for one this version doesn't know. */
export function pieceOf(letter: string): { piece: Piece; turn: Turn } | undefined {
  const n = letter.charCodeAt(0) - FIRST_OWN;
  if (n < 0) return LARGE_LETTERS.get(letter);
  if (n >= OWN_NUMBERS * OWN_LETTERS) return undefined;
  const size = Math.floor((n % OWN_LETTERS) / 4);
  return { piece: ownPiece(Math.floor(n / OWN_LETTERS), Math.floor(size / MAX_OWN_SIDE) + 1, (size % MAX_OWN_SIDE) + 1), turn: (n % 4) as Turn };
}
