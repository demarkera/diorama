/** The pictures of the things of an old city at night that are not one solid thing: its two walls, its grounds. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, goesAcross, solidPictures, type Above } from './cityPlaces.js';
import { NIGHT_BUILDS } from './figures/nightThings.js';
import { blank, chance, dot, DOTS, line, once, oval, TILE, type Ctx } from './pens.js';
import { disc, earth, line as brush, scatter } from './softPens.js';

const S = DOTS;
const solid = solidPictures(NIGHT_BUILDS, []);
export const NIGHT_FRONTS = solid.fronts;

const SOOT = ['#2f2a2c', '#463c3b', '#544743', '#63534d'] as const;
/** Bricks that a hundred winters of coal have made black, and one window where somebody is still up. */
export const sootPicture = () => once('side soot', () => {
  const [c, ctx] = blank(80, 104);
  dot(ctx, SOOT[0], 0, 0, 80, 104);
  for (let row = 0; row < 17; row++) for (let k = -1; k < 8; k++) { const x = k * 11 + (row % 2) * 5; dot(ctx, SOOT[1 + Math.floor(chance(row, k + 2, 121) * 3)]!, x, row * 6 + 1, 10, 5); dot(ctx, 'rgba(255,240,220,.09)', x, row * 6 + 1, 10, 1); }
  dot(ctx, '#8d8478', 0, 0, 80, 4); dot(ctx, '#b0a698', 0, 0, 80, 1); dot(ctx, '#5c554d', 0, 96, 80, 8); dot(ctx, '#7a7268', 0, 96, 80, 1);
  dot(ctx, '#a0968a', 22, 20, 36, 5); dot(ctx, '#a0968a', 20, 66, 40, 4); dot(ctx, '#5c554d', 20, 70, 40, 1); dot(ctx, '#ded4c0', 24, 25, 32, 41); dot(ctx, '#e8b85a', 26, 27, 28, 37); dot(ctx, '#f6d684', 28, 31, 12, 12);
  // Curtains, and a shadow between them.
  for (const x of [26, 47]) { dot(ctx, '#7a2a30', x, 27, 7, 37); dot(ctx, '#96383c', x + 1, 27, 1, 37); dot(ctx, '#96383c', x + 4, 27, 1, 37); } oval(ctx, '#3a2620', 41, 52, 4, 5); dot(ctx, '#3a2620', 35, 57, 12, 7);
  dot(ctx, '#ded4c0', 24, 45, 32, 2); dot(ctx, '#ded4c0', 39, 27, 2, 37);
  return c;
});
const PAPER = ['#22403a', '#2c5048', '#3c665a', '#c0a462'] as const;
/** Dark wallpaper over wood. Look long at its flowers, and they look back. */
export const wallpaperPicture = () => once('side wallpaper', () => {
  const [c, ctx] = blank(80, 104);
  dot(ctx, PAPER[1], 0, 0, 80, 104); for (let x = 0; x < 80; x += 20) dot(ctx, PAPER[0], x, 0, 10, 70);
  for (let row = 0; row < 4; row++) for (let k = 0; k < 4; k++) {
    const [x, y] = [10 + k * 20, 13 + row * 17 + (k % 2) * 7]; if (y > 64) continue;
    line(ctx, PAPER[2], x, y - 7, x - 5, y - 2, 2, 1); line(ctx, PAPER[2], x, y - 7, x + 5, y - 2, 2, 1); line(ctx, PAPER[2], x, y + 7, x - 5, y + 2, 2, 1); line(ctx, PAPER[2], x, y + 7, x + 5, y + 2, 2, 1);
    oval(ctx, PAPER[3], x, y, 4.2, 2.8); oval(ctx, (row + k * 3) % 5 === 1 ? '#f4ecd6' : PAPER[2], x, y, 3, 1.9); if ((row + k * 3) % 5 === 1) oval(ctx, '#20181a', x, y, 1.3, 1.7);
  }
  dot(ctx, '#4a2c1c', 0, 0, 80, 5); dot(ctx, '#8a5c38', 0, 4, 80, 1); dot(ctx, '#5c3824', 0, 70, 80, 34); dot(ctx, '#8a5c38', 0, 70, 80, 2); dot(ctx, '#3a2216', 0, 73, 80, 1); dot(ctx, '#3a2216', 0, 98, 80, 6);
  for (let x = 4; x < 80; x += 20) { dot(ctx, '#3a2216', x, 77, 13, 18); dot(ctx, '#6e462c', x + 1, 78, 12, 17); dot(ctx, '#8a5c38', x + 1, 94, 12, 1); }
  return c;
});

export const NIGHT_ABOVES: Partial<Record<Thing, Above>> = {
  ...solid.aboves,
  sootWall(ctx, _, joins) {
    dot(ctx, SOOT[1], 0, 0, S, S); const flat = goesAcross(joins);
    for (let a = 0; a < 4; a++) for (let b = -1; b < 4; b++) { const [x, y] = [b * 11 + (a % 2) * 5, a * 8]; dot(ctx, SOOT[2 + Math.floor(chance(a, b + 2, 122) * 2)]!, flat ? x : y, flat ? y : x, flat ? 10 : 7, flat ? 7 : 10); }
    edge(ctx, SOOT[0], joins, 2);
  },
  paperWall(ctx, _, joins) {
    dot(ctx, '#5c3824', 0, 0, S, S); const flat = goesAcross(joins);
    for (const [at, wide, tone] of [[0, 3, PAPER[1]], [3, 1, PAPER[3]], [4, 1, '#3a2216'], [15, 2, '#6e462c'], [27, 1, '#3a2216'], [28, 1, PAPER[3]], [29, 3, PAPER[1]]] as const) dot(ctx, tone, flat ? 0 : at, flat ? at : 0, flat ? S : wide, flat ? wide : S);
    edge(ctx, PAPER[0], joins, 2);
  },
};

export const NIGHT_GROUNDS = {
  /** Still, and deeper than a cellar should be. */
  blackWater(ctx: Ctx, n: number) {
    earth(ctx, n, '#141c26', ['#101620', '#1b2632', '#0e131c'], 51, 0.6, 3, 40, 120);
    scatter(n, 0.45, 123, 30, (x, y, i) => {
      const long = 10 + chance(i, 125) * 20;
      brush(ctx, i % 3 ? '#33475a' : '#7f9cae', 1.8, x - long / 2, y, x + long / 2, y - long * 0.08, 0.75);
    });
    // Something that stirred, far down.
    scatter(n, 0.04, 124, 30, (x, y) => { for (const [r, color] of [[26, '#2a3b4c'], [23, '#141c26'], [14, '#2a3b4c'], [11.5, '#141c26']] as const) disc(ctx, color, x, y, r, r * 0.72); });
  },
  checkers(ctx: Ctx) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const light = (x + y) % 2; const [a, b] = [x * 16, y * 16]; dot(ctx, light ? '#d8d2c4' : '#2c2a2e', a, b, 16, 16); dot(ctx, light ? '#ece7da' : '#403d42', a, b, 16, 1); dot(ctx, light ? '#b4ad9e' : '#1c1a1e', a, b + 15, 16, 1); if (chance(x, y, 126) > 0.6) line(ctx, light ? '#b4ad9e' : '#4a474c', a + 3, b + 4, a + 11, b + 11, 1); }
  },
  wetCobbles(ctx: Ctx) {
    dot(ctx, '#23262c', 0, 0, TILE, TILE);
    for (let row = 0; row < 13; row++) for (let k = -1; k < 11; k++) { const x = k * 12.8 + (row % 2) * 6; const y = row * 9.85; const tone = ['#4a4e56', '#565a62', '#41454d', '#5f6269'][Math.floor(chance(row % 13, (k + 10) % 10, 127) * 4)]!; oval(ctx, tone, x + 6, y + 5, 5.8, 4.4); oval(ctx, 'rgba(200,214,226,.26)', x + 5, y + 3.4, 2.8, 1); }
    for (let i = 0; i < 5; i++) { const [x, y] = [14 + chance(i, 128) * 92, 12 + chance(i, 129) * 98]; oval(ctx, '#30363f', x, y, 11, 5); dot(ctx, '#d9b468', x - 4, y - 1, 7, 1); dot(ctx, '#8b7a56', x - 6, y + 1, 9, 1); }
  },
  parquet(ctx: Ctx) {
    const tones = ['#6a4028', '#75482e', '#5e3822', '#7f5034'];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) for (let k = 0; k < 4; k++) { const flat = (x + y) % 2; const [a, b] = [x * 16 + (flat ? 0 : k * 4), y * 16 + (flat ? k * 4 : 0)]; dot(ctx, tones[Math.floor(chance(x, y, k, 130) * 4)]!, a, b, flat ? 16 : 4, flat ? 4 : 16); dot(ctx, '#452818', a, b, flat ? 16 : 1, flat ? 1 : 16); }
  },
};
