/** What people have on them between the stars, beside their clothes (Crit and Run's Outer Space), each by its own name (extras.ts). */
import type { Rgb } from '../looks.js';
import { BONE, DARK, GOLD, shade, STEEL } from '../people.js';
import { BOTH } from './head.js';
import { add, bend, between, cross, unit, type Kit, type V } from './kit.js';
import type { Dressed, Extra } from './extras.js';

const ENAMEL: Rgb = [230, 234, 240];
const RUBBER: Rgb = [58, 60, 70];
const BRASS: Rgb = [206, 164, 82];
const GLASS: Rgb = [176, 216, 232];
const RAY: Rgb = [96, 232, 250];
const [HOT, FLAME]: [Rgb, Rgb] = [[255, 150, 60], [255, 226, 120]];
const lit = (kit: Kit, build: () => void) => kit.kept(build);
const loop = (n: number, at: (t: number) => V) => Array.from({ length: n + 1 }, (_, k) => at((k / n) * Math.PI * 2));
const blink = (kit: Kit, all: [c: Rgb, at: V, r?: number][]) => lit(kit, () => { for (const [c, at, r = 1.5] of all) kit.next().ball(c, at, r); });
/** A star with five points, flat towards x. */
export const starAt = (kit: Kit, c: Rgb, [x, y, z]: V, r: number, deep = 1.4) => void kit.next().plate(c, Array.from({ length: 10 }, (_, k): [number, number] => { const [a, q] = [(k * Math.PI) / 5, k % 2 ? r * 0.44 : r]; return [Math.sin(a) * q, Math.cos(a) * q]; }), [x, y, z], [0, 1, 0], [0, 0, 1], deep);

/** A bowl of glass over the head: its back half, its rim, and the light on it. The face looks out of it. */
export function glassBowl(kit: Kit, metal: Rgb, r = 17) {
  kit.next().limb(metal, [0, -13.4, 0], [0, -9.4, 0], 13.6, 13);
  kit.next().rod(shade(metal, 0.7), loop(18, (t) => [Math.cos(t) * 13.6, -11.4, Math.sin(t) * 13.6]), 1.3);
  const at = (t: number, q: number): V => { const y = Math.cos(q) * r; const w = Math.sin(q) * r; return [Math.cos(t) * w - 0.4, 3 + y * 1.02, Math.sin(t) * w]; };
  // From ear to ear round the back.
  kit.kept(() => {
    kit.next().sheet(GLASS, [0.12, 0.5, 0.95, 1.4, 1.85, 2.3].map((q) => Array.from({ length: 13 }, (_, n) => at(1.62 + (n / 12) * (Math.PI * 2 - 3.24), q))));
    kit.next().rod([238, 250, 255], [...[2.3, 1.85, 1.4, 0.95, 0.5, 0.12].map((q) => at(1.62, q)), ...[0.5, 0.95, 1.4, 1.85, 2.3].map((q) => at(-1.62, q))], 0.9);
    kit.next().rod([255, 255, 255], [0.62, 0.86, 1.1].map((q) => at(0.95, q)), 0.9);
  });
}
const pack = ({ kit, on, trunk }: Dressed, c: Rgb, wide = 20) => { kit.next().box(c, on([-14, trunk * 0.6, 0]), [11, trunk * 0.82, wide]); kit.next().box(shade(c, 0.7), on([-14.4, trunk * 0.92, 0]), [12, 4, wide + 1]); };

export const SPACE_EXTRAS = {
  bubbleHelmet: { head: (kit) => glassBowl(kit, ENAMEL) },
  /** Of who did not take it off in time. */
  crackedBubble: {
    head(kit) {
      glassBowl(kit, [150, 156, 150]);
      lit(kit, () => { for (const p of [[[9, 14, 9], [12, 9, 9], [10, 5, 12.6], [13, 0, 10.4]], [[12, 9, 9], [15.6, 8, 4]], [[10, 5, 12.6], [5, 3, 16]]] as V[][]) kit.next().rod([255, 255, 255], p, 0.7); });
    },
  },
  /** Closed, with a gold visor. */
  goldVisor: {
    covers: 'all',
    head(kit, { accent }) {
      kit.next().ball(ENAMEL, [-0.8, 2, 0], [15, 15, 14.6]);
      kit.next().limb(shade(ENAMEL, 0.74), [0, -13.6, 0], [0, -9.6, 0], 13, 13);
      kit.next().ball(shade(ENAMEL, 0.74), [3.4, 1.6, 0], [12.6, 11, 12.6]);
      lit(kit, () => { kit.next().ball([240, 176, 62], [5, 1.8, 0], [12, 9.4, 11.4]); kit.ball([255, 236, 170], [14, 6, 4], [2.4, 2.4, 3.4]); });
      for (const s of BOTH) { kit.next().limb(accent, [-1, 1, s * 13.6], [-1, 1, s * 16.4], 4.4, 3.8); kit.next().limb(RUBBER, [-2, 4, s * 16], [-4, 16, s * 16.4], 0.8, 0.6); }
      blink(kit, [[RAY, [-4, 17, 16.4]], [[255, 90, 80], [-4, 17, -16.4]]]);
    },
  },
  /** Of a pilot in a hurry: open at the face, a fin on top. */
  finHelmet: {
    covers: 'all',
    head(kit, { accent }) {
      kit.next().ball(accent, [-2.4, 4.4, 0], [12.6, 12.4, 12.6]);
      kit.next().sheet(shade(accent, 1.3), [[[9, 13, 0.6], [-4, 27, 0.6], [-19, 24, 0.6]], [[8, 11, 0], [-3, 12, 0], [-14, 8, 0]]]);
      kit.next().sheet(shade(accent, 0.8), [[[9, 13, -0.6], [-4, 27, -0.6], [-19, 24, -0.6]], [[8, 11, 0], [-3, 12, 0], [-14, 8, 0]]]);
      for (const s of BOTH) kit.next().limb(BRASS, [-1, 0, s * 11.4], [-1, 0, s * 14], 4.6, 3.6);
      kit.next().rod(RUBBER, [[1, -1, 12], [5, -9, 8], [6, -11, 0], [5, -9, -8], [1, -1, -12]], 1.1);
      for (const s of BOTH) { kit.next().limb(BRASS, [9, 8, s * 4.6], [12.6, 8.4, s * 4.8], 4.2, 4); blink(kit, [[GLASS, [12.6, 8.4, s * 4.8], 3.2]]); }
    },
  },
  /** A star over the face, its tail over the shoulders. */
  cometMask: {
    covers: 'top',
    head(kit, { accent, hurt }) {
      starAt(kit, [246, 206, 92], [10.4, 0.6, 0], 15.4, 3);
      kit.next().ball([255, 236, 160], [11, 0.6, 0], [2.6, 8, 8]);
      for (const s of BOTH) kit.next().ball(hurt ? shade([246, 206, 92], 0.6) : DARK, [13.4, 1.6, s * 3.4], [1.2, hurt ? 0.8 : 3, 2]);
      const tails: [number, Rgb][] = [[-7, accent], [-2.4, [246, 206, 92]], [2.4, accent], [7, [246, 206, 92]]];
      for (const [z, c] of tails) kit.next().pipe(c, bend(6, [-4, 9, z * 0.7], [-19, 12, z], [-17, -12, z * 1.6], [-30, -26, z * 2]), 4.4, 0.8);
      kit.next().ball(accent, [-2.6, 4.4, 0], [10.8, 10, 11.4]);
    },
  },
  /** Two tanks, and what comes out of them. */
  jetpack: {
    body(b) {
      const { kit, on, trunk, accent } = b;
      kit.next().box(RUBBER, on([-10.4, trunk * 0.6, 0]), [5, trunk * 0.6, 12]);
      for (const s of BOTH) {
        kit.next().bone(accent, on([-15, trunk * 0.34, s * 7.4]), on([-15, trunk * 0.86, s * 7.4]), 5.8, 5.8);
        kit.next().spike(ENAMEL, on([-15, trunk * 0.94, s * 7.4]), on([-15, trunk * 1.26, s * 7.4]), 5.2);
        kit.next().limb(BRASS, on([-15, trunk * 0.02, s * 7.4]), on([-15, trunk * 0.16, s * 7.4]), 5.6, 3);
        kit.next().spike(ENAMEL, on([-17, trunk * 0.5, s * 11]), on([-25, trunk * 0.14, s * 20]), 5, 0.4);
        lit(kit, () => { kit.next().spike(HOT, on([-15, trunk * 0.04, s * 7.4]), on([-18, -trunk * 0.36, s * 7.6]), 3.8); kit.spike(FLAME, on([-15, trunk * 0.04, s * 7.4]), on([-17, -trunk * 0.16, s * 7.5]), 2.6); });
      }
    },
  },
  /** Buttons, a dial, and a hose that goes somewhere. */
  chestPanel: {
    body(b) {
      const { kit, on, trunk, shoulder } = b;
      const x = shoulder * 0.8;
      pack(b, ENAMEL);
      kit.next().box([198, 204, 214], on([x + 1, trunk * 0.56, 0]), [5, trunk * 0.34, shoulder * 1.04]);
      kit.next().box(RUBBER, on([x + 3.6, trunk * 0.62, -2]), [1.4, 4, 5]);
      blink(kit, [[[255, 90, 80], on([x + 4, trunk * 0.64, 3.4])], [[120, 240, 130], on([x + 4, trunk * 0.5, 3.4])], [[255, 206, 80], on([x + 4, trunk * 0.5, -0.6])], [RAY, on([x + 4, trunk * 0.5, -4])]]);
      kit.next().pipe(RUBBER, bend(7, on([x + 2, trunk * 0.46, shoulder * 0.4]), on([x + 9, trunk * 0.2, shoulder * 0.8]), on([2, trunk * 0.12, shoulder * 1.5]), on([-10, trunk * 0.4, shoulder * 0.7])), 1.9, 1.9);
    },
  },
  /** With coils, and a lamp that shows when there is an idea. */
  thinkingCap: {
    covers: 'top',
    head(kit) {
      kit.next().ball(BRASS, [-1, 6, 0], [11.8, 9.4, 11.8]);
      kit.next().limb(shade(BRASS, 0.7), [-0.8, 3.4, 0], [-0.8, 6, 0], 12.6, 12.4);
      kit.next().rod([214, 120, 74], Array.from({ length: 33 }, (_, k): V => { const q = k / 32; const a = q * Math.PI * 6; return [Math.cos(a) * 3.6 - 1, 14 + q * 9, Math.sin(a) * 3.6]; }), 1);
      lit(kit, () => { kit.next().ball(FLAME, [-1, 27, 0], [5, 5.6, 5]); kit.ball([255, 250, 220], [1.6, 29, 1.6], 1.7); });
      for (const s of BOTH) { kit.next().rod(STEEL, [[-1, 8, s * 11], [-1, 15, s * 15], [-1, 19, s * 14]], 1); blink(kit, [[RAY, [-1, 20.6, s * 14], 2.4]]); }
    },
  },
  officerCap: {
    covers: 'top',
    head(kit, { accent, cloth }) {
      const c = shade(cloth, 0.8);
      kit.next().limb(c, [-0.6, 5, 0], [-0.6, 9, 0], 12.2, 12.6);
      kit.next().limb(c, [-0.8, 9, 0], [-2, 14.6, 0], 12.8, 16);
      kit.ball(c, [-2, 14.6, 0], [16, 3, 16]);
      kit.next().limb(accent, [-0.6, 5.4, 0], [-0.6, 8.6, 0], 12.9, 12.9);
      kit.next().ball(RUBBER, [9.6, 5.4, 0], [6.4, 1.6, 9.4]);
      starAt(kit, GOLD, [12.4, 11.4, 0], 4.6);
    },
  },
  epaulettes: { body({ kit, shoulders, on, trunk, shoulder, thick }) { shoulders.forEach((p, i) => { const s = i ? -1 : 1; kit.next().box(GOLD, add(p, [0, 5 * thick, s * 1.4]), [9 * thick, 2.4, 9 * thick]); for (const x of [-3, 0, 3]) kit.next().limb(shade(GOLD, 0.8), add(p, [x, 4 * thick, s * 5.4 * thick]), add(p, [x, 0, s * 6.6 * thick]), 1.2, 0.8); }); for (const [k, c] of [GOLD, RAY, [226, 84, 72] as Rgb].entries()) kit.next().box(c, on([shoulder * 0.84, trunk * 0.74, shoulder * (0.5 - k * 0.17)]), [1.8, 3.4, 2.4]); } },
  /** They go round whoever has them, and nobody holds them. */
  littlePlanets: {
    head(kit) {
      const at = (t: number): V => [Math.cos(t) * 21, 13 + Math.sin(t + 0.7) * 5, Math.sin(t) * 21];
      lit(kit, () => {
        for (const [t, c, r] of [[0.5, [226, 120, 72], 4.4], [2.5, [104, 176, 222], 5.4], [4.3, [150, 206, 120], 3.6]] as [number, Rgb, number][]) kit.next().ball(c, at(t), r);
        const [x, y, z] = at(2.5);
        kit.next().rod([244, 222, 160], loop(14, (t) => [x + Math.cos(t) * 9, y + Math.sin(t) * 2.6, z + Math.sin(t) * 8]), 0.9);
        kit.next().rod([190, 236, 250], loop(24, at), 0.4);
      });
    },
  },
  antennae: { head(kit, { accent }) { for (const s of BOTH) { kit.next().pipe(shade(accent, 0.7), [[1, 9, s * 4], [2, 17, s * 7], [6, 24, s * 9]], 1.2, 0.9); kit.next().ball(accent, [6.6, 26, s * 9], 3.2); } } },
  /** One half of the face is not theirs. */
  slippingFace: {
    head(kit, { hurt }) {
      const goo: Rgb = [128, 84, 190];
      kit.next().ball(goo, [0, 1, 5.4], [12, 13, 8.4]);
      kit.next().ball(goo, [-2, 10, 5], [9, 7, 8]);
      for (const [x, z, long] of [[8, 5, 13], [4, 11, 17], [-3, 13, 12]] as const) { kit.next().limb(goo, [x, -5, z], [x + 0.6, -5 - long, z], 3, 1.6); kit.ball(goo, [x + 0.6, -5 - long, z], 2.3); }
      for (const [x, y, r] of [[-1, 15, 2.6], [-7, 12, 2]] as const) { kit.next().pipe(goo, [[x, y, 7], [x + 1, y + 7, 9]], 1.8, 1.2); kit.ball(shade(goo, 1.4), [x + 1, y + 8, 9.4], r); }
      lit(kit, () => { if (hurt) return kit.next().box(DARK, [11.6, 3, 6], [1.4, 1.6, 7]); kit.next().ball([240, 246, 160], [9.4, 3, 6], [4, 5, 5]); kit.ball(DARK, [13, 3, 6], [1, 4, 1.4]); });
    },
  },
  /** Points of light on a band. */
  starCrown: { covers: 'top', head(kit) { kit.next().limb(GOLD, [-0.6, 4.6, 0], [-0.6, 9, 0], 12.4, 12.6); for (const t of [0, 1.05, -1.05, 2.1, -2.1, Math.PI]) { const p: V = [Math.cos(t) * 12 - 0.6, 9, Math.sin(t) * 12]; kit.next().spike(GOLD, p, add(p, [Math.cos(t) * 3, t ? 11 : 16, Math.sin(t) * 3]), 3.6, 0.6); blink(kit, [[RAY, add(p, [Math.cos(t) * 3, t ? 12 : 17, Math.sin(t) * 3]), 2]]); } kit.next().ball([224, 62, 84], [12.4, 6.6, 0], [2, 3, 3]); } },
  /** Out of the bones: what they were lost in. */
  starryShroud: {
    body({ kit, on, trunk, shoulder }) {
      const deep: Rgb = [44, 46, 92];
      // Its hem lies on the ground when they kneel.
      const at = (t: number, y: number, r: number): V => { const [px, py, pz] = on([Math.cos(t) * shoulder * r * 0.82 - (1 - y) * 4, trunk * y, Math.sin(t) * shoulder * r]); return [px, Math.max(1.5, py), pz]; };
      const rows = [[1.08, 0.62], [0.9, 1.24], [0.4, 1.4], [-0.3, 1.62], [-0.9, 1.9]].map(([y, r], i) => Array.from({ length: 17 }, (_, n) => at(0.9 + (n / 16) * (Math.PI * 2 - 1.8), y! - (i === 4 && n % 2 ? 0.2 : 0), r!)));
      kit.next().sheet(deep, rows);
      lit(kit, () => { for (const [n, r] of [[2, 1.4], [5, 1], [8, 1.7], [11, 1], [14, 1.4]] as const) for (const row of [1, 2, 3]) kit.next().ball(row % 2 ? [255, 255, 255] : [250, 226, 150], add(rows[row]![n]!, [0, row * 2 - 4, 0]), r); });
      kit.next().ball(BONE, on([shoulder * 0.8, trunk * 0.98, 0]), [2, 3, 3]);
    },
  },
  /** Light, in cells, before the arm. */
  energyShield: {
    shield(kit, hand, towards, accent) {
      const out = unit(towards);
      const v = cross([0, 1, 0], out);
      const u = cross(out, v);
      const c = add(hand, out, 6);
      const at = (t: number, r: number, off = 0): V => add(add(add(c, u, Math.cos(t) * r), v, Math.sin(t) * r), out, off);
      kit.next().limb(ENAMEL, add(hand, out, 1), add(hand, out, 5), 6, 5);
      kit.next().limb(accent, add(hand, out, 4.4), add(hand, out, 6), 3.4, 3.4);
      kit.kept(() => {
        kit.next().plate([126, 214, 236], Array.from({ length: 6 }, (_, k): [number, number] => [Math.sin((k * Math.PI) / 3) * 19, Math.cos((k * Math.PI) / 3) * 19]), c, u, v, 0.9);
        kit.next().rod([226, 252, 255], Array.from({ length: 7 }, (_, k) => at((k * Math.PI) / 3, 19)), 1.4);
        kit.next().rod([226, 252, 255], Array.from({ length: 7 }, (_, k) => at((k * Math.PI) / 3, 8.6, 1)), 0.7);
        for (let k = 0; k < 6; k++) kit.next().rod([226, 252, 255], [at((k * Math.PI) / 3, 8.6, 1), at((k * Math.PI) / 3, 19, 0.6)], 0.6);
      });
    },
  },
  /** Bent back over the shoulder: a claw to hold what is hot. */
  serviceArm: {
    body({ kit, on, trunk }) {
      const [a, b, c] = [on([-10, trunk * 0.9, -7]), on([-19, trunk * 1.72, -13]), on([7, trunk * 2.06, -17])];
      kit.next().box(RUBBER, on([-11, trunk * 0.66, 0]), [8, trunk * 0.56, 17]);
      kit.next().bone(ENAMEL, a, b, 2.6, 2.2); kit.next().bone(ENAMEL, b, c, 2.2, 1.9); kit.next().ball(BRASS, b, 3.6); kit.next().ball(BRASS, c, 3);
      for (const s of BOTH) kit.next().rod(STEEL, [c, add(c, [5, 3 * s, s * 2]), add(c, [11, 1.4 * s, s])], 1.4);
      lit(kit, () => { kit.next().ball(HOT, add(between(c, add(c, [11, 0, 0]), 1), [3, 0, 0]), 2.6); });
    },
  },
} satisfies Record<string, Extra>;
