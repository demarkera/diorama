/** The pictures of the things of an old city at night that are not one solid thing: its two walls, its grounds. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, goesAcross, solidPictures, type Above } from './cityPlaces.js';
import { NIGHT_BUILDS } from './figures/nightThings.js';
import { chance, DOTS, once, type Ctx } from './pens.js';
import { RES, block, canvas, disc, earth, fill, footShade, line as brush, scatter, soft, stroke, wrapped } from './softPens.js';

const S = DOTS;
const solid = solidPictures(NIGHT_BUILDS, []);
export const NIGHT_FRONTS = solid.fronts;

const SOOT = ['#2f2a2c', '#463c3b', '#544743', '#63534d'] as const;
export const sootPicture = () => once('side soot', () => {
  const [c, ctx] = canvas(2 * RES, 2.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, SOOT[0], 0, 0, w, h);
  for (let row = 0; row < 17; row++) for (let k = 0; k < 8; k++) {
    const left = k * 16 + (row % 2) * 8;
    const color = SOOT[1 + Math.floor(chance(row, k, 121) * 3)]!;
    for (const over of [0, -w]) block(ctx, color, left + over + 0.8, row * 9.8 + 0.8, 14.4, 8.2, 2, 0.16, 0.2);
  }
  block(ctx, '#8d8478', 0, 0, w, 7, 1, 0.3, 0.2);
  block(ctx, '#5c554d', 0, h - 13, w, 13, 1, 0.2, 0.2);
  block(ctx, '#a0968a', 35, 32, 58, 9, 2, 0.2, 0.24);
  block(ctx, '#ded4c0', 38, 40, 52, 66, 2, 0.14, 0.14);
  fill(ctx, '#e8b85a', 42, 44, 44, 58);
  soft(ctx, '#f6d684', 56, 58, 18, 18, 1);
  // Curtains, and a shadow between them.
  for (const x of [42, 75]) {
    fill(ctx, '#7a2a30', x, 44, 11, 58);
    for (const dx of [3, 8]) brush(ctx, '#96383c', 2, x + dx, 46, x + dx, 100);
  }
  disc(ctx, '#3a2620', 65, 83, 6.5, 8);
  disc(ctx, '#3a2620', 65, 102, 11, 11);
  fill(ctx, '#ded4c0', 38, 72, 52, 3.5);
  fill(ctx, '#ded4c0', 62, 40, 3.5, 66);
  block(ctx, '#a0968a', 32, 105, 64, 7, 2, 0.24, 0.24);
  footShade(ctx, w, h);
  return c;
});
const PAPER = ['#22403a', '#2c5048', '#3c665a', '#c0a462'] as const;
export const wallpaperPicture = () => once('side wallpaper', () => {
  const [c, ctx] = canvas(2 * RES, 2.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, PAPER[1], 0, 0, w, h);
  for (let x = 0; x < w; x += 32) fill(ctx, PAPER[0], x, 0, 16, 112);
  for (let row = 0; row < 4; row++) for (let k = 0; k < 4; k++) {
    const [x, y] = [16 + k * 32, 21 + row * 27 + (k % 2) * 11];
    if (y > 102) continue;
    for (const s of [-1, 1]) stroke(ctx, PAPER[2], 2, [[x - 8, y - s * 2], [x, y + s * 11], [x + 8, y - s * 2]], 0.8);
    // Here and there one of them looks back.
    const eye = (row + k * 3) % 5 === 1;
    disc(ctx, PAPER[3], x, y, 6.8, 4.5);
    disc(ctx, eye ? '#f4ecd6' : PAPER[2], x, y, 4.8, 3);
    if (eye) disc(ctx, '#20181a', x, y, 2, 2.8);
  }
  block(ctx, '#4a2c1c', 0, 0, w, 8, 1, 0.2, 0.2);
  block(ctx, '#5c3824', 0, 112, w, h - 112, 1, 0.14, 0.2);
  fill(ctx, '#8a5c38', 0, 112, w, 4);
  fill(ctx, '#3a2216', 0, h - 9, w, 9);
  for (let x = 6; x < w; x += 32) {
    block(ctx, '#3a2216', x, 123, 21, 29, 3, 0, 0);
    block(ctx, '#6e462c', x + 2, 125, 19, 27, 3, 0.24, 0.2);
  }
  footShade(ctx, w, h);
  return c;
});

export const NIGHT_ABOVES: Partial<Record<Thing, Above>> = {
  ...solid.aboves,
  sootWall(ctx, _, joins) {
    fill(ctx, SOOT[1], 0, 0, S, S);
    const flat = goesAcross(joins);
    for (let a = 0; a < 4; a++) for (let b = -1; b < 4; b++) {
      const [x, y] = [b * 11 + (a % 2) * 5, a * 8];
      block(ctx, SOOT[2 + Math.floor(chance(a, b + 2, 122) * 2)]!, (flat ? x : y) + 0.4, (flat ? y : x) + 0.4, flat ? 10 : 7, flat ? 7 : 10, 1.5, 0.12, 0.14);
    }
    edge(ctx, SOOT[0], joins, 2);
  },
  paperWall(ctx, _, joins) {
    fill(ctx, '#5c3824', 0, 0, S, S);
    const flat = goesAcross(joins);
    for (const [at, wide, color] of [[0, 3, PAPER[1]], [3, 1, PAPER[3]], [4, 1, '#3a2216'], [15, 2, '#6e462c'], [27, 1, '#3a2216'], [28, 1, PAPER[3]], [29, 3, PAPER[1]]] as const) fill(ctx, color, flat ? 0 : at, flat ? at : 0, flat ? S : wide, flat ? wide : S);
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
  checkers(ctx: Ctx, n: number) {
    for (let y = 0; y < n * 2; y++) for (let x = 0; x < n * 2; x++) block(ctx, (x + y) % 2 ? '#d8d2c4' : '#2c2a2e', (x * RES) / 2 + 0.4, (y * RES) / 2 + 0.4, RES / 2 - 0.8, RES / 2 - 0.8, 1, 0.14, 0.18);
    // Cracked here and there: the house is old.
    scatter(n, 0.7, 126, 24, (x, y, i) => brush(ctx, i % 2 ? '#b4ad9e' : '#4a474c', 1.3, x, y, x + 14, y + 13, 0.8));
  },
  wetCobbles(ctx: Ctx, n: number) {
    fill(ctx, '#23262c', 0, 0, n * RES, n * RES);
    const [wide, high] = [RES / 3, RES / 3];
    for (let y = 0; y < n * 3; y++) for (let x = 0; x < n * 3; x++) {
      const color = ['#4a4e56', '#565a62', '#41454d', '#5f6269'][Math.floor(chance(y, x, 127) * 4)]!;
      wrapped(n * RES, n * RES, (x + (y % 2) * 0.5 + 0.35) * wide, (y + 0.5) * high, wide, (px, py) => {
        disc(ctx, color, px, py, wide * 0.46, high * 0.4);
        disc(ctx, '#c8d6e2', px - 2, py - 3.5, 5, 2, 0.34);
      });
    }
    // Puddles with the light of a window in them.
    scatter(n, 0.3, 128, 30, (x, y) => {
      disc(ctx, '#30363f', x, y, 22, 10);
      brush(ctx, '#d9b468', 2, x - 8, y - 2, x + 6, y - 2, 0.85);
      brush(ctx, '#8b7a56', 2, x - 12, y + 3, x + 6, y + 3, 0.7);
    });
  },
  parquet(ctx: Ctx, n: number) {
    fill(ctx, '#452818', 0, 0, n * RES, n * RES);
    // Four strips to each small square, turned in every other one.
    for (let y = 0; y < n * 2; y++) for (let x = 0; x < n * 2; x++) for (let k = 0; k < 4; k++) {
      const flat = (x + y) % 2;
      const color = ['#6a4028', '#75482e', '#5e3822', '#7f5034'][Math.floor(chance(x % 8, y % 8, k, 130) * 4)]!;
      block(ctx, color, (x * RES) / 2 + (flat ? 0.5 : k * 8 + 0.5), (y * RES) / 2 + (flat ? k * 8 + 0.5 : 0.5), flat ? 31 : 7, flat ? 7 : 31, 1, 0.14, 0.16);
    }
  },
};
