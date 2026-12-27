/** What people have on them in a small town full of legends, beside their clothes (Crit and Run's Folclore), each by its own name (extras.ts). */
import type { Rgb } from '../looks.js';
import { DARK, GOLD, shade, STEEL } from '../people.js';
import { BOTH } from './head.js';
import { add, bend, between, cross, unit, type Kit, type V } from './kit.js';
import type { Dressed, Extra } from './extras.js';
import { starAt } from './spaceWear.js';

const [STRAW, HIDE, TIN]: [Rgb, Rgb, Rgb] = [[226, 190, 108], [150, 96, 56], [176, 184, 192]];
const [WHITE, POT, WOOD]: [Rgb, Rgb, Rgb] = [[244, 238, 224], [74, 76, 86], [146, 98, 58]];
const [LEAF, RED, YELLOW, BLUE, GREEN]: [Rgb, Rgb, Rgb, Rgb, Rgb] = [[88, 146, 70], [214, 62, 52], [248, 204, 70], [56, 118, 196], [64, 160, 92]];
const [HOT, FLAME]: [Rgb, Rgb] = [[255, 146, 50], [255, 228, 120]];
const loop = (n: number, at: (t: number) => V) => Array.from({ length: n + 1 }, (_, k) => at((k / n) * Math.PI * 2));
/** Round the head, so far out and so high. */
const ring = (r: number, y: number, n = 20) => loop(n, (t) => [Math.cos(t) * r - 0.5, y, Math.sin(t) * r]);
/** Of straw: a wide brim with its ends loose, and a crown with a band. */
const straw = (kit: Kit, band: Rgb, brim: number) => {
  kit.next().sheet(STRAW, [ring(10.6, 6.4), ring(brim * 0.76, 6), ring(brim, 3.6)]);
  for (let k = 0; k < 18; k++) { const t = (k / 18) * Math.PI * 2 + (k % 3) * 0.07; const p: V = [Math.cos(t) * brim * 0.96 - 0.5, 4, Math.sin(t) * brim * 0.96]; kit.next().spike(shade(STRAW, k % 2 ? 1.2 : 0.84), p, add(p, [Math.cos(t) * 4.4, -1.6, Math.sin(t) * 4.4]), 1.2); }
  kit.next().limb(STRAW, [-0.4, 6, 0], [-0.8, 15, 0], 11.8, 9); kit.ball(STRAW, [-0.8, 15, 0], [9, 3, 9]);
  kit.next().rod(shade(STRAW, 0.8), ring(10.6, 11.6), 0.8);
  kit.next().limb(band, [-0.4, 6.4, 0], [-0.5, 9.4, 0], 12.2, 11.7);
};
const flower = (kit: Kit, c: Rgb, p: V, r: number) => { kit.next(); for (let k = 0; k < 5; k++) { const a = k * 1.257; kit.ball(c, add(p, [0, Math.cos(a) * r, Math.sin(a) * r]), r * 0.74); } kit.next().ball(YELLOW, add(p, [r * 0.4, 0, 0]), r * 0.66); };
const flame = (kit: Kit, p: V, r: number) => kit.kept(() => { kit.next().spike(HOT, p, add(p, [-r * 0.5, r * 3, r * 0.3]), r); kit.next().spike(FLAME, add(p, [r * 0.3, 0, 0]), add(p, [0, r * 1.9, 0]), r * 0.6); });
/** Over the back of an arm of the chest, from side to side. */
const chest = ({ on, trunk, shoulder }: Dressed, y: number, q: number, out = 0): V => on([shoulder * (0.86 - q * q * 0.3) + out, trunk * y, q * shoulder * 0.9]);
/** A pot's lid with its knob, looking out. */
const lid = (kit: Kit, p: V, out: V, r: number, c = POT) => { const o = unit(out); kit.next().limb(c, p, add(p, o, 1.8), r, r * 0.9); kit.next().limb(shade(c, 1.4), add(p, o, 1.6), add(p, o, 2.4), r * 0.66, r * 0.6); kit.next().ball(shade(c, 0.6), add(p, o, 3.6), 1.9); };

export const TALE_EXTRAS = {
  /** Of who rides after cows through thorns. */
  leatherHat: {
    covers: 'top',
    head(kit) {
      kit.next().sheet(shade(HIDE, 0.84), [ring(10.8, 6), ring(15, 5.4), ring(17.4, 9)]);
      kit.next().ball(HIDE, [-0.6, 6.4, 0], [11.8, 9.6, 11.8]);
      kit.next().rod(shade(HIDE, 1.5), ring(17.4, 9), 0.9);
      starAt(kit, shade(HIDE, 1.7), [11, 10, 0], 3.6, 1.2);
      for (const s of BOTH) kit.next().rod(shade(HIDE, 0.6), [[1, 4, s * 11.4], [3, -6, s * 10.6], [6, -13.4, s * 2]], 0.9);
    },
  },
  strawHat: { covers: 'top', head: (kit, { accent }) => straw(kit, accent, 20) },
  /** For the big dance: ribbons, and a flower. */
  ribbonHat: {
    covers: 'top',
    head(kit, { accent }) {
      straw(kit, accent, 17);
      for (const [k, c] of [RED, YELLOW, BLUE, GREEN, WHITE].entries()) { const z = (k - 2) * 4.6; kit.next().pipe(c, bend(6, [-10, 7, z * 0.8], [-18, 4, z], [-15, -10, z * 1.2], [-21, -20 + Math.abs(z), z * 1.5]), 1.9, 1.5); }
      flower(kit, RED, [7, 11, 9], 3);
    },
  },
  panama: {
    covers: 'top',
    head(kit) {
      kit.next().sheet(WHITE, [ring(10.6, 6), ring(15, 5.4), ring(18.4, 4)]);
      kit.next().limb(WHITE, [-0.4, 5.6, 0], [-0.9, 15.6, 0], 11.8, 9.8); for (const s of BOTH) kit.ball(WHITE, [-0.8, 15.6, s * 4.4], [9, 3, 4.6]);
      kit.next().limb([44, 40, 48], [-0.4, 6, 0], [-0.5, 9.2, 0], 12.2, 11.7);
    },
  },
  /** A pot upside down, its handle behind; what looks out of it is not friendly. */
  potHelmet: {
    covers: 'all',
    head(kit, { hurt, accent }) {
      kit.next().limb(POT, [-0.6, 1, 0], [-0.6, 15.4, 0], 12.6, 12.2); kit.next().limb(shade(POT, 1.5), [-0.6, 0.4, 0], [-0.6, 3, 0], 13.4, 13.4);
      for (const s of BOTH) kit.next().rod(shade(POT, 0.7), [[-3, 10, s * 12], [-3, 11, s * 17], [2, 11, s * 17], [2, 10, s * 12]], 1.4);
      // A colander before the face.
      kit.next().ball(TIN, [2.6, -5, 0], [9.4, 7, 9.6]);
      for (const [y, z] of [[-4, 4], [-4, 0], [-4, -4], [-7.4, 2], [-7.4, -2]] as const) kit.next().ball(DARK, [11.4 - Math.abs(z) * 0.16, y, z], 1);
      kit.kept(() => { for (const s of BOTH) kit.next().box(hurt ? [120, 92, 70] : [255, 214, 90], [11.6, 0.6, s * 4.4], [2, hurt ? 1 : 2.2, 4]); });
      // A brush for a plume.
      kit.next().limb(WOOD, [-6, 15, 0], [6, 17, 0], 1.9, 1.9); for (let k = 0; k < 6; k++) kit.next().spike(k % 2 ? accent : shade(accent, 1.24), [-6 + k * 2.4, 15.6, 0], [-9 + k * 2.4, 26 - Math.abs(k - 2), 0], 2.6);
    },
  },
  /** The lid of a barrel and a pan on the back: everything in the kitchen that stops something. */
  potSuit: {
    body(b) {
      const { kit, on, trunk, shoulder, shoulders, elbows, thick } = b;
      kit.next().limb(POT, on([0, trunk * 0.04, 0]), on([0, trunk * 0.9, 0]), shoulder * 0.96, shoulder * 1.08, 0.84);
      kit.next().limb(shade(POT, 1.5), on([0, trunk * 0.86, 0]), on([0, trunk * 0.93, 0]), shoulder * 1.12, shoulder * 1.12, 0.84);
      lid(kit, chest(b, 0.56, 0, 1), add(on([10, 0, 0]), on([0, 0, 0]), -1), shoulder * 0.62, shade(POT, 1.2));
      for (const [i, s] of [[0, 1], [1, -1]] as const) { lid(kit, add(shoulders[i], [0, 2, s * 3]), [0, 1, s * 0.8], 7.6 * thick); kit.next().limb(TIN, between(shoulders[i], elbows[i], 0.46), elbows[i], 6 * thick, 5.8 * thick); }
      // Spoons on the belt.
      for (const [q, h] of [[-0.6, 9], [-0.24, 11], [0.3, 10], [0.64, 8]] as const) { const p = chest(b, 0.06, q, 1.6); kit.next().rod(STEEL, [p, add(p, [0.6, -h, 0])], 0.8); kit.next().ball(STEEL, add(p, [0.6, -h, 0]), [1.2, 2.6, 2]); }
    },
  },
  /** Two sheets of a roof, tied with string. */
  tinVest: {
    body(b) {
      const { kit, on, trunk, shoulder } = b;
      for (const [s, c] of [[1, TIN], [-1, shade(TIN, 0.86)]] as const) {
        const at = (y: number, q: number, out: number): V => on([s * (shoulder * (0.88 - q * q * 0.24) + out), trunk * y, q * shoulder * 0.92]);
        kit.next().sheet(c, [0.94, 0.5, 0.04].map((y) => Array.from({ length: 13 }, (_, n) => at(y, n / 6 - 1, n % 2 ? 1.7 : 0.4))));
        if (s > 0) for (const [y, q] of [[0.86, -0.8], [0.86, 0.8], [0.14, -0.8], [0.14, 0.8]] as const) kit.next().ball(shade(TIN, 0.5), at(y, q, 2), 1.1);
      }
      kit.next().ball([186, 106, 66], chest(b, 0.3, 0.3, 1.8), [0.8, 3, 2.6]);
      for (const s of BOTH) kit.next().rod([206, 176, 120], [on([shoulder * 0.7, trunk * 0.94, s * shoulder * 0.56]), on([0, trunk * 1.06, s * shoulder * 0.6]), on([-shoulder * 0.7, trunk * 0.94, s * shoulder * 0.56])], 1.3);
    },
  },
  /** What was for the wash is for the fight now. */
  washboard: {
    shield(kit, hand, towards, accent) {
      const out = unit(towards);
      const v = cross([0, 1, 0], out);
      const u = cross(out, v);
      const c = add(hand, out, 5);
      const at = (y: number, z: number, off = 0): V => add(add(add(c, u, y), v, z), out, off);
      for (const s of BOTH) kit.next().limb(WOOD, at(-24, s * 10), at(20, s * 10), 1.9, 1.9);
      for (const y of [18, -13]) kit.next().limb(WOOD, at(y, -10), at(y, 10), 2.4, 2.4);
      kit.next().plate(accent, [[-9.4, 11], [9.4, 11], [9.4, 18], [-9.4, 18]], c, u, v, 1.8);
      kit.next().sheet(TIN, Array.from({ length: 13 }, (_, n) => [-9.4, 0, 9.4].map((z) => at(10 - n * 1.9, z, n % 2 ? 2 : 0.2))));
      for (let n = 0; n < 6; n++) kit.next().rod(shade(TIN, 1.4), [at(8 - n * 3.8, -9, 2.2), at(8 - n * 3.8, 9, 2.2)], 0.8);
    },
  },
  /** On two straps, and it is never quiet. */
  accordion: {
    body(b) {
      const { kit, on, trunk, shoulder, accent } = b;
      const at = (x: number, y: number, z: number): V => on([shoulder * 0.8 + x, trunk * y, z]);
      for (const s of BOTH) {
        kit.next().box(accent, at(5, 0.44, s * 13), [9, trunk * 0.56, 5]); kit.next().box(WHITE, at(9.8, 0.44, s * 13), [1.4, trunk * 0.46, 3.4]);
        for (let k = 0; k < 4; k++) kit.next().ball(s > 0 ? DARK : GOLD, at(10.8, 0.26 + k * 0.12, s * 13), 0.9);
        kit.next().rod([92, 58, 38], [at(1, 0.66, s * 9), on([shoulder * 0.5, trunk * 1.02, s * 7]), on([-shoulder * 0.7, trunk * 0.8, s * 6])], 1.5);
      }
      for (let k = 0; k < 7; k++) { const z = (k - 3) * 3; kit.next().box(k % 2 ? [60, 44, 52] : RED, at(5 - (3 - Math.abs(k - 3)) * -0.6, 0.44, z), [k % 2 ? 7.4 : 9, trunk * (k % 2 ? 0.44 : 0.52), 2.4]); }
    },
  },
  /** On the back, and what grew by the river looks out of it. */
  herbBasket: {
    body(b) {
      const { kit, on, trunk } = b;
      const p = on([-14, trunk * 0.1, 0]); const top = on([-15, trunk * 0.72, 0]);
      kit.next().limb([184, 136, 78], p, top, 7.4, 10.6);
      for (const q of [0.12, 0.4, 0.68, 0.96]) kit.next().limb([140, 96, 54], between(p, top, q - 0.05), between(p, top, q + 0.05), 7.9 + q * 3, 8.2 + q * 3);
      for (let k = 0; k < 9; k++) { const t = k * 0.7; const from = add(top, [Math.cos(t) * 6, -1, Math.sin(t) * 6]); kit.next().spike(k % 3 ? LEAF : shade(LEAF, 1.4), from, add(from, [Math.cos(t) * 6 - 2, 12 + (k % 3) * 4, Math.sin(t) * 7]), 3.6, 0.4); }
      flower(kit, [226, 120, 190], add(top, [-3, 12, 8]), 2.6); flower(kit, WHITE, add(top, [-2, 15, -6]), 2.4);
      for (const s of BOTH) kit.next().rod([120, 80, 50], [between(p, top, 0.9), on([0, trunk * 1.04, s * 8]), on([10, trunk * 0.6, s * 8]), on([-4, trunk * 0.2, s * 11])], 1.3);
    },
  },
  /** It saw them coming too. */
  littleOwl: {
    body({ kit, shoulders: [, p] }) {
      const c = add(p, [0, 12, -1]); const brown: Rgb = [150, 112, 78];
      kit.kept(() => {
        kit.next().ball(brown, c, [5.4, 7.4, 5.6]); kit.next().ball([232, 214, 180], add(c, [2.6, -0.6, 0]), [3.6, 5.6, 4]);
        kit.next().ball(brown, add(c, [1, 8.4, 0]), [5.4, 5, 5.8]);
        for (const s of BOTH) { kit.next().ball([244, 232, 204], add(c, [4.6, 8.8, s * 2.5]), [1.8, 2.9, 2.7]); kit.next().ball(YELLOW, add(c, [5.8, 8.8, s * 2.4]), [1, 1.9, 1.9]); kit.ball(DARK, add(c, [6.6, 8.8, s * 2.3]), 0.9); kit.next().spike(brown, add(c, [1, 11, s * 3.4]), add(c, [0, 17, s * 5]), 2); kit.next().ball(shade(brown, 0.74), add(c, [-1, -0.4, s * 5]), [4.4, 6.4, 1.6]); }
        kit.next().spike([232, 164, 70], add(c, [5.8, 7.4, 0]), add(c, [8, 5.4, 0]), 1.3);
      });
    },
  },
  /** Round the neck, against what the plain weapon does not hurt. */
  garlicBraid: {
    body(b) {
      const { kit, on, trunk, shoulder } = b;
      const at = (q: number): V => on([shoulder * (0.5 + Math.cos(q) * 0.4) + 1.6, trunk * (1.02 - Math.cos(q) * 0.52), Math.sin(q) * shoulder * 0.76]);
      kit.next().rod([196, 176, 110], Array.from({ length: 11 }, (_, k) => at(-1.5 + (k / 10) * 3)), 1.2);
      for (let k = 0; k < 9; k++) { const p = at(-1.36 + (k / 8) * 2.72); kit.next().ball(k % 2 ? [246, 238, 226] : [236, 214, 220], add(p, [1.4, -1, 0]), [2.9, 3, 3]); kit.next().spike([210, 196, 140], add(p, [1.4, 1, 0]), add(p, [2, 5, 0]), 1); }
    },
  },
  /** A box of cold air on a strap, with the prices on it. */
  icePopBox: {
    body(b) {
      const { kit, on, trunk, shoulder, accent } = b;
      const c = on([shoulder * 0.86 + 7, trunk * 0.2, 0]);
      kit.next().box(WHITE, c, [13, 13, 20]); kit.next().box(accent, add(c, [0, 5, 0]), [13.8, 3, 20.8]); kit.next().box(shade(WHITE, 0.84), add(c, [0, 7.6, 0]), [13.4, 2.4, 20.4]);
      for (const [z, col] of [[-6, RED], [0, YELLOW], [6, GREEN]] as [number, Rgb][]) { kit.next().limb(col, add(c, [7.2, -4, z]), add(c, [7.2, 1.4, z]), 1.9, 1.9); kit.next().limb([222, 188, 130], add(c, [7.2, -6, z]), add(c, [7.2, -4, z]), 0.8, 0.8); kit.next().limb(col, add(c, [-2, 8, z]), add(c, [-2, 14, z]), 2, 2); }
      for (const s of BOTH) kit.next().rod([72, 62, 70], [add(c, [-4, 6, s * 10]), on([shoulder * 0.5, trunk * 1.02, s * 8]), on([-shoulder * 0.6, trunk * 0.9, s * 6])], 1.4);
    },
  },
  /** Who wears it is not there. */
  leafCloak: {
    body({ kit, on, trunk, shoulder }) {
      for (const [row, [y, r]] of ([[1.02, 0.86], [0.76, 1.24], [0.44, 1.38], [0.1, 1.46]] as [number, number][]).entries()) for (let k = 0; k < 13; k++) {
        const t = 0.62 + ((k + (row % 2) / 2) / 12.5) * (Math.PI * 2 - 1.24); const p = on([Math.cos(t) * shoulder * r * 0.8, trunk * y, Math.sin(t) * shoulder * r]);
        kit.next().spike(shade(LEAF, [0.72, 1, 1.24][(k + row) % 3]!), p, add(p, [Math.cos(t) * 5, -13, Math.sin(t) * 5]), 5.4, 0.36);
      }
    },
  },
  /** A bundle of dry branches, and it is lit already. */
  burningPack: {
    body(b) {
      const { kit, on, trunk, shoulder, accent } = b;
      for (let k = 0; k < 8; k++) { const [x, z] = [-13 - (k % 3) * 3.4, ((k * 5) % 9) - 4]; const top = on([x - 3, trunk * (1.2 + (k % 4) * 0.12), z * 1.6]); kit.next().limb(shade(WOOD, 0.7 + (k % 3) * 0.16), on([x, trunk * 0.06, z]), top, 1.9, 1.5); if (k % 2) flame(kit, top, 4.4); }
      for (const y of [0.28, 0.82]) kit.next().rod([206, 176, 120], loop(12, (t) => on([-16 + Math.cos(t) * 7.6, trunk * y, Math.sin(t) * 7.6])), 1.3);
      for (const s of BOTH) kit.next().rod(accent, [on([-10, trunk * 0.86, s * 5]), on([0, trunk * 1.04, s * 8]), on([shoulder * 0.8, trunk * 0.6, s * 7]), on([-6, trunk * 0.2, s * 10])], 1.5);
    },
  },
  /** Paid for, all of it: a sash, and medals for nothing in particular. */
  baronSash: {
    body(b) {
      const { kit, on, trunk, shoulder, accent } = b;
      const at = (q: number, side: number): V => on([shoulder * (0.9 - (q - 0.5) ** 2 * 0.5) + 1.2, trunk * (0.98 - q * 0.92) + side * 1.4, shoulder * (0.7 - q * 1.4) + side * 2.6]);
      kit.next().sheet(accent, [-1, 1].map((s) => [0, 0.25, 0.5, 0.75, 1].map((q) => at(q, s)))); kit.next().rod(YELLOW, [0, 0.25, 0.5, 0.75, 1].map((q) => at(q, 1)), 0.7);
      for (const [k, c] of [RED, BLUE, GREEN].entries()) { const p = chest(b, 0.7 - k * 0.02, -0.3 - k * 0.24, 1.4); kit.next().box(c, p, [1, 4.4, 2.6]); kit.next().ball(GOLD, add(p, [0.6, -4, 0]), [1, 2.2, 2.2]); }
      kit.next().rod(GOLD, [on([shoulder * 0.84, trunk * 0.24, 2]), on([shoulder * 0.94, trunk * 0.1, 6]), on([shoulder * 0.7, trunk * 0.18, 10])], 0.8);
    },
  },
  /** The light goes on where she ends, and there is salt in it. */
  moonVeil: {
    head(kit) {
      kit.kept(() => {
        for (let k = 0; k < 9; k++) { const z = (k - 4) * 3.1; kit.next().pipe(k % 2 ? [206, 232, 250] : [240, 248, 255], bend(7, [-3, 11 - Math.abs(z) * 0.4, z * 0.8], [-17, 14, z], [-13, -18, z * 1.5], [-24, -44 + Math.abs(z) * 0.8, z * 2.1]), 3.4, 0.9); }
        kit.next().rod([250, 250, 255], ring(11.6, 7.6), 1.1); for (const z of [-7, 0, 7]) kit.next().ball(z ? [150, 220, 250] : [255, 246, 190], [10.6 - Math.abs(z) * 0.4, 9, z], z ? 2.2 : 3);
        for (const [x, y, z] of [[-18, 16, 12], [-26, 2, -14], [-22, -22, 16], [-9, 21, -9]] as V[]) kit.next().ball([255, 255, 255], [x, y, z], 1.3);
      });
    },
  },
} satisfies Record<string, Extra>;
