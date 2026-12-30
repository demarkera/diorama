/** The pictures of the sea's things that are not one solid thing: the side of a ship, a wall of bamboo, its grounds. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, goesAcross, solidPictures, type Above } from './cityPlaces.js';
import { SEA_BUILDS } from './figures/seaThings.js';
import { blank, chance, dot, DOTS, once, oval, WOOD, type Ctx } from './pens.js';
import { RES, block, disc, earth, fill, line as brush, scatter, shape } from './softPens.js';

const S = DOTS;
/** They grow in three shapes. */
export const SEA_KINDS: readonly Thing[] = ['palmTree', 'coral'];
const solid = solidPictures(SEA_BUILDS, SEA_KINDS);
export const SEA_FRONTS = solid.fronts;

const [TAR, HULL, BRIGHT] = ['#1f150e', ['#6b432a', '#5f3a24', '#744a2f'], '#8d6040'] as const;
/** Tarred planks along the ship, their nails, a rail of gold and a round window. */
export const hullPicture = () => once('side hull', () => {
  const [c, ctx] = blank(80, 104);
  for (let k = 0; k < 9; k++) {
    const y = k * 11 + 5;
    dot(ctx, HULL[Math.floor(chance(k, 61) * 3)]!, 0, y, 80, 11); dot(ctx, BRIGHT, 0, y, 80, 1); dot(ctx, TAR, 0, y + 10, 80, 1);
    for (let i = 0; i < 6; i++) dot(ctx, i % 2 ? '#7d5236' : '#56341f', chance(k, i, 62) * 72, y + 3 + chance(i, k, 63) * 5, 5 + chance(i, 64) * 9, 1);
    const joint = Math.round(6 + chance(k, 65) * 66);
    dot(ctx, TAR, joint, y, 1, 10); for (const x of [joint - 3, joint + 3]) for (const d of [3, 7]) dot(ctx, '#2a1c12', x, y + d, 1, 1);
  }
  dot(ctx, WOOD[3]!, 0, 0, 80, 6); dot(ctx, WOOD[4]!, 0, 0, 80, 1); dot(ctx, '#c9a13b', 0, 6, 80, 2); dot(ctx, '#ecd07a', 0, 6, 80, 1);
  for (const [r, tone] of [[13, '#6e5217'], [12, '#c9a13b'], [9, '#8c6a20'], [8, '#17242c']] as const) oval(ctx, tone, 40, 44, r);
  oval(ctx, '#27485a', 39, 42, 5.4); dot(ctx, '#7fb2c4', 35, 39, 4, 1); dot(ctx, '#7fb2c4', 35, 40, 1, 3);
  for (let k = 0; k < 8; k++) dot(ctx, '#ecd07a', 39.5 + Math.cos(k * 0.785) * 10.4, 43.5 + Math.sin(k * 0.785) * 10.4, 1, 1);
  return c;
});
const BAMBOO = ['#6d5620', '#a5863c', '#c4a452', '#dcc274'] as const;
/** Poles side by side, a knot here and there, two ropes round them. */
export const bambooPicture = () => once('side bamboo', () => {
  const [c, ctx] = blank(40, 104);
  for (let k = 0; k < 5; k++) {
    const x = k * 8; const tone = k % 2 ? 1 : 2;
    dot(ctx, BAMBOO[tone]!, x, 0, 8, 104); dot(ctx, BAMBOO[3], x + 2, 0, 2, 104); dot(ctx, BAMBOO[0], x + 7, 0, 1, 104);
    for (let y = Math.round(chance(k, 66) * 16) + 6; y < 104; y += 24) { dot(ctx, BAMBOO[0], x, y, 8, 1); dot(ctx, BAMBOO[3], x, y + 1, 7, 1); }
    for (let i = 0; i < 4; i++) dot(ctx, i % 2 ? '#8fa04a' : '#b8954a', x + 4, chance(k, i, 67) * 96, 2, 5);
  }
  for (const y of [20, 74]) { dot(ctx, '#6b4a2a', 0, y, 40, 6); for (let x = 0; x < 40; x += 4) dot(ctx, '#a57c4a', x, y + 1, 2, 4); }
  return c;
});

export const SEA_ABOVES: Partial<Record<Thing, Above>> = {
  ...solid.aboves,
  hullWall(ctx, _, joins) {
    dot(ctx, HULL[0]!, 0, 0, S, S);
    const flat = goesAcross(joins);
    for (const [at, wide, tone] of [[0, 5, HULL[2]!], [5, 1, TAR], [6, 20, WOOD[3]!], [6, 1, WOOD[4]!], [26, 1, TAR], [27, 5, HULL[2]!]] as const) dot(ctx, tone, flat ? 0 : at, flat ? at : 0, flat ? S : wide, flat ? wide : S);
    for (const a of [7, 23]) dot(ctx, '#c9a13b', flat ? 0 : a + 1, flat ? a + 1 : 0, flat ? S : 1, flat ? 1 : S);
    for (const b of [6, 22]) dot(ctx, WOOD[1]!, flat ? b : 14, flat ? 14 : b, 2, 2);
    edge(ctx, TAR, joins, 2);
  },
  bambooWall(ctx, _, joins) {
    dot(ctx, BAMBOO[0], 0, 0, S, S);
    const flat = goesAcross(joins);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { const [a, b] = [k * 8 + 4, j * 10 + 6]; const [x, y] = flat ? [a, b] : [b, a]; oval(ctx, BAMBOO[1], x, y, 4); oval(ctx, BAMBOO[3], x - 0.4, y - 0.4, 3); oval(ctx, '#7d6428', x, y, 1.4); }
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
