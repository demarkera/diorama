/** The pictures of the things among the stars that are not one solid thing: the wall of a ship, its grounds. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, goesAcross, solidPictures, type Above } from './cityPlaces.js';
import { SPACE_BUILDS } from './figures/spaceThings.js';
import { blank, chance, dot, DOTS, once, oval, speckled, TILE, type Ctx } from './pens.js';

const S = DOTS;
/** They grow in three shapes. */
export const SPACE_KINDS: readonly Thing[] = ['bubbleTree'];
const solid = solidPictures(SPACE_BUILDS, SPACE_KINDS);
export const SPACE_FRONTS = solid.fronts;

const [SEAM, PANEL, LIGHT, SHADE] = ['#4b505a', '#e2dccb', '#f5f1e4', '#c8c1af'] as const;
const LINE = ['#a4521f', '#d9762f'] as const;
/** White plates, an orange line along them, and a round window with the stars in it. */
export const panelsPicture = () => once('side panels', () => {
  const [c, ctx] = blank(80, 104);
  dot(ctx, PANEL, 0, 0, 80, 104);
  for (const [x, y, w, h] of [[0, 8, 40, 58], [40, 8, 40, 58], [0, 78, 27, 26], [27, 78, 26, 26], [53, 78, 27, 26]] as const) {
    dot(ctx, SEAM, x, y, 1, h); dot(ctx, SEAM, x, y + h - 1, w, 1); dot(ctx, LIGHT, x + 1, y, w - 1, 1); dot(ctx, LIGHT, x + 1, y, 1, h - 1); dot(ctx, SHADE, x + w - 2, y + 1, 2, h - 2);
    for (const dx of [4, w - 6]) for (const dy of [4, h - 7]) dot(ctx, SEAM, x + dx, y + dy, 2, 2);
  }
  dot(ctx, SEAM, 0, 0, 80, 8); dot(ctx, '#8d939e', 0, 1, 80, 2); dot(ctx, '#6b717c', 0, 3, 80, 3);
  dot(ctx, SEAM, 0, 66, 80, 12); dot(ctx, LINE[0], 0, 67, 80, 10); dot(ctx, LINE[1], 0, 68, 80, 7);
  for (const [r, tone] of [[15, SEAM], [14, '#8d939e'], [11, SEAM], [10, '#131a33']] as const) oval(ctx, tone, 20, 36, r);
  for (const [x, y, wide] of [[14, 32, 1], [22, 29, 1], [25, 39, 1], [17, 42, 1], [20, 36, 2]] as const) dot(ctx, '#e8f2ff', x, y, wide, wide);
  // A small panel with lights, and a grille.
  dot(ctx, SEAM, 52, 22, 18, 14); dot(ctx, '#23262e', 53, 23, 16, 12); for (const [k, tone] of ['#8cec60', '#54def6', '#e05048'].entries()) dot(ctx, tone, 55 + k * 5, 25, 3, 2); dot(ctx, '#54a6d8', 55, 30, 12, 3);
  for (const y of [44, 47, 50, 53]) dot(ctx, SEAM, 52, y, 18, 1);
  return c;
});

export const SPACE_ABOVES: Partial<Record<Thing, Above>> = {
  ...solid.aboves,
  shipWall(ctx, _, joins) {
    dot(ctx, PANEL, 0, 0, S, S);
    const flat = goesAcross(joins);
    for (const [at, wide, tone] of [[0, 3, SHADE], [3, 1, SEAM], [4, 1, LIGHT], [13, 1, SEAM], [14, 4, LINE[1]], [18, 1, SEAM], [27, 1, SEAM], [28, 4, SHADE]] as const) dot(ctx, tone, flat ? 0 : at, flat ? at : 0, flat ? S : wide, flat ? wide : S);
    for (const a of [8, 22]) for (const b of [6, 24]) dot(ctx, SEAM, flat ? b : a, flat ? a : b, 2, 2);
    edge(ctx, SEAM, joins, 2);
  },
};

const STARS = ['#ffffff', '#cfe2ff', '#ffe6b8', '#8fa4d8'] as const;
export const SPACE_GROUNDS = {
  /** The dark between the stars: whoever steps out has nothing under the feet. */
  space(ctx: Ctx) {
    speckled(ctx, '#0b0d1c', [['#0f1226', 260, 9, 5], ['#080a16', 220, 8, 5], ['#14142c', 90, 12, 5]]);
    for (let k = 0; k < 96; k++) { const big = k % 13 === 0; const [x, y] = [chance(k, 81) * (TILE - 6) + 3, chance(k, 82) * (TILE - 6) + 3]; dot(ctx, STARS[k % 4]!, x, y, big ? 2 : 1, big ? 2 : 1); if (k % 31 === 0) { dot(ctx, STARS[3], x - 2, y, 6, 1); dot(ctx, STARS[3], x, y - 2, 1, 6); } }
  },
  /** Grey dust with small craters in it. */
  moonDust(ctx: Ctx) {
    speckled(ctx, '#a09c94', [['#aaa69d', 420, 5, 2], ['#95918a', 380, 4, 2], ['#b6b2a8', 160, 3, 1], ['#87837c', 120, 2, 1]]);
    for (let k = 0; k < 13; k++) { const r = 2.4 + chance(k, 83) * 5; const [x, y] = [r + 2 + chance(k, 84) * (TILE - r * 2 - 4), r + 2 + chance(k, 85) * (TILE - r * 2 - 4)]; oval(ctx, '#beb9ae', x + 0.8, y + 0.8, r + 1, r * 0.86 + 1); oval(ctx, '#7d7973', x - 0.6, y - 0.6, r, r * 0.86); oval(ctx, '#918d86', x + 0.4, y + 0.5, r * 0.84, r * 0.7); }
  },
  /** Soft and violet, with small blue lights. */
  alienGrass(ctx: Ctx) {
    speckled(ctx, '#5f4a86', [['#6d569a', 460, 2, 5], ['#523f76', 420, 2, 5], ['#7d64ad', 220, 1, 4], ['#3f7f86', 120, 2, 4], ['#48356a', 140, 3, 2]]);
    for (let k = 0; k < 26; k++) { const [x, y] = [chance(k, 86) * (TILE - 6) + 3, chance(k, 87) * (TILE - 6) + 3]; dot(ctx, '#3a8f92', x - 1, y, 3, 1); dot(ctx, '#3a8f92', x, y - 1, 1, 3); dot(ctx, k % 3 ? '#8ff0ea' : '#f0a8e0', x, y, 1, 1); }
  },
};
