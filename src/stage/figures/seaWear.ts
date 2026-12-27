/** What the people of the sea have on them beside their clothes (Crit and Run's Buccaneering), each by its own name (extras.ts). */
import type { Rgb } from '../looks.js';
import { BONE, DARK, GOLD, shade, STEEL } from '../people.js';
import { BOTH } from './head.js';
import { add, bend, cross, unit, type Kit, type V } from './kit.js';
import { ROPE } from './moreArms.js';
import type { Dressed, Extra } from './extras.js';

const FELT: Rgb = [52, 44, 50];
const LEATHER: Rgb = [104, 68, 42];
const WHITE: Rgb = [240, 234, 220];
const BRASS: Rgb = [196, 150, 76];
const WEED: Rgb = [70, 116, 78];
const SQUID: Rgb = [156, 88, 122];
const lap = (n: number, each: (cos: number, sin: number, k: number) => void) => { for (let k = 0; k < n; k++) { const t = (k / n) * Math.PI * 2; each(Math.cos(t), Math.sin(t), k); } };
/** A brim that is turned up, `up` high at each angle. */
const brim = (kit: Kit, c: Rgb, trim: Rgb, at: (t: number) => [r: number, up: number]) => {
  const ring = (q: number) => Array.from({ length: 31 }, (_, n): V => { const t = (n / 30) * Math.PI * 2; const [r, up] = at(t); const to = 11.4 + (r - 11.4) * q; return [Math.cos(t) * to - 0.4, 5 + up * q * q, Math.sin(t) * to]; });
  kit.next().sheet(c, [ring(0), ring(0.5), ring(0.8), ring(1)]);
  kit.next().rod(trim, ring(1), 1);
};
/** Three corners: one before, two behind. */
export function tricornHat(kit: Kit, felt: Rgb, trim: Rgb, wide = 1) {
  brim(kit, felt, trim, (t) => { const corner = Math.max(0, Math.cos(t * 3)) ** 1.5; return [(13.4 + corner * 8.4) * wide, 12.6 - corner * 8.6]; });
  kit.next().limb(shade(felt, 1.12), [-0.4, 5, 0], [-0.4, 13, 0], 11.8, 10);
  kit.ball(shade(felt, 1.12), [-0.4, 13, 0], [9.8, 5, 9.8]);
}
/** A string of weed: down from a place, blown a little. */
export const weed = (kit: Kit, from: V, long: number, side: number, c: Rgb = WEED) => { const on: V[] = [from, add(from, [1.4, -long * 0.34, side * 1.6]), add(from, [-0.6, -long * 0.68, side * 0.6]), add(from, [1, -long, side * 2.4])]; kit.next(); for (let i = 1; i < 4; i++) kit.limb(c, on[i - 1]!, on[i]!, 2.2 - i * 0.3, 1.9 - i * 0.3); kit.ball(shade(c, 1.24), add(from, [1.4, -long * 0.4, side * 1.6]), [1.6, 2.6, 2.4]); };
export const barnacle = (kit: Kit, at: V, out: V, r = 2.6) => { kit.next().limb([206, 198, 180], at, add(at, out, r * 1.3), r, r * 0.6); kit.limb([84, 74, 72], add(at, out, r * 1.3), add(at, out, r * 1.36), r * 0.4, r * 0.4); };
const necklace = ({ kit, on, trunk, shoulder }: Dressed, c: Rgb, low: number, r: number, n = 9) => { kit.next(); for (let k = 0; k < n; k++) { const q = (k / (n - 1)) * 2 - 1; kit.ball(c, on([shoulder * (0.86 - q * q * 0.32), trunk * (0.98 - (1 - q * q) * low), q * shoulder * 0.62]), r); } };

export const SEA_EXTRAS = {
  tricorn: { covers: 'top', head: (kit, { accent }) => tricornHat(kit, FELT, accent) },
  /** Of a captain: wider, with gold and a plume. */
  plumedTricorn: {
    covers: 'top',
    head(kit, { accent }) {
      tricornHat(kit, shade(FELT, 0.9), GOLD, 1.14);
      for (const [k, c] of [[0, accent], [1, WHITE]] as const) kit.next().pipe(c, bend(6, [-2, 13, 11 - k * 3], [-6, 27 - k * 3, 12], [-20, 30 - k * 4, 10], [-28 + k * 4, 16, 8]), 3.2, 1.2);
      kit.next().ball(BONE, [12.4, 12.6, 0], [2, 3.8, 3.6]);
      for (const s of BOTH) kit.ball(DARK, [14.2, 13, s * 1.5], 0.9);
    },
  },
  /** Flat, its two points left and right, a cockade before. */
  bicorne: {
    covers: 'top',
    head(kit, { accent }) {
      const felt: Rgb = [40, 46, 72];
      for (const x of BOTH) kit.next().sheet(x > 0 ? felt : shade(felt, 0.8), [0, 0.5, 1].map((q) => Array.from({ length: 13 }, (_, n): V => { const z = (n / 12) * 2 - 1; return [x * (11 - q * 7) * Math.sqrt(1 - z * z * 0.8) - 0.4, 4.6 + q * (17 - z * z * 13), z * (12 + q * 10)]; })));
      kit.next().rod(WHITE, Array.from({ length: 13 }, (_, n): V => { const z = (n / 12) * 2 - 1; return [4.4 * Math.sqrt(1 - z * z * 0.8), 22 - z * z * 13, z * 22]; }), 1.1);
      kit.next().ball(accent, [10.4, 13, 6], [1.8, 4, 4]);
      kit.ball(GOLD, [12, 13, 6], 1.5);
    },
  },
  /** Drawn over the ears. */
  knitCap: {
    covers: 'top',
    head(kit, { accent }) {
      kit.next().ball(accent, [-1, 5, 0], [11.8, 11.4, 11.6]);
      kit.next().limb(shade(accent, 0.74), [-0.6, 2.8, 0], [-0.6, 7, 0], 12.8, 12.4);
      kit.next();
      lap(16, (c, s) => kit.limb(shade(accent, 0.6), [c * 12.6 - 0.6, 3.4, s * 12.6], [c * 12.4 - 0.6, 6.4, s * 12.4], 0.6, 0.6));
      kit.next().ball(WHITE, [-3, 17.4, 0], 3.6);
    },
  },
  eyePatch: { head(kit) { kit.next().ball(DARK, [10.6, 1.4, 4.4], [1.8, 3.6, 3.6]); kit.next().rod(DARK, Array.from({ length: 13 }, (_, n): V => { const t = (n / 12) * Math.PI * 2; return [Math.cos(t) * 11.4 - 0.2, 3.4 + Math.sin(t + 0.5) * 3.2, Math.sin(t) * 11]; }), 0.8); } },
  goldEarring: { head(kit) { for (const s of BOTH) kit.next().rod(GOLD, Array.from({ length: 9 }, (_, n): V => { const t = (n / 8) * Math.PI * 2; return [Math.cos(t) * 2.4, -5.4 + Math.sin(t) * 2.4, s * 11.2]; }), 0.8); } },
  /** Of brass, in the free hand. */
  spyglass: {
    body({ kit, hands: [, hand] }) {
      const way: V = [0.86, 0.5, 0];
      for (const [a, b, r] of [[-7, 3, 3.2], [3, 11, 2.7], [11, 18, 2.2]] as const) { kit.next().limb(r > 3 ? LEATHER : BRASS, add(hand, way, a), add(hand, way, b), r, r); kit.next().limb(GOLD, add(hand, way, b - 1), add(hand, way, b), r * 1.24, r * 1.24); }
      kit.kept(() => kit.next().ball([150, 212, 230], add(hand, way, -7.4), 2.6));
    },
  },
  /** Shells and coral standing on the brow. */
  shellCrown: {
    head(kit) {
      kit.next().limb([214, 178, 150], [-0.4, 7, 0], [-0.4, 9.6, 0], 12, 11.6);
      for (const [t, c, h] of [[0, [246, 214, 200], 11], [0.62, [226, 104, 92], 9], [-0.62, [226, 104, 92], 9], [1.3, [246, 214, 200], 8], [-1.3, [246, 214, 200], 8], [2.2, [226, 104, 92], 7], [-2.2, [226, 104, 92], 7]] as [number, Rgb, number][]) {
        const p: V = [Math.cos(t) * 11.4, 9, Math.sin(t) * 11.4];
        if (c[1] > 200) { kit.next(); for (const o of [-0.5, 0, 0.5]) kit.spike(c, p, add(p, [Math.cos(t) * 3 - Math.sin(t) * o * 9, h, Math.sin(t) * 3 + Math.cos(t) * o * 9]), 2.6); }
        else { kit.next().rod(c, [p, add(p, [0, h * 0.6, 0]), add(p, [Math.cos(t) * 3, h, Math.sin(t) * 3 + 2])], 1.3); kit.rod(c, [add(p, [0, h * 0.5, 0]), add(p, [1, h, -3])], 1.1); }
      }
    },
  },
  /** A net round the shoulders, with what stayed in it. */
  netShawl: {
    body({ kit, on, trunk, shoulder }) {
      const at = (t: number, y: number): V => on([Math.cos(t) * shoulder * (1.36 - y * 0.62) * 0.86, trunk * y, Math.sin(t) * shoulder * (1.72 - y * 0.62)]);
      kit.next();
      for (let n = 0; n < 11; n++) { const t = 0.5 + (n / 10) * (Math.PI * 2 - 1); for (const s of BOTH) kit.rod(ROPE, [at(t, 1.06), at(t + s * 0.16, 0.84), at(t + s * 0.3, 0.62)], 0.8); }
      for (const y of [1.06, 0.62]) kit.next().rod(ROPE, Array.from({ length: 21 }, (_, n) => at(0.4 + (n / 20) * (Math.PI * 2 - 0.8), y)), 1.2);
      for (const [t, c] of [[0.8, [232, 150, 84]], [2, [110, 160, 190]], [4.4, [226, 104, 92]], [5.6, [238, 224, 200]]] as [number, Rgb][]) kit.next().ball(c, at(t, 0.64), [2.8, 2.8, 2.8]);
    },
  },
  /** A squid over the face: its arms hang where a beard would. */
  squidMask: {
    head(kit, { hurt }) {
      kit.next().ball(SQUID, [3, 2, 0], [10.2, 10.6, 10.8]);
      kit.spike(SQUID, [1, 9, 0], [-4, 27, 0], 9);
      for (const s of BOTH) kit.next().spike(shade(SQUID, 0.76), [-2, 19, s * 2], [-5, 17, s * 12], 5, 0.5);
      if (!hurt) kit.kept(() => { for (const s of BOTH) { kit.next().ball([250, 226, 120], [11.4, 2.6, s * 4.8], [2, 3.2, 3]); kit.ball(DARK, [13, 2.6, s * 4.8], [0.8, 2.4, 0.9]); } });
      for (const z of [-7, -3.6, 0, 3.6, 7]) kit.next().pipe(shade(SQUID, z % 7 ? 1.18 : 0.9), [[11, -4, z], [13.6, -10, z * 1.2], [11, -16, z * 1.1], [14, -21 + Math.abs(z) * 0.5, z * 1.5]], 2.3, 0.9);
    },
  },
  /** White, crossed on the chest, with a plate. */
  crossBelts: { body({ kit, on, trunk, shoulder }) { for (const s of BOTH) for (const x of BOTH) kit.next().rod(WHITE, Array.from({ length: 7 }, (_, k): V => { const q = k / 6; return on([x * Math.sin(0.35 + q * 2.4) * shoulder * 0.86, trunk * (0.98 - q * 0.8), s * shoulder * (0.62 - q * 1.24)]); }), 1.9); kit.next().ball(GOLD, on([shoulder * 0.94, trunk * 0.57, 0]), [1.6, 3.2, 3]); } },
  /** Two crossed belts of leather, a pistol in each. */
  pistolBelts: {
    body({ kit, on, trunk, shoulder }) {
      for (const s of BOTH) {
        const along = (q: number): V => on([Math.sin(0.35 + q * 2.4) * shoulder * 0.88 + 0.8, trunk * (0.98 - q * 0.8), s * shoulder * (0.62 - q * 1.24)]);
        kit.next().rod(LEATHER, Array.from({ length: 7 }, (_, k) => along(k / 6)), 2);
        const p = add(along(0.74), [3, 0, 0]);
        kit.next().limb(STEEL, add(p, [0, -5, 0]), add(p, [0, 3, 0]), 1.3, 1.5); kit.next().pipe([118, 72, 40], [add(p, [0, 2, 0]), add(p, [0, 6, 0]), add(p, [0.6, 9, s * -4])], 1.7, 2.2);
      }
    },
  },
  divingHelmet: {
    covers: 'all',
    head(kit, { hurt }) {
      kit.next().ball(BRASS, [0, 1, 0], [15.4, 15.6, 15.2]);
      kit.next().limb(shade(BRASS, 0.8), [0, -15, 0], [0, -10, 0], 15.4, 13.6);
      kit.next(); lap(8, (c, s) => kit.ball(GOLD, [c * 14.8, -13, s * 14.8], 1.5));
      const window = (at: V, out: V, r: number) => { kit.next().limb(shade(BRASS, 1.3), at, add(at, out, 3), r, r * 0.94); kit.kept(() => kit.next().limb(hurt ? [70, 90, 104] : [146, 208, 222], add(at, out, 2.6), add(at, out, 3.4), r * 0.72, r * 0.72)); };
      window([13, 1.6, 0], [1, 0, 0], 8);
      for (const s of BOTH) window([1, 1.6, s * 13], [0, 0, s], 5.4);
      kit.next(); for (const z of [-3, 3]) kit.limb(shade(BRASS, 1.1), [16.4, -4.6, z], [16.4, 7.8, z], 0.8, 0.8);
      kit.next().limb(shade(BRASS, 0.8), [-2, 15, 0], [-2, 20, 0], 3, 2.4);
      kit.next().pipe([70, 62, 60], bend(7, [-12, 8, 0], [-24, 14, 0], [-27, -4, 4], [-20, -24, 6]), 2.6, 2.6);
    },
  },
  /** Before the chest and on the back; and shoes. */
  leadPlates: { body({ kit, on, trunk, shoulder }) { for (const x of BOTH) { kit.next().box([112, 116, 128], on([x * shoulder * 0.98, trunk * 0.62, 0]), [4, trunk * 0.44, shoulder * 1.1]); kit.next().rod(LEATHER, [on([x * shoulder * 0.86, trunk * 0.84, -shoulder * 0.5]), on([x * shoulder * 0.3, trunk * 1.04, -shoulder * 0.6])], 1.3); } kit.next(); for (const [y, z] of [[0.78, 1], [0.78, -1], [0.46, 1], [0.46, -1]] as const) kit.ball(STEEL, on([shoulder * 1.16, trunk * y, z * shoulder * 0.4]), 1.4); } },
  goldChains: { body(b) { necklace(b, GOLD, 0.24, 1.7); necklace(b, shade(GOLD, 0.82), 0.46, 1.5, 13); b.kit.next().ball([206, 52, 58], b.on([b.shoulder * 0.96, b.trunk * 0.5, 0]), [2, 3.2, 3.2]); } },
  /** On the left shoulder: it knows too much. */
  parrot: {
    body({ kit, shoulders: [, p] }) {
      const [red, blue, yellow]: [Rgb, Rgb, Rgb] = [[214, 58, 50], [58, 118, 196], [246, 200, 74]];
      const c = add(p, [0, 14, -1]);
      kit.kept(() => {
        kit.next().ball(red, c, [5, 7.4, 4.8]);
        kit.next().ball(red, add(c, [2.4, 9, 0]), [4.6, 4.6, 4.4]);
        kit.next().ball(WHITE, add(c, [4.4, 9.4, 0]), [3, 2.8, 4.7]);
        for (const s of BOTH) { kit.ball(DARK, add(c, [5.6, 10, s * 3.6]), 0.9); kit.next().ball(s > 0 ? blue : shade(blue, 0.8), add(c, [-1.4, 0, s * 4]), [4.6, 7, 1.8]); kit.next().ball(yellow, add(c, [-0.6, 4, s * 4.6]), [3, 2, 1.4]); }
        kit.next().spike([54, 48, 50], add(c, [6, 9, 0]), add(c, [9.4, 4.4, 0]), 2.6);
        for (const s of [-1, 0, 1]) kit.next().spike(s ? blue : red, add(c, [-2.6, -5, s]), add(c, [-10, -20, s * 2.4]), 2.2, 0.6);
      });
    },
  },
  seaweedBeard: { head(kit) { kit.next().ball(shade(WEED, 0.8), [6, -9, 0], [6, 4.4, 8]); for (const [x, z, long] of [[10, 0, 24], [9.6, 4, 19], [9.6, -4, 20], [7, 8, 15], [7, -8, 16], [10.6, 2, 15], [10.6, -2, 13]] as const) weed(kit, [x, -7, z], long, Math.sign(z), z % 4 ? WEED : shade(WEED, 1.2)); } },
  ropeCoil: { body(b) { const { kit, on, trunk, shoulder } = b; for (const w of [0, 1, 2]) kit.next().rod(w % 2 ? shade(ROPE, 0.84) : ROPE, Array.from({ length: 17 }, (_, k): V => { const t = (k / 16) * Math.PI * 2; return on([Math.sin(t) * shoulder * 0.84, trunk * (0.56 + Math.cos(t) * 0.42) - w * 2.4, shoulder * Math.cos(t) * 0.72 + w]); }), 1.5); } },
  /** What a storm caller has with them: a cloud no larger than a hat, and it is cross. */
  littleCloud: {
    head(kit) {
      const at: V = [-4, 30, 0];
      kit.kept(() => {
        kit.next();
        for (const [x, y, z, r] of [[0, 0, 0, 7], [-7, -1, 3, 5.6], [7, -1, -2, 5.6], [2, -1, 8, 5], [-2, -1, -8, 5.4]] as const) kit.ball([128, 138, 160], add(at, [x, y, z]), [r, r * 0.72, r]);
        const bolt: Rgb = [255, 232, 110];
        kit.next().rod(bolt, [add(at, [7, -4, -5]), add(at, [10, -9, -6]), add(at, [7, -10, -7]), add(at, [10, -16, -8])], 1);
      });
    },
  },
  toolBelt: {
    body({ kit, on, trunk, shoulder, thick }) {
      kit.next().limb(LEATHER, on([0, trunk * 0.06, 0]), on([0, trunk * 0.2, 0]), shoulder * 0.94, shoulder * 0.92, 0.8);
      for (const z of [-0.62, 0.05]) kit.next().box(shade(LEATHER, 1.3), on([shoulder * 0.84, -1, z * shoulder]), [4, 9, 7 * thick]);
      kit.next().limb([122, 82, 48], on([shoulder * 0.86, -4, shoulder * 0.62]), on([shoulder * 0.86, 9, shoulder * 0.62]), 1.3, 1.3); kit.next().limb(STEEL, on([shoulder * 0.86, 9, shoulder * 0.34]), on([shoulder * 0.86, 9, shoulder * 0.94]), 2.4, 2.4);
      for (const z of [-0.8, -0.5]) kit.next().limb(STEEL, on([shoulder * 0.86, 3, z * shoulder]), on([shoulder * 0.9, 10, z * shoulder]), 1, 1.4);
    },
  },
  /** Of a surgeon at sea: white once. */
  stainedApron: {
    body({ kit, on, trunk, shoulder }) {
      const rows = [0.86, 0.5, 0.1, -0.5].map((y, i) => [-1, -0.5, 0, 0.5, 1].map((z): V => on([shoulder * (0.98 - z * z * 0.3) + (i === 3 ? 2 : 0), trunk * y, z * shoulder * (i ? 0.86 : 0.5)])));
      kit.next().sheet([232, 228, 214], rows);
      for (const [y, z, r] of [[0.6, 3, 3.4], [0.24, -4, 4.4], [-0.1, 4, 3]] as const) kit.next().ball([158, 54, 50], on([shoulder * 0.98, trunk * y, z]), [1.2, r, r * 0.8]);
    },
  },
  /** The wheel of a ship, on the arm. */
  shipWheel: {
    shield(kit, hand, towards, accent) {
      const out = unit(towards);
      const wood: Rgb = [138, 90, 50];
      const v = cross([0, 1, 0], out);
      const u = cross(out, v);
      const c = add(hand, out, 4);
      const at = (t: number, r: number, off = 0): V => add(add(add(c, u, Math.cos(t) * r), v, Math.sin(t) * r), out, off);
      const ring = (r: number, thick: number, col: Rgb, off = 0) => kit.next().rod(col, Array.from({ length: 21 }, (_, n) => at((n / 20) * Math.PI * 2, r, off)), thick);
      // Boards behind it, or it would stop nothing.
      kit.next().limb(shade(wood, 0.72), at(0, 0, -1.4), at(0, 0, 0.4), 12.4, 12.4);
      ring(13, 2.4, wood); ring(13, 1, accent, 2.2);
      for (let k = 0; k < 8; k++) { const t = (k / 8) * Math.PI * 2; kit.next().limb(shade(wood, 1.24), at(t, 3, 1), at(t, 19, 0.6), 1.3, 1.3); kit.ball(shade(wood, 1.24), at(t, 18.4, 0.6), 1.9); }
      kit.next().limb(GOLD, at(0, 0, -0.4), at(0, 0, 3.4), 4.6, 3.6);
    },
  },
} satisfies Record<string, Extra>;
