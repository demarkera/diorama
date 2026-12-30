/** The larger pieces of a small town in Brazil, its river and its witch, as seaLarges.ts has those of the sea. */
import type { Board, Roof } from '../core/large.js';
import type { Pen } from './largeArt.js';
import { chance, dot, LEAF, oval, WOOD, type Ctx } from './pens.js';

type Tones = readonly [string, string, string];
const LIME: Tones = ['#c9bea2', '#efe6d0', '#fbf6e8'];
const BLUE: Tones = ['#1f4a86', '#2f66b0', '#5b90d4'];
const TILE_RED: Tones = ['#8c3f22', '#b85a34', '#d47c52'];
const OAK: Tones = [WOOD[0]!, WOOD[2]!, WOOD[4]!];
const DARK: Tones = [WOOD[0]!, WOOD[1]!, WOOD[3]!];
const STONE: Tones = ['#6f695e', '#9a9386', '#bab3a4'];
const PURPLE: Tones = ['#4a2f66', '#6e4a90', '#9470b8'];
const GOLD: Tones = ['#a37c1e', '#e0b43c', '#f4d878'];
const PALM = ['#7a6a34', '#a08a44', '#c0a95a', '#d8c47a'] as const;
const BARK = ['#4a3726', '#6b5238', '#846848', '#9c7f5c'] as const;
const PILLOWS = ['#c46c8e', '#5c8c96', '#dab25c', '#96704a', '#8a62b0', '#d0785a', '#e8dec8'] as const;

const plate = (ctx: Ctx, [dark, plain, light]: Tones, x: number, y: number, w: number, h: number) => { dot(ctx, plain, x, y, w, h); dot(ctx, light, x, y, w, 1); dot(ctx, light, x, y, 1, h); dot(ctx, dark, x, y + h - 1, w, 1); dot(ctx, dark, x + w - 1, y, 1, h); };
const reed = (fill: Pen['fill'], x: number, y: number, w: number, h: number, seed: number) => { const n = Math.round(w * 9); for (let k = 0; k < n; k++) fill(PALM[Math.floor(chance(k, seed) * 4)]!, x + (k / n) * w, y, w / n + 0.01, h); };

type TaleLarge = 'bandstand' | 'chapelFront' | 'stiltHouse' | 'giantTree' | 'oxCart' | 'riverBoat' | 'pillowBed';
export const TALE_DRAW: Record<TaleLarge, (pen: Pen, raised: boolean) => void> = {
  bandstand({ fill, shade, slab, round }, raised) {
    shade(0.12, 0.12, 2.8, 2.8); slab(STONE, 0.12, 0.12, 2.76, 2.76); slab(LIME, 0.22, 0.22, 2.56, 2.56);
    for (let k = 0; k < 5; k++) for (let j = 0; j < 5; j++) if ((k + j) % 2) fill('#b8707a', 0.25 + k * 0.5, 0.25 + j * 0.5, 0.5, 0.5);
    slab(STONE, 1.05, 2.8, 0.9, 0.18);
    if (raised) return;
    // Its roof, seen from above: eight slopes of tiles round a small ball.
    shade(0.3, 0.3, 2.5, 2.5); for (const [r, tone] of [[1.4, TILE_RED[0]], [1.35, TILE_RED[1]], [1.05, TILE_RED[2]], [1, TILE_RED[1]], [0.62, TILE_RED[2]], [0.58, TILE_RED[1]]] as const) round(tone, 1.5, 1.5, r);
    for (let k = 0; k < 8; k++) for (let t = 0.1; t < 1.36; t += 0.06) round(TILE_RED[0], 1.5 + Math.cos((k * Math.PI) / 4) * t, 1.5 + Math.sin((k * Math.PI) / 4) * t, 0.028);
    round(GOLD[0], 1.5, 1.5, 0.13); round(GOLD[2], 1.48, 1.48, 0.08);
  },
  chapelFront({ fill, shade, slab }) {
    shade(0.04, 0.1, 2.92, 0.76); slab(STONE, 0.04, 0.32, 2.92, 0.5); fill(STONE[0], 0.04, 0.56, 2.92, 0.04);
    slab(LIME, 0.02, 0.03, 2.96, 0.3); fill(BLUE[1], 0.02, 0.27, 2.96, 0.06); slab(TILE_RED, 0.1, 0.07, 2.8, 0.18); for (let x = 0.2; x < 2.88; x += 0.14) fill(TILE_RED[0], x, 0.08, 0.03, 0.16);
    slab(LIME, 1.28, 0.03, 0.44, 0.26); fill(GOLD[1], 1.42, 0.08, 0.16, 0.14);
  },
  stiltHouse({ fill, shade, slab }, raised) {
    shade(0.12, 0.12, 2.8, 2.8); slab(OAK, 0.12, 0.12, 2.76, 2.76); for (let y = 0.3; y < 2.8; y += 0.24) fill(WOOD[1]!, 0.14, y, 2.72, 0.03); slab(DARK, 1.1, 2.82, 0.8, 0.16);
    if (raised) return;
    shade(0.08, 0.08, 2.84, 2.4); for (const s of [0, 1]) for (let row = 0; row < 4; row++) { const y = s ? 1.25 + row * 0.29 : 0.96 - row * 0.29; reed(fill, 0.05, y, 2.9, 0.3, row + s * 7); fill(PALM[0], 0.05, s ? y + 0.27 : y, 2.9, 0.03); } fill(PALM[0], 0.05, 1.18, 2.9, 0.14); fill(PALM[3], 0.05, 1.21, 2.9, 0.05);
  },
  giantTree({ shade, round }, raised) {
    shade(0.5, 0.5, 2, 2); for (let k = 0; k < 7; k++) { const t = (k / 7) * Math.PI * 2 + 0.3; for (let r = 0.4; r < 1.36; r += 0.08) round(BARK[k % 2 ? 1 : 0], 1.5 + Math.cos(t) * r, 1.5 + Math.sin(t) * r, 0.17 - r * 0.07); } round(BARK[0], 1.5, 1.5, 0.66); round(BARK[2], 1.5, 1.5, 0.58);
    if (raised) return;
    for (let k = 0; k < 44; k++) { const [t, r] = [k * 2.4, Math.sqrt(k / 44) * 1.2]; round(LEAF[1 + (k % 4)]!, 1.5 + Math.cos(t) * r, 1.5 + Math.sin(t) * r, 0.27 - (k % 3) * 0.03); }
    for (let k = 0; k < 24; k++) { const [t, r] = [k * 2.4 + 1, Math.sqrt(k / 24) * 1.1]; round(LEAF[3 + (k % 3)]!, 1.46 + Math.cos(t) * r, 1.44 + Math.sin(t) * r, 0.11); }
  },
  oxCart({ fill, shade, slab }, raised) {
    shade(0.3, 0.6, 1.4, 2.1); slab(DARK, 0.92, 0.02, 0.16, 0.9); slab(OAK, 0.4, 0.08, 1.2, 0.12);
    slab(OAK, 0.42, 0.8, 1.16, 1.9); for (let x = 0.6; x < 1.5; x += 0.2) fill(WOOD[1]!, x, 0.82, 0.03, 1.86);
    if (raised) return;
    for (let k = 0; k < 16; k++) { fill(['#94b04e', '#7c9a40', '#aac468'][k % 3]!, 0.5 + (k % 8) * 0.13, 0.86 + Math.floor(k / 8) * 0.12, 0.11, 1.68); fill('#5d7a30', 0.5 + (k % 8) * 0.13, 1.1 + (k % 5) * 0.28, 0.11, 0.03); }
    for (const x of [0.22, 1.62]) { slab(DARK, x, 1.3, 0.16, 0.96); } for (const x of [0.4, 1.52]) for (const y of [0.84, 1.4, 1.96, 2.54]) slab(OAK, x, y, 0.1, 0.1);
  },
  riverBoat({ fill, shade, slab }, raised) {
    shade(0.3, 0.2, 1.4, 3.7);
    for (const [y, w] of [[0.08, 0.36], [0.2, 0.7], [0.36, 1], [0.54, 1.26]] as const) slab(BLUE, 1 - w / 2, y, w, 0.3); slab(BLUE, 0.3, 0.72, 1.4, 2.9); slab(BLUE, 0.4, 3.5, 1.2, 0.34); slab(OAK, 0.42, 0.7, 1.16, 2.92); for (let y = 0.86; y < 3.6; y += 0.22) fill(WOOD[1]!, 0.44, y, 1.12, 0.03);
    if (raised) return;
    slab(OAK, 0.42, 0.9, 1.16, 0.16); reed(fill, 0.26, 1.5, 1.48, 1.7, 3); for (const y of [1.5, 2.05, 2.6, 3.16]) fill(PALM[0], 0.26, y, 1.48, 0.05); fill(PALM[3], 0.98, 1.5, 0.05, 1.7);
  },
  pillowBed({ fill, shade, slab }) {
    shade(0.08, 0.06, 1.84, 1.88); slab(DARK, 0.08, 0.06, 1.84, 1.88); slab(LIME, 0.16, 0.2, 1.68, 1.66); slab(PURPLE, 0.14, 0.92, 1.72, 0.96); slab(LIME, 0.14, 0.84, 1.72, 0.14);
    for (let k = 0; k < 9; k++) for (let j = 0; j < 4; j++) if ((k + j) % 2) fill(PURPLE[2], 0.22 + k * 0.18, 1.06 + j * 0.2, 0.08, 0.08);
    // Seven, as the story says.
    for (const [k, [x, y]] of ([[0.2, 0.22], [0.62, 0.2], [1.04, 0.22], [1.42, 0.2], [0.4, 0.5], [0.82, 0.5], [1.24, 0.5]] as const).entries()) { const c = PILLOWS[k]!; slab(['rgba(0,0,0,.36)', c, 'rgba(255,255,255,.5)'], x, y, 0.38, 0.27); }
  },
};

type TaleBoard = Extract<Board['picture'], 'bandRail' | 'bandGable' | 'chapelWall' | 'chapelBack' | 'chapelEnd' | 'reedWall'>;
/** The front of the chapel: a round gable between two scrolls, a bell in its arch, a cross. */
const chapel = (front: boolean) => (ctx: Ctx) => {
  for (let x = 0; x < 90; x++) { const q = Math.abs(x - 44.5); const top = q < 13 ? 12 + (q / 13) ** 2 * 5 : q < 30 ? 17 + ((q - 13) / 17) ** 0.6 * 21 : 40; dot(ctx, LIME[1], x, top, 1, 105 - top); dot(ctx, BLUE[1], x, top, 1, 4); dot(ctx, BLUE[2], x, top, 1, 1); }
  for (const x of [0, 84]) { dot(ctx, BLUE[1], x, 40, 6, 65); dot(ctx, BLUE[2], x, 40, 1, 65); } dot(ctx, BLUE[1], 0, 95, 90, 10); dot(ctx, BLUE[2], 0, 95, 90, 1); dot(ctx, BLUE[1], 0, 50, 90, 3); dot(ctx, BLUE[2], 0, 50, 90, 1);
  dot(ctx, BLUE[0], 43, 0, 3, 12); dot(ctx, BLUE[0], 40, 3, 9, 3);
  oval(ctx, BLUE[0], 44.5, 29, 8); dot(ctx, BLUE[0], 36.5, 29, 16, 15); oval(ctx, '#2a3550', 44.5, 29, 6.4); dot(ctx, '#2a3550', 38, 29, 13, 14); oval(ctx, GOLD[1], 44.5, 33, 3.6, 4); dot(ctx, GOLD[1], 40, 34, 9, 5); dot(ctx, GOLD[2], 42, 31, 2, 7); dot(ctx, GOLD[0], 39, 39, 11, 2);
  if (!front) return;
  oval(ctx, BLUE[0], 44.5, 72, 13); dot(ctx, BLUE[0], 31.5, 72, 26, 33); for (const x of [34, 45]) { dot(ctx, BLUE[1], x, 66, 10, 39); dot(ctx, BLUE[2], x, 66, 1, 39); for (const y of [72, 84]) { dot(ctx, BLUE[0], x + 2, y, 6, 9); dot(ctx, BLUE[2], x + 3, y + 1, 4, 7); } } dot(ctx, GOLD[1], 42, 86, 2, 3); dot(ctx, GOLD[1], 46, 86, 2, 3);
  for (const x of [18, 71]) { oval(ctx, BLUE[0], x, 66, 7); dot(ctx, BLUE[0], x - 7, 66, 14, 17); oval(ctx, '#6fb0d4', x, 66, 5); dot(ctx, '#6fb0d4', x - 5, 66, 10, 15); dot(ctx, BLUE[0], x - 0.5, 61, 1, 20); dot(ctx, BLUE[0], x - 5, 71, 10, 1); }
};
/** Drawn 30 dots a square; what is left out is seen through. */
export const TALE_BOARDS: Record<TaleBoard, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  bandRail: { w: 78, h: 20, draw(ctx) { plate(ctx, LIME, 0, 0, 78, 3); plate(ctx, LIME, 0, 16, 78, 3); for (let x = 2; x < 76; x += 8) { dot(ctx, LIME[1], x, 3, 2, 13); for (let k = 0; k < 6; k++) { dot(ctx, BLUE[1], x + 1 + k, 4 + k * 2, 1, 2); dot(ctx, BLUE[1], x + 7 - k, 4 + k * 2, 1, 2); } } } },
  bandGable: { w: 84, h: 21, draw(ctx) { for (let y = 0; y < 21; y++) { const half = 2 + y * 2; dot(ctx, LIME[1], 42 - half, y, half * 2, 1); dot(ctx, BLUE[1], 42 - half, y, 3, 1); dot(ctx, BLUE[1], 39 + half, y, 3, 1); } for (let x = 6; x < 80; x += 7) oval(ctx, BLUE[1], x, 19, 2.6); oval(ctx, BLUE[0], 42, 11, 4.4); oval(ctx, GOLD[2], 42, 11, 3); } },
  chapelWall: { w: 90, h: 105, draw: chapel(true) },
  chapelBack: { w: 90, h: 105, draw: chapel(false) },
  chapelEnd: { w: 8, h: 65, draw(ctx) { plate(ctx, LIME, 0, 0, 8, 65); dot(ctx, BLUE[1], 0, 0, 8, 3); dot(ctx, BLUE[1], 0, 55, 8, 10); dot(ctx, BLUE[2], 0, 55, 8, 1); } },
  // Palm leaves between posts, with a window.
  reedWall: { w: 78, h: 45, draw(ctx) { for (let k = 0; k < 39; k++) dot(ctx, PALM[Math.floor(chance(k, 111) * 4)]!, k * 2, 0, 2, 45); for (const y of [2, 21, 41]) { dot(ctx, WOOD[1]!, 0, y, 78, 3); dot(ctx, WOOD[3]!, 0, y, 78, 1); } for (const x of [0, 74]) dot(ctx, WOOD[2]!, x, 0, 4, 45); ctx.clearRect(30, 7, 18, 13); for (const [x, y, w, h] of [[29, 6, 20, 2], [29, 19, 20, 2], [29, 6, 2, 15], [47, 6, 2, 15]] as const) dot(ctx, WOOD[1]!, x, y, w, h); } },
};

type TaleRoof = Extract<Roof['picture'], 'clayTiles'>;
export const TALE_ROOFS: Record<TaleRoof, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  clayTiles: { w: 90, h: 48, draw(ctx) { for (let row = 0; row < 8; row++) for (let k = 0; k < 18; k++) { const [x, y] = [k * 5, row * 6]; dot(ctx, TILE_RED[1], x, y, 5, 6); dot(ctx, chance(k, row, 113) > 0.7 ? '#c46a42' : TILE_RED[2], x + 1, y, 2, 5); dot(ctx, TILE_RED[0], x + 4, y, 1, 6); dot(ctx, TILE_RED[0], x, y + 5, 5, 1); } } },
};
