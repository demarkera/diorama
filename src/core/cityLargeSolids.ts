/** The round and thick parts of the larger pieces of a city, as largeSolids.ts has the others. */
import { DARKWOOD, GREYS, TYRE, type Point, type Shape } from './largeShapes.js';

const BLUE = 'paint #2f5f96';
const YELLOW = 'paint #dcae2a';
const GREEN = 'paint #3b6b4c';
const BLACK = `flat ${GREYS[0]}`;
const METAL = 'metal #6f757f';
const GLASS = `glass #9cc7e4`;
const SEAM = 'flat #16273f';

/** A tyre and its cap, on the side `out` of x. */
function tyre(s: Shape, x: number, y: number, r: number, out: number) {
  s.tube('iron #23262e', [x - 0.08, y, r], [x + 0.08, y, r], r, r, 12, 'flat #1a2026');
  s.tube(METAL, [x + out * 0.075, y, r], [x + out * 0.095, y, r], r * 0.6, r * 0.55, 10);
  s.tube(`metal ${GREYS[4]}`, [x + out * 0.09, y, r], [x + out * 0.12, y, r], r * 0.26, r * 0.18, 8);
}
/** A body along the map through these cuts, shut at both ends. */
function shell(s: Shape, skin: string, cuts: Point[][], ends = skin) {
  s.loft(skin, cuts, false);
  for (const [cut, from] of [[cuts[0]!, false], [cuts.at(-1)!, true]] as const) s.lid(ends, from ? [...cut].reverse() : cut);
}

/** A cut of a car or a cab: upright sides that hide the box of the piece, and a rounded edge above them. */
const bodied = (x0: number, x1: number, y: number, z0: number, z1: number, round: number): Point[] => [[x0, y, z0], [x0 - 0.012, y, (z0 + z1) / 2], [x0, y, z1], [x0 + round, y, z1 + round * 0.75], [x1 - round, y, z1 + round * 0.75], [x1, y, z1], [x1 + 0.012, y, (z0 + z1) / 2], [x1, y, z0]];

export const CITY_SOLIDS: Readonly<Record<string, (s: Shape) => void>> = {
  car(s) {
    shell(s, BLUE, [bodied(0.4, 1.6, 0.02, 0.17, 0.4, 0.07), bodied(0.29, 1.71, 0.1, 0.14, 0.505, 0.07), bodied(0.29, 1.71, 2.9, 0.14, 0.505, 0.07), bodied(0.4, 1.6, 2.98, 0.18, 0.46, 0.06)]);
    // The cabin and its roof, painted; the glass lies on it.
    shell(s, BLUE, [bodied(0.385, 1.615, 0.72, 0.5, 0.535, 0.02), bodied(0.385, 1.615, 1.0, 0.5, 0.862, 0.1), bodied(0.385, 1.615, 2.4, 0.5, 0.862, 0.1), bodied(0.385, 1.615, 2.7, 0.5, 0.545, 0.02)]);
    s.quad(GLASS, [0.5, 0.76, 0.6], [1.5, 0.76, 0.6], [1.49, 0.975, 0.912], [0.51, 0.975, 0.912], [0, 0, 1, 1]);
    s.quad(GLASS, [1.5, 2.66, 0.62], [0.5, 2.66, 0.62], [0.51, 2.43, 0.905], [1.49, 2.43, 0.905], [0, 0, 1, 1]);
    for (const [x, to] of [[0.374, -1], [1.626, 1]] as const) {
      for (const [y0, y1] of [[1.04, 1.65], [1.77, 2.34]] as const) s.wall(GLASS, x, to < 0 ? y0 : y1, x, to < 0 ? y1 : y0, 0.59, 0.83, true);
      s.quad(GLASS, [x, to < 0 ? 0.84 : 0.98, 0.59], [x, to < 0 ? 0.98 : 0.84, 0.59], [x, 0.98, to < 0 ? 0.77 : 0.595], [x, 0.98, to < 0 ? 0.595 : 0.77], [0.2, 0.2, 0.8, 0.8]);
    }
    // The doors with their handles, the arches over the wheels, the lamps and the bumpers.
    for (const [x, out] of [[0.272, -1], [1.728, 1]] as const) {
      for (const y of [1.02, 1.71, 2.36]) s.tube(SEAM, [x, y, 0.19], [x, y, 0.5], 0.009, 0.009, 4, null);
      for (const y of [1.48, 2.14]) s.tube(`metal ${GREYS[4]}`, [x, y, 0.43], [x, y + 0.14, 0.43], 0.018, 0.018, 6);
      for (const y of [0.62, 2.34]) for (let k = 0; k < 6; k++) {
        const at = (i: number): Point => [x + out * 0.004, y - Math.cos((i / 6) * Math.PI) * 0.29, 0.25 + Math.sin((i / 6) * Math.PI) * 0.29];
        s.tube(BLACK, at(k), at(k + 1), 0.028, 0.028, 5, null);
      }
    }
    for (const [x, out] of [[0.27, -1], [1.73, 1]] as const) for (const y of [0.62, 2.34]) tyre(s, x, y, 0.25, out);
    for (const x of [0.57, 1.43]) { s.tube(METAL, [x, 0.05, 0.36], [x, 0.0, 0.36], 0.1, 0.1, 10, null); s.lump('flat #fff6cf', x, 0.015, 0.36, 0.085, 0.04, 0.085, 10, 2, -1); s.lump('flat #e0353c', x, 2.985, 0.38, 0.09, 0.03, 0.06, 8, 2, -1); }
    for (const x of [0.26, 1.74]) s.lump(BLUE, x, 0.92, 0.6, 0.09, 0.05, 0.055, 8, 2, -1);
    for (const y of [0.03, 2.97]) s.tube(`metal ${GREYS[4]}`, [0.36, y, 0.21], [1.64, y, 0.21], 0.055, 0.055, 8);
    // The grille between the front lamps, and the number plate behind.
    for (const z of [0.3, 0.36, 0.42]) s.tube(`metal ${GREYS[5]}`, [0.74, 0.012, z], [1.26, 0.012, z], 0.014, 0.014, 4);
    s.wall(`flat ${GREYS[5]}`, 1.2, 2.996, 0.8, 2.996, 0.28, 0.4, true);
  },
  airTaxi(s) {
    const cut = (y: number, k: number, z0: number, z1: number) => bodied(1.5 - 0.61 * k, 1.5 + 0.61 * k, y, z0, z1, 0.14 * k);
    shell(s, YELLOW, [cut(0.22, 0.6, 0.28, 0.58), cut(0.4, 1, 0.1, 0.905), cut(2.6, 1, 0.1, 0.905), cut(2.78, 0.65, 0.3, 0.66)]);
    // Its windows, and black and yellow for who looks down from a tower.
    for (const [x, turn] of [[0.874, -1], [2.126, 1]] as const) for (const [y, long] of [[0.5, 0.64], [1.24, 0.64], [1.98, 0.52]] as const) s.wall(GLASS, x, turn < 0 ? y : y + long, x, turn < 0 ? y + long : y, 0.55, 0.85, true);
    for (let k = 0; k < 6; k++) for (const [z, odd] of [[0.28, 0], [0.38, 1]] as const) {
      const y = 1.0 + k * 0.17;
      const skin = k % 2 === odd ? 'flat #1a2026' : 'flat #f4f4f0';
      s.wall(skin, 0.87, y, 0.87, y + 0.17, z, z + 0.1);
      s.wall(skin, 2.13, y + 0.17, 2.13, y, z, z + 0.1);
    }
    s.quad(GLASS, [1.1, 0.237, 0.68], [1.9, 0.237, 0.68], [1.97, 0.385, 0.99], [1.03, 0.385, 0.99], [0, 0, 1, 1]);
    s.quad(GLASS, [1.86, 2.77, 0.76], [1.14, 2.77, 0.76], [1.06, 2.62, 0.99], [1.94, 2.62, 0.99], [0, 0, 1, 1]);
    s.block('flat #1a2026', 1.2, 1.1, 0.6, 0.9, 0.99, 1.025, 0.03);
    s.block('flat #f4f4f0', 1.3, 0.62, 0.4, 0.14, 1.0, 1.08, 0.04);
    for (const y of [0.55, 2.45]) s.tube(METAL, [0.7, y, 0.34], [2.3, y, 0.34], 0.085, 0.085, 8, null);
    // Four fans, each in its ring.
    for (const x of [0.5, 2.5]) for (const y of [0.55, 2.45]) {
      s.turned('iron #23262e', x, y, [[0.12, 0.4], [0.24, 0.475], [0.5, 0.48], [0.56, 0.43]], 12, null);
      s.turned('flat #5ac8f0', x, y, [[0.2, 0.47], [0.27, 0.485]], 12, null);
      s.turned(METAL, x, y, [[0.54, 0.45], [0.57, 0.43]], 12, null);
      s.top(`spokes ${GREYS[3]} ${GREYS[1]}`, x - 0.44, y - 0.44, 0.88, 0.88, 0.53, true);
      s.turned(METAL, x, y, [[0.5, 0.08], [0.63, 0.03]], 8);
      s.lump('flat #5ac8f0', x, y, 0.1, 0.2, 0.2, 0.06, 8, 2, -1);
    }
    for (const x of [1.04, 1.96]) for (const y of [0.26, 2.72]) s.lump(y < 1 ? 'flat #f4f4f0' : 'flat #c8323a', x, y, 0.55, 0.07, 0.05, 0.05, 6, 2, -1);
    for (const x of [1.15, 1.85]) s.tube(METAL, [x, 0.7, 0.03], [x, 2.3, 0.03], 0.045, 0.045, 6);
  },
  dumpster(s) {
    s.block(GREEN, 0.14, 0.14, 1.72, 0.72, 0.14, 0.82, 0.015);
    // Ribs, a rim round its top, and two lids that lie a little crooked.
    for (const x of [0.2, 0.62, 1.0, 1.38, 1.8]) for (const y of [0.12, 0.88]) s.tube(GREEN, [x, y, 0.16], [x, y, 0.82], 0.035, 0.035, 5);
    for (const y of [0.13, 0.87]) s.tube(METAL, [0.08, y, 0.84], [1.92, y, 0.84], 0.05, 0.05, 6);
    for (const [x, up] of [[0.13, 0.03], [1.01, 0]] as const) {
      s.block(METAL, x, 0.17, 0.86, 0.66, 0.84, 0.9 + up, 0.025);
      for (const y of [0.3, 0.5, 0.68]) s.tube(`metal ${GREYS[1]}`, [x + 0.1, y, 0.91 + up], [x + 0.76, y, 0.91 + up], 0.018, 0.018, 4);
    }
    for (const x of [0.07, 1.93]) s.tube(METAL, [x, 0.3, 0.6], [x, 0.7, 0.6], 0.045, 0.045, 6);
    for (const x of [0.25, 1.75]) for (const y of [0.22, 0.78]) s.tube(TYRE, [x - 0.06, y, 0.085], [x + 0.06, y, 0.085], 0.085, 0.085, 8, BLACK);
  },
  noodleStall(s) {
    s.block('plank #875f36', 0.2, 1.1, 2.6, 0.7, 0.46, 0.6, 0.018);
    s.block(`plankUp ${'#6d4a29'}`, 0.24, 1.14, 2.52, 0.62, 0, 0.46, 0.006);
    s.block('paint #7d6640', 0.3, 0.2, 0.7, 0.4, 0, 0.5, 0.03, 'plank #875f36');
    for (const x of [0.6, 1.2]) {
      s.turned(METAL, x, 1.4, [[0.6, 0.18], [0.7, 0.26], [0.82, 0.25]], 10, null);
      s.turned(`metal ${GREYS[4]}`, x, 1.4, [[0.81, 0.27], [0.85, 0.245]], 10, null);
      s.lump('flat #d9a441', x, 1.4, 0.79, 0.23, 0.23, 0.05, 10, 2, 0);
      for (let k = 0; k < 4; k++) s.lump('flat #f3dc9a', x - 0.1 + k * 0.065, 1.36 + (k % 2) * 0.09, 0.84, 0.05, 0.05, 0.03, 6, 2, -1);
    }
    for (const [x, y] of [[1.65, 1.35], [2.05, 1.6], [2.45, 1.32]] as const) {
      s.turned('paint #5a6b8c', x, y, [[0.6, 0.07], [0.69, 0.14]], 10, null);
      s.lump('flat #d9a441', x, y, 0.675, 0.125, 0.125, 0.03, 10, 2, 0);
    }
    for (const [x, y, z] of [[0.15, 0.85, 1.95], [2.85, 0.85, 1.95], [0.15, 1.9, 1.6], [2.85, 1.9, 1.6]] as const) s.turned(DARKWOOD, x, y, [[0, 0.065], [z, 0.045]], 8);
    s.tube(DARKWOOD, [0.15, 1.97, 1.56], [2.85, 1.97, 1.56], 0.015, 0.015, 4, null);
    for (let k = 0; k < 6; k++) {
      const x = 0.35 + k * 0.46;
      s.turned('cloth #b0302e', x, 1.95, [[1.2, 0.05], [1.25, 0.11], [1.36, 0.135], [1.47, 0.1], [1.5, 0.05]], 8);
      for (const z of [1.18, 1.49]) s.turned(BLACK, x, 1.95, [[z, 0.055], [z + 0.035, 0.055]], 8);
    }
    for (const x of [0.02, 2.98]) s.tube(DARKWOOD, [x, 0.8, 1.96], [x, 2, 1.55], 0.035, 0.035, 6);
  },
  billboard(s) {
    for (const x of [0.5, 2.5]) { s.turned(METAL, x, 0.5, [[0, 0.16], [0.08, 0.1], [1.2, 0.085]], 10); s.tube(METAL, [x, 0.5, 0.35], [x < 1 ? x + 0.45 : x - 0.45, 0.5, 1.12], 0.035, 0.035, 6); }
    for (const z of [1.08, 2.82]) s.tube(METAL, [0.07, 0.5, z], [2.93, 0.5, z], 0.055, 0.055, 6);
    for (const x of [0.08, 2.92]) s.tube(METAL, [x, 0.5, 1.08], [x, 0.5, 2.82], 0.055, 0.055, 6);
    // Lamps that lean out over it.
    for (const x of [0.6, 1.5, 2.4]) for (const y of [0.24, 0.76]) {
      s.tube(METAL, [x, 0.5, 2.82], [x, y, 2.98], 0.02, 0.02, 4, null);
      s.lump(METAL, x, y, 2.97, 0.11, 0.07, 0.055, 8, 2, 0);
      s.top('flat #f4f4f0', x - 0.08, y - 0.04, 0.16, 0.08, 2.965);
    }
  },
  skylight(s) {
    s.block(METAL, 0.1, 0.1, 1.8, 1.8, 0, 0.3, 0.03);
    // Four panes that rise to their middles, and the bars between them.
    for (const x of [0.2, 1.05]) for (const y of [0.2, 1.05]) {
      const [a, b, c, d] = [[x, y + 0.75, 0.31], [x + 0.75, y + 0.75, 0.31], [x + 0.75, y, 0.31], [x, y, 0.31]] as Point[];
      const peak: Point = [x + 0.375, y + 0.375, 0.38];
      for (const [p, q] of [[a!, b!], [b!, c!], [c!, d!], [d!, a!]] as const) { s.quad('glass #8cc4e2', p, q, peak, peak, [0.1, 0.1, 0.9, 0.9]); s.tube(METAL, p, peak, 0.018, 0.018, 4, null); }
      for (const [p, q] of [[a!, b!], [b!, c!], [c!, d!], [d!, a!]] as const) s.tube(METAL, p, q, 0.032, 0.032, 5);
    }
  },
};
