/** The pictures of the things among the stars that are not one solid thing: the wall of a ship, its grounds. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, goesAcross, solidPictures, type Above } from './cityPlaces.js';
import { SPACE_BUILDS } from './figures/spaceThings.js';
import { chance, dot, DOTS, once, type Ctx } from './pens.js';
import { RES, block, canvas, disc, earth, fill, footShade, line as brush, scatter, soft, stroke } from './softPens.js';

const S = DOTS;
/** They grow in three shapes. */
export const SPACE_KINDS: readonly Thing[] = ['bubbleTree'];
const solid = solidPictures(SPACE_BUILDS, SPACE_KINDS);
export const SPACE_FRONTS = solid.fronts;

const [SEAM, PANEL, LIGHT, SHADE] = ['#4b505a', '#e2dccb', '#f5f1e4', '#c8c1af'] as const;
const LINE = ['#a4521f', '#d9762f'] as const;
export const panelsPicture = () => once('side panels', () => {
  const [c, ctx] = canvas(2 * RES, 2.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, SEAM, 0, 0, w, h);
  for (const [x, y, wide, high] of [[0, 13, 64, 92], [64, 13, 64, 92], [0, 124, 43, h - 124], [43, 124, 42, h - 124], [85, 124, 43, h - 124]] as const) {
    block(ctx, PANEL, x + 1, y, wide - 2, high, 5, 0.24, 0.2);
    for (const dx of [7, wide - 7]) for (const dy of [7, high - 7]) disc(ctx, SEAM, x + dx, y + dy, 2.2);
  }
  block(ctx, '#8d939e', 0, 1, w, 8, 2, 0.2, 0.3);
  fill(ctx, LINE[0], 0, 107, w, 15);
  fill(ctx, LINE[1], 0, 109, w, 10);
  // A window on the stars.
  for (const [r, color] of [[23, SEAM], [21.5, '#8d939e'], [17, SEAM], [15.5, '#131a33']] as const) disc(ctx, color, 32, 58, r);
  for (const [x, y, r] of [[24, 52, 1], [36, 47, 1], [41, 63, 1], [28, 68, 1], [33, 58, 2]] as const) disc(ctx, '#e8f2ff', x, y, r);
  // A small panel with lights, and a grille.
  block(ctx, '#23262e', 82, 35, 30, 23, 3, 0.14, 0.14);
  for (const [k, color] of ['#8cec60', '#54def6', '#e05048'].entries()) disc(ctx, color, 89 + k * 8, 41, 2.4);
  block(ctx, '#54a6d8', 87, 48, 20, 6, 1, 0.2, 0.1);
  for (const y of [70, 76, 82, 88]) brush(ctx, SEAM, 2.2, 83, y, 111, y);
  footShade(ctx, w, h);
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
