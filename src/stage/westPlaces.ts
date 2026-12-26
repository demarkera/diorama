/** The pictures of the Wild West's things that are not one solid thing: its walls, its swing doors, its hitching rail, its dry ground. The others are painted from their parts (solid.ts). */
import type { Thing } from '../core/scenery.js';
import { edge, halves, solidPictures, type Above } from './cityPlaces.js';
import { WEST_BUILDS } from './figures/westThings.js';
import { blank, chance, dot, DOTS, once, oval, speckled, TILE, WOOD, type Ctx } from './pens.js';
import { IRON } from './pieces.js';

const S = DOTS;
/** They grow in three shapes. */
export const WEST_KINDS: readonly Thing[] = ['cactus', 'rockSpire'];
const solid = solidPictures(WEST_BUILDS, WEST_KINDS);
export const WEST_FRONTS = solid.fronts;

/** Boards one over the other, their paint worn by the sun; two posts in each square. */
export const boardsPicture = () => once('side boards', () => {
  const [c, ctx] = blank(40, 104);
  for (let k = 0; k < 13; k++) {
    const y = k * 8;
    const tone = ['#a27646', '#96693b', '#a97d4c'][Math.floor(chance(k, 71) * 3)]!;
    dot(ctx, tone, 0, y, 40, 8); dot(ctx, '#b98d5c', 0, y, 40, 1); dot(ctx, WOOD[1]!, 0, y + 7, 40, 1);
    for (let i = 0; i < 5; i++) dot(ctx, i % 2 ? WOOD[3]! : '#b48856', chance(k, i, 72) * 34, y + 2 + chance(i, k, 73) * 4, 4 + chance(i, 74) * 6, 1);
    const joint = Math.round(4 + chance(k, 75) * 30);
    dot(ctx, WOOD[1]!, joint, y, 1, 7); for (const x of [joint - 2, joint + 2]) dot(ctx, WOOD[0]!, x, y + 3, 1, 1);
  }
  for (const y of [0, 98]) { dot(ctx, WOOD[2]!, 0, y, 40, 6); dot(ctx, WOOD[4]!, 0, y, 40, 1); dot(ctx, WOOD[0]!, 0, y + 5, 40, 1); }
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
    const across = joins[0] || joins[1] || !(joins[2] || joins[3]);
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
  crackedEarth(ctx: Ctx) {
    speckled(ctx, '#b98a5a', [['#b08150', 420, 4, 2], ['#c39566', 380, 3, 2], ['#cfa476', 90, 2, 1], ['#a37547', 80, 2, 1]]);
    // Plates of dry mud: each crack lies between two of their middles; round the edge it goes on in the next one.
    const n = 6;
    const middle = (i: number, j: number) => { const [a, b] = [((i % n) + n) % n, ((j % n) + n) % n]; return [((i + 0.5 + (chance(a, b, 81) - 0.5) * 0.8) * TILE) / n, ((j + 0.5 + (chance(b, a, 82) - 0.5) * 0.8) * TILE) / n] as const; };
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const [ci, cj] = [Math.floor((x * n) / TILE), Math.floor((y * n) / TILE)];
      let [one, two] = [Infinity, Infinity];
      for (let i = ci - 1; i <= ci + 1; i++) for (let j = cj - 1; j <= cj + 1; j++) { const [mx, my] = middle(i, j); const far = Math.hypot(mx - x, my - y); if (far < one) [one, two] = [far, one]; else if (far < two) two = far; }
      if (two - one < 1.3) dot(ctx, '#7d5633', x, y); else if (two - one < 2.6) dot(ctx, '#cda273', x, y);
    }
  },
};
