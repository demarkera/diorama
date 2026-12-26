/** What somebody of the Wild West has on them beside their clothes, each by its own name (extras.ts). */
import type { Rgb } from '../looks.js';
import { DARK, GOLD, shade, STEEL } from '../people.js';
import { BOTH } from './head.js';
import { add, type Kit, type V } from './kit.js';
import type { Dressed, Extra } from './extras.js';

const LEATHER: Rgb = [104, 68, 42];
const IRON: Rgb = [106, 108, 118];
const WHITE: Rgb = [240, 234, 220];
/** Over the right shoulder to the left hip, `n` places along it, before the chest. */
const across = ({ on, trunk, shoulder }: Dressed, n: number): V[] => Array.from({ length: n }, (_, k) => { const q = k / (n - 1); const t = 0.2 + q * 2.74; return on([Math.sin(t) * shoulder * 0.8 + 0.8, trunk * (0.95 - q * 0.74), shoulder * (0.66 - q * 1.34)]); });
const belt = (b: Dressed) => { b.kit.next().rod(LEATHER, across(b, 9), 2); };
/** Along x from where the face is: hair under the nose, its ends turned up. */
const lip = (kit: Kit, hair: Rgb) => { for (const s of BOTH) kit.next().pipe(hair, [[11.6, -4.4, s * 0.6], [11.4, -5.6, s * 4], [9.6, -5, s * 8], [8.4, -2, s * 10.6]], 2, 0.7); };

export const WEST_EXTRAS = {
  /** A kerchief over nose and mouth. */
  faceScarf: {
    head(kit, { accent }) {
      kit.next().ball(accent, [2.4, -4.6, 0], [10.4, 7, 10.6]);
      kit.next().spike(accent, [7, -7, 0], [9, -23, 0], 8.4, 1);
      for (const s of BOTH) kit.next().spike(shade(accent, 0.8), [-9, -2, s * 2], [-17, -8, s * 5], 3);
    },
  },
  derby: { covers: 'top', head(kit, { cloth, accent }) { const felt = shade(cloth, 0.62); kit.next().limb(shade(felt, 0.8), [-0.4, 5.6, 0], [-0.4, 7.4, 0], 15, 16); kit.next().ball(felt, [-0.4, 8, 0], [11.6, 11, 11.4]); kit.next().limb(accent, [-0.4, 7, 0], [-0.4, 9.6, 0], 12, 11.9); } },
  /** Each with a rag in its neck, and one of them burns. */
  bottleBelt: {
    body(b) {
      belt(b);
      across(b, 6).slice(1, 5).forEach((p, k) => {
        const at = add(p, [2.4, 0, 0]);
        b.kit.next().limb([72, 128, 84], add(at, [0, -5, 0]), add(at, [0, 2, 0]), 2.5, 2.5);
        b.kit.limb([72, 128, 84], add(at, [0, 2, 0]), add(at, [0, 5.4, 0]), 1.2, 1.1);
        b.kit.next().ball(WHITE, add(at, [0, 6.4, 0]), 1.5);
        if (k === 0) b.kit.kept(() => { b.kit.next().spike([255, 150, 50], add(at, [0, 6, 0]), add(at, [0, 14, 0]), 2.6); b.kit.spike([255, 226, 120], add(at, [0.8, 6, 0]), add(at, [0.8, 10.6, 0]), 1.5); });
      });
    },
  },
  star: {
    body({ kit, on, trunk, shoulder }) {
      const [middle, x] = [[trunk * 0.7, shoulder * 0.44] as const, shoulder * 0.74 + 1.4];
      const rim = Array.from({ length: 11 }, (_, k): V => { const [t, r] = [(k / 10) * Math.PI * 2, k % 2 ? 2.2 : 5.4]; return on([x, middle[0] + Math.cos(t) * r, middle[1] + Math.sin(t) * r]); });
      kit.next().sheet([246, 206, 96], [rim, rim.map(() => on([x + 1.2, middle[0], middle[1]]))]);
    },
  },
  mustache: { head(kit, { hair }) { lip(kit, hair); } },
  /** Five of them in the free hand. */
  cards: { body({ kit, hands: [, hand] }) { for (let k = 0; k < 5; k++) { const t = (k - 2) * 0.32; const up: V = [0, Math.cos(t), Math.sin(t)]; const side: V = [0, -Math.sin(t), Math.cos(t)]; kit.next().plate(WHITE, [[-2.6, 3], [2.6, 3], [2.6, 12.4], [-2.6, 12.4]], add(hand, [2 + k * 0.5, 0, 0]), up, side, 0.5); kit.next().ball(k % 2 ? DARK : [196, 46, 48], add(add(hand, [2.6 + k * 0.5, 0, 0]), up, 8), 1.2); } } },
  suspenders: { body({ kit, on, trunk, shoulder, accent }) { for (const s of BOTH) kit.next().rod(accent, [on([-shoulder * 0.66, trunk * 0.16, s * 4]), on([-shoulder * 0.74, trunk * 0.86, s * shoulder * 0.5]), on([0, trunk * 1.04, s * shoulder * 0.56]), on([shoulder * 0.74, trunk * 0.8, s * shoulder * 0.5]), on([shoulder * 0.72, trunk * 0.14, s * shoulder * 0.46])], 1.5); } },
  bandolier: { body(b) { belt(b); for (const p of across(b, 12).slice(1, 11)) { b.kit.next().limb(GOLD, add(p, [1.6, -2.4, 0]), add(p, [1.6, 1.6, 0]), 1.1, 1.1); b.kit.spike(shade(GOLD, 0.7), add(p, [1.6, 1.6, 0]), add(p, [1.6, 4, 0]), 1.1); } } },
  /** Of a boiler: it stops what it stops. */
  boilerPlate: {
    body({ kit, on, trunk, shoulder, shoulders, thick }) {
      const front = (x: number, y: number, z: number): V => on([x + shoulder * 0.86 - z * z * 0.012, trunk * y, z]);
      kit.next().sheet(IRON, [0.96, 0.6, 0.2, -0.24].map((y) => [-1, -0.5, 0, 0.5, 1].map((q): V => front(0.8, y, q * shoulder * 0.94))));
      kit.next();
      for (const y of [0.88, 0.5, 0.12, -0.16]) for (const s of BOTH) kit.ball(STEEL, front(1.6, y, s * shoulder * 0.8), 1.4);
      kit.next().limb(shade(IRON, 0.7), front(1.4, 0.36, -shoulder * 0.9), front(1.4, 0.36, shoulder * 0.9), 1.2, 1.2);
      shoulders.forEach((p, i) => { kit.next().ball(shade(IRON, 1.16), add(p, [0, 1.6, i ? -1.4 : 1.4]), [7.6 * thick, 5.4 * thick, 7 * thick]); kit.next().ball(STEEL, add(p, [0, 7.4 * thick, i ? -1.4 : 1.4]), 1.5); });
    },
  },
  bucketHelmet: {
    covers: 'all',
    head(kit, { hurt }) {
      kit.next().limb(IRON, [0.4, -13, 0], [0.4, 14, 0], 13, 12.6);
      kit.next().limb(shade(IRON, 1.24), [0.4, 13.4, 0], [0.4, 15, 0], 13.2, 13.2);
      kit.next().box(DARK, [12.4, 1.6, 0], [2.4, 3.4, 16]);
      if (!hurt) kit.kept(() => { for (const s of BOTH) kit.next().ball(WHITE, [13.4, 1.6, s * 4.4], [0.8, 1.2, 1.8]); });
      kit.next();
      for (const y of [-9, 9]) for (const z of [-9, -4.5, 0, 4.5, 9]) kit.ball(STEEL, [Math.sqrt(174 - z * z) + 0.4, y, z], 1.2);
    },
  },
  /** With a bedroll over it, and pans that hang from it. */
  prospectorPack: {
    body({ kit, on, trunk, accent }) {
      kit.next().box([150, 116, 74], on([-15, trunk * 0.5, 0]), [13, trunk * 0.8, 21]);
      kit.next().limb(accent, on([-14, trunk * 1.02, -13]), on([-14, trunk * 1.02, 13]), 5, 5);
      for (const s of BOTH) kit.next().limb(LEATHER, on([-14, trunk * 1.02, s * 8]), on([-14, trunk * 1.02, s * 10]), 5.5, 5.5);
      kit.next().limb([70, 72, 80], on([-14, trunk * 0.46, 11]), on([-14, trunk * 0.46, 13]), 7.4, 7.8);
      kit.limb([70, 72, 80], on([-14, trunk * 0.7, 13]), on([-14, trunk * 1.02, 13]), 1.3, 1.3);
      kit.next().limb([196, 128, 78], on([-15, trunk * 0.3, -10]), on([-15, trunk * 0.3, -16]), 5, 5);
    },
  },
  hatRose: { head(kit) { const rose: Rgb = [206, 40, 60]; kit.next().ball(rose, [3, 10, 12.4], [3.8, 3.8, 2.8]); kit.next().ball(shade(rose, 0.7), [3.4, 10.6, 14.4], [2, 2, 1.4]); for (const x of [-3, 8]) kit.next().spike([70, 132, 70], [3, 9, 12], [x, 7, 14.6], 2, 0.5); } },
  /** With a lid, and six handles. */
  coffin: {
    body({ kit, on, trunk }) {
      const up: V = add(on([-14, trunk, 0]), on([-14, 0, 0]), -1);
      const wood: Rgb = [112, 72, 44];
      const outline = (k: number): [number, number][] => [[-6 * k, 34 * k], [6 * k, 34 * k], [12 * k, 18 * k], [7.4 * k, -24 * k], [-7.4 * k, -24 * k], [-12 * k, 18 * k]];
      kit.next().plate(wood, outline(1), on([-17, trunk * 0.66, 0]), up, [0, 0, 1], 9);
      kit.next().plate(shade(wood, 1.3), outline(0.82), on([-22, trunk * 0.66, 0]), up, [0, 0, 1], 2);
      kit.next().limb(GOLD, on([-23.6, trunk * 0.86, 0]), on([-23.6, trunk * 1.66, 0]), 1.2, 1.2);
      kit.limb(GOLD, on([-23.6, trunk * 1.38, -4.4]), on([-23.6, trunk * 1.38, 4.4]), 1.2, 1.2);
    },
  },
  /** Brass, on the brow. */
  goggles: { head(kit) { kit.next().limb(LEATHER, [-0.8, 5.4, 0], [-0.8, 8, 0], 12.1, 11.8); for (const s of BOTH) { kit.next().limb(GOLD, [9, 7, s * 4.8], [13, 7.6, s * 5], 4.4, 4.1); kit.kept(() => kit.next().ball([130, 206, 220], [12.8, 7.6, s * 5], [1.4, 3, 3])); } } },
  doctorBag: { body({ kit, on, trunk }) { const p = on([-3, -trunk * 0.12, -17]); kit.next().box([92, 56, 38], p, [15, 10, 7]); kit.next().rod(GOLD, [add(p, [-4, 5, 0]), add(p, [-3, 9, 0]), add(p, [3, 9, 0]), add(p, [4, 5, 0])], 1); kit.next().box(WHITE, add(p, [0, 0, -3.8]), [6.4, 2, 1]); kit.box(WHITE, add(p, [0, 0, -3.8]), [2, 6.4, 1]); } },
  /** Tied under the chin, with a frill round the face. */
  bonnet: {
    covers: 'all',
    head(kit, { accent, hair }) {
      kit.next().ball(accent, [-3.4, 2.4, 0], [11.6, 12.4, 12.2]);
      kit.next();
      for (let k = 0; k < 13; k++) { const t = -2.4 + (k / 12) * 4.8; kit.ball(k % 2 ? WHITE : shade(WHITE, 0.92), [4, 2 + Math.cos(t) * 13, Math.sin(t) * 12.6], [3, 3.4, 3.4]); }
      kit.next().ball(hair, [6.4, 8.4, 0], [4, 3.4, 7]);
      kit.next().ball(accent, [6.4, -14, 0], [2, 2.4, 2.4]);
      for (const s of BOTH) kit.next().spike(accent, [6, -14, 0], [7, -19, s * 6], 2.4);
    },
  },
  shawl: { body({ kit, on, trunk, shoulder, accent }) { kit.next().sheet(accent, [[1.1, 0.5, 0.4], [0.86, 1.2, 0.3], [0.5, 1.34, 0.42]].map(([y, r, open]) => Array.from({ length: 17 }, (_, n): V => { const t = open! + (n / 16) * (Math.PI * 2 - open! * 2); return on([Math.cos(t) * shoulder * r! * 0.8, trunk * (y! - Math.max(0, -Math.cos(t)) * (1.1 - y!) * 0.5), Math.sin(t) * shoulder * r!]); }))); } },
} satisfies Record<string, Extra>;
