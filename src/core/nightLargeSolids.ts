/** The round and thick parts of the larger pieces of an old city at night, as largeSolids.ts has the others. */
import { BEAM, cloth, DARKWOOD, END, GREYS, type Point, type Shape } from './largeShapes.js';

const SOOT = 'stone #4c413f';
const LIME = 'paint #cfc6b4';
const BLACK = 'paint #26262f';
const RED = 'paint #a62a30';
const DEEP_RED = 'quilt #a62a30';
const GOLD = 'metal #e0b43c';
const BONE = 'bone #cfc4a4';
const COPPER = 'metal #b8683a';
const IRON = 'iron #33363f';
const VELVET = 'cloth #6a4488';
const HIDE = 'bone #5e4472';

/** A bar that is bent along these points, `r` at the first and `t` at the last. */
function bent(s: Shape, skin: string, points: Point[], r: number, t = r, n = 6) {
  const at = (i: number) => r + ((t - r) * i) / (points.length - 1);
  points.forEach((p, i) => { if (i) s.tube(skin, points[i - 1]!, p, at(i - 1), at(i), n, i === points.length - 1 || i === 1 ? skin : null); });
}

export const NIGHT_SOLIDS: Readonly<Record<string, (s: Shape) => void>> = {
  terraceFront(s) {
    // The door step, the ledges and sills that stand out, the chimney pots, and the railing of iron.
    s.block('stone #8d8478', 1.08, 0.32, 0.84, 0.6, 0, 0.25, 0.02, LIME);
    for (const [x, y, w, z] of [[0.02, 0.3, 2.96, 1.72], [0.02, 0.3, 2.96, 3.2], [1.08, 0.32, 0.84, 1.55], [0.14, 0.32, 0.66, 2.02], [1.14, 0.32, 0.72, 2.02], [2.14, 0.32, 0.66, 2.02], [0.14, 0.32, 0.66, 0.5], [2.14, 0.32, 0.66, 0.5]] as const) s.block(LIME, x, y - 0.01, w, 0.06, z, z + 0.07, 0.012);
    for (const x of [0.32, 0.5, 2.5, 2.68]) { s.turned('paint #b8683a', x, 0.17, [[3.3, 0.08], [3.62, 0.06], [3.66, 0.08]], 8, 'flat #15151b'); }
    for (const x of [0.2, 2.34]) s.block(SOOT, x, 0.1, 0.46, 0.14, 3.26, 3.4, 0.02);
    for (const x of [0.06, 1.96]) {
      for (const z of [0.12, 0.56]) s.tube(IRON, [x, 0.87, z], [x + 0.98, 0.87, z], 0.022, 0.022, 5);
      for (let k = 0; k <= 7; k++) { const px = x + 0.02 + k * 0.134; s.tube(IRON, [px, 0.87, 0], [px, 0.87, 0.66], 0.015, 0.015, 4, null); s.tube(IRON, [px, 0.87, 0.66], [px, 0.87, 0.74], 0.034, 0.002, 4, null); }
    }
  },
  hansomCab(s) {
    s.block(BLACK, 0.5, 1, 1, 0.4, 0.2, 0.35, 0.03);
    s.block(BLACK, 0.42, 1.3, 1.16, 1.1, 0.22, 0.4, 0.03);
    s.block(BLACK, 0.7, 2.42, 0.6, 0.36, 0.3, 0.95, 0.04, 'quilt #a62a30');
    for (const x of [0.64, 1.34]) bent(s, DARKWOOD, [[x, 1.25, 0.34], [x, 0.7, 0.44], [x, 0.04, 0.56]], 0.04, 0.032);
    for (const x of [0.42, 1.58]) { for (const y of [1.25, 2.43]) s.tube(BLACK, [x, y, 0.25], [x, y, 1.72], 0.045, 0.045, 6); s.tube(GOLD, [x, 1.25, 1.72], [x, 2.43, 1.76], 0.024, 0.024, 5); }
    // The wheels, tall and red, and the axle between them.
    for (const x of [0.22, 1.78]) s.wheel(x, 1.85, 0.6, 0.6, 'x', 0.09, `spokes #a62a30 #26262f`, 'iron #26262f', 'metal #e0b43c', 16);
    s.tube(IRON, [0.22, 1.85, 0.55], [1.78, 1.85, 0.55], 0.04, 0.04, 6);
    for (const x of [0.34, 1.66]) { s.turned(IRON, x, 1.22, [[1.02, 0.03], [1.08, 0.07]], 8, null); s.turned('flat #f8dc92', x, 1.22, [[1.08, 0.065], [1.24, 0.08]], 8, null); s.turned(GOLD, x, 1.22, [[1.24, 0.095], [1.34, 0.02]], 8); }
    s.lump(RED, 1, 2.6, 0.98, 0.26, 0.15, 0.08, 10, 2, 0);
  },
  carousel(s) {
    // A round floor with its rim, the mast, the horses' brass poles, and a tent that comes to a point.
    s.turned(RED, 1.5, 1.5, [[0.02, 1.4], [0.24, 1.42], [0.27, 1.36]], 16, null);
    s.turned(GOLD, 1.5, 1.5, [[0.22, 1.43], [0.26, 1.43]], 16, null);
    // The mast is slim: who stands on the middle square is seen on both sides of it.
    s.turned(RED, 1.5, 1.5, [[0.25, 0.2], [0.34, 0.06], [2.25, 0.055]], 8, null);
    for (const z of [0.36, 1.6, 2.14]) s.turned(GOLD, 1.5, 1.5, [[z, 0.085], [z + 0.07, 0.085]], 8);
    for (let k = 0; k < 8; k++) {
      const t = (k / 8) * Math.PI * 2 + Math.PI / 8;
      s.tube(GOLD, [1.5 + Math.cos(t) * 1.3, 1.5 + Math.sin(t) * 1.3, 0.27], [1.5 + Math.cos(t) * 1.3, 1.5 + Math.sin(t) * 1.3, 2.25], 0.032, 0.032, 6, null);
    }
    const round = (r: number, z: number, i: number): Point => { const t = (i / 16) * Math.PI * 2; return [1.5 + Math.cos(t) * r, 1.5 - Math.sin(t) * r, z]; };
    for (let i = 0; i < 16; i++) {
      const skin = i % 2 ? 'canvas #ece4d2' : 'canvas #a62a30';
      s.quad(skin, round(1.46, 2.22, i), round(1.46, 2.22, i + 1), round(0.6, 2.78, i + 1), round(0.6, 2.78, i), [0.1, 0.05, 0.5, 0.9]);
      s.quad(skin, round(0.6, 2.78, i), round(0.6, 2.78, i + 1), round(0.04, 3.05, i + 1), round(0.04, 3.05, i), [0.1, 0.05, 0.5, 0.6]);
      s.lump('flat #fff2b8', ...round(1.47, 2.2, i), 0.045, 0.045, 0.045, 6, 2, -1);
      // The scalloped edge.
      s.quad(skin, round(1.45, 2.05, i + 0.5), round(1.45, 2.05, i + 0.5), round(1.46, 2.22, i + 1), round(1.46, 2.22, i), [0.2, 0.2, 0.5, 0.5]);
    }
    s.turned(GOLD, 1.5, 1.5, [[3.02, 0.07], [3.16, 0.13], [3.28, 0.05], [3.5, 0.008]], 10);
    s.tube(GOLD, [1.5, 1.5, 3.4], [1.5, 1.5, 3.66], 0.014, 0.014, 4);
    s.quad('canvas #a62a30', [1.5, 1.5, 3.48], [1.86, 1.5, 3.56], [1.86, 1.5, 3.57], [1.5, 1.5, 3.66], [0.2, 0.2, 0.6, 0.6]);
  },
  curtainedBed(s) {
    s.block(DARKWOOD, 0.08, 0.08, 1.84, 1.86, 0.05, 0.28, 0.025);
    s.loft(LIME, [s.ring(0.11, 0.12, 1.78, 1.78, 0.28, 0.12), s.ring(0.08, 0.12, 1.84, 1.78, 0.38, 0.16), s.ring(0.18, 0.2, 1.64, 1.62, 0.46, 0.1)]);
    s.top(LIME, 0.18, 0.2, 1.64, 1.62, 0.46);
    s.loft(DEEP_RED, [s.ring(0.05, 0.76, 1.9, 1.18, 0.2, 0.1), s.ring(0.07, 0.74, 1.86, 1.18, 0.42, 0.18), s.ring(0.2, 0.8, 1.6, 1.02, 0.5, 0.12)]);
    s.top(DEEP_RED, 0.2, 0.8, 1.6, 1.02, 0.5);
    s.tube('cloth #f2ecdc', [0.1, 0.74, 0.45], [1.9, 0.74, 0.45], 0.065, 0.065, 8);
    for (const x of [0.6, 1.4]) s.lump('cloth #f2ecdc', x, 0.42, 0.5, 0.34, 0.2, 0.11, 10, 3, -0.3);
    for (const x of [0.12, 1.88]) for (const y of [0.1, 1.86]) { s.turned(DARKWOOD, x, y, [[0, 0.1], [0.55, 0.085], [0.62, 0.11], [0.68, 0.055], [1.9, 0.045], [1.96, 0.07]], 8, END); s.lump(GOLD, x, y, 2.03, 0.06, 0.06, 0.07, 8, 3, -1); }
    // Curtains drawn back to the head posts, in folds, and the fringe of its roof.
    for (const [x, to] of [[0.09, 1], [1.91, -1]] as const) {
      cloth(s, VELVET, (u, v) => { const wide = 0.12 + Math.abs(v - 0.35) * 0.75; return [x + to * (Math.sin(u * 16) * 0.045), 0.12 + u * wide, 0.34 + v * 1.62]; }, 8, 5);
      s.tube(GOLD, [x, 0.1, 0.9], [x, 0.3, 0.92], 0.035, 0.035, 6);
    }
    for (let k = 0; k < 10; k++) { const x = 0.06 + k * 0.188; s.quad(VELVET, [x + 0.08, 0.75, 1.76], [x + 0.11, 0.75, 1.76], [x + 0.188, 0.745, 1.95], [x, 0.745, 1.95], [0.1, 0.1, 0.4, 0.5]); s.lump(GOLD, x + 0.095, 0.75, 1.75, 0.025, 0.025, 0.03, 6, 2, -1); }
    for (const y of [0.05, 0.73]) s.tube(DARKWOOD, [0.04, y, 1.98], [1.96, y, 1.98], 0.045, 0.045, 6);
  },
  sleepingEye(s) {
    // The ball under the floor, the slit of its pupil, and two thick lids that nearly meet.
    s.lump('paint #e8d27a', 1.5, 1.5, -0.12, 1.14, 0.7, 0.3, 16, 4, 0.3);
    s.lump('glass #d09a34', 1.5, 1.5, 0.1, 0.44, 0.42, 0.14, 14, 3, 0);
    s.lump('flat #17121c', 1.5, 1.5, 0.19, 0.09, 0.34, 0.08, 10, 3, 0);
    s.lump('flat #fff8dc', 1.36, 1.38, 0.24, 0.06, 0.06, 0.03, 6, 2, 0);
    for (const side of [-1, 1]) {
      const lid = (out: number, z: number, wide: number): Point[] => Array.from({ length: 13 }, (_, i) => {
        const q = i / 6 - 1;
        const bow = Math.sqrt(Math.max(0, 1 - q * q));
        return [1.5 + q * wide, 1.5 + side * (0.06 + bow * out), z * 1.5 * (0.3 + bow * 0.7)];
      });
      const rings = [lid(0.16, 0.14, 1.16), lid(0.34, 0.27, 1.2), lid(0.58, 0.3, 1.26), lid(0.8, 0.16, 1.32), lid(0.92, 0, 1.38)];
      s.loft(HIDE, side < 0 ? rings : [...rings].reverse(), false);
      bent(s, 'bone #80609a', lid(0.17, 0.16, 1.16), 0.055);
      bent(s, 'bone #3a2c4c', lid(0.56, 0.32, 1.25), 0.035);
    }
  },
  dinosaurBones(s) {
    s.block('plank #6d4a29', 0.1, 0.06, 1.8, 3.88, 0, 0.2, 0.02, 'plank #875f36');
    s.block(GOLD, 0.8, 3.8, 0.4, 0.1, 0.2, 0.23, 0.01);
    // The back from the neck to the end of the tail, with its spines.
    const spine: Point[] = [[1, 0.9, 2.14], [1, 1.2, 1.9], [1, 1.65, 1.78], [1, 2.2, 1.7], [1, 2.7, 1.52], [1, 3.2, 1.2], [1, 3.7, 0.72]];
    bent(s, BONE, spine, 0.13, 0.035, 8);
    spine.forEach(([x, y, z], k) => { if (k) { s.lump(BONE, x, y, z, 0.15 - k * 0.018, 0.11, 0.13 - k * 0.015, 8, 3, -1); s.tube(BONE, [x, y, z], [x, y + 0.1, z + 0.32 - k * 0.035], 0.045, 0.008, 5, null); } });
    for (let k = 0; k < 6; k++) {
      const [y, half, z] = [1.3 + k * 0.2, 0.52 - Math.abs(k - 2.2) * 0.07, 1.84 - k * 0.035];
      for (const to of [-1, 1]) bent(s, BONE, [[1, y, z], [1 + to * half * 0.85, y, z - 0.14], [1 + to * half, y + 0.03, z - 0.45], [1 + to * half * 0.62, y + 0.08, z - 0.78 + Math.abs(k - 2.2) * 0.08]], 0.05, 0.02, 5);
    }
    // Legs, and the two small arms.
    for (const to of [-1, 1]) {
      const x = 1 + to * 0.42;
      s.lump(BONE, x - to * 0.1, 2.4, 1.56, 0.14, 0.3, 0.17, 8, 3, -1);
      bent(s, BONE, [[x, 2.38, 1.5], [x + to * 0.06, 2.02, 0.95], [x + to * 0.06, 2.44, 0.48], [x + to * 0.06, 2.22, 0.24]], 0.11, 0.06, 7);
      for (const [a, b] of [[-0.14, -0.3], [0, -0.34], [0.14, -0.3]] as const) s.tube(BONE, [x + to * 0.06, 2.22, 0.24], [x + to * 0.06 + a, 2.22 + b, 0.21], 0.055, 0.015, 6, null);
      s.tube(IRON, [x + to * 0.06, 2.05, 0.2], [x, 2.05, 1.5], 0.018, 0.018, 4);
      bent(s, BONE, [[1 + to * 0.2, 1.3, 1.6], [1 + to * 0.42, 1.15, 1.24], [1 + to * 0.4, 0.88, 1.34]], 0.05, 0.028, 5);
    }
    // The head, its jaws full of teeth, and the hat somebody left on it.
    const jaw = (y: number, half: number, low: number, high: number): Point[] => [[1 - half, y, low], [1 - half, y, high - 0.08], [1 - half * 0.6, y, high], [1 + half * 0.6, y, high], [1 + half, y, high - 0.08], [1 + half, y, low]];
    const skull = [jaw(0.08, 0.15, 2.02, 2.22), jaw(0.36, 0.22, 2.02, 2.34), jaw(0.66, 0.36, 2.04, 2.6), jaw(0.96, 0.3, 2.06, 2.5)];
    s.loft(BONE, skull);
    for (const [cut, back] of [[skull[0]!, false], [skull.at(-1)!, true]] as const) s.lid(BONE, back ? [...cut].reverse() : cut);
    for (const to of [-1, 1]) {
      s.lump('flat #241e1a', 1 + to * 0.3, 0.7, 2.38, 0.07, 0.11, 0.09, 8, 3, -1);
      s.lump('flat #241e1a', 1 + to * 0.14, 0.2, 2.17, 0.05, 0.06, 0.04, 6, 2, -1);
      bent(s, BONE, [[1 + to * 0.3, 0.92, 1.98], [1 + to * 0.22, 0.5, 1.74], [1 + to * 0.06, 0.12, 1.76]], 0.075, 0.05, 6);
      for (let k = 0; k < 6; k++) {
        const y = 0.14 + k * 0.12;
        const x = 1 + to * (0.13 + k * 0.028);
        s.tube('flat #fffbe8', [x, y, 2.04], [x, y, 1.9], 0.028, 0.003, 4, null);
        s.tube('flat #fffbe8', [x - to * 0.03, y + 0.05, 1.79 + k * 0.035], [x - to * 0.03, y + 0.05, 1.9 + k * 0.035], 0.022, 0.003, 4, null);
      }
    }
    s.turned('flat #26262f', 1, 0.72, [[2.58, 0.3], [2.62, 0.3]], 12);
    s.turned(BLACK, 1, 0.72, [[2.62, 0.18], [2.92, 0.2]], 12);
    s.turned(RED, 1, 0.72, [[2.63, 0.188], [2.7, 0.19]], 12, null);
    s.tube(IRON, [1, 1.3, 0.2], [1, 1.3, 1.84], 0.022, 0.022, 4);
  },
  stormMachine(s) {
    s.block(IRON, 0.1, 0.1, 1.8, 1.8, 0, 0.4, 0.035, 'iron #5a5f6c');
    for (const x of [0.2, 1.8]) for (const y of [0.2, 1.8]) s.lump(GOLD, x, y, 0.4, 0.075, 0.075, 0.06, 8, 2, 0);
    // The coil, ring over ring, and the ball on top of it.
    s.turned(COPPER, 1, 0.92, [[0.4, 0.66], [0.52, 0.6]], 16);
    for (let k = 0; k < 12; k++) { const [z, r] = [0.52 + k * 0.17, 0.5 - k * 0.022]; s.turned(COPPER, 1, 0.92, [[z, r * 0.8], [z + 0.05, r], [z + 0.11, r], [z + 0.16, r * 0.8]], 14, null); }
    s.turned('iron #5a5f6c', 1, 0.92, [[2.55, 0.16], [2.82, 0.1]], 10, null);
    s.lump('metal #8b919c', 1, 0.92, 3.06, 0.34, 0.34, 0.27, 16, 6, -1);
    // Lightning.
    const flash = (points: Point[]) => bent(s, 'flat #b8d4ff', points, 0.085, 0.032, 4);
    flash([[0.74, 0.9, 3.12], [0.5, 0.96, 3.0], [0.44, 0.86, 2.74], [0.16, 0.94, 2.5], [0.2, 1.02, 2.2]]);
    flash([[1.26, 0.92, 3.1], [1.52, 0.86, 3.14], [1.56, 0.98, 2.84], [1.84, 0.92, 2.72]]);
    flash([[1.06, 1.18, 3.1], [1.16, 1.44, 3.24], [1.08, 1.6, 3.04], [1.24, 1.78, 3.1]]);
    flash([[0.78, 1.04, 3.2], [0.56, 1.18, 3.42], [0.36, 1.14, 3.3], [0.22, 1.26, 3.44]]);
    flash([[1.22, 1.06, 3.0], [1.46, 1.2, 2.82], [1.4, 1.34, 2.56], [1.62, 1.42, 2.36]]);
    flash([[0.98, 0.66, 3.14], [0.86, 0.42, 3.36], [0.98, 0.26, 3.28]]);
    for (const [x, y, skin] of [[0.55, 1.6, COPPER], [1.45, 1.6, BLACK]] as const) s.block(skin, x - 0.25, y - 0.1, 0.5, 0.2, 0.4, 0.54, 0.02);
    for (const [k, c] of ['#e0503c', '#e8c040', '#6cc46a'].entries()) s.lump(`flat ${c}`, 1.3 + k * 0.15, 1.6, 0.55, 0.045, 0.045, 0.045, 6, 2, 0);
    s.tube(BEAM, [0.4, 1.6, 0.54], [0.62, 1.6, 0.86], 0.025, 0.025, 5);
    s.lump(`flat ${GREYS[0]}`, 0.63, 1.6, 0.88, 0.05, 0.05, 0.05, 6, 3, -1);
  },
};
