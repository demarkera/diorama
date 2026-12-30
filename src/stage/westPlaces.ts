/** The pictures of the Wild West's things that are not one solid thing: its walls, its swing doors, its hitching rail, its dry ground. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, goesAcross, halves, solidPictures, type Above } from './cityPlaces.js';
import { WEST_BUILDS } from './figures/westThings.js';
import { blank, chance, dot, DOTS, once, oval, WOOD, type Ctx } from './pens.js';
import { IRON } from './pieces.js';
import { RES, block, canvas, disc, earth, fill, footShade, line as brush, stroke } from './softPens.js';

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
  return c;
});
/** Half a square: a post at the middle of the square, and one round bar that horses are tied to. */
export const hitchingPicture = () => once('hitching rail', () => {
  const [c, ctx] = blank(20, 28);
  dot(ctx, WOOD[2]!, 0, 5, 20, 5); dot(ctx, WOOD[4]!, 0, 5, 20, 1); dot(ctx, WOOD[0]!, 0, 9, 20, 1);
  dot(ctx, WOOD[2]!, 0, 0, 3, 28); dot(ctx, WOOD[4]!, 0, 0, 1, 28); dot(ctx, WOOD[4]!, 0, 0, 3, 1);
  // A rope that somebody left on it.
  for (const [y, h] of [[4, 7], [11, 5]] as const) dot(ctx, '#c9b083', 12, y, 2, h);
  return c;
});
/** Two short leaves with slats between the jambs of a way: one sees over and under them. */
export const swingPicture = () => once('swing doors', () => {
  const [c, ctx] = blank(36, 84);
  for (const s of [0, 1]) {
    const x = s * 18;
    // Its top goes down in a bow to the middle.
    for (let i = 0; i < 17; i++) { const top = 26 + Math.round(Math.sin((((s ? 16 - i : i) / 16) * Math.PI) / 2) * 7); dot(ctx, WOOD[2]!, x + i, top, 1, 66 - top); dot(ctx, WOOD[4]!, x + i, top, 1, 2); }
    dot(ctx, WOOD[1]!, x + 3, 38, 11, 24);
    for (let y = 39; y < 61; y += 4) { dot(ctx, WOOD[3]!, x + 3, y, 11, 2); dot(ctx, WOOD[4]!, x + 3, y, 11, 1); }
    dot(ctx, WOOD[0]!, s ? x : x + 16, 33, 1, 33); dot(ctx, WOOD[0]!, x, 65, 17, 1);
    for (const y of [36, 60]) dot(ctx, IRON[4]!, s ? 34 : 0, y, 2, 4);
  }
  return c;
});
/** The same from above, across a square or along it. */
export function swingFromAbove(ctx: Ctx, across: boolean) {
  for (const [from, deep] of [[4, 17], [17, 12]] as const) {
    const [x, y, w, h] = across ? [from, deep, 11, 3] : [deep, from, 3, 11];
    dot(ctx, WOOD[0]!, x, y, w, h); dot(ctx, WOOD[4]!, x, y, across ? w : 1, across ? 1 : h); dot(ctx, WOOD[3]!, x + (across ? 0 : 1), y + (across ? 1 : 0), across ? w : 1, across ? 1 : h);
    // Its hinge, at the post.
    const at = from === 4 ? 3 : 27; dot(ctx, IRON[4]!, across ? at : deep, across ? deep : at, 2, 2);
  }
}

export const WEST_ABOVES: Partial<Record<Thing, Above>> = {
  ...solid.aboves,
  plankWall(ctx, _, joins) {
    dot(ctx, WOOD[3]!, 0, 0, S, S);
    const across = goesAcross(joins);
    for (let k = 0; k < 2; k++) { const c = k ? '#96693b' : WOOD[4]!; if (across) { dot(ctx, c, 0, k * 16, S, 15); dot(ctx, WOOD[1]!, 0, k * 16 + 15, S, 1); } else { dot(ctx, c, k * 16, 0, 15, S); dot(ctx, WOOD[1]!, k * 16 + 15, 0, 1, S); } }
    for (const a of [5, 21]) for (const b of [7, 23]) dot(ctx, WOOD[0]!, across ? a : b, across ? b : a, 1, 1);
    edge(ctx, WOOD[1]!, joins, 2);
  },
  hitchingRail(ctx, _, joins) {
    halves(joins, (flat, from) => { dot(ctx, WOOD[0]!, flat ? from : 14, flat ? 14 : from, flat ? 16 : 5, flat ? 5 : 16); dot(ctx, WOOD[3]!, flat ? from : 15, flat ? 15 : from, flat ? 16 : 3, flat ? 3 : 16); dot(ctx, WOOD[4]!, flat ? from : 15, flat ? 15 : from, flat ? 16 : 1, flat ? 1 : 16); });
    oval(ctx, WOOD[0]!, 16, 16, 4.4); oval(ctx, '#c9b083', 15.8, 15.8, 3.6); oval(ctx, WOOD[4]!, 15.6, 15.6, 2.4);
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
