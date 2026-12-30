/** The pictures of the things among the stars that are not one solid thing: the wall of a ship, its grounds. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, goesAcross, solidPictures, type Above } from './cityPlaces.js';
import { SPACE_BUILDS } from './figures/spaceThings.js';
import { blank, chance, dot, DOTS, once, oval, type Ctx } from './pens.js';
import { disc, earth, scatter, soft, stroke } from './softPens.js';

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
  space(ctx: Ctx, n: number) {
    earth(ctx, n, '#0b0d1c', ['#0f1226', '#080a16', '#14142c', '#1a1636'], 81, 0.6, 2.4, 40, 130);
    scatter(n, 5, 82, 10, (x, y, i) => {
      const big = i % 23 === 0;
      disc(ctx, STARS[i % 4]!, x, y, big ? 2.4 : 0.9 + chance(i, 83) * 0.6);
      if (big) soft(ctx, STARS[i % 4]!, x, y, 9, 9, 0.45);
    });
  },
  /** Grey dust with small craters in it. */
  moonDust(ctx: Ctx, n: number) {
    earth(ctx, n, '#a09c94', ['#aaa69d', '#95918a', '#b6b2a8', '#87837c'], 84, 0.45);
    scatter(n, 0.6, 85, 36, (x, y, i) => {
      const r = 5 + chance(i, 86) ** 2 * 18;
      disc(ctx, '#beb9ae', x + 1.6, y + 1.6, r + 2, r * 0.86 + 2);
      disc(ctx, '#7d7973', x - 1, y - 1, r, r * 0.86);
      disc(ctx, '#918d86', x + 0.8, y + 1, r * 0.82, r * 0.68);
    });
    scatter(n, 4, 87, 8, (x, y, i) => disc(ctx, i % 2 ? '#87837c' : '#beb9ae', x, y, 2));
  },
  /** Soft and violet, with small blue lights. */
  alienGrass(ctx: Ctx, n: number) {
    earth(ctx, n, '#5f4a86', ['#6d569a', '#523f76', '#48356a', '#4c5a86'], 88, 0.5);
    // Long soft blades that curl.
    scatter(n, 7, 89, 20, (x, y, i) => stroke(ctx, ['#7d64ad', '#48356a', '#6d569a', '#3f7f86'][i % 4]!, 2.4, [[x, y], [x + (chance(i, 90) - 0.5) * 5, y - 7], [x + (chance(i, 90) - 0.5) * 14, y - 12]], 0.85));
    scatter(n, 0.2, 91, 14, (x, y, i) => {
      soft(ctx, '#3a8f92', x, y, 11, 11, 0.9);
      disc(ctx, i % 3 ? '#8ff0ea' : '#f0a8e0', x, y, 2.2);
    });
  },
};
