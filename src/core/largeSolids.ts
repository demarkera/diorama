/** The round and thick parts of each larger piece, in squares of the piece: wheels, hulls, trunks, cushions (largeShapes.ts). */
import { BEAM, cloth, DARKWOOD, END, GREYS, hull, laid, PLANK, PLANK_UP, TYRE, WHEEL, WOOD, type Point, type Shape } from './largeShapes.js';
import { CITY_SOLIDS } from './cityLargeSolids.js';
import { WEST_SOLIDS } from './westLargeSolids.js';
import { SEA_SOLIDS } from './seaLargeSolids.js';
import { SPACE_SOLIDS } from './spaceLargeSolids.js';
import { TALE_SOLIDS } from './taleLargeSolids.js';
import { NIGHT_SOLIDS } from './nightLargeSolids.js';

export const SOLIDS: Readonly<Record<string, (s: Shape) => void>> = {
  ...CITY_SOLIDS,
  ...WEST_SOLIDS,
  ...SEA_SOLIDS,
  ...SPACE_SOLIDS,
  ...TALE_SOLIDS,
  ...NIGHT_SOLIDS,
  // A bridge: what is under 0 hangs over a pit or a river. The ring under a figure lies 0.18 high, just over the floor
  // (0.15): nothing between the rails is higher than 0.17, or it covers the ring.
  woodBridge(s) {
    for (const x of [0.07, 1.93]) {
      for (const y of [0.08, 1, 2, 2.92]) {
        s.turned(DARKWOOD, x, y, [[-2.2, 0.09], [0.82, 0.065]], 8, END);
        s.turned(BEAM, x, y, [[0.82, 0.085], [0.87, 0.075], [0.91, 0.02]], 8);
      }
      for (const [z, r] of [[0.74, 0.05], [0.46, 0.035]] as const) s.tube(BEAM, [x, 0.02, z], [x, 2.98, z], r, r, 6, END);
      for (let k = 0; k < 3; k++) s.block(BEAM, x - 0.04, k + 0.004, 0.08, 0.992, 0.14, 0.164, 0.008);
      s.tube(DARKWOOD, [x, 0, -0.02], [x, 3, -0.02], 0.08, 0.08, 8, END);
      for (const [a, b] of [[0.08, 1], [1, 0.08], [2, 2.92], [2.92, 2]] as const) s.tube(DARKWOOD, [x, a, -0.75], [x, b, -0.05], 0.04, 0.04, 5, null);
    }
    for (const y of [0.08, 1, 2, 2.92]) s.tube(DARKWOOD, [0.02, y, -0.1], [1.98, y, -0.1], 0.065, 0.065, 6, END);
  },
  stoneBridge(s) {
    const wall = `ashlar ${GREYS[3]}`;
    const cope = `stone ${GREYS[4]}`;
    // The arch: low at the banks, and its crown under the floor.
    const arch = (y: number) => -0.8 + Math.sin((y / 3) * Math.PI) * 0.72;
    for (const x of [0.09, 1.91]) {
      for (let k = 0; k < 3; k++) {
        s.block(wall, x - 0.055, k + 0.002, 0.11, 0.996, 0.05, 0.6, 0.008);
        s.block(cope, x - 0.06, k + 0.01, 0.12, 0.98, 0.6, 0.69, 0.02);
      }
      for (const y of [0.1, 2.9]) {
        s.block(wall, x - 0.075, y - 0.075, 0.15, 0.15, 0.05, 0.8, 0.008);
        s.block(cope, x - 0.08, y - 0.08, 0.16, 0.16, 0.8, 0.88, 0.02);
        s.lump(cope, x, y, 0.9, 0.08, 0.08, 0.09, 8, 3, 0);
      }
      for (let i = 0; i < 12; i++) {
        const [a, b] = [i / 4, (i + 1) / 4];
        s.quad(wall, [x, a, arch(a)], [x, b, arch(b)], [x, b, 0.06], [x, a, 0.06]);
        s.tube(cope, [x, a, arch(a)], [x, b, arch(b)], 0.11, 0.11, 6);
      }
    }
    // What is seen of the arch from below.
    for (let i = 0; i < 12; i++) { const [a, b] = [i / 4, (i + 1) / 4]; s.quad(`stone ${GREYS[1]}`, [0.09, a, arch(a)], [1.91, a, arch(a)], [1.91, b, arch(b)], [0.09, b, arch(b)]); }
  },
  gangplank(s) {
    for (const x of [0.07, 0.93]) {
      for (let k = 0; k < 3; k++) s.block(BEAM, x - 0.03, k + 0.004, 0.06, 0.992, 0.12, 0.164, 0.01);
      s.tube(DARKWOOD, [x, 0, 0.02], [x, 3, 0.02], 0.06, 0.06, 6, END);
      // An iron strap over each end.
      for (const y of [0.1, 2.9]) s.block('iron #34383e', x - 0.035, y - 0.035, 0.07, 0.07, 0.14, 0.168, 0.004);
    }
  },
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
  bench(s) {
    // The box under it is solid: dark, so that it is read as the shade between the legs.
    s.block(`plankUp ${WOOD[0]}`, 0.1, 0.3, 1.8, 0.4, 0, 0.2, 0.008);
    for (const x of [0.2, 1.8]) for (const y of [0.31, 0.69]) s.tube(`grain ${WOOD[4]}`, [x, y, 0], [x, y, 0.24], 0.075, 0.06, 6);
    for (const y of [0.29, 0.43, 0.57]) s.block(`grain ${WOOD[3]}`, 0.1, y, 1.8, 0.13, 0.225, 0.3, 0.016);
    // The aprons under the seat, of the light wood: the second color.
    for (const y of [0.285, 0.695]) s.block(`grain ${WOOD[4]}`, 0.12, y, 1.76, 0.02, 0.15, 0.228, 0.005);
  },
  pew(s) {
    s.block(`plankUp ${WOOD[0]}`, 0.1, 0.3, 1.8, 0.4, 0, 0.21, 0.008);
    for (const y of [0.3, 0.5]) s.block(BEAM, 0.14, y, 1.72, 0.19, 0.22, 0.3, 0.018);
    s.block(PLANK_UP, 0.12, 0.7, 1.76, 0.1, 0, 0.7, 0.015, BEAM);
    s.tube(`grain ${WOOD[4]}`, [0.1, 0.75, 0.71], [1.9, 0.75, 0.71], 0.065, 0.065, 8, END);
    // The frame of its front and back, of the light wood: the second color.
    for (const [y, z0, z1] of [[0.285, 0.14, 0.21], [0.81, 0.04, 0.12], [0.81, 0.56, 0.64]] as const) s.block(`grain ${WOOD[4]}`, 0.14, y, 1.72, 0.015, z0, z1, 0.004);
    // Ends that rise in a round over the seat.
    for (const x of [0.11, 1.89]) {
      s.block(DARKWOOD, x - 0.045, 0.27, 0.09, 0.55, 0, 0.46, 0.02);
      s.lump(DARKWOOD, x, 0.38, 0.47, 0.055, 0.11, 0.07, 8, 3, 0);
      s.turned(`grain ${WOOD[4]}`, x, 0.75, [[0.46, 0.07], [0.76, 0.06], [0.84, 0.09], [0.93, 0.01]], 8);
    }
  },
  stage(s) {
    for (let k = 0; k < 3; k++) s.block(PLANK, k + 0.004, 0.004, 0.992, 1.992, 0.33, 0.4, 0.012);
    // A skirt of panels between posts.
    s.block(`plankUp ${WOOD[1]}`, 0, 0, 3, 2, 0, 0.33, 0.008);
    for (let x = 0.05; x < 3; x += 0.58) for (const y of [0.04, 1.96]) s.turned(BEAM, x, y, [[0, 0.05], [0.33, 0.05]], 6, null);
    for (let y = 0.52; y < 1.8; y += 0.48) for (const x of [0.04, 2.96]) s.turned(BEAM, x, y, [[0, 0.05], [0.33, 0.05]], 6, null);
    // Its frame of pale wood round the edge of the floor.
    for (const [a, b] of [[[0, 0], [3, 0]], [[3, 0], [3, 2]], [[3, 2], [0, 2]], [[0, 2], [0, 0]]] as const) for (let k = 0; k < 3; k++) s.tube(`grain ${WOOD[4]}`, [a[0] + (b[0] - a[0]) * k / 3, a[1] + (b[1] - a[1]) * k / 3, 0.39], [a[0] + (b[0] - a[0]) * (k + 1) / 3, a[1] + (b[1] - a[1]) * (k + 1) / 3, 0.39], 0.045, 0.045, 5, null);
  },
  bunkBed(s) {
    s.block(`plankUp ${WOOD[0]}`, 0.13, 0.12, 0.74, 1.76, 0, 0.9, 0.006, `plank ${WOOD[1]}`);
    // The upper one lies over the box of the piece.
    for (const z of [0.18, 0.72]) {
      // A bed: its board, the mattress that swells out, the blanket and a pillow.
      s.block(BEAM, 0.08, 0.1, 0.84, 1.8, z, z + 0.09, 0.012);
      s.loft('cloth #ddd3bd', [s.ring(0.09, 0.14, 0.82, 1.72, z + 0.09, 0.08), s.ring(0.06, 0.14, 0.88, 1.72, z + 0.16, 0.1), s.ring(0.12, 0.18, 0.76, 1.64, z + 0.21, 0.08)]);
      s.loft('quilt #3c5a76', [s.ring(0.04, 0.66, 0.92, 1.18, z + 0.07, 0.08), s.ring(0.045, 0.66, 0.91, 1.18, z + 0.18, 0.12), s.ring(0.14, 0.72, 0.72, 1.06, z + 0.235, 0.08)]);
      s.top('quilt #3c5a76', 0.14, 0.72, 0.72, 1.06, z + 0.235);
      s.lump('cloth #f3eee1', 0.5, 0.38, z + 0.23, 0.27, 0.16, 0.07, 8, 3, -0.2);
    }
    for (const x of [0.11, 0.89]) for (const y of [0.11, 1.89]) s.turned(BEAM, x, y, [[0, 0.07], [0.94, 0.065], [0.98, 0.085], [1.06, 0.01]], 8, END);
    for (const y of [1.24, 1.62]) s.tube(BEAM, [0.99, y, 0], [0.95, y, 1.02], 0.035, 0.035, 6);
    for (let z = 0.18; z < 1; z += 0.2) s.tube(BEAM, [0.98, 1.24, z], [0.97, 1.62, z], 0.025, 0.025, 6, null);
  },
  marketStall(s) {
    s.block(`plankUp ${WOOD[0]}`, 0.2, 1.2, 2.6, 0.6, 0, 0.34, 0.006);
    for (const x of [0.28, 1.1, 1.9, 2.72]) s.turned(BEAM, x, 1.79, [[0, 0.05], [0.4, 0.05]], 6, null);
    s.block(PLANK, 0.18, 1.19, 2.64, 0.62, 0.4, 0.5, 0.014);
    for (const [x, high] of [[0.15, 1], [2.85, 1]] as const) for (const [y, z] of [[0.95, 1.85], [1.9, 1.5]] as const) s.turned(BEAM, x, y, [[0, 0.06 * high], [z, 0.045]], 8, END);
    for (const [y, z] of [[0.92, 1.84], [1.98, 1.45]] as const) s.tube(BEAM, [0.05, y, z], [2.95, y, z], 0.035, 0.035, 6, END);
    // The edge of the awning, in points, before.
    for (let i = 0; i < 10; i++) {
      const [x, color] = [i * 0.3, i % 2 ? '#efe6d2' : '#b3322f'];
      s.quad(`canvas ${color}`, [x + 0.13, 2.01, 1.28], [x + 0.17, 2.01, 1.28], [x + 0.3, 2, 1.45], [x, 2, 1.45]);
    }
    for (const [x, color, shine] of [[0.3, '#8f1f1f', '#d0433a'], [0.95, '#5b7d23', '#93b944'], [1.6, '#8a5a22', '#d79a4b']] as const) {
      for (const y of [1.26, 1.7]) s.block(DARKWOOD, x, y, 0.56, 0.05, 0.5, 0.57, 0.008);
      for (const at of [x, x + 0.52]) s.block(DARKWOOD, at, 1.31, 0.04, 0.39, 0.5, 0.57, 0.008);
      for (let k = 0; k < 6; k++) s.lump(`flat ${k % 2 ? shine : color}`, x + 0.13 + (k % 3) * 0.15, 1.4 + Math.floor(k / 3) * 0.19, 0.545, 0.08, 0.08, 0.07, 6, 2);
    }
    for (const [i, color] of ['#2f5d7c', '#b08a3a', '#5b3a6e'].entries()) s.tube(`cloth ${color}`, [2.28, 1.3 + i * 0.16, 0.565], [2.72, 1.3 + i * 0.16, 0.565], 0.065, 0.065, 8);
  },
  carriage(s) {
    // The belly of the coach under its painted sides, its corners, and the rail of its roof.
    const paint = 'paint #2c4a3e';
    s.loft(paint, [s.ring(0.55, 1.1, 0.9, 1.4, 0.06, 0.16), s.ring(0.4, 0.92, 1.2, 1.76, 0.2, 0.18)]);
    for (const x of [0.4, 1.6]) for (const y of [0.9, 2.7]) s.tube('metal #c9a13b', [x, y, 0.16], [x, y, 0.97], 0.04, 0.04, 6);
    for (const x of [0.43, 1.57]) s.tube('metal #c9a13b', [x, 0.93, 1.02], [x, 2.67, 1.02], 0.022, 0.022, 6);
    for (const y of [0.93, 2.67]) s.tube('metal #c9a13b', [0.43, y, 1.02], [1.57, y, 1.02], 0.022, 0.022, 6);
    s.block('cloth #7d6640', 0.95, 1.4, 0.36, 0.4, 0.95, 1.08, 0.04);
    s.block(PLANK, 0.68, 1.95, 0.5, 0.36, 0.95, 1.06, 0.015);
    // The driver's seat.
    s.block('paint #5d2b22', 0.5, 0.5, 1, 0.4, 0.4, 0.58, 0.04);
    s.lump('cloth #8c2329', 1, 0.7, 0.6, 0.44, 0.17, 0.07, 10, 2, 0);
    for (const y of [1, 2.5]) s.tube(DARKWOOD, [0.24, y, 0.36], [1.76, y, 0.36], 0.05, 0.05, 6);
    for (const x of [0.29, 1.71]) { s.wheel(x, 1, 0.33, 0.33, 'x', 0.1, WHEEL, TYRE, DARKWOOD); s.wheel(x, 2.5, 0.42, 0.42, 'x', 0.1, WHEEL, TYRE, DARKWOOD); }
    s.tube(BEAM, [1, 0.6, 0.32], [1, 0.02, 0.2], 0.065, 0.05, 8, END);
    for (const x of [0.4, 1.6]) s.lump('flat #f6e2a0', x, 0.86, 0.82, 0.07, 0.07, 0.1, 6, 2, -1);
  },
  brokenCart(s) {
    s.wheel(0.35, 0.75, 0.36, 0.36, 'x', 0.11, WHEEL, TYRE, DARKWOOD);
    // The wheel that came off lies on the ground.
    s.top(WHEEL, 1.38, 1.25, 0.6, 0.6, 0.07, true);
    s.loft(TYRE, [0.015, 0.09].map((z) => Array.from({ length: 12 }, (_, i): Point => [1.68 + Math.cos((-i * Math.PI) / 6) * 0.296, 1.55 + Math.sin((-i * Math.PI) / 6) * 0.296, z])));
    s.turned(DARKWOOD, 1.68, 1.55, [[0.05, 0.07], [0.14, 0.05]], 6);
    s.block(PLANK, 0.5, 0.3, 1, 0.3, 0, 0.3, 0.015, `plank ${WOOD[1]}`);
    s.tube(BEAM, [0.98, 1.42, 0.14], [0.98, 1.98, 0.08], 0.065, 0.055, 8, END);
    for (const x of [0.49, 1.51]) s.tube(BEAM, [x, 0.25, 0.64], [x, 1.55, 0.09], 0.045, 0.045, 6, END);
    for (const [x, y, r] of [[0.2, 1.55, 0.13], [0.42, 1.8, 0.11], [0.17, 1.25, 0.1]] as const) { s.lump('canvas #ab9063', x, y, r * 0.55, r, r * 1.15, r, 8, 3); s.turned('rope #6b5637', x, y, [[r * 1.4, r * 0.3], [r * 1.9, r * 0.45]], 6); }
    s.tube(DARKWOOD, [1.25, 1.83, 0.04], [1.65, 1.86, 0.04], 0.04, 0.04, 6, END);
  },
  fishingBoat(s) {
    const rim = [[1, 0.02], [1.24, 0.1], [1.55, 0.37], [1.72, 0.78], [1.76, 1.8], [1.74, 2.9], [1.71, 3.5], [1.6, 3.82], [1, 3.86], [0.4, 3.82], [0.29, 3.5], [0.26, 2.9], [0.24, 1.8], [0.28, 0.78], [0.45, 0.37], [0.76, 0.1]] as const;
    hull(s, rim, (y) => (y < 0.8 ? 0.68 - y * 0.12 : y > 3.3 ? 0.64 : 0.57), PLANK, 'paint #356580', 'grain #356580');
    s.tube(PLANK, [0.34, 2.8, 0.49], [1.66, 2.8, 0.49], 0.07, 0.07, 8, END);
    s.turned(BEAM, 1, 1.4, [[0.3, 0.085], [2.75, 0.05], [2.8, 0.075], [2.86, 0.01]], 8, END);
    for (const z of [0.95, 2.52]) s.tube(BEAM, [1, 1.36, z], [1, 3.18, z], 0.04, 0.035, 6, END);
    cloth(s, 'band #e6dcc2 #b3322f', (u, v) => [1 + Math.sin(u * Math.PI) * (0.14 + v * 0.14) * Math.sin(v * 2.4 + 0.4), 1.46 + u * 1.66, 0.98 + v * 1.52], 6, 4);
    s.turned('rope #9a8a63', 1.3, 3.15, [[0.3, 0.14], [0.45, 0.18]], 8, null);
    for (const [x, y] of [[1.25, 3.11], [1.34, 3.2], [1.34, 3.09]] as const) s.lump('metal #a9bfc9', x, y, 0.42, 0.08, 0.05, 0.035, 6, 2);
    s.lump('rope #9a8a63', 0.72, 1.85, 0.3, 0.24, 0.3, 0.09, 8, 2, 0);
  },
  organ(s) {
    s.block(PLANK_UP, 0.1, 0.1, 2.8, 0.5, 0, 0.9, 0.025, PLANK);
    s.block(DARKWOOD, 0.8, 0.6, 1.4, 0.2, 0, 0.52, 0.015);
    s.block(BEAM, 0.8, 0.6, 1.4, 0.08, 0.52, 0.64, 0.015);
    for (let k = 0; k < 12; k++) s.block('flat #efe8d8', 0.9 + k * 0.1, 0.69, 0.085, 0.11, 0.52, 0.6, 0.008);
    for (let k = 0; k < 11; k++) s.block('flat #1b1712', 0.95 + k * 0.1, 0.69, 0.045, 0.06, 0.6, 0.63, 0.004);
    // Two rows of pipes: each a little shorter than the one beside it, towards the middle of each half.
    for (const [y, high, r, n] of [[0.24, 2.5, 0.07, 12], [0.47, 1.95, 0.055, 15]] as const) for (let k = 0; k < n; k++) {
      const x = 0.33 + (k * 2.34) / (n - 1);
      const top = high - 0.5 * Math.abs(Math.sin((k / (n - 1)) * Math.PI * 2));
      s.turned('round #c9a13b', x, y, [[0.9, 0.02], [1.08, r], [top, r]], 8, 'flat #2b1f0b');
      s.wall('flat #2b1f0b', x - r * 0.45, y + r + 0.004, x + r * 0.45, y + r + 0.004, 1.14, 1.24);
    }
    for (const x of [0.16, 2.84]) { s.turned(DARKWOOD, x, 0.34, [[0.9, 0.09], [2.45, 0.075]], 8, null); s.lump('metal #c9a13b', x, 0.34, 2.56, 0.13, 0.13, 0.13, 8, 3, -1); }
  },
  crane(s) {
    s.block(PLANK, 0.6, 1.1, 0.8, 0.8, 0.14, 0.3, 0.02);
    s.block(`stone ${GREYS[2]}`, 0.6, 1.1, 0.8, 0.8, 0, 0.14, 0.012);
    s.turned(BEAM, 1, 1.5, [[0.3, 0.15], [2.75, 0.1], [2.82, 0.14], [2.9, 0.03]], 8, END);
    s.tube(BEAM, [1, 1.74, 2.55], [1, 0.3, 2.62], 0.085, 0.07, 8, END);
    s.tube(DARKWOOD, [1, 1.5, 1.9], [1, 0.75, 2.55], 0.055, 0.055, 6);
    for (const [x, y] of [[0.68, 1.5], [1.32, 1.5], [1, 1.82]] as const) s.tube(DARKWOOD, [x, y, 0.3], [1, 1.5, 0.95], 0.06, 0.05, 6);
    // The drum with its rope, and the wheel that turns it.
    s.tube('rope #ab9063', [0.82, 1.68, 0.85], [1.18, 1.68, 0.85], 0.13, 0.13, 10, END);
    s.wheel(1.28, 1.68, 0.85, 0.22, 'x', 0.07, WHEEL, BEAM, DARKWOOD, 10);
    s.tube('rope #ab9063', [1, 1.68, 0.95], [1, 1.66, 2.6], 0.018, 0.018, 4, null);
    s.tube('iron #45433f', [0.99, 0.3, 2.68], [1.01, 0.5, 2.68], 0.11, 0.11, 8);
    s.lump('canvas #ab9063', 1.28, 1.72, 0.39, 0.12, 0.12, 0.12, 8, 3);
  },
  tent(s) {
    s.tube(BEAM, [0.02, 1, 1.63], [2.98, 1, 1.63], 0.04, 0.04, 6, END);
    for (const x of [0.12, 2.88]) s.turned(BEAM, x, 1, [[0, 0.045], [1.72, 0.035]], 6, END);
    // Ropes to their pegs, and the roll of cloth at the foot of each side.
    for (const x of [0.12, 2.88]) for (const y of [0.02, 1.98]) {
      const end = x < 1 ? 0.0 : 3.0;
      s.tube('rope #c9b083', [x, 1, 1.66], [end, y, 0.03], 0.012, 0.012, 4, null);
      s.tube(DARKWOOD, [end, y, 0], [end, y, 0.15], 0.035, 0.035, 5);
    }
    for (const y of [0.02, 1.98]) s.tube('canvas #ab9063', [0.14, y, 0.06], [2.86, y, 0.06], 0.05, 0.05, 6);
  },
  coffin(s) {
    const plan = [[0.29, 0.09], [0.71, 0.09], [0.815, 0.29], [0.815, 0.91], [0.71, 1.81], [0.29, 1.81], [0.185, 0.91], [0.185, 0.29]] as const;
    const at = (in_: number, z: number): Point[] => [...plan].reverse().map(([x, y]) => [x + (0.5 - x) * in_, y + (0.7 - y) * in_ * 0.3, z]);
    const oak = `grain ${WOOD[2]}`;
    s.loft(oak, [at(0.08, 0), at(0, 0.31)]);
    s.loft(DARKWOOD, [at(-0.05, 0.31), at(-0.05, 0.35)]);
    s.loft(oak, [at(-0.05, 0.35), at(0.16, 0.41)]);
    const lid = at(0.16, 0.41);
    for (const [a, b, c, d] of [[0, 1, 6, 7], [1, 2, 5, 6], [2, 3, 4, 5]] as const) s.quad(`grain ${WOOD[3]}`, lid[b]!, lid[c]!, lid[d]!, lid[a]!, [0.1, 0.1, 0.5, 0.6]);
    s.block('metal #c9a13b', 0.47, 0.32, 0.06, 0.58, 0.41, 0.425, 0.004);
    s.block('metal #c9a13b', 0.36, 0.45, 0.28, 0.06, 0.41, 0.427, 0.004);
    for (const x of [0.17, 0.83]) for (const y of [0.45, 1.15]) s.tube('metal #c9a13b', [x, y, 0.2], [x + (x < 0.5 ? 0.02 : -0.02), y + 0.26, 0.2], 0.025, 0.025, 6);
  },
};
