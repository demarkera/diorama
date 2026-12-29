/** The round and thick parts of each larger piece, in squares of the piece: wheels, hulls, trunks, cushions (largeShapes.ts). */
import type { Point, Shape } from './largeShapes.js';

// The colors are those of the pictures of the pieces: by them a part is painted (stage/dye.ts).
const WOOD = ['#3b2716', '#54381f', '#6d4a29', '#875f36', '#a27646'] as const;
const GREYS = ['#45433f', '#5d5a55', '#76726b', '#918c83', '#aca69b', '#c6c0b4'] as const;
const IRON = '#45433f';
const PLANK = `plank ${WOOD[3]}`;
const PLANK_UP = `plankUp ${WOOD[2]}`;
const BEAM = `grain ${WOOD[2]}`;
const DARKWOOD = `grain ${WOOD[1]}`;
const END = `end ${WOOD[4]}`;
const TYRE = `iron ${IRON}`;
const WHEEL = `spokes ${WOOD[3]} ${GREYS[1]}`;

/** Stones or boards of so long laid in a row up to `end`, the first of them cut short by `off`. */
function laid(end: number, long: number, off: number): [number, number][] {
  const all: [number, number][] = [];
  for (let at = -off; at < end - 0.05; at += long) all.push([Math.max(0, at), Math.min(end, at + long)]);
  return all;
}

export const SOLIDS: Readonly<Record<string, (s: Shape) => void>> = {
  bed(s) {
    s.block(PLANK, 0.1, 0.1, 0.8, 1.8, 0.06, 0.28);
    // The mattress, and the blanket that hangs over it.
    const linen = 'cloth #ddd3bd';
    s.loft(linen, [s.ring(0.11, 0.1, 0.78, 1.78, 0.28, 0.1), s.ring(0.09, 0.1, 0.82, 1.78, 0.34, 0.12), s.ring(0.17, 0.17, 0.66, 1.66, 0.385, 0.08)]);
    s.top(linen, 0.17, 0.17, 0.66, 1.66, 0.385);
    const red = 'quilt #8c2329 #c9a13b';
    s.loft(red, [s.ring(0.055, 0.74, 0.89, 1.14, 0.2, 0.08), s.ring(0.075, 0.72, 0.85, 1.14, 0.37, 0.14), s.ring(0.19, 0.76, 0.62, 1.04, 0.43, 0.1)]);
    s.top(red, 0.19, 0.76, 0.62, 1.04, 0.43);
    s.tube('cloth #efe8d8', [0.12, 0.7, 0.385], [0.88, 0.7, 0.385], 0.055, 0.055, 8);
    for (const x of [0.33, 0.67]) s.lump('cloth #f3eee1', x, 0.36, 0.41, 0.17, 0.16, 0.085, 8, 3, -0.3);
    // Posts at the corners, and a head board that is round above.
    for (const [y, high] of [[0.06, 0.92], [1.94, 0.6]] as const) for (const x of [0.11, 0.89]) {
      s.turned(BEAM, x, y, [[0, 0.075], [high - 0.1, 0.06], [high - 0.08, 0.085], [high - 0.05, 0.04], [high, 0.07], [high + 0.06, 0.015]], 8, END);
    }
    const arch = (y: number, z: number, rise: number) => Array.from({ length: 7 }, (_, i): Point => [0.14 + (i * 0.72) / 6, y, z + Math.sin((i / 6) * Math.PI) * rise]);
    for (const [y0, y1, z, rise] of [[0.03, 0.11, 0.68, 0.16], [1.9, 1.98, 0.42, 0.1]] as const) {
      s.loft(PLANK_UP, [arch(y1, 0.12, 0), arch(y1, z, rise)], false);
      s.loft(PLANK_UP, [arch(y0, z, rise).reverse(), arch(y0, 0.12, 0).reverse()], false);
      s.loft(DARKWOOD, [arch(y1, z, rise), arch(y0, z, rise)], false);
    }
  },
  wideStairs(s) {
    for (let i = 0; i < 4; i++) {
      const [y, z] = [i * 0.5, 0.8 - i * 0.2];
      // As on the flat map, the highest step is the lightest.
      const [riser, slab] = [`stone ${GREYS[3 - i]}`, `stone ${GREYS[4 - i]}`];
      // The riser, of blocks that are laid half over each other; then the slabs one steps on, with a nose.
      for (const [from, to] of laid(2, 0.8, (i % 2) * 0.4)) s.block(riser, from + 0.012, y + 0.03, to - from - 0.024, 0.45, 0, z - 0.07, 0.015);
      for (const [from, to] of laid(2, 0.66, ((i + 1) % 2) * 0.33)) s.block(slab, from + 0.006, y, to - from - 0.012, 0.54, z - 0.065, z, 0.014);
      // The shadow under the nose.
      s.wall(`flat ${GREYS[0]}`, 0.005, y + 0.533, 1.995, y + 0.533, z - 0.095, z - 0.065);
    }
  },
  wagon(s) {
    // Its floor and its sides, the rail on them, and iron where they meet.
    s.block(PLANK, 0.4, 0.8, 1.2, 1.9, 0.3, 0.5, 0.01, `plank ${WOOD[1]}`);
    for (const x of [0.4, 1.5]) s.block(PLANK, x, 0.8, 0.1, 1.9, 0.5, 0.8, 0.012, BEAM);
    for (const y of [0.7, 2.7]) s.block(PLANK, 0.4, y, 1.2, 0.1, 0.3, 0.8, 0.012, BEAM);
    for (const x of [0.45, 1.55]) s.tube(BEAM, [x, 0.7, 0.83], [x, 2.8, 0.83], 0.065, 0.065, 8, END);
    for (const x of [0.43, 1.57]) for (const y of [0.75, 1.75, 2.75]) s.block(TYRE, x - 0.045, y - 0.045, 0.09, 0.09, 0.28, 0.87, 0.015);
    for (const y of [1.2, 2.4]) s.tube(DARKWOOD, [0.24, y, 0.35], [1.76, y, 0.35], 0.055, 0.055, 6);
    for (const x of [0.29, 1.71]) for (const y of [1.2, 2.4]) s.wheel(x, y, 0.36, 0.36, 'x', 0.11, WHEEL, TYRE, DARKWOOD);
    // The pole for the ox, with its yoke.
    s.tube(BEAM, [1, 0.8, 0.34], [1, 0.02, 0.2], 0.075, 0.055, 8, END);
    s.tube(BEAM, [0.62, 0.1, 0.24], [1.38, 0.1, 0.24], 0.055, 0.055, 8, END);
  },
};
