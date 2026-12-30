/** The round and thick parts of the larger pieces of the Wild West, as largeSolids.ts has the others. */
import { BEAM, DARKWOOD, END, GREYS, PLANK, TYRE, WHEEL, WOOD, type Point, type Shape } from './largeShapes.js';

const PAINT = 'paint #8f2b27';
const BLACK = 'iron #4c5159';
const DEEP = `flat ${GREYS[0]}`;
const BRASS = 'metal #c9a13b';
const STEEL = 'metal #9ba1ab';
const RED_WHEEL = `spokes #8f2b27 ${GREYS[2]}`;
const GLASS = 'glass #86aec9';

/** The rails and sleepers of so many squares. */
function track(s: Shape, h: number) {
  for (let y = 0.1; y < h - 0.1; y += 0.4) s.block(DARKWOOD, 0.1, y, 1.8, 0.18, 0, 0.03, 0.01);
  for (const x of [0.36, 1.54]) for (let y = 0; y < h; y++) s.block(STEEL, x + 0.018, y, 0.064, 1, 0.03, 0.07, 0.008);
}
/** A pane of a car or cab in its frame, on a side that looks along x; `to`: -1 or 1, the way it looks. */
function pane(s: Shape, x: number, y: number, long: number, low: number, high: number, to: number) {
  const at = (skin: string, out: number, a: number, b: number, z0: number, z1: number) => s.wall(skin, x + out * to, to < 0 ? a : b, x + out * to, to < 0 ? b : a, z0, z1);
  at(BRASS, 0.004, y - 0.035, y + long + 0.035, low - 0.035, high + 0.035);
  at(GLASS, 0.008, y, y + long, low, high);
}
/** A roof that is bent over from side to side, along the map. */
function barrelRoof(s: Shape, skin: string, x0: number, x1: number, y0: number, y1: number, z: number, rise: number) {
  const cut = (y: number): Point[] => Array.from({ length: 7 }, (_, i) => [x0 + ((x1 - x0) * i) / 6, y, z + Math.sin((i / 6) * Math.PI) * rise]);
  s.loft(skin, [cut(y0), cut(y1)], false);
  for (const y of [y0, y1]) s.lid(skin, y === y0 ? cut(y) : cut(y).reverse());
  for (const x of [x0, x1]) s.tube(skin, [x, y0, z], [x, y1, z], 0.035, 0.035, 5);
}

export const WEST_SOLIDS: Readonly<Record<string, (s: Shape) => void>> = {
  locomotive(s) {
    track(s, 4);
    // The frame, and the platform before the boiler.
    s.block(BLACK, 0.4, 0.5, 1.2, 3.3, 0.34, 0.65, 0.02);
    s.block(PAINT, 0.3, 0.5, 1.4, 0.17, 0.4, 0.62, 0.02);
    // The boiler with its bands, its door, and what stands on it.
    s.tube(BLACK, [1, 0.68, 1.0], [1, 2.6, 1.0], 0.43, 0.43, 14, null);
    for (const y of [0.98, 1.5, 2.05, 2.55]) s.tube(BRASS, [1, y, 1.0], [1, y + 0.07, 1.0], 0.445, 0.445, 14, null);
    s.tube(`iron ${GREYS[0]}`, [1, 0.56, 1.0], [1, 0.72, 1.0], 0.46, 0.46, 14);
    s.tube(BRASS, [1, 0.545, 1.0], [1, 0.565, 1.0], 0.2, 0.2, 10);
    s.tube(BLACK, [1, 0.52, 1.0], [1, 0.55, 1.0], 0.16, 0.16, 10);
    s.turned(BLACK, 1, 1.02, [[1.35, 0.17], [1.5, 0.12], [1.85, 0.11], [2.08, 0.27], [2.18, 0.25], [2.22, 0.17]], 10, DEEP);
    s.turned(BRASS, 1, 1.02, [[1.84, 0.135], [1.9, 0.14]], 10, null);
    s.turned(BRASS, 1, 1.75, [[1.36, 0.2], [1.52, 0.2], [1.66, 0.15], [1.74, 0.03]], 10);
    s.turned(BRASS, 1, 2.3, [[1.38, 0.09], [1.56, 0.07], [1.62, 0.1], [1.67, 0.02]], 8);
    s.block(BRASS, 0.86, 0.5, 0.28, 0.2, 1.42, 1.66, 0.04);
    s.lump('flat #f6e2a0', 1, 0.485, 1.54, 0.09, 0.03, 0.09, 8, 2, -1);
    for (const x of [0.55, 1.45]) s.tube(BRASS, [x, 0.7, 1.12], [x, 2.6, 1.12], 0.022, 0.022, 5);
    // The cab, open to the back, its windows, and its roof.
    for (const x of [0.28, 1.62]) s.block(PAINT, x, 2.6, 0.1, 1.3, 0.55, 1.75, 0.012);
    s.block(PAINT, 0.38, 2.6, 1.24, 0.08, 0.65, 1.75, 0.012);
    s.block(PAINT, 0.38, 3.82, 1.24, 0.08, 0.5, 1.1, 0.012);
    for (const [x, to] of [[0.268, -1], [1.732, 1]] as const) { for (const y of [2.76, 3.4]) pane(s, x, y, 0.36, 1.15, 1.56, to); s.wall(BRASS, x + to * 0.003, to < 0 ? 2.62 : 3.88, x + to * 0.003, to < 0 ? 3.88 : 2.62, 0.96, 1.0); }
    for (const x of [0.55, 1.15]) for (const y of [2.588, 2.692]) s.wall(GLASS, y < 2.6 ? x : x + 0.3, y, y < 2.6 ? x + 0.3 : x, y, 1.45, 1.66);
    for (const x of [0.33, 1.67]) s.tube(PAINT, [x, 3.86, 1.1], [x, 3.86, 1.75], 0.045, 0.045, 6);
    barrelRoof(s, `paint ${GREYS[1]}`, 0.2, 1.8, 2.5, 3.98, 1.77, 0.14);
    // Wheels, the rod that joins them, the cylinders and the cowcatcher.
    for (const [x, side] of [[0.27, -1], [1.73, 1]] as const) {
      for (const [y, r] of [[0.85, 0.24], [1.35, 0.24], [2.05, 0.4], [2.93, 0.4]] as const) s.wheel(x, y, r + 0.06, r, 'x', 0.1, RED_WHEEL, BLACK, DEEP);
      s.tube(STEEL, [x + side * 0.09, 2.05, 0.3], [x + side * 0.09, 2.93, 0.3], 0.035, 0.035, 5);
      s.tube(BLACK, [x + side * 0.02, 0.75, 0.62], [x + side * 0.02, 1.35, 0.62], 0.16, 0.16, 8, BRASS);
      s.tube(STEEL, [x + side * 0.05, 1.35, 0.6], [x + side * 0.09, 2.05, 0.3], 0.025, 0.025, 4);
    }
    for (let k = 0; k < 7; k++) { const x = 0.34 + k * 0.22; s.tube(PAINT, [x, 0.14 + Math.abs(k - 3) * 0.1, 0.08], [0.55 + k * 0.15, 0.56, 0.52], 0.04, 0.04, 6); }
    s.tube(PAINT, [0.32, 0.45, 0.08], [1, 0.1, 0.08], 0.05, 0.05, 6);
    s.tube(PAINT, [1, 0.1, 0.08], [1.68, 0.45, 0.08], 0.05, 0.05, 6);
  },
  railCar(s) {
    track(s, 4);
    s.block(BLACK, 0.34, 0.12, 1.32, 3.76, 0.3, 0.52, 0.02);
    s.block(PAINT, 0.28, 0.34, 1.44, 3.32, 0.52, 1.7, 0.015);
    for (const [x, to] of [[0.262, -1], [1.738, 1]] as const) {
      for (let k = 0; k < 6; k++) pane(s, x, 0.52 + k * 0.52, 0.32, 1.08, 1.48, to);
      for (const z of [0.94, 0.6]) s.tube(BRASS, [x, 0.34, z], [x, 3.66, z], 0.018, 0.018, 4);
    }
    // A platform with its rail at each end, and the door to it.
    for (const [end, out] of [[0.34, -1], [3.66, 1]] as const) {
      // Clear of the body, which stands out a little with its round edges.
      const y = end + out * 0.024;
      s.wall(BRASS, out < 0 ? 1.31 : 0.69, y - out * 0.004, out < 0 ? 0.69 : 1.31, y - out * 0.004, 0.52, 1.61);
      s.wall(`plankUp ${WOOD[2]}`, out < 0 ? 1.26 : 0.74, y, out < 0 ? 0.74 : 1.26, y, 0.52, 1.56);
      s.wall(GLASS, out < 0 ? 1.14 : 0.86, y + out * 0.004, out < 0 ? 0.86 : 1.14, y + out * 0.004, 1.12, 1.44);
      for (const x of [0.36, 0.68, 1.32, 1.64]) s.tube(BLACK, [x, end + out * 0.24, 0.52], [x, end + out * 0.24, 0.9], 0.022, 0.022, 5);
      for (const [a, b] of [[0.36, 0.68], [1.32, 1.64]] as const) s.tube(BRASS, [a, end + out * 0.24, 0.91], [b, end + out * 0.24, 0.91], 0.026, 0.026, 5);
      s.tube(BLACK, [1, end, 0.34], [1, end + out * 0.34, 0.34], 0.06, 0.05, 6);
    }
    barrelRoof(s, 'panel #565e68', 0.22, 1.78, 0.14, 3.86, 1.72, 0.2);
    for (const y of [1, 2, 3]) s.block(BLACK, 0.88, y - 0.12, 0.24, 0.24, 1.88, 1.99, 0.03);
    for (const x of [0.27, 1.73]) for (const y of [0.6, 1.14, 2.86, 3.4]) s.wheel(x, y, 0.27, 0.24, 'x', 0.1, RED_WHEEL, BLACK, DEEP);
    for (const x of [0.33, 1.67]) for (const y of [0.87, 3.13]) s.block(BLACK, x - 0.04, y - 0.4, 0.08, 0.8, 0.26, 0.34, 0.01);
  },
  waterTower(s) {
    for (const x of [0.35, 1.65]) for (const y of [0.35, 1.65]) s.turned(BEAM, x, y, [[0, 0.095], [1.5, 0.075]], 8);
    // Braces from leg to leg.
    for (const [a, b] of [[[0.35, 0.35], [1.65, 0.35]], [[1.65, 0.35], [1.65, 1.65]], [[1.65, 1.65], [0.35, 1.65]], [[0.35, 1.65], [0.35, 0.35]]] as const) {
      s.tube(DARKWOOD, [a[0], a[1], 0.2], [b[0], b[1], 0.82], 0.035, 0.035, 5, null);
      s.tube(DARKWOOD, [b[0], b[1], 0.2], [a[0], a[1], 0.82], 0.035, 0.035, 5, null);
      s.tube(BEAM, [a[0], a[1], 0.84], [b[0], b[1], 0.84], 0.05, 0.05, 6, null);
    }
    s.turned(DARKWOOD, 1, 1, [[1.44, 0.66], [1.5, 0.78]], 14, null);
    s.turned(`plankUp ${WOOD[2]}`, 1, 1, [[1.5, 0.74], [2.48, 0.72]], 14, null);
    for (const z of [1.58, 1.98, 2.38]) s.turned(BLACK, 1, 1, [[z, 0.755], [z + 0.06, 0.755]], 14, null);
    s.turned(`plank ${WOOD[1]}`, 1, 1, [[2.46, 0.86], [2.7, 0.46], [2.86, 0.07]], 14);
    s.turned(BLACK, 1, 1, [[2.84, 0.07], [2.95, 0.05], [3.02, 0.01]], 8);
    s.tube(BLACK, [1.55, 1.55, 1.56], [1.8, 1.9, 1.3], 0.06, 0.05, 8);
    s.tube('rope #4c6470', [1.8, 1.9, 1.28], [1.8, 1.9, 0.6], 0.015, 0.015, 4);
  },
  coveredWagon(s) {
    s.block(PLANK, 0.3, 0.45, 1.9, 1.1, 0.34, 0.6, 0.02, `plank ${WOOD[1]}`);
    for (const y of [0.45, 1.55]) s.tube(BEAM, [0.28, y, 0.6], [2.22, y, 0.6], 0.06, 0.06, 6, END);
    for (const x of [0.65, 1.9]) { s.tube(DARKWOOD, [x, 0.3, 0.36], [x, 1.7, 0.36], 0.055, 0.055, 6); for (const y of [0.33, 1.67]) s.wheel(x, y, 0.37, x < 1 ? 0.37 : 0.34, 'y', 0.1, WHEEL, TYRE, DARKWOOD); }
    // The hoops that show through at both ends.
    const arch = [[0.38, 0.6], [0.41, 1.2], [0.56, 1.5], [1, 1.64], [1.44, 1.5], [1.59, 1.2], [1.62, 0.6]] as const;
    for (const x of [0.22, 2.28]) arch.forEach(([y, z], i) => { if (i) s.tube(BEAM, [x, arch[i - 1]![0], arch[i - 1]![1]], [x, y, z], 0.03, 0.03, 5, null); });
    s.tube(BEAM, [2.15, 1, 0.38], [2.96, 1, 0.22], 0.07, 0.05, 8, END);
    s.tube(BEAM, [2.86, 0.7, 0.26], [2.86, 1.3, 0.26], 0.05, 0.05, 8, END);
    s.turned(PLANK, 1.3, 1.72, [[0.28, 0.1], [0.42, 0.13], [0.56, 0.1]], 10, END);
  },
  windPump(s) {
    s.block(STEEL, 0.8, 0.8, 0.4, 0.4, 0, 0.2, 0.025);
    s.turned(STEEL, 1, 1, [[0.19, 0.17], [0.26, 0.16]], 10, 'glass #5f9cc0');
    const leg = (x: number, y: number, z: number): Point => [x + (1 - x) * (z / 2.4) * 0.6, y + (1 - y) * (z / 2.4) * 0.6, z];
    const feet = [[0.35, 0.35], [1.65, 0.35], [1.65, 1.65], [0.35, 1.65]] as const;
    feet.forEach(([x, y], i) => {
      s.tube(BEAM, leg(x, y, 0), leg(x, y, 2.4), 0.06, 0.045, 6, END);
      const [a, b] = feet[(i + 1) % 4]!;
      for (const [low, high] of [[0.1, 0.95], [0.95, 1.75]] as const) {
        s.tube(DARKWOOD, leg(x, y, low), leg(a, b, high), 0.022, 0.022, 4, null);
        s.tube(DARKWOOD, leg(a, b, low), leg(x, y, high), 0.022, 0.022, 4, null);
        s.tube(DARKWOOD, leg(x, y, high), leg(a, b, high), 0.035, 0.035, 5, null);
      }
    });
    s.block(PLANK, 0.66, 0.66, 0.68, 0.68, 2.32, 2.4, 0.015);
    s.tube(STEEL, [1, 1, 0.2], [1, 1, 2.45], 0.035, 0.035, 6);
    s.tube(BLACK, [1, 0.2, 2.4], [1, 1.2, 2.4], 0.07, 0.07, 8);
    s.tube(PAINT, [1, 0.18, 2.4], [1, 0.32, 2.4], 0.14, 0.09, 10);
  },
  trainTrack: (s) => track(s, 2),
};
