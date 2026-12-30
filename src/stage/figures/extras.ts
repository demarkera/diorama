/** What somebody has on them beside their clothes: here the machines, gear and new limbs of a city of tomorrow, in westWear.ts what they wear in the Wild West, in seaWear.ts at sea, in spaceWear.ts between the stars, in taleWear.ts in a town full of legends, in nightWear.ts in an old city at night; each by its own name. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { DARK, GOLD, shade, STEEL } from '../people.js';
import { BOTH } from './head.js';
import { add, bend, between, unit, type Kit, type V } from './kit.js';
import { NIGHT_EXTRAS } from './nightWear.js';
import type { Pose } from './person.js';
import { SEA_EXTRAS } from './seaWear.js';
import { SPACE_EXTRAS } from './spaceWear.js';
import { TALE_EXTRAS } from './taleWear.js';
import { WEST_EXTRAS } from './westWear.js';

/** A body as it stands: `on` is a place on the trunk, so far before it, over the hips and to the right. Of two, the right one is first. */
export interface Dressed {
  kit: Kit;
  on(p: V): V;
  trunk: number; shoulder: number; thick: number;
  shoulders: [V, V]; elbows: [V, V]; hands: [V, V];
  accent: Rgb; cloth: Rgb;
  pose: Pose;
}
export interface Extra {
  /** The middle of the head at (0, 0, 0), about 25 high, looking along x. */
  head?(kit: Kit, by: { hurt: boolean; accent: Rgb; cloth: Rgb; hair: Rgb }): void;
  body?(b: Dressed): void;
  /** The top of the hair is under it, or all of it. */
  covers?: 'top' | 'all';
  /** What they have for a shield, `out` the way it is held. */
  shield?(kit: Kit, hand: V, out: V, accent: Rgb): void;
  /** The left arm is only its metal bones. */
  bare?: true;
}

export const CHROME: Rgb = [195, 204, 212];
export const BLACK: Rgb = [36, 38, 46];
export const [CYAN, GREEN, RED, AMBER, VIOLET]: [Rgb, Rgb, Rgb, Rgb, Rgb] = [[96, 232, 250], [96, 240, 130], [255, 66, 54], [255, 178, 52], [184, 110, 255]];
/** What shines keeps its color, whatever its owner is painted with. */
export const shines = (kit: Kit, build: () => void) => kit.kept(build);
const lens = (kit: Kit, at: V, r: number, c: Rgb) => shines(kit, () => { kit.ball(c, at, r); kit.ball([255, 255, 255], add(at, [r * 0.6, r * 0.4, 0]), r * 0.32); });
/** A ring lying round something. */
const collar = (kit: Kit, c: Rgb, y: number, r: number, thick: number, n = 14) => kit.next().rod(c, Array.from({ length: n + 1 }, (_, k): V => { const t = (k / n) * Math.PI * 2; return [Math.cos(t) * r, y, Math.sin(t) * r]; }), thick);
/** Metal over an arm, from the shoulder or from the elbow, `wide` as thick as the arm. */
function steelArm(b: Dressed, side: 0 | 1, wide: number, whole = false, c = CHROME) {
  const { kit, thick } = b;
  const [from, elbow, hand] = [b.shoulders[side], b.elbows[side], b.hands[side]];
  const r = 5 * thick * Math.min(wide, 1.6 / thick);
  if (whole) { kit.next().bone(c, from, elbow, r * 1.1, r * 0.86); kit.next().limb(shade(c, 0.6), between(from, elbow, 0.42), between(from, elbow, 0.56), r * 1.1, r * 1.08); }
  kit.next().ball(shade(c, 0.55), elbow, r * 0.98);
  // The hand is drawn by the arm itself, in steel.
  kit.next().bone(shade(c, 0.96), between(elbow, hand, 0.12), between(elbow, hand, 0.62), r * 0.92, r * 0.6);
}

const [IRON, RUST, BARK, MOSS]: [Rgb, Rgb, Rgb, Rgb] = [[138, 140, 148], [112, 78, 62], [92, 72, 52], [104, 122, 70]];
/** A chain along these points, each link turned a quarter against the one before, with a hook at its end. */
function chain(kit: Kit, points: V[], r = 2.5) {
  const way = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const many = Math.round(way.getLength() / (r * 2.1));
  kit.small(() => kit.as('metal', () => {
    for (let i = 0; i < many; i++) {
      const [p, d] = [way.getPointAt((i + 0.5) / many), way.getTangentAt((i + 0.5) / many)];
      const side = new THREE.Vector3(0, 1, 0).cross(d).normalize();
      if (i % 2) side.cross(d).normalize();
      kit.next().rod(i % 5 === 3 ? RUST : IRON, Array.from({ length: 7 }, (_, k): V => { const t = (k / 6) * Math.PI * 2; return p.clone().addScaledVector(d, Math.cos(t) * r * 1.45).addScaledVector(side, Math.sin(t) * r * 0.86).toArray() as V; }), r * 0.36);
    }
    const [end, d] = [way.getPointAt(1), way.getTangentAt(1)];
    const on = (a: number, down: number): V => [end.x + d.x * a, end.y + d.y * a - down, end.z + d.z * a];
    kit.next().pipe(IRON, [on(0, 0), on(5, 0), on(8, 4), on(5, 8)], 1.5, 1.1); kit.spike(IRON, on(5, 8), on(1, 6), 1.3);
  }));
}

export const EXTRAS = {
  ...WEST_EXTRAS,
  ...SEA_EXTRAS,
  ...SPACE_EXTRAS,
  ...TALE_EXTRAS,
  ...NIGHT_EXTRAS,
  headscarf: {
    covers: 'top',
    head(kit, { accent }) {
      kit.next().ball(accent, [-1, 5, 0], [11.8, 9.6, 11.6]);
      kit.next().limb(shade(accent, 0.74), [-0.6, 3.2, 0], [-0.6, 6.2, 0], 12.4, 12.2);
      kit.next();
      for (const s of BOTH) kit.sheet(accent, [[[-11, 6, s], [-11, 2, s * 3.4]], [[-22, 3, s * 5], [-21, -5, s * 8]]]);
    },
  },
  steelForearm: { body: (b) => steelArm(b, 1, 1.24) },
  steelArm: { body: (b) => steelArm(b, 1, 1.2, true) },
  steelArms: { body(b) { for (const side of [0, 1] as const) steelArm(b, side, 1.5, true, [150, 166, 190]); } },
  laptop: {
    body({ kit, hands: [, hand] }) {
      kit.next().box([54, 58, 70], add(hand, [6, 5, 1]), [16, 2, 22]);
      kit.next().box([54, 58, 70], add(hand, [14, 13, 1]), [2, 16, 22], [0, 0, -0.25]);
      shines(kit, () => { kit.next().box(GREEN, add(hand, [12.4, 13, 1]), [1.4, 12.4, 18.4], [0, 0, -0.25]); kit.box(GREEN, add(hand, [15.6, 13.4, 1]), [1.2, 4.4, 4.4], [0.78, 0, -0.25]); });
    },
  },
  roundHelmet: {
    covers: 'all',
    head(kit) {
      kit.next().ball(BLACK, [-0.6, 2, 0], [13.6, 14, 13.2]);
      kit.next().limb([80, 86, 98], [2.4, -11, 0], [3, -5, 0], 10.4, 11.6);
      shines(kit, () => kit.next().ball([70, 150, 255], [4.4, 1, 0], [10.2, 3.6, 10.8]));
      kit.next().box(shade(BLACK, 1.5), [-1, 14.6, 0], [15, 2.4, 3.4]);
    },
  },
  shoulderPads: { body({ kit, shoulders, accent, thick }) { shoulders.forEach((p, i) => { kit.next().ball(i ? [96, 104, 116] : accent, add(p, [0, 2, i ? -1.6 : 1.6]), [7.6 * thick, 6 * thick, 7 * thick]); }); } },
  flatCap: { covers: 'top', head(kit, { cloth }) { kit.next().limb(shade(cloth, 0.52), [-0.8, 5, 0], [-0.4, 12, 0], 12.4, 13.4); kit.ball(shade(cloth, 0.52), [-0.4, 12, 0], [13.4, 3, 13.4]); kit.next().limb(shade(cloth, 0.38), [6, 5.4, 0], [6, 7, 0], 12.4, 11.6); } },
  redLens: { head(kit) { kit.next().limb([62, 66, 76], [8.4, 0.9, 4.4], [13.4, 0.9, 4.6], 4, 3.6); lens(kit, [13.4, 0.9, 4.6], 2.7, RED); kit.next().rod([62, 66, 76], [[9, 2.4, 7], [-2, 3, 11.4], [-10, 3, 5]], 1.1); } },
  neckScarf: {
    body({ kit, on, trunk, thick, accent }) {
      kit.next().limb(accent, on([0.6, trunk * 0.94, 0]), on([1.4, trunk * 1.16, 0]), 8.4 * thick, 7.4 * thick);
      kit.next().sheet(accent, [[on([-6, trunk * 1.08, 2]), on([-6, trunk * 0.94, 7])], [on([-15, trunk * 0.98, 5]), on([-14, trunk * 0.78, 10])], [on([-20, trunk * 0.72, 7]), on([-18, trunk * 0.56, 12])]]);
    },
  },
  headset: {
    head(kit, { accent }) {
      kit.next().box([44, 48, 58], [9.4, 1.6, 0], [9, 8.4, 20]);
      shines(kit, () => kit.next().box(CYAN, [14.2, 1.6, 0], [1.2, 5.4, 16]));
      collar(kit, [44, 48, 58], 2.6, 12, 1.7);
      for (const z of [-6, 0, 6]) { const end: V = [-17 - Math.abs(z) * 0.3, -27, z * 1.7]; kit.next().pipe(shade(BLACK, z ? 1.35 : 1.15), bend(5, [-10, 4, z], [-21, 5, z * 1.2], [-20, -14, z * 1.5], end), 2, 2); kit.next().ball(accent, end, 3.2); }
    },
  },
  backTank: { body({ kit, on, trunk }) { kit.next().bone([128, 176, 192], on([-14, 5, 0]), on([-14, trunk * 0.78, 0]), 6.2, 6.2); for (const y of [0.24, 0.6]) kit.next().limb(BLACK, on([-14, trunk * y, 0]), on([-14, trunk * y + 3, 0]), 6.8, 6.8); shines(kit, () => kit.next().box(CYAN, on([-20.4, trunk * 0.45, 0]), [1.2, 7, 3])); } },
  gasMask: {
    covers: 'all',
    head(kit, { cloth }) {
      kit.next().ball(shade(cloth, 0.72), [-1.4, 4, 0], [13, 12.6, 12.8]);
      kit.next().limb(shade(cloth, 0.56), [-0.6, 2.6, 0], [-0.6, 5.4, 0], 13.8, 13.4);
      kit.next().ball([66, 68, 66], [4.4, -4.4, 0], [9, 9.4, 9.2]);
      for (const s of BOTH) {
        kit.next().limb(STEEL, [9, -7.4, s * 4.6], [15.4, -10, s * 8.6], 3.4, 4.2);
        kit.next().limb([44, 46, 46], [9, 1, s * 4.7], [12, 1, s * 4.9], 4.6, 4.4);
        shines(kit, () => kit.next().ball(AMBER, [11.8, 1, s * 4.9], [1.8, 3.4, 3.4]));
      }
    },
  },
  plateShoulder: {
    body({ kit, on, trunk, shoulders: [right], accent, thick, cloth }) {
      kit.next().ball(accent, add(right, [0, 3, 3]), [11.4 * thick, 9.4 * thick, 10 * thick]);
      kit.next().limb(STEEL, add(right, [0, -4, 4]), add(right, [0, -1.4, 4]), 11.8 * thick, 11.6 * thick);
      kit.next().box(shade(cloth, 0.7), on([-15, trunk * 0.56, 0]), [12, trunk * 0.72, 20]);
      kit.next().limb(shade(cloth, 1.2), on([-15, trunk * 1.02, -11]), on([-15, trunk * 1.02, 11]), 4.6, 4.6);
    },
  },
  ponytail: { covers: 'top', head(kit, { hair }) { kit.next().ball(hair, [-1.8, 3.4, 0], [11.6, 11.2, 11.4]); kit.next().pipe(hair, bend(7, [-10, 8, 0], [-26, 14, 0], [-20, -16, 0], [-25, -44, 0]), 4, 1.2); kit.next().limb(GOLD, [-11, 8.4, 0], [-14, 9.4, 0], 3.8, 3.8); } },
  eyeLine: { head(kit) { kit.next().ball([30, 30, 38], [1.8, -4, 0], [10.2, 9, 10.2]); kit.next().box([30, 30, 38], [8.4, 1, 0], [6.6, 7, 19.6]); shines(kit, () => kit.next().box(RED, [12, 1.2, 0], [1.2, 2, 17])); } },
  cracked: {
    head(kit, { hurt, accent }) {
      kit.next().box([24, 22, 28], [10.6, 0.6, -4.3], [2.4, 5, 5.4]);
      if (!hurt) shines(kit, () => kit.next().ball(CYAN, [11.4, 0.6, 4.3], [1.4, 2.2, 2.4]));
      kit.next().rod([40, 34, 40], [[10.4, 10, -2], [11.4, 5, -5.4], [10.4, -2, -7], [8.6, -7, -5]], 0.8);
      kit.next().limb(accent, [0.6, -15.4, 0], [0.6, -13.4, 0], 6.8, 6.8);
    },
  },
  bareRods: {
    bare: true,
    body({ kit, shoulders: [, from], elbows: [, elbow], hands: [, hand], thick }) {
      for (const o of [-1.7, 1.7]) { kit.next().rod(CHROME, [add(from, [o, 0, 0]), add(elbow, [o, 0, 0]), add(hand, [o * 0.8, 0, 0])], 1.4); }
      for (const p of [from, elbow]) kit.next().ball(shade(CHROME, 0.62), p, 3.8 * thick);
      ([[214, 60, 50], [240, 196, 60], [70, 130, 220]] as Rgb[]).forEach((c, k) => kit.next().rod(c, bend(4, add(from, [k - 1, 4, 4]), add(from, [5 + k, 10, -3 - k * 2]), add(from, [6 + k * 2, 0, -9]), add(from, [4 + k * 4, -7 - k * 2, -8 - k])), 0.9));
    },
  },
  namePatch: { body({ kit, on, trunk, shoulder, accent }) { kit.next().box(accent, on([shoulder * 0.74, trunk * 0.72, shoulder * 0.42]), [2, 4.4, 8]); } },
  chestRing: {
    body({ kit, on, trunk, shoulder }) {
      const x = shoulder * 0.74;
      kit.next().limb([48, 52, 60], on([x - 2, trunk * 0.62, 0]), on([x + 1.6, trunk * 0.62, 0]), 8.6, 8.6);
      shines(kit, () => { kit.next().rod(GREEN, Array.from({ length: 13 }, (_, k): V => { const t = Math.PI * 0.66 + (k / 12) * Math.PI * 1.68; return on([x + 2.4, trunk * 0.62 + Math.sin(t) * 5.4, Math.cos(t) * 5.4]); }), 1.4); kit.rod(GREEN, [on([x + 2.4, trunk * 0.62, 0]), on([x + 2.4, trunk * 0.62 + 6.6, 0])], 1.4); });
    },
  },
  greenSeams: { head(kit) { shines(kit, () => { for (const s of BOTH) kit.next().rod(GREEN, [[7.4, 9.6, s * 4.6], [8.4, 4, s * 7.4], [7.6, -4, s * 7.6], [6, -10, s * 4.4]], 0.8); }); } },
  armStripes: { body({ kit, shoulders, elbows, hands, accent, thick }) { for (const i of [0, 1] as const) { const o: V = [0, 0, (i ? -1 : 1) * 4.6 * thick]; kit.next().rod(accent, [add(shoulders[i], o), add(elbows[i], o), add(between(elbows[i], hands[i], 0.8), o)], 1.4); } } },
  crest: { covers: 'all', head(kit, { accent }) { kit.next(); for (const [x, y, dx, dy] of [[8, 9, 5, 12], [4, 11, 2, 17], [-1, 12, -2, 19], [-6, 10, -6, 17], [-10, 6, -10, 12], [-11, 0, -11, 5]] as const) kit.spike(accent, [x, y - 4, 0], [x + dx, y + dy, 0], 4.6, 0.62); for (const s of BOTH) kit.next().rod(CHROME, [[-1, -3, s * 12], [0, -6, s * 12.4]], 0.9); } },
  spikedShoulders: { body({ kit, shoulders, thick }) { shoulders.forEach((p, i) => { const s = i ? -1 : 1; kit.next().ball([44, 40, 48], add(p, [0, 2, s * 1.4]), [7 * thick, 5.4 * thick, 6.4 * thick]); for (const x of [-4, 0, 4]) kit.next().spike(CHROME, add(p, [x, 5, s * 2]), add(p, [x * 1.5, 14, s * 6]), 2); }); } },
  medicPack: {
    body({ kit, on, trunk, accent }) {
      kit.next().box([232, 236, 236], on([-15, trunk * 0.6, 0]), [14, trunk * 0.86, 22]);
      kit.next().box(accent, on([-15, trunk * 0.86, 0]), [15.2, trunk * 0.3, 23.4]);
      shines(kit, () => kit.next().ball(GREEN, on([-15, trunk * 1.1, 0]), [4, 4.4, 4]));
    },
  },
  plainCap: { covers: 'top', head(kit) { kit.next().limb([88, 184, 160], [-0.8, 4.6, 0], [-0.8, 12.4, 0], 12.2, 11.6); kit.ball([88, 184, 160], [-0.8, 12.4, 0], [11.6, 2.4, 11.6]); } },
  furCollar: { body({ kit, on, trunk, shoulder }) { for (let k = 0; k < 12; k++) { const t = (k / 12) * Math.PI * 2; kit.next().ball(shade([244, 238, 224], k % 2 ? 0.9 : 1), on([Math.cos(t) * shoulder * 0.62, trunk * (1.02 - Math.cos(t) * 0.07), Math.sin(t) * shoulder * 0.86]), 5.6); } } },
  goldSpikes: { covers: 'top', head(kit) { kit.next().limb(shade(GOLD, 0.8), [-0.6, 4.4, 0], [-0.6, 8, 0], 12.2, 12); kit.next(); for (const [x, z, h] of [[8, 0, 26], [4, 8, 23], [4, -8, 23], [-6, 7, 20], [-6, -7, 20]] as const) kit.spike([240, 196, 84], [x, 6, z], [x * 1.3, h, z * 1.5], 4); } },
  chromeJaw: { head(kit) { kit.next().ball(CHROME, [3.4, -8, 0], [9, 6, 8.8]); kit.next().box(DARK, [11.6, -7.4, 0], [1.4, 1.4, 8]); for (const z of [-3, 0, 3]) kit.box(CHROME, [12, -7.4, z], [1.2, 2, 0.8]); } },
  redEye: { head(kit, { hurt }) { if (!hurt) lens(kit, [10.8, 0.6, 4.3], 2.6, RED); } },
  fourArms: {
    body({ kit, on, trunk }) {
      const steel: Rgb = [184, 190, 198];
      for (const s of BOTH) for (const up of [true, false]) {
        const from = on([-6, trunk * (up ? 0.86 : 0.6), s * 5]);
        const elbow = on([-19, trunk * (up ? 1.5 : 0.86), s * (up ? 25 : 32)]);
        const end = on([12, trunk * (up ? 2.02 : 0.62), s * (up ? 31 : 38)]);
        kit.next().bone(steel, from, elbow, 2.2, 1.9);
        kit.next().bone(steel, elbow, end, 1.9, 1.5);
        kit.next().ball(shade(steel, 0.6), elbow, 3);
        const way = unit(add(end, elbow, -1));
        shines(kit, () => { kit.next().ball(VIOLET, end, 3); for (const o of [[0, 1, 0], [0, -0.7, 0.8], [0, -0.7, -0.8]] as V[]) kit.spike(VIOLET, end, add(add(end, way, 8), o, 4), 1.5); });
      }
    },
  },
  tallHat: { covers: 'top', head(kit, { accent, cloth }) { kit.next().limb(shade(cloth, 0.6), [0, 6, 0], [0, 8, 0], 17, 17); kit.next().limb(shade(cloth, 0.6), [0, 8, 0], [-1.6, 36, 0], 10.4, 11.4); kit.next().limb(accent, [0, 8.4, 0], [-0.2, 13, 0], 11, 11.2); } },
  microphone: { head(kit) { kit.next().rod(BLACK, [[-1, -1, 11.4], [6, -7, 10.4], [12, -8, 5]], 1.1); shines(kit, () => kit.next().ball(AMBER, [12.4, -8, 4.4], 2.4)); kit.next().ball(BLACK, [-1, -1, 11.4], [3.4, 4, 2]); } },
  helperArm: { body({ kit, on, trunk }) { const [a, b, c] = [on([-7, trunk * 0.95, -8]), on([-12, trunk * 1.75, -15]), on([10, trunk * 1.95, -18])]; kit.next().bone([240, 150, 50], a, b, 2.8, 2.4); kit.next().bone([240, 150, 50], b, c, 2.4, 2); kit.next().ball(BLACK, b, 3.6); kit.next().ball(BLACK, c, 3.2); for (const s of BOTH) kit.next().spike(CHROME, add(c, [1, 0, s * 2]), add(c, [9, -3, s * 3]), 1.7); } },
  glowArms: { body({ kit, shoulders, elbows, hands, thick }) { shines(kit, () => { for (const i of [0, 1] as const) { const o: V = [2, 0, (i ? -1 : 1) * 4.6 * thick]; kit.next().rod([255, 96, 176], [add(shoulders[i], o), add(elbows[i], o), add(between(elbows[i], hands[i], 0.86), o)], 1); } }); } },
  crossLamp: { body({ kit, on, trunk, shoulder }) { shines(kit, () => { kit.next().box(GREEN, on([shoulder * 0.78, trunk * 0.66, 0]), [2, 11, 4]); kit.box(GREEN, on([shoulder * 0.78, trunk * 0.66, 0]), [2, 4, 11]); }); } },
  headCables: { head(kit) { for (const z of [-5, 0, 5]) kit.next().pipe(shade(BLACK, 1.3), bend(5, [-9, 2 - Math.abs(z) * 0.3, z], [-20, 0, z * 1.4], [-19, -16, z * 1.6], [-13, -26, z * 1.9]), 1.8, 1.8); } },
  /** Candle ends in a ring of brass, all of them lit: for a king of the dead. */
  candleCrown: {
    head(kit) {
      const round = (k: number, of: number, r = 12): V => { const t = (k / of) * Math.PI * 2; return [Math.cos(t) * r - 0.6, 8, Math.sin(t) * r]; };
      kit.next().rod([150, 116, 52], Array.from({ length: 17 }, (_, k) => round(k, 16)), 2);
      for (let k = 0; k < 8; k++) {
        const [foot, tall] = [round(k, 8), 6.4 + ((k * 5) % 7)];
        kit.next().limb([232, 222, 190], foot, add(foot, [0, tall, 0]), 2.6, 2.3);
        shines(kit, () => kit.next().ball(AMBER, add(foot, [0, tall + 3.6, 0]), [1.7, 3.6, 1.7]));
      }
    },
  },
  /** The left half of the face, for a tree that becomes somebody, or somebody who becomes a tree: plates of bark over each other, an eye of amber, two twigs. */
  barkFace: {
    head(kit, { hurt }) {
      kit.as('wood', () => {
        for (const [x, y, z, long, turn] of [[8.4, 7.4, -5, 8, 0.1], [9.4, 1.4, -8, 7, -0.1], [9.8, -4.6, -4.6, 8, 0.14], [6.4, -9.6, -5.4, 7, -0.12], [4.4, 4, -10, 10, 0.06], [3, -5, -9.4, 9, -0.08], [9.4, 3.4, -1.7, 6, 0.1]] as const) kit.next().box(shade(BARK, 0.86 + ((x * 7) % 3) * 0.14), [x, y, z], [3.4, long, 4], [0.1, z * 0.1, turn]);
        kit.next().pipe(BARK, [[2, 9, -8], [-1, 17, -13], [3, 24, -15]], 1.9, 0.8); kit.next().pipe(BARK, [[-1, 17, -13], [-8, 22, -16], [-9, 29, -15]], 1.4, 0.6);
      });
      if (!hurt) shines(kit, () => kit.next().ball(AMBER, [11.6, 0.6, -4.6], [1.5, 1.7, 1.7]));
      for (const [x, y, z] of [[8, 11, -7], [4, -11, -8], [9, -7.6, -8], [3, 25, -15], [-9, 30, -15], [-6, 21, -17]] as const) kit.next().ball(MOSS, [x, y, z], [2.6, 1.7, 2.4]);
    },
  },
  /** They hang on nobody: they come out from the back, look round by themselves, and reach for whom their owner strikes. */
  looseChains: {
    body({ kit, on, trunk, pose }) {
      const of = (by: Partial<Record<Pose, number>>) => by[pose] ?? 0;
      const reach = of({ strike: 1, shoot: 0.6, cast: 0.8, windup: -0.35, hurt: -0.2 });
      const sway = of({ step1: 5, step2: -5 });
      for (const [n, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1]] as const) {
        const from: V = [-6, [21, 12, 3][n]!, s * [8, 9, 4][n]!];
        const path: V[] = pose === 'down' ? [from, [-12, 14 + n * 9, s * (22 + n * 7)], [-11, 34 + n * 5, s * (34 + n * 3)]]
          : n === 0 ? [from, [-20, 30, s * 20], [-14 + reach * 26, 50 - reach * 6, s * (31 - reach * 6) + sway], [2 + reach * 44, 54 - reach * 20, s * (27 - reach * 9)]]
            : n === 1 ? [from, [-15, 6, s * 21], [-6 + reach * 18, -10 + reach * 16, s * 31 + sway], [8 + reach * 30, -4 + reach * 20, s * (36 - reach * 12)]]
              : [from, [-20, 2, 6], [-26, -10, 2 + sway], [-40, -13, -5]];
        // As high as the one who has them; who bends or kneels does not push them into the ground.
        chain(kit, path.map(([x, y, z]) => { const p = on([x, (y * trunk) / 27, z]); return pose === 'down' ? p : [p[0], Math.max(12, p[1]), p[2]]; }));
      }
    },
  },
  smallScreens: { head(kit) { for (const [x, z, turn] of [[8, 19, 0.5], [-3, 0, 0], [8, -19, -0.5]] as const) { const y = z ? 14 : 27; kit.next().box([40, 46, 74], [x, y, z], [1.6, 9, 13], [0, turn, 0]); shines(kit, () => kit.next().box([110, 170, 255], [x + 1.2, y, z], [1.2, 6.6, 10.4], [0, turn, 0])); } } },
} satisfies Record<string, Extra>;
export type ExtraName = keyof typeof EXTRAS;
export const extraOf = (name: ExtraName): Extra => EXTRAS[name];
