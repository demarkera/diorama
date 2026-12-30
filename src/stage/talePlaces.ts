/** The pictures of the things of a small town in Brazil that are not one solid thing: its two walls, its grounds. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, goesAcross, solidPictures, type Above } from './cityPlaces.js';
import { TALE_BUILDS } from './figures/taleThings.js';
import { blank, chance, dot, DOTS, line, once, oval, type Ctx } from './pens.js';
import { RES, earth, line as brush, scatter, shape, stroke } from './softPens.js';

const S = DOTS;
/** They grow in three shapes. */
export const TALE_KINDS: readonly Thing[] = ['umbrellaPine', 'trumpetTree'];
const solid = solidPictures(TALE_BUILDS, TALE_KINDS);
export const TALE_FRONTS = solid.fronts;

const [LIME, LIGHT, SHADE] = ['#efe6d0', '#faf4e4', '#d6cbb0'] as const;
const BAND = ['#1f4a86', '#2f66b0', '#5b90d4'] as const;
/** White lime over a blue foot, and a window with blue shutters. */
export const paintedPicture = () => once('side painted', () => {
  const [c, ctx] = blank(80, 104);
  dot(ctx, LIME, 0, 0, 80, 104);
  for (let k = 0; k < 60; k++) dot(ctx, k % 3 ? SHADE : LIGHT, chance(k, 91) * 74, 8 + chance(k, 92) * 66, 3 + chance(k, 93) * 5, 1 + chance(k, 94) * 2);
  dot(ctx, BAND[1], 0, 0, 80, 7); dot(ctx, BAND[2], 0, 0, 80, 1); dot(ctx, BAND[0], 0, 6, 80, 2);
  dot(ctx, BAND[1], 0, 78, 80, 26); dot(ctx, BAND[2], 0, 78, 80, 2); dot(ctx, BAND[0], 0, 101, 80, 3);
  dot(ctx, BAND[0], 21, 24, 38, 39); dot(ctx, BAND[2], 21, 24, 38, 1); for (const x of [23, 41]) { dot(ctx, BAND[1], x, 26, 16, 35); dot(ctx, BAND[2], x, 26, 1, 35); for (let y = 29; y < 59; y += 3) dot(ctx, BAND[0], x + 2, y, 12, 1); }
  dot(ctx, SHADE, 18, 63, 44, 4); dot(ctx, LIGHT, 18, 63, 44, 1); for (const [k, x] of [22, 29, 36, 43, 50, 56].entries()) { dot(ctx, '#4d8a3c', x, 58, 4, 5); dot(ctx, ['#c8342c', '#e6a62c', '#d8567c'][k % 3]!, x + 1, 56, 3, 3); }
  return c;
});
const MUD = ['#7a4a2c', '#a3683f', '#b97b4e', '#cc9264'] as const;
/** Mud on a net of sticks; where it fell off one sees them. */
export const mudPicture = () => once('side mud', () => {
  const [c, ctx] = blank(80, 104);
  dot(ctx, MUD[1], 0, 0, 80, 104);
  for (let k = 0; k < 130; k++) dot(ctx, MUD[k % 4]!, chance(k, 95) * 74, chance(k, 96) * 98, 3 + chance(k, 97) * 6, 1 + chance(k, 98) * 3);
  for (const [x, y, w, h] of [[8, 30, 21, 26], [48, 58, 24, 22], [40, 12, 15, 13]] as const) {
    dot(ctx, '#4a2c1a', x, y, w, h); dot(ctx, MUD[3], x - 1, y + h, w + 2, 1); for (let a = x + 1; a < x + w - 1; a += 6) { dot(ctx, '#6d4a29', a, y, 2, h); dot(ctx, '#a27646', a, y, 1, h); } for (let b = y + 3; b < y + h; b += 7) { dot(ctx, '#54381f', x, b, w, 2); dot(ctx, '#875f36', x, b, w, 1); }
  }
  for (const x of [0, 76]) { dot(ctx, '#54381f', x, 0, 4, 104); dot(ctx, '#875f36', x, 0, 1, 104); } dot(ctx, '#54381f', 0, 0, 80, 5); dot(ctx, '#875f36', 0, 0, 80, 1);
  for (const [x, y] of [[33, 40], [62, 28], [18, 74]] as const) { line(ctx, '#5c371f', x, y, x + 5, y + 9, 1); line(ctx, '#5c371f', x + 5, y + 9, x + 2, y + 17, 1); }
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
