/** The pictures of the sea's things that are not one solid thing: the side of a ship, a wall of bamboo, its grounds. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, goesAcross, solidPictures, type Above } from './cityPlaces.js';
import { SEA_BUILDS } from './figures/seaThings.js';
import { chance, DOTS, lifted, once, WOOD, type Ctx } from './pens.js';
import { RES, block, canvas, disc, earth, fill, footShade, line as brush, scatter, shape, soft } from './softPens.js';

const S = DOTS;
/** They grow in three shapes. */
export const SEA_KINDS: readonly Thing[] = ['palmTree', 'coral'];
const solid = solidPictures(SEA_BUILDS, SEA_KINDS);
export const SEA_FRONTS = solid.fronts;

const [TAR, HULL, BRIGHT] = ['#1f150e', ['#6b432a', '#5f3a24', '#744a2f'], '#8d6040'] as const;
export const hullPicture = () => once('side hull', () => {
  const [c, ctx] = canvas(2 * RES, 2.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, TAR, 0, 0, w, h);
  for (let k = 0; k < 9; k++) {
    const y = k * 17.6 + 8;
    const joint = 10 + chance(k, 65) * (w - 20);
    const color = HULL[Math.floor(chance(k, 61) * 3)]!;
    for (const over of [0, -w]) block(ctx, color, joint + over + 0.8, y, w - 1.6, 16, 2, 0.2, 0.26);
    fill(ctx, BRIGHT, 0, y, w, 1.2, 0.6);
    for (let i = 0; i < 4; i++) brush(ctx, i % 2 ? '#7d5236' : '#56341f', 1.4, chance(k, i, 62) * w, y + 4 + chance(i, k, 63) * 9, chance(k, i, 62) * w + 16, y + 4 + chance(i, k, 63) * 9, 0.7);
    for (const x of [joint - 5, joint + 5]) for (const d of [5, 11]) disc(ctx, '#2a1c12', x, y + d, 1.6);
  }
  block(ctx, WOOD[3]!, 0, 0, w, 10, 1, 0.24, 0.24);
  block(ctx, '#c9a13b', 0, 10, w, 4, 1, 0.34, 0.2);
  // A round window.
  for (const [r, color] of [[21, '#6e5217'], [19, '#c9a13b'], [14.5, '#8c6a20'], [13, '#17242c']] as const) disc(ctx, color, w / 2, 70, r);
  disc(ctx, '#27485a', w / 2 - 1.5, 68, 9);
  brush(ctx, '#7fb2c4', 2.4, w / 2 - 7, 66, w / 2 - 2, 61);
  for (let k = 0; k < 8; k++) disc(ctx, '#ecd07a', w / 2 + Math.cos(k * 0.785) * 16.8, 70 + Math.sin(k * 0.785) * 16.8, 1.5);
  footShade(ctx, w, h);
  return lifted(c, 0.14);
});
const BAMBOO = ['#6d5620', '#a5863c', '#c4a452', '#dcc274'] as const;
export const bambooPicture = () => once('side bamboo', () => {
  const [c, ctx] = canvas(2 * RES, 2.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, BAMBOO[0], 0, 0, w, h);
  for (let k = 0; k < 10; k++) {
    const [x, wide] = [(k * w) / 10, w / 10];
    fill(ctx, BAMBOO[k % 2 ? 1 : 2]!, x + 0.6, 0, wide - 1.6, h);
    brush(ctx, BAMBOO[3], 3, x + 4, 0, x + 4, h, 0.85);
    brush(ctx, BAMBOO[0], 3, x + wide - 3, 0, x + wide - 3, h, 0.45);
    for (let y = chance(k, 66) * 26 + 10; y < h; y += 38) {
      brush(ctx, BAMBOO[0], 2, x + 1, y, x + wide - 1, y + 1);
      brush(ctx, BAMBOO[3], 1.4, x + 1, y + 2.6, x + wide - 2, y + 3);
    }
    for (let i = 0; i < 3; i++) soft(ctx, i % 2 ? '#8fa04a' : '#b8954a', x + wide / 2, chance(k, i, 67) * h, 5, 15, 0.8);
  }
  // Bound with cord.
  for (const y of [32, 118]) {
    block(ctx, '#6b4a2a', 0, y, w, 10, 1, 0.14, 0.24);
    for (let x = 4; x < w; x += 8) brush(ctx, '#a57c4a', 2.6, x, y + 2, x + 4, y + 8);
  }
  footShade(ctx, w, h);
  return lifted(c, 0.12);
});

export const SEA_ABOVES: Partial<Record<Thing, Above>> = {
  ...solid.aboves,
  hullWall(ctx, _, joins) {
    fill(ctx, HULL[0]!, 0, 0, S, S);
    const flat = goesAcross(joins);
    for (const [at, wide, color] of [[0, 5, HULL[2]!], [5, 1, TAR], [6, 20, WOOD[3]!], [6, 1.2, WOOD[4]!], [26, 1, TAR], [27, 5, HULL[2]!]] as const) fill(ctx, color, flat ? 0 : at, flat ? at : 0, flat ? S : wide, flat ? wide : S);
    for (const a of [7, 23]) fill(ctx, '#c9a13b', flat ? 0 : a + 1, flat ? a + 1 : 0, flat ? S : 1.2, flat ? 1.2 : S);
    for (const b of [7, 23]) disc(ctx, WOOD[1]!, flat ? b : 15, flat ? 15 : b, 1.3);
    edge(ctx, TAR, joins, 2);
  },
  bambooWall(ctx, _, joins) {
    fill(ctx, BAMBOO[0], 0, 0, S, S);
    const flat = goesAcross(joins);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) {
      const [a, b] = [k * 8 + 4, j * 10 + 6];
      const [x, y] = flat ? [a, b] : [b, a];
      disc(ctx, BAMBOO[1], x, y, 4);
      disc(ctx, BAMBOO[3], x - 0.4, y - 0.4, 3);
      disc(ctx, '#7d6428', x, y, 1.4);
    }
    edge(ctx, BAMBOO[0], joins, 2);
  },
};

export const SEA_GROUNDS = {
  /** Long narrow planks with tar between them. */
  deck(ctx: Ctx, n: number) {
    const [high, side] = [RES / 4, n * RES];
    fill(ctx, '#3a2818', 0, 0, side, side);
    for (let row = 0; row < n * 4; row++) {
      const [from, top] = [chance(row, 68) * side, row * high];
      for (let at = 0, k = 0; at < side; k++) {
        let long = Math.min(n, 2 + chance(row, k, 69) * 3) * RES;
        if (side - at - long < Math.min(1.2, n / 3) * RES) long = side - at;
        const color = ['#b08a5a', '#a87f50', '#b99463', '#a07849'][Math.floor(chance(row, k, 70) * 4)]!;
        const left = (from + at) % side;
        for (const over of [0, -side]) {
          if (left + over >= side || left + over + long <= 0) continue;
          const x = left + over;
          block(ctx, color, x + 1, top + 1, long - 2, high - 2, 1.5, 0.14, 0.14);
          for (let g = 0; g < 2; g++) brush(ctx, g ? '#c4a272' : '#94703f', 1.1, x + 6 + chance(row, k, g) * long * 0.4, top + 5 + g * 6, x + long * (0.6 + chance(g, k, row) * 0.3), top + 5 + g * 6, 0.6);
          for (const nx of [x + 5, x + long - 5]) disc(ctx, '#5d4326', nx, top + high / 2, 1.8);
        }
        at += long;
      }
    }
  },
  /** Fallen leaves, large ones, on dark earth. */
  jungle(ctx: Ctx, n: number) {
    earth(ctx, n, '#3f5a2c', ['#4a6a33', '#35502a', '#5a7a3c', '#6b5a34'], 43, 0.55, 5, 18, 80);
    scatter(n, 3.2, 72, 30, (x, y, i) => {
      const [turn, long] = [chance(i, 74) * Math.PI * 2, 18 + chance(i, 75) * 18];
      const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
      const at = (t: number, off: number) => [x + cos * t * long - sin * off * long, y + sin * t * long + cos * off * long] as const;
      const leaf = [at(-0.5, 0), at(-0.15, 0.22), at(0.2, 0.18), at(0.5, 0), at(0.2, -0.18), at(-0.15, -0.22)];
      shape(ctx, '#1f3019', leaf.map(([a, b]) => [a + 2, b + 3] as const), 0.45);
      shape(ctx, ['#6f9440', '#587d35', '#8a9a48', '#7f6a38'][i % 4]!, leaf);
      brush(ctx, '#a6b964', 1.2, ...at(-0.45, 0), ...at(0.4, 0), 0.7);
    });
  },
};
