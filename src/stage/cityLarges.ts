/** The larger pieces of a city, as largeArt.ts has the others: from above, in squares of the piece, and their upright pictures. */
import type { Board } from '../core/large.js';
import type { Pen } from './largeArt.js';
import { blank, chance, dot, line, oval, type Ctx } from './pens.js';
import { IRON } from './pieces.js';

type Tones = readonly [string, string, string];
const PAINT: Tones = ['#1f3c60', '#2f5f96', '#5b90c8'];
const TAXI: Tones = ['#8f6a12', '#dcae2a', '#f4d566'];
const GREEN: Tones = ['#24432f', '#3b6b4c', '#5c9470'];
const METAL: Tones = [IRON[1]!, IRON[2]!, IRON[4]!];
const LIT = '#f4f4f0';

export const CITY_DRAW: Record<'car' | 'airTaxi' | 'dumpster' | 'noodleStall' | 'billboard' | 'skylight', (pen: Pen, raised: boolean) => void> = {
  car({ fill, shade, slab }, raised) {
    shade(0.28, 0.1, 1.44, 2.8);
    for (const y of [0.42, 2.08]) for (const x of [0.24, 1.64]) fill(IRON[0]!, x, y, 0.12, 0.5);
    slab(PAINT, 0.3, 0.1, 1.4, 2.8);
    slab(PAINT, 0.42, 0.22, 1.16, 0.72);
    fill(PAINT[0], 0.98, 0.26, 0.04, 0.62);
    // The glass, before, behind and at the sides, round its roof.
    slab([IRON[0]!, IRON[1]!, IRON[2]!], 0.38, 0.98, 1.24, 1.42);
    fill(IRON[3]!, 0.5, 1.02, 0.5, 0.05);
    slab(PAINT, 0.5, 1.28, 1, 0.8);
    slab(PAINT, 0.42, 2.46, 1.16, 0.34);
    for (const x of [0.36, 1.4]) { fill(LIT, x, 0.1, 0.24, 0.08); fill('#c8323a', x, 2.82, 0.24, 0.07); }
    if (!raised) for (const x of [0.2, 1.7]) fill(PAINT[1], x, 1.08, 0.1, 0.14);
  },
  airTaxi({ fill, shade, slab, round }) {
    shade(0.9, 0.4, 1.2, 2.2);
    for (const y of [0.55, 2.45]) slab(METAL, 0.45, y - 0.08, 2.1, 0.16);
    for (const [x, y] of [[0.5, 0.55], [2.5, 0.55], [0.5, 2.45], [2.5, 2.45]] as const) {
      round(IRON[0]!, x, y, 0.46); round(IRON[3]!, x, y, 0.42); round(IRON[1]!, x, y, 0.33);
      for (let k = 0; k < 3; k++) { const t = k * 2.094 + x; for (let i = 1; i < 6; i++) round(IRON[4]!, x + Math.cos(t) * i * 0.055, y + Math.sin(t) * i * 0.055, 0.045); }
      round(IRON[5]!, x, y, 0.07);
    }
    slab(TAXI, 0.9, 0.4, 1.2, 2.2);
    slab([IRON[0]!, IRON[1]!, IRON[2]!], 1, 0.5, 1, 0.5); fill(IRON[3]!, 1.08, 0.55, 0.4, 0.05);
    slab(TAXI, 1.06, 1.12, 0.88, 1.2);
    // Black and yellow, for who looks down from a tower.
    for (let k = 0; k < 6; k++) for (const j of [0, 1]) if ((k + j) % 2) fill(IRON[0]!, 1.08 + k * 0.14, 1.6 + j * 0.13, 0.14, 0.13);
    for (const x of [0.96, 1.86]) { fill(LIT, x, 0.4, 0.18, 0.07); fill('#c8323a', x, 2.53, 0.18, 0.07); }
  },
  dumpster({ fill, shade, slab }) {
    shade(0.1, 0.12, 1.8, 0.76);
    slab(GREEN, 0.1, 0.12, 1.8, 0.76);
    for (const x of [0.16, 1.02]) { slab(METAL, x, 0.17, 0.82, 0.58); for (const y of [0.3, 0.45, 0.6]) fill(IRON[1]!, x + 0.06, y, 0.7, 0.03); fill(IRON[5]!, x + 0.33, 0.68, 0.16, 0.04); }
    for (const x of [0.03, 1.87]) fill(GREEN[0], x, 0.36, 0.1, 0.28);
  },
  noodleStall({ fill, shade, planks, round, slab }, raised) {
    shade(0.2, 1.1, 2.6, 0.7);
    planks(0.2, 1.1, 2.6, 0.7, 'x', 0.23);
    // Two pots on the fire, and bowls for who waits.
    for (const x of [0.55, 1.15]) { round(IRON[0]!, x, 1.4, 0.24); round(IRON[4]!, x, 1.4, 0.21); round('#d9a441', x, 1.4, 0.16); for (let k = 0; k < 4; k++) round('#f3dc9a', x - 0.07 + k * 0.045, 1.37 + (k % 2) * 0.06, 0.04); }
    for (const [x, y] of [[1.65, 1.35], [2.05, 1.55], [2.45, 1.32]] as const) { round('#5a6b8c', x, y, 0.14); round('#f2eee2', x, y, 0.12); round('#d9a441', x, y, 0.08); }
    slab(['#1d1a17', '#7d6640', '#a88d5c'], 0.3, 0.2, 0.7, 0.4);
    if (raised) return;
    shade(0, 0.8, 3, 1.2);
    fill('#a8302e', 0, 0.8, 3, 1.2);
    for (let i = 0; i < 6; i++) fill(i % 2 ? '#8c2426' : '#b93a35', i * 0.5, 0.8, 0.5, 1.02);
    fill('#d8574c', 0, 0.8, 3, 0.05); fill('#701a1d', 0, 1.82, 3, 0.18);
    for (let i = 0; i < 6; i++) { round('#f2eee2', i * 0.5 + 0.25, 1.36, 0.13); round('#a8302e', i * 0.5 + 0.25, 1.36, 0.07); }
  },
  billboard({ fill, shade, slab }, raised) {
    shade(0.1, 0.4, 2.8, 0.2);
    for (const x of [0.4, 2.44]) slab(METAL, x, 0.3, 0.16, 0.4);
    if (raised) return;
    slab(METAL, 0.05, 0.38, 2.9, 0.26);
    for (let i = 0; i < 12; i++) fill(['#d8439a', '#e8609a', '#7a4fd8', '#3a9be0'][Math.floor(i / 3)]!, 0.12 + i * 0.23, 0.56, 0.23, 0.08);
    for (const x of [0.5, 1.45, 2.4]) { fill(IRON[1]!, x, 0.64, 0.05, 0.16); fill(LIT, x - 0.05, 0.78, 0.15, 0.06); }
  },
  skylight({ fill, shade, slab }) {
    shade(0.1, 0.1, 1.8, 1.8);
    slab(METAL, 0.1, 0.1, 1.8, 1.8);
    for (const y of [0.2, 1.05]) for (const x of [0.2, 1.05]) { slab(['#5f9cc0', '#8cc4e2', '#c2e4f4'], x, y, 0.75, 0.75); for (let k = 0; k < 6; k++) fill('#c2e4f4', x + 0.12 + k * 0.05, y + 0.42 - k * 0.05, 0.12, 0.05); }
  },
};

export type CityBoard = Extract<Board['picture'], 'carSide' | 'carNose' | 'carTail' | 'taxiSide' | 'taxiEnd' | 'pod' | 'billboard' | 'steelPole' | 'lanterns'>;
/** Drawn 36 to 40 dots a square, as the others; what is left out is seen through. */
export const CITY_BOARDS: Record<CityBoard, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  carSide: { w: 112, h: 34, draw(ctx) {
    dot(ctx, PAINT[1], 2, 14, 108, 14); dot(ctx, PAINT[2], 2, 14, 108, 1); dot(ctx, PAINT[0], 2, 26, 108, 3); dot(ctx, IRON[0]!, 4, 29, 104, 2);
    for (let y = 0; y < 14; y++) { const [a, b] = [47 - y * 0.95, 84 + y * 0.75]; dot(ctx, PAINT[1], a, y, b - a, 1); if (y > 1 && y < 13) { dot(ctx, IRON[1]!, a + 3, y, 63 - a - 3, 1); dot(ctx, IRON[1]!, 66, y, b - 69, 1); } }
    dot(ctx, PAINT[2], 47, 0, 37, 1); line(ctx, IRON[4]!, 48, 10, 56, 3, 1); line(ctx, IRON[4]!, 70, 10, 77, 3, 1);
    for (const x of [38, 65, 92]) dot(ctx, PAINT[0], x, 15, 1, 11); for (const x of [58, 85]) dot(ctx, IRON[5]!, x, 18, 4, 1);
    dot(ctx, LIT, 2, 17, 4, 4); dot(ctx, '#c8323a', 107, 17, 3, 4);
    for (const x of [21, 87]) { oval(ctx, IRON[0]!, x, 26, 8, 8); oval(ctx, IRON[4]!, x, 26, 4.6); oval(ctx, IRON[1]!, x, 26, 2); }
  } },
  carNose: { w: 56, h: 22, draw(ctx) { dot(ctx, PAINT[1], 0, 0, 56, 16); dot(ctx, PAINT[2], 0, 0, 56, 1); dot(ctx, IRON[0]!, 14, 6, 28, 6); for (const y of [7, 9]) dot(ctx, IRON[3]!, 15, y, 26, 1); for (const x of [3, 43]) { dot(ctx, IRON[3]!, x - 1, 4, 12, 7); dot(ctx, LIT, x, 5, 10, 5); } dot(ctx, IRON[2]!, 0, 13, 56, 4); dot(ctx, IRON[4]!, 0, 13, 56, 1); for (const x of [3, 45]) dot(ctx, IRON[0]!, x, 17, 8, 5); } },
  carTail: { w: 56, h: 22, draw(ctx) { dot(ctx, PAINT[1], 0, 0, 56, 16); dot(ctx, PAINT[2], 0, 0, 56, 1); dot(ctx, PAINT[0], 0, 11, 56, 1); for (const x of [2, 42]) { dot(ctx, '#7c1c22', x, 4, 12, 6); dot(ctx, '#e0444a', x + 1, 5, 10, 2); } dot(ctx, '#e8e4d8', 21, 6, 14, 5); dot(ctx, IRON[2]!, 0, 13, 56, 4); dot(ctx, IRON[4]!, 0, 13, 56, 1); for (const x of [3, 45]) dot(ctx, IRON[0]!, x, 17, 8, 5); } },
  taxiSide: { w: 80, h: 34, draw(ctx) {
    dot(ctx, TAXI[1], 0, 3, 80, 25); dot(ctx, TAXI[2], 0, 3, 80, 1); dot(ctx, TAXI[0], 0, 26, 80, 3); dot(ctx, IRON[1]!, 8, 29, 64, 3); for (const x of [16, 58]) dot(ctx, IRON[2]!, x, 32, 8, 2);
    dot(ctx, IRON[1]!, 4, 7, 20, 10); dot(ctx, IRON[1]!, 32, 7, 18, 10); for (const x of [7, 35]) line(ctx, IRON[4]!, x, 15, x + 7, 8, 1);
    for (let k = 0; k < 20; k++) dot(ctx, IRON[0]!, k * 4, k % 2 ? 19 : 21, 4, 2);
    dot(ctx, TAXI[0], 28, 5, 1, 22); dot(ctx, TAXI[0], 54, 5, 1, 22); dot(ctx, IRON[5]!, 48, 23, 4, 1); dot(ctx, IRON[0]!, 30, 0, 22, 3); dot(ctx, LIT, 31, 1, 20, 2);
  } },
  taxiEnd: { w: 44, h: 34, draw(ctx) { dot(ctx, TAXI[1], 0, 3, 44, 25); dot(ctx, TAXI[2], 0, 3, 44, 1); dot(ctx, TAXI[0], 0, 26, 44, 3); dot(ctx, IRON[1]!, 4, 6, 36, 11); line(ctx, IRON[4]!, 8, 15, 17, 7, 2); for (const x of [2, 34]) dot(ctx, LIT, x, 20, 8, 4); dot(ctx, IRON[1]!, 4, 29, 36, 3); dot(ctx, LIT, 12, 1, 20, 2); } },
  pod: { w: 34, h: 18, draw(ctx) { dot(ctx, IRON[2]!, 0, 2, 34, 12); dot(ctx, IRON[4]!, 0, 2, 34, 2); dot(ctx, IRON[1]!, 0, 11, 34, 3); for (let x = 3; x < 32; x += 6) dot(ctx, IRON[1]!, x, 5, 3, 5); dot(ctx, '#5ac8f0', 4, 14, 26, 2); dot(ctx, '#bfeaff', 9, 14, 16, 1); } },
  billboard: { w: 112, h: 68, draw(ctx, w, h) {
    dot(ctx, IRON[1]!, 0, 0, w, h); dot(ctx, IRON[4]!, 0, 0, w, 1);
    // A large fish over the waves, against a sun that goes down.
    for (let y = 3; y < h - 3; y++) dot(ctx, ['#4a2f9c', '#6a3ab8', '#9a42c0', '#cc4aa8', '#ea6490'][Math.min(4, Math.floor((y - 3) / 12))]!, 3, y, w - 6, 1);
    oval(ctx, '#f6b83c', 80, 30, 17); for (const y of [30, 36, 42]) dot(ctx, '#cc4aa8', 62, y, 36, 2);
    for (const [c, off] of [['#1f6fb0', 0], ['#38a8e0', -2]] as const) { oval(ctx, c, 48, 32 + off, 27, 12 + off); for (let k = 0; k < 14; k++) dot(ctx, c, 14 - k * 0.2 + (off ? 1 : 0), 32 - k + off, 12 - k * 0.5, k * 2); }
    for (let k = 0; k < 9; k++) dot(ctx, '#1f6fb0', 40 + k, 20 - k * 0.8, 12 - k, 2);
    for (let i = 0; i < 9; i++) oval(ctx, '#7ad2f6', 34 + (i % 3) * 9, 26 + Math.floor(i / 3) * 5, 2.4, 1.4);
    oval(ctx, '#f6f6e6', 66, 27, 3.6); oval(ctx, '#2a1c4c', 67, 27, 1.8); line(ctx, '#1f6fb0', 71, 34, 66, 36, 2);
    for (let x = 3; x < w - 3; x++) { const y = 52 + Math.sin(x * 0.28) * 3; dot(ctx, '#2458b8', x, y, 1, h - 3 - y); dot(ctx, '#7ad2f6', x, y, 1, 2); }
  } },
  steelPole: { w: 6, h: 60, draw(ctx) { dot(ctx, IRON[2]!, 0, 0, 6, 60); dot(ctx, IRON[4]!, 0, 0, 2, 60); dot(ctx, IRON[1]!, 5, 0, 1, 60); } },
  lanterns: { w: 104, h: 16, draw(ctx) { dot(ctx, IRON[1]!, 0, 0, 104, 1); for (let k = 0; k < 7; k++) { const x = 8 + k * 14.6; dot(ctx, IRON[1]!, x, 0, 1, 4); oval(ctx, '#b0302e', x, 9, 5, 5); oval(ctx, '#e05a4c', x - 1, 8, 3.4, 3.6); dot(ctx, IRON[1]!, x - 2, 3, 5, 1); dot(ctx, IRON[1]!, x - 2, 14, 5, 1); } } },
};
/** One picture from end to end; the others begin again on each square. */
export const isWhole = (picture: Board['picture']) => picture in CITY_BOARDS;
export const cityBoard = (picture: CityBoard): HTMLCanvasElement => { const { w, h, draw } = CITY_BOARDS[picture]; const [c, ctx] = blank(w, h); draw(ctx, w, h); return c; };
/** Dark windows, and what is dark behind the boards of a car. */
export function glassPicture(): HTMLCanvasElement {
  const [c, ctx] = blank(20, 18);
  dot(ctx, '#141819', 0, 0, 20, 18); dot(ctx, IRON[1]!, 0, 0, 20, 1);
  return c;
}
/** The side of a container of ribbed steel. */
export function ribbedPicture(): HTMLCanvasElement {
  const [c, ctx] = blank(40, 36);
  dot(ctx, GREEN[1], 0, 0, 40, 36);
  for (let x = 4; x < 40; x += 10) { dot(ctx, GREEN[2], x, 5, 1, 25); dot(ctx, GREEN[0], x + 4, 5, 1, 25); }
  dot(ctx, IRON[1]!, 0, 0, 40, 4); dot(ctx, IRON[3]!, 0, 0, 40, 1); dot(ctx, GREEN[0], 0, 30, 40, 2); dot(ctx, IRON[0]!, 0, 33, 40, 3);
  for (let i = 0; i < 12; i++) dot(ctx, GREEN[0], chance(i, 3) * 38, 8 + chance(i, 4) * 20, 2, 1);
  return c;
}
