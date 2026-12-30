/** The round and thick parts of the larger pieces of the sea, as largeSolids.ts has the others. */
import { BEAM, cloth, DARKWOOD, END, GREYS, TYRE, WOOD, type Point, type Shape } from './largeShapes.js';

const GREY_WOOD = 'grain #8a7c6c';
const ROPE = 'rope #c9b083';
const PALM = 'thatch #a08a44';
const RED = 'paint #8f2b27';
const WHITE = 'paint #e4ded0';
const BRASS = 'metal #c9a13b';

/** A bar that is bent along these points. */
function bent(s: Shape, skin: string, points: Point[], r: number, t = r) {
  points.forEach((p, i) => {
    if (i) s.tube(skin, points[i - 1]!, p, r + ((t - r) * (i - 1)) / (points.length - 1), r + ((t - r) * i) / (points.length - 1), 6, i === points.length - 1 ? skin : null);
  });
}

export const SEA_SOLIDS: Readonly<Record<string, (s: Shape) => void>> = {
  sailMast(s) {
    s.turned(TYRE, 1.5, 0.5, [[0.19, 0.19], [0.28, 0.17]], 12);
    s.turned(BEAM, 1.5, 0.5, [[0.2, 0.13], [3.9, 0.085], [4.4, 0.06]], 10, END);
    // The yard, the boom, and the sail full of wind between them.
    for (const [z, r] of [[3.82, 0.07], [1.2, 0.055]] as const) s.tube(BEAM, [0.04, 0.56, z], [2.96, 0.56, z], r, r, 8, END);
    const sail = (u: number, v: number): Point => {
      const belly = Math.sin(u * Math.PI) * Math.sin(v * Math.PI * 0.85 + 0.25);
      return [0.12 + u * 2.76 + (u - 0.5) * (v - 1) * 0.2, 0.6 + belly * 0.3, 1.24 + v * 2.56 + Math.sin(u * Math.PI) * (1 - v) * 0.2];
    };
    cloth(s, 'canvas #e6dcc2', sail, 8, 6);
    // The patch in it, on both faces.
    for (const off of [-0.012, 0.012]) cloth(s, 'canvas #b9a888', (u, v) => { const [x, y, z] = sail(0.68 + (off > 0 ? u : 1 - u) * 0.13, 0.2 + v * 0.17); return [x, y + off, z]; }, 2, 2);
    for (const x of [0.12, 2.88]) s.tube(ROPE, [x, 0.56, 1.2], [1.5, 0.5, 0.25], 0.014, 0.014, 4, null);
    for (const x of [0.4, 2.6]) s.tube(ROPE, [x, 0.56, 3.84], [1.5, 0.5, 4.35], 0.014, 0.014, 4, null);
    s.turned(`plankUp ${WOOD[2]}`, 1.5, 0.5, [[3.98, 0.1], [4.06, 0.24], [4.26, 0.27]], 10, null);
  },
  ropeBridge(s) {
    // The ropes sag from post to post. Its boards are those of the floor: more on top would cover the ring under a figure.
    const hand = (y: number) => 0.86 - Math.sin((y / 3) * Math.PI) * 0.24;
    const under = (y: number) => 0.08 - Math.sin((y / 3) * Math.PI) * 0.35;
    for (const x of [0.09, 0.91]) {
      for (const y of [0.08, 2.92]) {
        s.turned(DARKWOOD, x, y, [[-0.16, 0.085], [0.95, 0.065]], 8, END);
        for (const z of [0.2, 0.82]) s.turned(ROPE, x, y, [[z, 0.09], [z + 0.08, 0.09]], 8, null);
      }
      for (let i = 0; i < 10; i++) {
        const [a, b] = [0.08 + i * 0.284, 0.08 + (i + 1) * 0.284];
        s.tube(ROPE, [x, a, hand(a)], [x, b, hand(b)], 0.028, 0.028, 5, null);
        s.tube(ROPE, [x, a, under(a)], [x, b, under(b)], 0.022, 0.022, 4, null);
        if (i) s.tube(ROPE, [x, a, under(a)], [x, a, hand(a)], 0.012, 0.012, 4, null);
      }
    }
  },

  lighthouse(s) {
    s.block(`ashlar ${GREYS[2]}`, 0.1, 0.1, 1.8, 1.8, 0, 0.3, 0.02, `stone ${GREYS[3]}`);
    s.turned(`ashlar ${GREYS[2]}`, 1, 1, [[0.3, 0.9], [0.42, 0.82]], 16);
    // Its tower, in rings of red and white.
    const wide = (z: number) => 0.78 - ((z - 0.3) / 3.4) * 0.26;
    for (let k = 0; k < 4; k++) {
      const [a, b] = [0.3 + k * 0.85, 0.3 + (k + 1) * 0.85];
      s.turned(k % 2 ? RED : WHITE, 1, 1, [[a, wide(a)], [b, wide(b)]], 16, null);
    }
    // The door, and two windows on each side.
    const on = (turn: number, z: number, high: number, half: number, skin: string, out: number) => {
      const at = (a: number, up: number): Point => [1 + Math.cos(turn + a) * (wide(up) + out), 1 + Math.sin(turn + a) * (wide(up) + out), up];
      s.quad(skin, at(half, z), at(-half, z), at(-half, z + high), at(half, z + high), [0, 0, 1, 1]);
    };
    on(Math.PI / 2, 0.31, 0.62, 0.2, `plankUp ${WOOD[2]}`, 0.012);
    for (let k = 0; k < 4; k++) for (const z of [1.45, 2.75]) { on((k * Math.PI) / 2, z - 0.04, 0.4, 0.17, `flat ${GREYS[0]}`, 0.008); on((k * Math.PI) / 2, z, 0.32, 0.12, 'glass #27485a', 0.016); }
    // The gallery with its rail, the lamp behind its glass, and the red cap.
    s.turned(`iron ${GREYS[1]}`, 1, 1, [[3.66, 0.54], [3.72, 0.72], [3.82, 0.72]], 16);
    for (let k = 0; k < 16; k++) { const t = (k / 16) * Math.PI * 2; const [x, y] = [1 + Math.cos(t) * 0.68, 1 + Math.sin(t) * 0.68]; s.tube(`iron ${GREYS[2]}`, [x, y, 3.82], [x, y, 4.08], 0.018, 0.018, 4, null); const u = t + Math.PI / 8; s.tube(`iron ${GREYS[2]}`, [x, y, 4.08], [1 + Math.cos(u) * 0.68, 1 + Math.sin(u) * 0.68, 4.08], 0.022, 0.022, 4, null); }
    s.turned('glass #f8dc8c', 1, 1, [[3.82, 0.44], [4.36, 0.44]], 12, null);
    s.turned('flat #fffbe6', 1, 1, [[3.95, 0.16], [4.24, 0.16]], 8);
    for (let k = 0; k < 8; k++) { const t = (k / 8) * Math.PI * 2; const [x, y] = [1 + Math.cos(t) * 0.45, 1 + Math.sin(t) * 0.45]; s.tube(`iron ${GREYS[1]}`, [x, y, 3.82], [x, y, 4.36], 0.025, 0.025, 4, null); }
    s.turned(RED, 1, 1, [[4.34, 0.62], [4.62, 0.4], [4.84, 0.14], [4.92, 0.05]], 14);
    s.turned(BRASS, 1, 1, [[4.9, 0.04], [5, 0.07], [5.1, 0.01]], 8);
  },
  wreck(s) {
    s.tube('grain #6d4a29', [1.5, 0.12, 0.16], [1.5, 3.88, 0.16], 0.14, 0.14, 8, END);
    // Its ribs: bent beams from the keel up out of the sand.
    [0.56, 1.21, 1.86, 2.56, 3.26].forEach((y, i) => {
      const [wide, high] = [i % 2 ? 1.4 : 1.2, [1, 1.4, 1.5, 1.3, 0.9][i]!];
      for (const to of [-1, 1]) {
        const broken = (i === 0 && to > 0) || (i === 3 && to < 0) ? 0.55 : 1;
        bent(s, GREY_WOOD, [[1.5, y, 0.18], [1.5 + to * wide * 0.6, y, 0.16], [1.5 + to * wide * 0.94, y, high * 0.4], [1.5 + to * wide, y, high * 0.72], [1.5 + to * wide * 0.92, y, high]].slice(0, broken < 1 ? 4 : 5) as Point[], 0.1, 0.055);
      }
    });
    // What is left of its sides: planks that hang on the ribs, with gaps.
    for (const [x, from, to, z] of [[0.33, 0.56, 2.56, 0.3], [0.3, 1.21, 3.26, 0.56], [0.34, 0.5, 1.5, 0.82], [2.67, 1.86, 3.4, 0.3], [2.7, 0.6, 2.2, 0.55], [2.66, 2.6, 3.3, 0.6]] as const) s.block(GREY_WOOD, x - 0.04, from, 0.08, to - from, z - 0.09, z + 0.09, 0.012);
    s.tube('grain #8a7c6c', [1.55, 2.2, 0.2], [2.5, 3.7, 0.12], 0.09, 0.07, 8, END);
    for (const [x, y] of [[0.8, 2.15], [2.15, 1.45], [1.95, 3.1]] as const) s.lump('leaf #5d7a3c', x, y, 0.02, 0.2, 0.13, 0.08, 8, 2, 0);
    // Weed that has grown over what is left of its sides.
    for (const [x, y, z] of [[0.33, 0.9, 0.39], [0.3, 2.4, 0.65], [0.34, 1.2, 0.91], [2.67, 2.3, 0.39], [2.7, 1.5, 0.64], [2.66, 3.0, 0.69]] as const) s.lump('leaf #5d7a3c', x, y, z, 0.09, 0.2, 0.06, 7, 2, -0.3);
  },
  raft(s) {
    // The shade between the logs, over the box of the piece.
    s.block(`flat ${WOOD[0]}`, 0.1, 0.1, 1.8, 1.8, 0, 0.19, 0.008);
    for (let k = 0; k < 6; k++) { const x = 0.25 + k * 0.3; s.tube(k % 2 ? BEAM : DARKWOOD, [x, 0.04 + (k % 3) * 0.035, 0.12], [x, 1.94 - (k % 2) * 0.05, 0.12], 0.15, 0.14, 9, END); }
    for (const y of [0.4, 1.56]) { s.tube(DARKWOOD, [0.08, y, 0.27], [1.92, y, 0.27], 0.055, 0.055, 6, END); for (let k = 0; k < 6; k++) s.tube(ROPE, [0.2 + k * 0.3, y, 0.29], [0.3 + k * 0.3, y, 0.29], 0.07, 0.07, 6, null); }
    s.turned(BEAM, 1, 0.95, [[0.2, 0.08], [2.1, 0.045]], 8, END);
    s.tube(BEAM, [0.32, 0.98, 1.98], [1.68, 0.98, 1.98], 0.04, 0.04, 6, END);
    cloth(s, 'band #e6dcc2 #8f2b27', (u, v) => [0.38 + u * 1.24 + (u - 0.5) * (1 - v) * 0.08, 1.02 + Math.sin(u * Math.PI) * Math.sin(v * 2.4 + 0.4) * 0.22, 0.66 + v * 1.3 + (1 - v) * Math.abs(Math.sin(u * 9)) * 0.07], 6, 4);
  },
  palmHut(s) {
    for (const x of [0.31, 2.71]) for (const y of [0.31, 2.71]) { s.turned(BEAM, x, y, [[0, 0.07], [1.7, 0.055]], 8); for (const z of [0.45, 1.05]) s.turned(ROPE, x, y, [[z, 0.072], [z + 0.07, 0.072]], 8, null); }
    for (const y of [0.31, 2.71]) s.tube(BEAM, [0.2, y, 1.6], [2.82, y, 1.6], 0.045, 0.045, 8, END);
    for (const x of [0.31, 2.71]) s.tube(BEAM, [x, 0.2, 1.62], [x, 2.82, 1.62], 0.03, 0.03, 8, END);
    // The ridge, thick with leaves, and the fringe under its eaves.
    s.tube(PALM, [0, 1.5, 2.6], [3, 1.5, 2.6], 0.095, 0.095, 8);
    for (const x of [0.45, 1.5, 2.55]) s.tube(ROPE, [x - 0.04, 1.5, 2.6], [x + 0.04, 1.5, 2.6], 0.105, 0.105, 8, null);
    for (const [y, out] of [[0, -1], [3, 1]] as const) for (let k = 0; k < 24; k++) {
      const [x, long] = [k / 8, 0.14 + ((k * 7) % 5) * 0.035];
      s.quad(PALM, [x + 0.04, y + out * 0.02, 1.55 - long], [x + 0.075, y + out * 0.02, 1.55 - long], [x + 0.125, y, 1.56], [x, y, 1.56]);
    }
  },
};
