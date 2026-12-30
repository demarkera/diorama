/** The pictures of the Wild West's things that are not one solid thing: its walls, its swing doors, its hitching rail, its dry ground. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, goesAcross, halves, solidPictures, type Above } from './cityPlaces.js';
import { WEST_BUILDS } from './figures/westThings.js';
import { chance, DOTS, lifted, once, WOOD, type Ctx } from './pens.js';
import { IRON } from './pieces.js';
import { RES, block, canvas, disc, doubled, earth, fill, footShade, line as brush, shape, stroke } from './softPens.js';

const S = DOTS;
/** They grow in three shapes. */
export const WEST_KINDS: readonly Thing[] = ['cactus', 'rockSpire'];
const solid = solidPictures(WEST_BUILDS, WEST_KINDS);
export const WEST_FRONTS = solid.fronts;

export const boardsPicture = () => once('side boards', () => {
  const [c, ctx] = canvas(4 * RES, 2.6 * RES);
  const [w, h] = [c.width, c.height];
  fill(ctx, WOOD[1]!, 0, 0, w, h);
  const high = h / 9;
  for (let k = 0; k < 9; k++) {
    for (let at = 0, n = 0; at < w; n++) {
      let long = (1.2 + chance(k, n, 75) * 1.4) * RES;
      if (w - at - long < RES) long = w - at;
      const left = (at + chance(k, 76) * w) % w;
      const color = ['#a27646', '#96693b', '#a97d4c'][Math.floor(chance(k, n, 71) * 3)]!;
      for (const over of [0, -w]) {
        const x = left + over;
        if (x >= w || x + long <= 0) continue;
        block(ctx, color, x + 1, k * high + 0.8, long - 2, high - 1.8, 2, 0.14, 0.2);
        for (let i = 0; i < 2; i++) brush(ctx, i ? WOOD[3]! : '#b48856', 1.4, x + 6 + chance(k, n, i) * long * 0.4, k * high + 5 + i * 7, x + long * (0.55 + chance(n, k, i) * 0.35), k * high + 6 + i * 7, 0.6);
        for (const nx of [x + 5, x + long - 5]) disc(ctx, WOOD[0]!, nx, k * high + high / 2, 1.8);
      }
      at += long;
    }
  }
  for (const y of [0, h - 10]) block(ctx, WOOD[2]!, 0, y, w, 10, 1, 0.24, 0.26);
  footShade(ctx, w, h);
  return lifted(c, 0.14);
});
export const hitchingPicture = () => once('hitching rail', () => {
  const [c, ctx] = doubled(20, 28);
  block(ctx, WOOD[2]!, 0, 5, 20, 5, 1.5, 0.3, 0.3);
  block(ctx, WOOD[2]!, 0, 0, 3.4, 28, 1.5, 0.3, 0.3);
  // A rope that somebody left on it.
  brush(ctx, '#c9b083', 1.8, 13, 4, 13.6, 16);
  brush(ctx, '#c9b083', 1.8, 14, 5, 15.4, 11);
  return c;
});
export const swingPicture = () => once('swing doors', () => {
  const [c, ctx] = doubled(36, 84);
  for (const s of [0, 1]) {
    const x = s * 18;
    // Its top goes down in a bow to the middle.
    const bow = Array.from({ length: 17 }, (_, i) => [x + i + (i === 16 ? 1 : 0), 26 + Math.sin((((s ? 16 - i : i) / 16) * Math.PI) / 2) * 7] as const);
    shape(ctx, WOOD[2]!, [...bow, [x + 17, 66], [x, 66]]);
    stroke(ctx, WOOD[4]!, 1.8, bow.map(([a, b]) => [a, b + 1] as const));
    block(ctx, WOOD[1]!, x + 3, 38, 11, 24, 2, 0, 0.1);
    for (let y = 39; y < 61; y += 4) block(ctx, WOOD[3]!, x + 3.5, y, 10, 2.4, 1, 0.3, 0.2);
    brush(ctx, WOOD[0]!, 1, s ? x + 0.5 : x + 16.5, 34, s ? x + 0.5 : x + 16.5, 65);
    brush(ctx, WOOD[0]!, 1, x + 0.5, 65.5, x + 16.5, 65.5);
    for (const y of [36, 60]) block(ctx, IRON[4]!, s ? 34 : 0, y, 2, 4, 0.8, 0.3, 0.2);
  }
  return c;
});
export function swingFromAbove(ctx: Ctx, across: boolean) {
  for (const [from, deep] of [[4, 17], [17, 12]] as const) {
    const [x, y, w, h] = across ? [from, deep, 11, 3] : [deep, from, 3, 11];
    block(ctx, WOOD[0]!, x, y, w, h, 1, 0, 0);
    fill(ctx, WOOD[4]!, x, y, across ? w : 1.2, across ? 1.2 : h);
    fill(ctx, WOOD[3]!, x + (across ? 0 : 1.2), y + (across ? 1.2 : 0), across ? w : 1.2, across ? 1.2 : h);
    // Its hinge, at the post.
    const at = from === 4 ? 4 : 28;
    disc(ctx, IRON[4]!, across ? at : deep + 1, across ? deep + 1 : at, 1.4);
  }
}

export const WEST_ABOVES: Partial<Record<Thing, Above>> = {
  ...solid.aboves,
  plankWall(ctx, _, joins) {
    fill(ctx, WOOD[1]!, 0, 0, S, S);
    const across = goesAcross(joins);
    for (let k = 0; k < 2; k++) block(ctx, k ? '#96693b' : WOOD[4]!, across ? 0 : k * 16 + 0.4, across ? k * 16 + 0.4 : 0, across ? S : 14.6, across ? 14.6 : S, 1, 0.12, 0.16);
    for (const a of [5.5, 21.5]) for (const b of [7.5, 23.5]) disc(ctx, WOOD[0]!, across ? a : b, across ? b : a, 0.9);
    edge(ctx, WOOD[1]!, joins, 2);
  },
  hitchingRail(ctx, _, joins) {
    halves(joins, (flat, from) => {
      for (const [color, at, thick] of [[WOOD[0]!, 14, 4.6], [WOOD[3]!, 14.8, 3], [WOOD[4]!, 14.8, 1.1]] as const) fill(ctx, color, flat ? from : at, flat ? at : from, flat ? 16 : thick, flat ? thick : 16);
    });
    disc(ctx, WOOD[0]!, 16, 16, 4.4);
    disc(ctx, '#c9b083', 15.8, 15.8, 3.6);
    disc(ctx, WOOD[4]!, 15.6, 15.6, 2.4);
  },
};

export const WEST_GROUNDS = {
  crackedEarth(ctx: Ctx, n: number) {
    earth(ctx, n, '#b98a5a', ['#b08150', '#c39566', '#a37547'], 39, 0.5);
    // Plates of dry mud, two to a square each way: a crack from each corner to the next, which goes on in the next picture.
    const [many, step] = [n * 2, RES / 2];
    const corner = (i: number, j: number) => { const [a, b] = [((i % many) + many) % many, ((j % many) + many) % many]; return [(i + (chance(a, b, 81) - 0.5) * 0.7) * step, (j + (chance(b, a, 82) - 0.5) * 0.7) * step] as const; };
    for (let j = 0; j <= many; j++) for (let i = 0; i <= many; i++) for (const [di, dj] of [[1, 0], [0, 1]] as const) {
      // Bricked: every other row has no crack here and there.
      if (dj && chance(i % many, j % many, 83) < 0.25) continue;
      const [[ax, ay], [bx, by]] = [corner(i, j), corner(i + di, j + dj)];
      const bend = (chance(i % many, j % many, di) - 0.5) * 9;
      const at = [[ax, ay], [(ax + bx) / 2 + dj * bend, (ay + by) / 2 + di * bend], [bx, by]] as const;
      stroke(ctx, '#cda273', 2, at.map(([x, y]) => [x + 2, y + 2] as const), 0.7);
      stroke(ctx, '#7d5633', 2.2, at, 0.85);
    }
  },
};
