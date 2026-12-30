/** The larger pieces among the stars, as seaLarges.ts has those of the sea. */
import type { Board, Roof } from '../core/large.js';
import type { Pen } from './largeArt.js';
import { chance, dot, oval, type Ctx } from './pens.js';

type Tones = readonly [string, string, string];
const HULL: Tones = ['#b5ae9c', '#e2dccb', '#f7f3e7'];
const PAINT: Tones = ['#a4521f', '#d9762f', '#ee9a55'];
const STEEL: Tones = ['#454a54', '#747b88', '#9aa1ae'];
const DARK: Tones = ['#23262e', '#3b3f49', '#5a606c'];
const GLASS: Tones = ['#1d4a78', '#3d86bc', '#a8dcf4'];
const YELLOW: Tones = ['#a37c1e', '#e0b43c', '#f4d878'];
const BURNT = ['#2a2628', '#3c3638', '#565052'] as const;

/** A plate with its seam, its light and its shade. */
const plate = (ctx: Ctx, [dark, plain, light]: Tones, x: number, y: number, w: number, h: number) => { dot(ctx, plain, x, y, w, h); dot(ctx, light, x, y, w, 1); dot(ctx, light, x, y, 1, h); dot(ctx, dark, x, y + h - 1, w, 1); dot(ctx, dark, x + w - 1, y, 1, h); };

type SpaceLarge = 'starship' | 'crashedShip' | 'moonHut' | 'moonRover' | 'landingPad' | 'bigDish';
export const SPACE_DRAW: Record<SpaceLarge, (pen: Pen, raised: boolean) => void> = {
  starship({ fill, shade, slab, round }, raised) {
    shade(0.9, 0.25, 1.24, 3.55); shade(0.05, 1.9, 2.9, 1.7);
    if (raised) return;
    for (const s of [0, 1]) for (let k = 0; k < 8; k++) { const long = 0.24 + k * 0.09; fill(k === 7 ? HULL[0] : HULL[1], s ? 2.1 : 0.9 - long, 1.8 + k * 0.2, long, 0.21); fill(PAINT[1], s ? 2.1 + long - 0.12 : 0.9 - long, 1.8 + k * 0.2, 0.12, 0.21); }
    for (const x of [0, 2.88]) slab(PAINT, x, 2.6, 0.12, 0.95);
    for (const [y, w] of [[0.12, 0.6], [0.26, 0.86], [0.42, 1.06]] as const) slab(HULL, 1.5 - w / 2, y, w, 0.3);
    slab(HULL, 0.88, 0.6, 1.24, 3.1);
    slab(GLASS, 1.12, 0.46, 0.76, 0.5); fill(GLASS[2], 1.2, 0.52, 0.12, 0.34); fill(HULL[0], 1.48, 0.46, 0.04, 0.5);
    fill(PAINT[1], 1.4, 1.1, 0.2, 2.5); fill(PAINT[2], 1.4, 1.1, 0.04, 2.5);
    for (const y of [1.6, 2.5]) fill(HULL[0], 0.9, y, 1.2, 0.03);
    round(STEEL[0], 1.5, 2.05, 0.3); round(STEEL[2], 1.48, 2.03, 0.24); round(STEEL[1], 1.5, 2.05, 0.18);
    for (const x of [1.14, 1.5, 1.86]) { slab(DARK, x - 0.15, 3.66, 0.3, 0.24); fill('#6fd8f2', x - 0.1, 3.82, 0.2, 0.07); }
  },
  crashedShip({ fill, shade, slab, round }, raised) {
    for (const [x, y, r] of [[1.5, 2.5, 0.62], [0.9, 2.3, 0.36], [2.1, 2.4, 0.4]] as const) round('#6b5d50', x, y, r);
    for (const [x, y, r] of [[0.7, 2.7, 0.14], [2.4, 2.66, 0.18], [1.5, 2.88, 0.12], [2.7, 1.1, 0.12]] as const) round('#8a7a69', x, y, r);
    shade(0.9, 0.2, 1.2, 2.5);
    if (raised) return;
    for (let k = 0; k < 6; k++) { fill(HULL[1], 2.08, 1 + k * 0.14, 0.24 + k * 0.1, 0.15); fill(PAINT[1], 2.2 + k * 0.1, 1 + k * 0.14, 0.12, 0.15); }
    slab(HULL, 0.9, 0.2, 1.2, 2.3); slab(DARK, 0.96, 0.1, 1.08, 0.18);
    fill(PAINT[1], 1.4, 0.3, 0.2, 2); for (const y of [0.9, 1.6]) fill(HULL[0], 0.92, y, 1.16, 0.03);
    for (let k = 0; k < 26; k++) fill(BURNT[k % 3]!, 0.94 + chance(k, 1) * 0.98, 0.34 + chance(k, 2) * 1.9, 0.08 + chance(k, 3) * 0.16, 0.05 + chance(k, 4) * 0.12);
    slab(DARK, 1.06, 1.12, 0.34, 0.3); slab(DARK, 1.66, 0.54, 0.28, 0.24); fill('#ff9a40', 1.16, 1.24, 0.1, 0.06);
  },
  moonHut({ fill, shade, slab }, raised) {
    shade(0.15, 0.15, 2.7, 2.7);
    if (raised) { slab(STEEL, 0.15, 0.15, 2.7, 2.7); return; }
    for (const [k, tone] of [HULL[0], HULL[1], HULL[1], HULL[2], HULL[2], HULL[1], HULL[1], HULL[0]].entries()) fill(tone, 0.12, 0.15 + k * 0.3375, 2.76, 0.34);
    for (const x of [0.12, 0.78, 1.44, 2.1, 2.76]) slab(STEEL, x, 0.12, 0.12, 2.76);
    for (const x of [1, 2.3]) slab(GLASS, x - 0.02, 1.26, 0.32, 0.48);
    slab(DARK, 1.62, 1.36, 0.36, 0.28);
    slab(PAINT, 2.86, 1.1, 0.12, 0.8);
  },
  moonRover({ fill, shade, slab, round }, raised) {
    shade(0.35, 0.3, 1.3, 2.4);
    if (!raised) for (const x of [0.1, 1.62]) for (const y of [0.2, 1.15, 2.1]) { slab(DARK, x, y, 0.28, 0.66); for (let k = 0; k < 4; k++) fill(DARK[2], x + 0.03, y + 0.07 + k * 0.15, 0.22, 0.05); }
    slab(HULL, 0.42, 0.3, 1.16, 2.4); slab(STEEL, 0.5, 0.36, 1, 0.3);
    for (const x of [0.56, 1.06]) { slab(PAINT, x, 0.86, 0.38, 0.5); slab(PAINT, x, 1.28, 0.38, 0.12); }
    // In 3D these are on its box, and the panel is over them.
    if (raised) return;
    slab(['#1f3a70', '#2f5aa4', '#6c9ae0'], 0.46, 1.56, 1.08, 0.86); for (const x of [0.8, 1.14]) fill('#6c9ae0', x, 1.58, 0.03, 0.82); fill('#6c9ae0', 0.48, 1.98, 1.04, 0.03);
    round(HULL[0], 1.3, 2.56, 0.2); round(HULL[2], 1.29, 2.55, 0.16); round(STEEL[0], 1.3, 2.56, 0.04);
  },
  landingPad({ fill, slab, round }) {
    slab(STEEL, 0.03, 0.03, 2.94, 2.94);
    for (const x of [1, 2]) { fill(STEEL[0], x, 0.05, 0.03, 2.9); fill(STEEL[0], 0.05, x, 2.9, 0.03); }
    round(YELLOW[1], 1.5, 1.5, 1.22); round('#69707d', 1.5, 1.5, 1.1);
    // An H, as everywhere.
    for (const x of [1.02, 1.8]) fill(YELLOW[1], x, 0.95, 0.18, 1.1); fill(YELLOW[1], 1.2, 1.41, 0.6, 0.18);
    for (const [x, y] of [[0.22, 0.22], [2.78, 0.22], [0.22, 2.78], [2.78, 2.78]] as const) { round(DARK[0], x, y, 0.12); round('#ff6a50', x, y, 0.08); round('#ffd0c0', x - 0.02, y - 0.02, 0.03); }
  },
  bigDish({ fill, shade, slab, round }, raised) {
    shade(0.55, 0.7, 0.9, 0.9); slab(STEEL, 0.5, 0.6, 1, 1); for (const x of [0.56, 1.36]) for (const y of [0.66, 1.46]) round(DARK[1], x, y, 0.05);
    if (raised) return;
    round(HULL[0], 1, 0.95, 0.94); round(HULL[1], 1, 0.95, 0.9); round(HULL[2], 0.92, 0.87, 0.7); round(HULL[1], 1, 0.95, 0.62);
    for (const [x, y, w, h] of [[0.98, 0.06, 0.03, 1.78], [0.11, 0.94, 1.78, 0.03]] as const) fill(HULL[0], x, y, w, h);
    for (const [x, y] of [[0.6, 0.6], [1.4, 0.6], [1, 1.5]] as const) for (let t = 0; t < 1; t += 0.12) fill(STEEL[1], x + (1 - x) * t, y + (0.95 - y) * t, 0.06, 0.06);
    round(STEEL[0], 1, 0.95, 0.12); round('#e05048', 1, 0.95, 0.07);
  },
};

type SpaceBoard = Extract<Board['picture'], 'hutEnd' | 'hutSide'>;
/** Drawn 30 dots a square; what is left out is seen through. The left end is the first one of the board. */
export const SPACE_BOARDS: Record<SpaceBoard, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  hutEnd: { w: 81, h: 57, draw(ctx) {
    for (let x = 0; x < 81; x++) { const q = (x - 40) / 40.5; const top = 57 - Math.sqrt(Math.max(0, 1 - q * q)) * 57; dot(ctx, HULL[1], x, top, 1, 57 - top); dot(ctx, STEEL[1], x, top, 1, 4); dot(ctx, STEEL[2], x, top, 1, 1); }
    for (const x of [22, 58]) dot(ctx, HULL[0], x, 12, 1, 45); dot(ctx, HULL[0], 4, 34, 73, 1);
    plate(ctx, PAINT, 29, 19, 23, 38); plate(ctx, STEEL, 31, 21, 19, 36); dot(ctx, STEEL[0], 40, 22, 1, 35); for (const x of [32, 43]) { plate(ctx, GLASS, x, 26, 6, 8); } dot(ctx, '#8cec60', 54, 36, 3, 3);
    for (const x of [13, 67]) { oval(ctx, STEEL[0], x, 41, 6); oval(ctx, GLASS[1], x, 41, 4.4); dot(ctx, GLASS[2], x - 3, 38, 3, 1); }
    dot(ctx, STEEL[0], 0, 54, 81, 3);
  } },
  hutSide: { w: 81, h: 20, draw(ctx) { plate(ctx, HULL, 0, 0, 81, 20); for (const x of [0, 19, 39, 59, 78]) plate(ctx, STEEL, x, 0, 4, 20); for (const x of [30, 70]) { dot(ctx, STEEL[0], x - 5, 4, 10, 8); dot(ctx, GLASS[1], x - 4, 5, 8, 6); dot(ctx, GLASS[2], x - 3, 6, 3, 1); } dot(ctx, STEEL[0], 0, 17, 81, 3); } },
};

type SpaceRoof = Extract<Roof['picture'], 'hutTop' | 'solarPanel'>;
export const SPACE_ROOFS: Record<SpaceRoof, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  hutTop: { w: 81, h: 14, draw(ctx) { dot(ctx, HULL[1], 0, 0, 81, 14); dot(ctx, HULL[2], 0, 0, 81, 1); dot(ctx, HULL[0], 0, 13, 81, 1); for (const x of [0, 19, 39, 59, 78]) plate(ctx, STEEL, x, 0, 4, 14); } },
  solarPanel: { w: 34, h: 28, draw(ctx) { dot(ctx, STEEL[2], 0, 0, 34, 28); for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { dot(ctx, '#2f5aa4', 1 + k * 8, 1 + j * 9, 7, 8); dot(ctx, '#6c9ae0', 1 + k * 8, 1 + j * 9, 7, 1); dot(ctx, '#4674c0', 2 + k * 8, 3 + j * 9, 2, 4); } } },
};
