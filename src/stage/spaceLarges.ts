/** The larger pieces among the stars, as seaLarges.ts has those of the sea. */
import type { Board, Roof } from '../core/large.js';
import type { Pen } from './largeArt.js';
import { chance, dot, line, oval, type Ctx } from './pens.js';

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

type SpaceBoard = Extract<Board['picture'], 'shipSide' | 'shipNose' | 'shipTail' | 'shipFin' | 'wreckSide' | 'hutEnd' | 'hutSide' | 'roverSide' | 'roverFront' | 'roverWheel' | 'dishFace' | 'dishBack' | 'dishSide'>;
/** Drawn 30 dots a square; what is left out is seen through. The left end is the first one of the board. */
export const SPACE_BOARDS: Record<SpaceBoard, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  shipSide: { w: 108, h: 36, draw(ctx) {
    for (let x = 0; x < 108; x++) { const top = x < 26 ? 15 - x * 0.58 : 0; const foot = x < 18 ? 29 + x * 0.36 : x > 96 ? 36 - (x - 96) * 0.7 : 36; dot(ctx, HULL[1], x, top, 1, foot - top); dot(ctx, HULL[2], x, top, 1, 2); dot(ctx, HULL[0], x, foot - 4, 1, 4); }
    dot(ctx, PAINT[0], 4, 21, 104, 6); dot(ctx, PAINT[1], 4, 21, 104, 5); dot(ctx, PAINT[2], 4, 21, 104, 1);
    for (const x of [30, 58, 84]) dot(ctx, HULL[0], x, 1, 1, 34);
    for (let x = 13; x < 26; x++) dot(ctx, GLASS[1], x, 18 - (x - 9) * 0.56, 1, 5 + (x - 13) * 0.42); dot(ctx, GLASS[2], 19, 13, 4, 1);
    for (const x of [38, 48, 66, 76]) { oval(ctx, STEEL[0], x, 11, 4.4); oval(ctx, GLASS[0], x, 11, 3.2); dot(ctx, GLASS[2], x - 2, 9, 2, 1); }
    plate(ctx, STEEL, 88, 5, 12, 26); dot(ctx, STEEL[0], 90, 8, 8, 6); dot(ctx, '#8cec60', 96, 19, 2, 2);
  } },
  shipNose: { w: 38, h: 23, draw(ctx) {
    for (let y = 0; y < 23; y++) { const in_ = y > 17 ? (y - 17) * 0.6 : 0; dot(ctx, y > 18 ? HULL[0] : HULL[1], in_, y, 38 - in_ * 2, 1); } dot(ctx, HULL[2], 0, 0, 38, 1);
    dot(ctx, PAINT[1], 0, 7, 38, 5); dot(ctx, PAINT[2], 0, 7, 38, 1); dot(ctx, STEEL[0], 14, 14, 10, 4); for (const y of [15, 17]) dot(ctx, STEEL[2], 15, y, 8, 1);
    for (const x of [6, 32]) { oval(ctx, STEEL[0], x, 10, 4); oval(ctx, '#fff2c0', x, 10, 2.6); }
  } },
  shipTail: { w: 38, h: 34, draw(ctx) {
    plate(ctx, HULL, 0, 1, 38, 32); dot(ctx, PAINT[1], 1, 2, 36, 4);
    for (const x of [8, 19, 30]) for (const [r, tone] of [[6.4, DARK[0]], [5.6, STEEL[1]], [4.2, DARK[0]], [3.2, '#48bce0'], [1.8, '#d8f8ff']] as const) oval(ctx, tone, x, 18, r, r * 1.3);
    for (const x of [4, 14, 24]) dot(ctx, STEEL[0], x, 29, 9, 2);
  } },
  // It stands at the end of a wing and leans back.
  shipFin: { w: 32, h: 28, draw(ctx) { for (let y = 0; y < 28; y++) { const a = 20 - y * 0.74; dot(ctx, y < 7 ? PAINT[1] : HULL[1], a, y, 32 - a - y * 0.06, 1); dot(ctx, y < 7 ? PAINT[2] : HULL[2], a, y, 2, 1); dot(ctx, HULL[0], 30 - y * 0.06, y, 2, 1); } dot(ctx, '#e05048', 24, 2, 3, 2); } },
  // Its tail in the air, its nose in the ground: the board is a wedge.
  wreckSide: { w: 78, h: 45, draw(ctx) {
    for (let x = 0; x < 78; x++) { const top = x * 0.5 + (x > 60 ? (x - 60) * 0.2 : 0); const foot = Math.min(45, 31 + x * 0.42); dot(ctx, HULL[1], x, top, 1, foot - top); dot(ctx, HULL[2], x, top, 1, 2); dot(ctx, HULL[0], x, foot - 3, 1, 3); dot(ctx, PAINT[1], x, top + (foot - top) * 0.56, 1, Math.max(1, (foot - top) * 0.16)); }
    for (let k = 0; k < 34; k++) { const x = 3 + chance(k, 51) * 62; dot(ctx, BURNT[k % 3]!, x, x * 0.5 + 3 + chance(k, 52) * 22, 3 + chance(k, 53) * 5, 1 + chance(k, 54) * 2); }
    for (const x of [16, 28]) { oval(ctx, STEEL[0], x, x * 0.5 + 9, 4.2); oval(ctx, BURNT[0], x, x * 0.5 + 9, 3); }
    // A hole, with a bent rib and cables in it.
    for (const [x, y, r] of [[44, 34, 6], [50, 37, 5], [39, 32, 4]] as const) oval(ctx, BURNT[0], x, y, r, r * 0.8); line(ctx, STEEL[2], 40, 29, 47, 40, 2); line(ctx, '#54def6', 48, 32, 52, 41, 1); dot(ctx, '#ff9a40', 44, 38, 3, 1);
  } },
  hutEnd: { w: 81, h: 57, draw(ctx) {
    for (let x = 0; x < 81; x++) { const q = (x - 40) / 40.5; const top = 57 - Math.sqrt(Math.max(0, 1 - q * q)) * 57; dot(ctx, HULL[1], x, top, 1, 57 - top); dot(ctx, STEEL[1], x, top, 1, 4); dot(ctx, STEEL[2], x, top, 1, 1); }
    for (const x of [22, 58]) dot(ctx, HULL[0], x, 12, 1, 45); dot(ctx, HULL[0], 4, 34, 73, 1);
    plate(ctx, PAINT, 29, 19, 23, 38); plate(ctx, STEEL, 31, 21, 19, 36); dot(ctx, STEEL[0], 40, 22, 1, 35); for (const x of [32, 43]) { plate(ctx, GLASS, x, 26, 6, 8); } dot(ctx, '#8cec60', 54, 36, 3, 3);
    for (const x of [13, 67]) { oval(ctx, STEEL[0], x, 41, 6); oval(ctx, GLASS[1], x, 41, 4.4); dot(ctx, GLASS[2], x - 3, 38, 3, 1); }
    dot(ctx, STEEL[0], 0, 54, 81, 3);
  } },
  hutSide: { w: 81, h: 20, draw(ctx) { plate(ctx, HULL, 0, 0, 81, 20); for (const x of [0, 19, 39, 59, 78]) plate(ctx, STEEL, x, 0, 4, 20); for (const x of [30, 70]) { dot(ctx, STEEL[0], x - 5, 4, 10, 8); dot(ctx, GLASS[1], x - 4, 5, 8, 6); dot(ctx, GLASS[2], x - 3, 6, 3, 1); } dot(ctx, STEEL[0], 0, 17, 81, 3); } },
  roverSide: { w: 72, h: 20, draw(ctx) { plate(ctx, HULL, 0, 4, 72, 13); dot(ctx, PAINT[1], 1, 9, 70, 3); dot(ctx, STEEL[0], 2, 16, 68, 4); for (const x of [24, 46]) dot(ctx, HULL[0], x, 5, 1, 11); plate(ctx, STEEL, 50, 0, 16, 9); dot(ctx, '#8cec60', 53, 3, 2, 2); dot(ctx, '#e05048', 57, 3, 2, 2); } },
  roverFront: { w: 36, h: 20, draw(ctx) { plate(ctx, HULL, 0, 4, 36, 13); dot(ctx, STEEL[0], 1, 16, 34, 4); for (const x of [6, 30]) { oval(ctx, STEEL[0], x, 10, 4); oval(ctx, '#fff2c0', x, 10, 2.8); } dot(ctx, STEEL[1], 13, 7, 10, 7); for (const y of [8, 10, 12]) dot(ctx, STEEL[0], 14, y, 8, 1); } },
  roverWheel: { w: 24, h: 24, draw(ctx) { for (const [r, tone] of [[12, DARK[0]], [10.6, DARK[2]], [8.6, DARK[0]], [7.6, STEEL[1]], [3.4, STEEL[0]], [2, '#e05048']] as const) oval(ctx, tone, 12, 12, r); for (let k = 0; k < 8; k++) { const t = (k * Math.PI) / 4; dot(ctx, DARK[0], 11.4 + Math.cos(t) * 5.6, 11.4 + Math.sin(t) * 5.6, 2, 2); dot(ctx, DARK[1], 11 + Math.cos(t + 0.39) * 10.6, 11 + Math.sin(t + 0.39) * 10.6, 2, 2); } } },
  dishFace: { w: 60, h: 60, draw(ctx) {
    for (const [r, tone] of [[29.6, HULL[0]], [28, HULL[2]], [25, HULL[1]], [15, HULL[2]], [13.6, HULL[1]]] as const) oval(ctx, tone, 30, 30, r);
    for (let k = 0; k < 4; k++) { const t = (k * Math.PI) / 4; line(ctx, HULL[0], 30 - Math.cos(t) * 27, 30 - Math.sin(t) * 27, 30 + Math.cos(t) * 27, 30 + Math.sin(t) * 27, 1); }
    for (const [x, y] of [[10, 16], [50, 16], [30, 54]] as const) line(ctx, STEEL[1], x, y, 30, 30, 2); oval(ctx, STEEL[0], 30, 30, 4.4); oval(ctx, '#e05048', 30, 30, 2.6);
  } },
  // Ribs, and the joint it turns on.
  dishBack: { w: 60, h: 60, draw(ctx) {
    for (const [r, tone] of [[29.6, HULL[0]], [28, HULL[1]], [16, HULL[0]], [14.8, HULL[1]]] as const) oval(ctx, tone, 30, 30, r);
    for (let k = 0; k < 6; k++) { const t = (k * Math.PI) / 6; line(ctx, STEEL[1], 30 - Math.cos(t) * 27, 30 - Math.sin(t) * 27, 30 + Math.cos(t) * 27, 30 + Math.sin(t) * 27, 1.6); }
    plate(ctx, STEEL, 20, 22, 20, 16); dot(ctx, STEEL[0], 28, 38, 4, 21); for (const x of [23, 35]) oval(ctx, DARK[0], x, 30, 2);
  } },
  // The bowl from its side, open to the right, and the arm that holds it.
  dishSide: { w: 45, h: 60, draw(ctx) { for (let y = 1; y < 59; y++) { const q = (y - 30) / 29.5; const x = 10 + q * q * 17; dot(ctx, HULL[1], x, y, 4 + (1 - q * q) * 3, 1); dot(ctx, HULL[0], x, y, 1.6, 1); } plate(ctx, STEEL, 0, 25, 13, 12); line(ctx, STEEL[1], 27, 4, 42, 29, 2); line(ctx, STEEL[1], 27, 56, 42, 31, 2); oval(ctx, '#e05048', 42, 30, 3); } },
};

type SpaceRoof = Extract<Roof['picture'], 'shipTop' | 'shipGlass' | 'leftWing' | 'rightWing' | 'burntTop' | 'hutTop' | 'solarPanel'>;
const wing = (right: boolean) => ({ w: 27, h: 54, draw(ctx: Ctx) { for (let y = 0; y < 54; y++) { const long = Math.min(27, 6 + y * 0.5); const x = right ? 0 : 27 - long; dot(ctx, y > 46 ? HULL[0] : HULL[1], x, y, long, 1); dot(ctx, PAINT[1], right ? long - 4 : 27 - long, y, 4, 1); dot(ctx, PAINT[0], right ? long - 1 : 27 - long, y, 1, 1); } dot(ctx, HULL[0], right ? 9 : 17, 22, 1, 25); dot(ctx, HULL[0], right ? 0 : 5, 34, 22, 1); } });
export const SPACE_ROOFS: Record<SpaceRoof, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  shipGlass: { w: 38, h: 23, draw(ctx) { plate(ctx, HULL, 0, 0, 38, 23); for (const x of [3, 20]) { plate(ctx, GLASS, x, 3, 15, 17); for (let k = 0; k < 6; k++) dot(ctx, GLASS[2], x + 3 + k, 14 - k * 2, 2, 2); } } },
  shipTop: { w: 38, h: 82, draw(ctx) { plate(ctx, HULL, 0, 0, 38, 82); dot(ctx, PAINT[1], 16, 4, 6, 76); dot(ctx, PAINT[2], 16, 4, 1, 76); for (const y of [20, 58]) dot(ctx, HULL[0], 1, y, 36, 1); for (const [r, tone] of [[9, STEEL[0]], [7.6, STEEL[2]], [5.6, STEEL[1]]] as const) oval(ctx, tone, 19, 36, r); for (const y of [66, 70, 74]) for (const x of [4, 26]) dot(ctx, STEEL[0], x, y, 8, 2); } },
  leftWing: wing(false),
  rightWing: wing(true),
  burntTop: { w: 36, h: 78, draw(ctx) { plate(ctx, HULL, 0, 0, 36, 78); dot(ctx, PAINT[1], 15, 0, 6, 78); for (const y of [20, 44, 62]) dot(ctx, HULL[0], 1, y, 34, 1); for (let k = 0; k < 40; k++) dot(ctx, BURNT[k % 3]!, 1 + chance(k, 55) * 30, 2 + chance(k, 56) * 72, 3 + chance(k, 57) * 6, 1 + chance(k, 58) * 3); for (const [x, y, r] of [[10, 34, 6], [15, 37, 5], [27, 13, 5]] as const) oval(ctx, BURNT[0], x, y, r); line(ctx, STEEL[2], 6, 30, 15, 40, 2); dot(ctx, '#ff9a40', 11, 38, 3, 1); } },
  hutTop: { w: 81, h: 14, draw(ctx) { dot(ctx, HULL[1], 0, 0, 81, 14); dot(ctx, HULL[2], 0, 0, 81, 1); dot(ctx, HULL[0], 0, 13, 81, 1); for (const x of [0, 19, 39, 59, 78]) plate(ctx, STEEL, x, 0, 4, 14); } },
  solarPanel: { w: 34, h: 28, draw(ctx) { dot(ctx, STEEL[2], 0, 0, 34, 28); for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { dot(ctx, '#2f5aa4', 1 + k * 8, 1 + j * 9, 7, 8); dot(ctx, '#6c9ae0', 1 + k * 8, 1 + j * 9, 7, 1); dot(ctx, '#4674c0', 2 + k * 8, 3 + j * 9, 2, 4); } } },
};
