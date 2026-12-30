/** The round and thick parts of the larger pieces of a small town in Brazil, as largeSolids.ts has the others. */
import { BEAM, cloth, DARKWOOD, END, hull, PLANK, WOOD, type Point, type Shape } from './largeShapes.js';

const LIME = 'paint #efe6d0';
const BLUE = 'paint #2f66b0';
const GOLD = 'metal #e0b43c';
const PURPLE = 'quilt #6e4a90 #e0b43c';
const PALM = 'thatch #a08a44';
const BARK = 'bark #6b5238';
const PILLOWS = ['#c46c8e', '#5c8c96', '#dab25c', '#96704a', '#8a62b0', '#d0785a', '#e8dec8'] as const;

/** A post of so high, turned, with its rings. */
function post(s: Shape, skin: string, rings: string, x: number, y: number, low: number, high: number, r: number) {
  s.turned(skin, x, y, [[low, r], [high, r * 0.8]], 8, null);
  s.turned(rings, x, y, [[low, r * 1.5], [low + 0.1, r * 1.2]], 8);
  s.turned(rings, x, y, [[high - 0.1, r], [high - 0.02, r * 1.6], [high, r * 1.5]], 8);
}
/** A wheel of two thick planks, as an ox cart has. */
function solidWheel(s: Shape, x: number, y: number, r: number, to: number) {
  s.tube(`plankUp ${WOOD[2]}`, [x - 0.06, y, r], [x + 0.06, y, r], r, r, 14, `plank ${WOOD[3]}`);
  s.tube('iron #45433f', [x - 0.07, y, r], [x + 0.07, y, r], r * 1.03, r * 1.03, 14, null);
  s.tube(DARKWOOD, [x, y, r], [x + to * 0.14, y, r], r * 0.2, r * 0.14, 8, END);
  for (const [a, b] of [[0.4, 0.4], [-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4]] as const) s.tube('flat #241a10', [x + to * 0.055, y + a * r, r + b * r], [x + to * 0.068, y + a * r, r + b * r], r * 0.11, r * 0.11, 8);
}

/** The greens of a crown, from its shaded underside to its lit top. */
const GREENS = ['flat #2f5222', 'flat #416d2c', 'flat #578a38', 'flat #74a747', 'flat #95c45c'] as const;
/** A clump of leaves: a dark heart, and leaves that stand out all round it, lighter the higher they are. */
function clump(s: Shape, x: number, y: number, z: number, r: number, seed: number) {
  s.lump(GREENS[0], x, y, z - 0.03, r * 0.62, r * 0.62, r * 0.45, 7, 3, -0.9);
  const n = 58;
  for (let i = 0; i < n; i++) {
    const up = 1 - (2 * (i + 0.5)) / n;
    const turn = i * 2.4 + seed;
    const flat = Math.sqrt(1 - up * up);
    const out: Point = [Math.cos(turn) * flat, Math.sin(turn) * flat, up];
    const far = r * (0.8 + ((i * 7 + seed) % 5) * 0.07);
    const from: Point = [x + out[0] * far * 0.8, y + out[1] * far * 0.8, z + out[2] * far * 0.6];
    const tip: Point = [x + out[0] * (far + 0.13), y + out[1] * (far + 0.13), z + out[2] * far * 0.72 - 0.05];
    const [sx, sy] = [-Math.sin(turn) * 0.085, Math.cos(turn) * 0.085];
    const middle = (to: number): Point => [(from[0] + tip[0]) / 2 + sx * to, (from[1] + tip[1]) / 2 + sy * to, (from[2] + tip[2]) / 2 + 0.035];
    const tone = Math.max(0, Math.min(4, Math.round(2 + up * 2.2 + ((i % 3) - 1) * 0.6)));
    s.quad(GREENS[tone]!, from, middle(1), tip, middle(-1), [0, 0, 1, 1]);
  }
}

export const TALE_SOLIDS: Readonly<Record<string, (s: Shape) => void>> = {
  bandstand(s) {
    s.block('stone #9a9386', 0.12, 0.12, 2.76, 2.76, 0, 0.3, 0.015);
    s.block('stone #bab3a4', 1.05, 2.8, 0.9, 0.18, 0, 0.17, 0.015);
    for (const x of [0.24, 2.76]) for (const y of [0.24, 1.5, 2.76]) post(s, LIME, BLUE, x, y, 0.35, 2.0, 0.06);
    post(s, LIME, BLUE, 1.5, 0.24, 0.35, 2.0, 0.06);
    // The ridge of its roof with a ball at each end, and a beam under the eaves.
    s.tube('tile #b85a34', [0, 1.5, 2.73], [3, 1.5, 2.73], 0.085, 0.085, 8);
    for (const x of [0.05, 2.95]) { s.turned(GOLD, x, 1.5, [[2.76, 0.035], [2.86, 0.1], [2.95, 0.07], [3.1, 0.008]], 8); }
    for (const y of [0.24, 2.76]) s.tube(BLUE, [0.2, y, 1.96], [2.8, y, 1.96], 0.04, 0.04, 6);
  },
  chapelFront(s) {
    // Its step, its corner stones, the ledges over door and roof, and the cross in the round.
    s.block('stone #9a9386', 0.04, 0.32, 2.92, 0.5, 0, 0.3, 0.02, 'stone #bab3a4');
    for (const x of [0.1, 2.9]) { s.turned(BLUE, x, 0.34, [[0.3, 0.085], [2.15, 0.075]], 8, null); s.turned(LIME, x, 0.34, [[0.3, 0.13], [0.45, 0.11]], 8); s.turned(LIME, x, 0.34, [[2.08, 0.09], [2.17, 0.13], [2.24, 0.12]], 8); s.turned(GOLD, x, 0.2, [[2.25, 0.04], [2.36, 0.09], [2.55, 0.008]], 8); }
    s.tube(BLUE, [0.02, 0.33, 1.83], [2.98, 0.33, 1.83], 0.05, 0.05, 6);
    s.tube('tile #b85a34', [0, 0.32, 2.16], [3, 0.32, 2.16], 0.07, 0.07, 8);
    s.tube(BLUE, [1.5, 0.18, 3.42], [1.5, 0.18, 3.92], 0.045, 0.045, 6);
    s.tube(BLUE, [1.33, 0.18, 3.73], [1.67, 0.18, 3.73], 0.045, 0.045, 6);
    s.turned(GOLD, 1.5, 0.4, [[2.3, 0.17], [2.36, 0.13], [2.55, 0.09], [2.62, 0.03]], 10);
    s.tube(DARKWOOD, [1.28, 0.4, 2.65], [1.72, 0.4, 2.65], 0.035, 0.035, 6);
  },
  stiltHouse(s) {
    s.block(PLANK, 0.12, 0.12, 2.76, 2.76, 0.3, 0.4, 0.012);
    s.block(`plankUp ${WOOD[0]}`, 0.12, 0.12, 2.76, 2.76, 0, 0.3, 0.006);
    for (const x of [0.12, 1.5, 2.88]) for (const y of [0.12, 2.88]) s.turned(BEAM, x, y, [[0, 0.09], [0.42, 0.08]], 8, END);
    s.block(DARKWOOD, 1.1, 2.82, 0.8, 0.16, 0, 0.2, 0.012);
    for (const x of [0.3, 2.7]) for (const y of [0.3, 2.2]) s.turned(BEAM, x, y, [[0.4, 0.085], [1.9, 0.065]], 8, END);
    for (const y of [0.3, 2.2]) s.tube(BEAM, [0.2, y, 1.78], [2.8, y, 1.78], 0.055, 0.055, 8, END);
    s.tube(PALM, [0, 1.25, 2.7], [3, 1.25, 2.7], 0.12, 0.12, 8);
    for (const x of [0.45, 1.5, 2.55]) s.tube('rope #c9b083', [x - 0.04, 1.25, 2.7], [x + 0.04, 1.25, 2.7], 0.13, 0.13, 8, null);
    for (const [y, out] of [[0, -1], [2.5, 1]] as const) for (let k = 0; k < 24; k++) {
      const [x, long] = [k / 8, 0.12 + ((k * 7) % 5) * 0.03];
      s.quad(PALM, [x + 0.04, y + out * 0.02, 1.75 - long], [x + 0.075, y + out * 0.02, 1.75 - long], [x + 0.125, y, 1.76], [x, y, 1.76]);
    }
  },
  giantTree(s) {
    const [cx, cy] = [1.5, 1.5];
    // A strangler fig: its stems stand apart below, round the hollow where one may stand, and become one trunk over them.
    for (let k = 0; k < 4; k++) {
      const t = (k / 4) * Math.PI * 2 + 0.5;
      const at = (r: number, z: number, turn: number): Point => [cx + Math.cos(t + turn) * r, cy + Math.sin(t + turn) * r, z];
      s.tube(BARK, at(0.66, 0, -0.08), at(0.47, 0.5, 0), 0.19, 0.11, 7, null);
      s.tube(BARK, at(0.47, 0.5, 0), at(0.45, 1.35, 0.2), 0.11, 0.095, 7, null);
      s.tube(BARK, at(0.45, 1.35, 0.2), at(0.13, 2.15, 0.45), 0.095, 0.17, 7, null);
    }
    s.turned(BARK, cx, cy, [[1.9, 0.34], [2.7, 0.3], [3.3, 0.24]], 12, null);
    // Roots that crawl out, and branches that hold the crown.
    for (let k = 0; k < 7; k++) {
      const t = (k / 7) * Math.PI * 2 + 0.3;
      const at = (r: number, z: number, turn = 0): Point => [cx + Math.cos(t + turn) * r, cy + Math.sin(t + turn) * r, z];
      s.tube(BARK, at(0.6, 0.34), at(0.9, 0.16, 0.1), 0.14, 0.12, 6, null);
      s.tube(BARK, at(0.9, 0.16, 0.1), at(1.36, 0.02, -0.05), 0.12, 0.035, 6);
      const high = 3.3 + (k % 3) * 0.2;
      s.tube(BARK, at(0.2, 2.5 + (k % 3) * 0.25), at(0.95, high), 0.14, 0.06, 6);
      clump(s, ...at(0.92, high + 0.15), 0.55, k);
    }
    for (let k = 0; k < 5; k++) { const t = (k / 5) * Math.PI * 2; clump(s, cx + Math.cos(t) * 0.55, cy + Math.sin(t) * 0.55, 3.95 + (k % 2) * 0.14, 0.58, k + 7); }
    clump(s, cx, cy, 4.32, 0.64, 12);
    // Vines that hang down.
    for (const [a, r, z, long] of [[0.6, 1.3, 3.4, 1.3], [2.2, 1.2, 3.5, 0.9], [3.8, 1.35, 3.6, 1.6], [5.3, 1.15, 3.35, 1]] as const) {
      const [x, y] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      s.tube('rope #4b6a30', [x, y, z], [x, y, z - long], 0.018, 0.014, 4, null);
      for (let d = 0.25; d < long; d += 0.3) s.lump('leaf #62943f', x, y, z - d, 0.07, 0.07, 0.05, 6, 2, -1);
    }
  },
  oxCart(s) {
    s.block(PLANK, 0.42, 0.8, 1.16, 1.9, 0.44, 0.6, 0.015, `plank ${WOOD[1]}`);
    s.block(`plankUp ${WOOD[0]}`, 0.42, 0.8, 1.16, 1.9, 0, 0.44, 0.006);
    s.tube(BEAM, [1, 0.9, 0.44], [1, 0.02, 0.44], 0.085, 0.065, 8, END);
    s.block(BEAM, 0.4, 0.08, 1.2, 0.12, 0.46, 0.6, 0.03, DARKWOOD);
    for (const x of [0.52, 1.48]) s.tube(DARKWOOD, [x, 0.14, 0.34], [x, 0.14, 0.72], 0.03, 0.03, 5);
    for (const [x, to] of [[0.3, -1], [1.7, 1]] as const) solidWheel(s, x, 1.75, 0.5, to);
    for (const x of [0.46, 1.54]) { for (const y of [0.85, 1.45, 2.05, 2.65]) s.turned(BEAM, x, y, [[0.55, 0.05], [1.25, 0.035]], 6, END); s.tube(DARKWOOD, [x, 0.82, 1.04], [x, 2.68, 1.04], 0.028, 0.028, 5); }
    // The cane it carries.
    for (let k = 0; k < 16; k++) {
      const [x, z] = [0.56 + (k % 6) * 0.17 + (k > 11 ? 0.17 : k > 5 ? 0.08 : 0), 0.66 + Math.floor(k / 6) * 0.12 + (k % 2) * 0.02];
      const [y0, y1] = [0.84 + (k % 3) * 0.05, 2.64 - (k % 4) * 0.06];
      s.tube(`grain ${['#94b04e', '#7c9a40', '#aac468'][k % 3]!}`, [x, y0, z], [x, y1, z], 0.065, 0.06, 6, 'flat #d8d29a');
    }
    for (const y of [1.25, 2.25]) s.tube('rope #c9b083', [0.46, y, 0.96], [1.54, y, 0.96], 0.018, 0.018, 4, null);
  },
  riverBoat(s) {
    const rim = [[1, 0.04], [1.24, 0.12], [1.54, 0.34], [1.73, 0.7], [1.76, 1.8], [1.73, 3.2], [1.63, 3.82], [1, 3.9], [0.37, 3.82], [0.27, 3.2], [0.24, 1.8], [0.27, 0.7], [0.46, 0.34], [0.76, 0.12]] as const;
    hull(s, rim, (y) => (y < 0.75 ? 0.66 - y * 0.06 : 0.55), 'plank #2f66b0', LIME, 'grain #b85a34');
    s.tube(PLANK, [0.34, 0.98, 0.45], [1.66, 0.98, 0.45], 0.075, 0.075, 8, END);
    for (const x of [0.36, 1.64]) for (const y of [1.56, 3.14]) s.turned(BEAM, x, y, [[0.3, 0.055], [1.62, 0.045]], 8, END);
    s.tube(PALM, [0.2, 2.36, 1.86], [1.8, 2.36, 1.86], 0.075, 0.075, 8);
    for (const y of [1.46, 2.36, 3.26]) s.tube('rope #7a6a34', [0.22, y, y === 2.36 ? 1.86 : 1.61], [1.78, y, y === 2.36 ? 1.86 : 1.61], 0.028, 0.028, 5);
    for (const [x, y, c] of [[0.6, 2.75, '#dab25c'], [1.3, 2.9, '#96704a'], [0.95, 3.25, '#d0785a']] as const) s.lump(`canvas ${c}`, x, y, 0.42, 0.18, 0.22, 0.14, 8, 3);
    s.tube(BEAM, [1.66, 2.2, 0.85], [1.86, 3.9, 0.2], 0.028, 0.028, 5);
    s.block(PLANK, 1.82, 3.68, 0.1, 0.26, 0.08, 0.24, 0.02);
  },
  pillowBed(s) {
    s.block(DARKWOOD, 0.08, 0.08, 1.84, 1.86, 0.05, 0.28, 0.025);
    s.loft(LIME, [s.ring(0.11, 0.12, 1.78, 1.78, 0.28, 0.12), s.ring(0.08, 0.12, 1.84, 1.78, 0.38, 0.16), s.ring(0.18, 0.2, 1.64, 1.62, 0.46, 0.1)]);
    s.top(LIME, 0.18, 0.2, 1.64, 1.62, 0.46);
    s.loft(PURPLE, [s.ring(0.05, 0.92, 1.9, 1.02, 0.2, 0.1), s.ring(0.07, 0.9, 1.86, 1.02, 0.42, 0.18), s.ring(0.2, 0.96, 1.6, 0.86, 0.5, 0.12)]);
    s.top(PURPLE, 0.2, 0.96, 1.6, 0.86, 0.5);
    s.tube('cloth #efe6d0', [0.1, 0.9, 0.45], [1.9, 0.9, 0.45], 0.065, 0.065, 8);
    // Seven pillows, as the story says.
    ([[0.4, 0.37], [0.82, 0.34], [1.24, 0.37], [1.61, 0.35], [0.6, 0.65], [1.02, 0.66], [1.44, 0.64]] as const).forEach(([x, y], k) => s.lump(`cloth ${PILLOWS[k]!}`, x, y, 0.5 + (k > 3 ? 0.04 : 0), 0.2, 0.15, 0.1, 8, 3, -0.4));
    for (const x of [0.1, 1.9]) for (const [y, high] of [[0.08, 1.3], [1.92, 0.68]] as const) { s.turned(DARKWOOD, x, y, [[0, 0.085], [high - 0.08, 0.065], [high - 0.05, 0.09], [high, 0.05]], 8, END); s.lump(GOLD, x, y, high + 0.07, 0.07, 0.07, 0.08, 8, 3, -1); }
    s.tube(DARKWOOD, [0.1, 1.92, 0.55], [1.9, 1.92, 0.55], 0.06, 0.06, 8);
    s.block(DARKWOOD, 0.14, 0.03, 1.72, 0.08, 0.3, 1.19, 0.008);
    // The moon on it.
    for (const [skin, x, z, r, y] of [['flat #4a2f66', 1, 0.82, 0.27, 0.125], [GOLD, 1, 0.82, 0.215, 0.132], ['flat #4a2f66', 1.09, 0.87, 0.175, 0.139]] as const) {
      s.tube(skin, [x, 0.1, z], [x, y, z], r, r, 14);
      // And behind, for who comes from the head of the bed.
      s.tube(skin, [2 - x, 0.04, z], [2 - x, 0.14 - y, z], r, r, 14);
    }
    cloth(s, DARKWOOD, (u, v) => [0.14 + u * 1.72, 0.035, 1.19 + v * (0.04 + Math.sin(u * Math.PI) * 0.22)], 8, 1);
    s.tube(GOLD, [0.16, 0.07, 1.2], [1.84, 0.07, 1.2], 0.03, 0.03, 6);
  },
};
