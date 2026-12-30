/** The pictures of the things of a small town in Brazil that are not one solid thing: its two walls, its grounds. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, goesAcross, solidPictures, type Above } from './cityPlaces.js';
import { TALE_BUILDS } from './figures/taleThings.js';
import { chance, dot, DOTS, once, oval, type Ctx } from './pens.js';
import { RES, block, canvas, disc, earth, fill, footShade, line as brush, scatter, shape, soft, stroke } from './softPens.js';

const S = DOTS;
/** They grow in three shapes. */
export const TALE_KINDS: readonly Thing[] = ['umbrellaPine', 'trumpetTree'];
const solid = solidPictures(TALE_BUILDS, TALE_KINDS);
export const TALE_FRONTS = solid.fronts;

const [LIME, LIGHT, SHADE] = ['#efe6d0', '#faf4e4', '#d6cbb0'] as const;
const BAND = ['#1f4a86', '#2f66b0', '#5b90d4'] as const;
export const paintedPicture = () => once('side painted', () => {
  const [c, ctx] = canvas(2 * RES, 2.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, LIME, 0, 0, w, h);
  for (let k = 0; k < 50; k++) soft(ctx, k % 3 ? SHADE : LIGHT, chance(k, 91) * w, 12 + chance(k, 92) * 108, 8 + chance(k, 93) * 14, 5 + chance(k, 94) * 9, 0.8);
  // A band of color above and below.
  block(ctx, BAND[1], 0, 0, w, 11, 1, 0.24, 0.16);
  fill(ctx, BAND[0], 0, 10, w, 3);
  block(ctx, BAND[1], 0, 125, w, h - 125, 1, 0.16, 0.2);
  fill(ctx, BAND[2], 0, 125, w, 3);
  fill(ctx, BAND[0], 0, h - 5, w, 5);
  // Its window, shut, and flowers in a box.
  block(ctx, BAND[0], 34, 38, 60, 63, 4, 0.14, 0.14);
  for (const x of [37, 65]) {
    block(ctx, BAND[1], x, 41, 26, 57, 2, 0.24, 0.2);
    for (let y = 47; y < 94; y += 6) brush(ctx, BAND[0], 1.8, x + 4, y, x + 22, y);
  }
  block(ctx, SHADE, 29, 101, 70, 7, 2, 0.3, 0.2);
  for (const [k, x] of [36, 47, 58, 69, 80, 90].entries()) {
    disc(ctx, '#4d8a3c', x, 97, 5, 4.5);
    disc(ctx, ['#c8342c', '#e6a62c', '#d8567c'][k % 3]!, x, 92.5, 3.2);
  }
  footShade(ctx, w, h);
  return c;
});
const MUD = ['#7a4a2c', '#a3683f', '#b97b4e', '#cc9264'] as const;
export const mudPicture = () => once('side mud', () => {
  const [c, ctx] = canvas(4 * RES, 2.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, MUD[1], 0, 0, w, h);
  for (let k = 0; k < 170; k++) soft(ctx, MUD[k % 4]!, chance(k, 95) * w, chance(k, 96) * h, 6 + chance(k, 97) * 16, 4 + chance(k, 98) * 10, 0.85);
  // Where the mud fell off, the wattle shows.
  for (const [x, y, wide, high] of [[14, 46, 34, 42], [141, 92, 38, 36], [198, 22, 24, 21]] as const) {
    block(ctx, '#4a2c1a', x, y, wide, high, 9, 0, 0.1);
    for (let a = x + 6; a < x + wide - 4; a += 9) brush(ctx, '#6d4a29', 3, a, y + 3, a, y + high - 3);
    for (let b = y + 8; b < y + high - 4; b += 11) brush(ctx, '#875f36', 2.6, x + 3, b, x + wide - 3, b + 1);
    brush(ctx, MUD[3], 1.6, x + 4, y + high + 1, x + wide - 4, y + high + 1);
  }
  for (const [x, y] of [[62, 62], [104, 40], [242, 112], [118, 120]] as const) stroke(ctx, '#5c371f', 1.6, [[x, y], [x + 7, y + 13], [x + 3, y + 26]], 0.8);
  for (let x = -4; x < w; x += 2 * RES) block(ctx, '#54381f', x, 0, 9, h, 2, 0.24, 0.24);
  block(ctx, '#54381f', 0, 0, w, 9, 1, 0.24, 0.24);
  footShade(ctx, w, h);
  return c;
});

export const TALE_ABOVES: Partial<Record<Thing, Above>> = {
  ...solid.aboves,
  paintedWall(ctx, _, joins) {
    dot(ctx, LIME, 0, 0, S, S); const flat = goesAcross(joins);
    for (const [at, wide, tone] of [[0, 4, BAND[1]], [4, 1, BAND[0]], [5, 1, LIGHT], [15, 2, SHADE], [26, 1, SHADE], [27, 1, BAND[0]], [28, 4, BAND[1]]] as const) dot(ctx, tone, flat ? 0 : at, flat ? at : 0, flat ? S : wide, flat ? wide : S);
    edge(ctx, BAND[0], joins, 2);
  },
  mudWall(ctx, _, joins) {
    dot(ctx, MUD[1], 0, 0, S, S); for (let k = 0; k < 34; k++) dot(ctx, MUD[k % 4]!, chance(k, 99) * (S - 4), chance(k, 100) * (S - 3), 2 + chance(k, 101) * 3, 1 + chance(k, 102) * 2);
    const flat = goesAcross(joins); for (const a of [7, 22]) for (const b of [5, 20]) { oval(ctx, '#54381f', flat ? b + 3 : a + 1, flat ? a + 1 : b + 3, 2.4); oval(ctx, '#a27646', flat ? b + 2.6 : a + 0.6, flat ? a + 0.6 : b + 2.6, 1.4); }
    edge(ctx, MUD[0], joins, 2);
  },
};

export const TALE_GROUNDS = {
  /** The red earth of a ranch. */
  redEarth(ctx: Ctx, n: number) {
    earth(ctx, n, '#a8623c', ['#b46e46', '#985634', '#c07c52', '#84482a'], 47, 0.34);
    scatter(n, 0.8, 103, 14, (x, y, i) => {
      if (i % 2) { brush(ctx, '#7c4326', 2, x, y, x + 12, y + 6, 0.7); brush(ctx, '#7c4326', 2, x + 12, y + 6, x + 20, y + 2, 0.7); }
      else for (const d of [-1.5, 0, 1.5]) brush(ctx, '#9a9a48', 2.2, x, y, x + d * 3.5, y - 9);
    });
  },
  /** Black and white stones in waves, as on the walks of a town at the sea. */
  wavePaving(ctx: Ctx, n: number) {
    earth(ctx, n, '#ddd6c6', ['#e9e3d5', '#cbc3b1'], 78, 0.6, 5, 16, 60);
    // Two waves over four squares, one band on each row of them.
    for (let row = -1; row <= n; row++) {
      const edge = (down: number) => Array.from({ length: n * 8 + 1 }, (_, i) => [i * 8, row * RES + 16 + down + Math.sin((i * 8 * Math.PI) / (2 * RES)) * 14] as const);
      shape(ctx, '#38383a', [...edge(0), ...edge(26).reverse()]);
    }
    // Small stones: their joints.
    for (let k = 4; k < n * RES; k += 8) {
      stroke(ctx, '#787062', 1, [[k, 0], [k, n * RES]], 0.22);
      stroke(ctx, '#787062', 1, [[0, k], [n * RES, k]], 0.22);
    }
  },
  /** A river full of earth. */
  brownWater(ctx: Ctx, n: number) {
    earth(ctx, n, '#7a5f45', ['#6f553d', '#866b50', '#66503a'], 49, 0.55, 3, 40, 120);
    // The light of the sky on its waves says that it is water, and no earth.
    scatter(n, 0.8, 106, 30, (x, y, i) => {
      const long = 12 + chance(i, 108) * 18;
      brush(ctx, '#cfdade', 4, x - long / 2, y, x + long / 2, y - long * 0.08, 0.12);
      brush(ctx, '#cfdade', 1.6, x - long / 2, y, x + long / 2, y - long * 0.08, 0.45);
    });
  },
};
