/** What people have on them in an old city at night, beside their clothes (Crit and Run's Nightmare), each by its own name (extras.ts). */
import type { Rgb } from '../looks.js';
import { DARK, GOLD, shade, STEEL } from '../people.js';
import { BOTH } from './head.js';
import { add, bend, between, cross, unit, type Kit, type V } from './kit.js';
import type { Dressed, Extra } from './extras.js';

const [SILVER, LINEN, TWEED]: [Rgb, Rgb, Rgb] = [[206, 214, 224], [240, 236, 224], [148, 118, 84]];
const [NIGHT, WINE, PAPER]: [Rgb, Rgb, Rgb] = [[40, 42, 60], [150, 30, 46], [236, 224, 192]];
const [LIGHT, GREENISH]: [Rgb, Rgb] = [[255, 222, 128], [128, 236, 110]];
const loop = (n: number, at: (t: number) => V) => Array.from({ length: n + 1 }, (_, k) => at((k / n) * Math.PI * 2));
/** Round the head, so far out and so high. */
const ring = (r: number, y: number, n = 20) => loop(n, (t) => [Math.cos(t) * r - 0.5, y, Math.sin(t) * r]);
/** On the front of the chest, so high and so far to the side. */
const chest = ({ on, trunk, shoulder }: Dressed, y: number, q: number, out = 0): V => on([shoulder * (0.86 - q * q * 0.3) + out, trunk * y, q * shoulder * 0.9]);
/** A lamp that is lit: what shines keeps its color. */
const glow = (kit: Kit, p: V, r: number, c = LIGHT) => kit.kept(() => { kit.next().ball(c, p, r); kit.ball([255, 252, 232], add(p, [r * 0.5, r * 0.2, 0]), r * 0.5); });

export const NIGHT_EXTRAS = {
  /** From the good service: what comes at you slides off it. */
  silverTray: {
    shield(kit, hand, towards, accent) {
      const out = unit(towards);
      const v = cross([0, 1, 0], out);
      const u = cross(out, v);
      const c = add(hand, out, 5);
      const at = (t: number, r: number, off: number): V => add(add(add(c, u, Math.sin(t) * r * 1.22), v, Math.cos(t) * r), out, off);
      kit.next().sheet(SILVER, [0.2, 6, 12, 15].map((r, i) => loop(20, (t) => at(t, r, [1, 1, 1, 2.8][i]!))));
      kit.next().rod(shade(SILVER, 1.24), loop(20, (t) => at(t, 15.4, 2.8)), 1.3);
      kit.next().rod(shade(SILVER, 0.72), loop(20, (t) => at(t, 11.4, 1.5)), 0.7);
      // Its crest, in the color of who holds it.
      kit.next().ball(accent, add(c, out, 1.6), [2.6, 3.8, 3.4]);
      for (const s of BOTH) kit.next().rod(shade(SILVER, 0.8), [at(Math.PI / 2 * s - 0.3, 15, 2.8), at(Math.PI / 2 * s - 0.16, 19.4, 3.4), at(Math.PI / 2 * s + 0.16, 19.4, 3.4), at(Math.PI / 2 * s + 0.3, 15, 2.8)], 1.3);
    },
  },
  /** A peak before and one behind: rain comes from everywhere. */
  deerstalker: {
    covers: 'top',
    head(kit, { accent }) {
      kit.next().ball(TWEED, [-0.6, 5.4, 0], [12.6, 10.4, 12.4]);
      for (const s of BOTH) kit.next().sheet(shade(TWEED, 0.8), [-1, -0.5, 0, 0.5, 1].map((q): V[] => [[s * Math.cos(q) * 11 - 0.6, 6.4, Math.sin(q) * 11], [s * (Math.cos(q) * 12 + 7.6 * (1 - q * q * 0.6)) - 0.6, 3.2, Math.sin(q) * 11.6]]));
      // Squares in the cloth, and the flaps for the ears tied on top.
      for (const y of [7.4, 11.4]) kit.next().rod(shade(TWEED, 0.62), ring(y < 10 ? 12.4 : 10.2, y), 0.6);
      for (const s of BOTH) { kit.next().ball(shade(TWEED, 1.2), [-0.6, 9.6, s * 10], [5.4, 6.6, 3]); kit.next().spike(accent, [-0.6, 16.4, 0], [1, 18, s * 7], 2.4); }
      kit.next().ball(accent, [-0.6, 16.6, 0], 2);
    },
  },
  /** High and round, with a silver star before. */
  watchHelmet: {
    covers: 'top',
    head(kit) {
      kit.next().sheet(shade(NIGHT, 0.8), [ring(11.4, 6), ring(15.6, 3.8)]);
      kit.next().limb(NIGHT, [-0.6, 5, 0], [-0.8, 14, 0], 12.6, 11.4); kit.ball(NIGHT, [-0.8, 14, 0], [11.4, 10.6, 11.4]);
      kit.next().limb(shade(NIGHT, 1.5), [-0.6, 6, 0], [-0.6, 8.4, 0], 12.9, 12.7);
      kit.next().ball(SILVER, [-0.8, 25, 0], 2.2);
      for (let k = 0; k < 6; k++) { const t = (k / 6) * Math.PI * 2; kit.next().spike(SILVER, [10.6, 14, 0], [11.4, 14 + Math.sin(t) * 5, Math.cos(t) * 5], 2); }
      for (const s of BOTH) kit.next().rod([26, 26, 34], [[1, 5, s * 11.6], [4, -6, s * 10.4], [7, -12.8, s * 2]], 0.9);
    },
  },
  /** At the belt, and lit. */
  bullLantern: {
    body(b) {
      const { kit } = b;
      const p = add(chest(b, 0.02, -0.72, 3), [0, -3, 0]);
      kit.next().limb([70, 74, 86], add(p, [0, -5, 0]), add(p, [0, 4, 0]), 4.8, 4.8); kit.next().limb([92, 98, 112], add(p, [0, 4, 0]), add(p, [0, 7.4, 0]), 4.4, 1.8);
      kit.next().limb([70, 74, 86], p, add(p, [4.8, 0, 0]), 3.6, 3.9); glow(kit, add(p, [5, 0, 0]), 3.1);
      kit.next().rod([54, 56, 66], [add(p, [-1, 5, -3]), add(p, [-1, 11, 0]), add(p, [-1, 5, 3])], 0.8);
    },
  },
  /** Black outside, wine inside, and a collar that stands up behind the ears; on one knee it lies on the floor. */
  operaCape: {
    body(b) {
      const { kit, on, trunk, shoulder } = b;
      const turn = (open: number, n: number, y: number, q: number, k = 0): V => { const t = open + (n / 16) * (Math.PI * 2 - open * 2); const [px, py, pz] = on([Math.cos(t) * shoulder * q * 0.86 - k, trunk * y, Math.sin(t) * shoulder * q * (1 + (n % 2 ? 0.05 : -0.05) * k * 0.3)]); return [px, Math.max(2, py), pz]; };
      const falls = (g: number) => ([[1.04, 0.62, 0], [0.9, 1.16, 0], [0.3, 1.34, 2], [-0.4, 1.5, 4], [-0.92, 1.62, 6]] as const).map(([y, q, k], i) => Array.from({ length: 17 }, (_, n) => turn(0.95 + i * 0.1, n, y, q + g, k)));
      kit.next().sheet(NIGHT, falls(0.04)); kit.next().sheet(WINE, falls(-0.05));
      const collar = (g: number, c: Rgb) => kit.next().sheet(c, ([[0.98, 0.62], [1.24, 1.04], [1.62, 1.36]] as const).map(([y, q]) => Array.from({ length: 13 }, (_, n): V => { const t = 1.1 + (n / 12) * (Math.PI * 2 - 2.2); return on([Math.cos(t) * shoulder * (q + g) * 0.9, trunk * y, Math.sin(t) * shoulder * (q + g)]); })));
      collar(0.05, NIGHT); collar(-0.03, WINE);
      kit.next().rod(GOLD, [on([shoulder * 0.5, trunk * 0.94, shoulder * 0.62]), on([shoulder * 0.86, trunk * 0.84, 0]), on([shoulder * 0.5, trunk * 0.94, -shoulder * 0.62])], 1);
      kit.next().ball(WINE, on([shoulder * 0.9, trunk * 0.84, 0]), 2.4);
    },
  },
  /** Two of them, and they show when there is a smile. */
  fangs: { head(kit) { kit.kept(() => { for (const s of BOTH) kit.next().spike([252, 250, 240], [11.4, -5.6, s * 2.6], [12, -9.8, s * 2.4], 1.1, 0.2); }); } },
  /** Half a face of white and gold, with feathers; nobody asks who is under it. */
  carnivalMask: {
    head(kit, { accent, hurt }) {
      kit.kept(() => {
        kit.next().ball(LINEN, [3.4, 1.4, 0], [10, 6, 11.4]);
        for (const s of BOTH) { kit.next().ball(DARK, [12, 1, s * 4.4], [1.6, hurt ? 0.7 : 2, 2.8]); if (!hurt) kit.next().ball([255, 236, 150], [13.4, 1, s * 4.2], 0.9); }
        kit.next().spike(LINEN, [12.4, 1, 0], [20, -5.6, 0], 3, 0.6);
        kit.next().rod(GOLD, Array.from({ length: 13 }, (_, k): V => { const q = -1.2 + (k / 12) * 2.4; return [3.4 + Math.cos(q) * 9.8, 7 + Math.cos(q * 2) * 0.8, Math.sin(q) * 11.6]; }), 1);
      });
      for (const [k, c] of ([accent, GOLD, shade(accent, 1.3)] as Rgb[]).entries()) kit.next().pipe(c, bend(6, [4, 8, 9], [2, 20, 11 + k * 2], [-6 - k * 3, 28 - k * 2, 11 + k * 3], [-15 - k * 4, 25 - k * 6, 10 + k * 4]), 2.6, 0.8);
      kit.next().ball(WINE, [6.4, 7.6, 9.4], 2.6);
    },
  },
  /** Every page has the same song. */
  songSheet: {
    body({ kit, hands: [, h] }) {
      const p = add(h, [5, 5, 0]);
      for (const s of BOTH) kit.next().sheet(PAPER, [[-8, 0], [8, 2.4]].map(([y, x]) => [0, 1].map((k): V => add(p, [x! + k * -2, y!, s * k * 9]))));
      for (const s of BOTH) for (const y of [-4, 0, 4]) { kit.next().rod([84, 66, 60], [add(p, [-0.6 + y * 0.16, y, s * 1.6]), add(p, [-1.9 + y * 0.16, y, s * 7.6])], 0.5); kit.next().ball(WINE, add(p, [-1 + y * 0.16, y + 1, s * (3 + (y + 4) * 0.4)]), 0.9); }
    },
  },
  /** It shows the room behind you. */
  seersBall: {
    body({ kit, hands: [, h] }) {
      const p = add(h, [2, 9, 0]);
      kit.next().limb(GOLD, add(h, [1, 1.6, 0]), add(h, [1.6, 4, 0]), 5, 3.6);
      kit.kept(() => { kit.next().ball([150, 120, 240], p, 7.2); kit.next().ball([206, 240, 255], add(p, [3.6, 2.4, 1]), 3); kit.ball([255, 255, 255], add(p, [5.4, 3.6, 1.8]), 1.2); for (const [x, y, z] of [[2, 12, 7], [-3, 10, -8], [6, -2, 9]] as V[]) kit.next().ball([224, 200, 255], add(p, [x, y, z]), 1.1); });
    },
  },
  /** Over the arm, and it has never had a stain. */
  whiteTowel: {
    body({ kit, elbows: [, e], hands: [, h], thick }) {
      const at = (q: number, y: number, z: number): V => add(between(e, h, q), [0, y, z * thick]);
      kit.next().sheet([248, 248, 250], [[-14, -5.6], [-4, -5.8], [3, -4.4], [5, 0], [3, 4.4], [-4, 5.8], [-17, 5.4]].map(([y, z]) => [0.26, 0.5, 0.74, 0.96].map((q, k) => at(q, y!, z! + (k % 2 ? 0.8 : -0.4)))));
      kit.next().rod([186, 196, 214], [at(0.26, -15, 5.8), at(0.96, -15, 5.8)], 0.8);
    },
  },
  bowTie: {
    body(b) {
      const p = chest(b, 0.93, 0, 1.4);
      for (const s of BOTH) b.kit.next().limb(b.accent, add(p, [0, 0, s]), add(p, [0, 0, s * 6.4]), 1.2, 3);
      b.kit.next().ball(shade(b.accent, 0.8), p, 2);
    },
  },
  /** At the belt, on a chain: some pages are better shut. */
  chainedBook: {
    body(b) {
      const { kit, on, trunk, shoulder } = b;
      const c = add(chest(b, 0.0, 0.78, 3), [-1, -8, 2]);
      kit.next().box([112, 52, 74], c, [4.6, 14, 10.4], [0, -0.5, 0.06]); kit.next().box(PAPER, add(c, [0.2, -0.4, 0.8]), [3, 12.4, 10.6], [0, -0.5, 0.06]);
      kit.kept(() => { kit.next().ball([170, 240, 200], add(c, [2.4, 1, 1.2]), [1.2, 2.6, 2.6]); kit.next().ball(DARK, add(c, [3.4, 1, 1.6]), [0.7, 2, 0.9]); });
      kit.next().rod(STEEL, [add(c, [0, 7, 0]), on([shoulder * 0.7, trunk * 0.1, shoulder * 0.7]), on([shoulder * 0.8, trunk * 0.02, 0])], 0.9);
      kit.next().sheet(WINE, [[0, 0], [-10, 0.8], [-14, 0]].map(([y, x]) => [0, 2.4].map((z): V => add(c, [x! + 1, y!, z - 4]))));
    },
  },
  /** White, with a band of their own color. */
  nurseCap: {
    covers: 'top',
    head(kit, { accent }) {
      const up = (y: number, r: number) => Array.from({ length: 13 }, (_, n): V => { const t = -1.9 + (n / 12) * 3.8; return [Math.cos(t) * r - 1.4, y - Math.abs(t) * 1.4 + (n % 2 ? 0.3 : 0), Math.sin(t) * r]; });
      kit.next().ball(LINEN, [-2.4, 7, 0], [11, 7, 11.4]);
      kit.next().sheet([250, 250, 252], [up(6.4, 12.4), up(11.6, 13.8), up(17.4, 14.8)]); kit.next().sheet(accent, [up(13.6, 14.4), up(15.6, 14.8)]);
    },
  },
  /** Sewn in squares: not much, and more than nothing. */
  paddedVest: {
    body(b) {
      const { kit, on, trunk, shoulder, accent } = b;
      const at = (y: number, t: number, out: number): V => on([Math.cos(t) * (shoulder * (0.78 + y * 0.24) * 0.8 + out), trunk * y, Math.sin(t) * (shoulder * (0.8 + y * 0.24) + out)]);
      const c = shade(accent, 0.62);
      kit.next().sheet(c, [0.02, 0.3, 0.6, 0.92].map((y) => loop(18, (t) => at(y, t, 1.2))));
      for (const y of [0.16, 0.42, 0.68]) for (let k = 0; k < 9; k++) { const t = -1.5 + (k / 8) * 3; kit.next().ball(shade(c, (k + Math.round(y * 4)) % 2 ? 1.16 : 1.3), at(y, t, 1.8), [2.4, trunk * 0.13, 3.4]); }
      for (const s of BOTH) kit.next().limb(c, on([-shoulder * 0.5, trunk * 0.98, s * shoulder * 0.52]), on([shoulder * 0.52, trunk * 0.96, s * shoulder * 0.5]), 3.2, 3.2);
      for (const y of [0.1, 0.36, 0.62, 0.86]) kit.next().ball(GOLD, at(y, 0, 3.6), 1.2);
    },
  },
  /** Things that were in graves, and a handle that was on a door. */
  lootSack: {
    body(b) {
      const { kit, on, trunk } = b;
      const p = on([-15, trunk * 0.34, 3]); const top = on([-9, trunk * 1.02, 7]);
      kit.next().ball([138, 116, 84], p, [10, 12.4, 11.6]); kit.next().limb([138, 116, 84], p, top, 8.6, 3.2); kit.next().rod([84, 62, 42], loop(10, (t) => add(top, [Math.cos(t) * 3.2, -2, Math.sin(t) * 3.2])), 1.3);
      kit.next().box([112, 92, 68], add(p, [-9, 0, 2]), [2, 7, 7], [0, 0.2, 0.2]);
      kit.next().limb(GOLD, add(top, [-3, 0, -3]), add(top, [-6, 11, -5]), 1.2, 1); kit.next().ball(GOLD, add(top, [-6, 12, -5]), [2.6, 1.6, 2.6]);
      kit.next().ball(SILVER, add(top, [0, 4, 2]), [2.6, 3.4, 2.6]);
      kit.next().rod([84, 62, 42], [top, on([6, trunk * 1.04, 8]), on([11, trunk * 0.62, 8])], 1.4);
    },
  },
  /** One arm has drunk more of it than the other. */
  brewArm: {
    body(b) {
      const { kit, shoulders: [from], elbows: [elbow], hands: [end], thick } = b;
      const green: Rgb = [116, 158, 84];
      kit.kept(() => {
        kit.next().ball(green, add(from, [0, 2, 3]), 9.6 * thick); kit.next().bone(green, from, elbow, 8.6 * thick, 7.4 * thick); kit.next().bone(shade(green, 1.1), elbow, end, 7.8 * thick, 6 * thick);
        kit.next().ball(green, end, 7 * thick);
        for (let k = 0; k < 4; k++) kit.next().ball(shade(green, 1.24), add(end, [4, 3 - k * 2.6, 3.4]), 2.4);
        for (const q of [0.24, 0.6]) kit.next().rod(shade(green, 0.6), [add(between(elbow, end, q), [6.4, 3, 2]), add(between(elbow, end, q + 0.14), [7, 0, 4])], 0.8);
      });
      // What is left of the sleeve.
      for (let k = 0; k < 7; k++) { const t = (k / 7) * Math.PI * 2; const p = add(between(from, elbow, 0.3), [Math.cos(t) * 8.4, 0, Math.sin(t) * 8.4]); kit.next().spike(b.cloth, add(p, [0, 5, 0]), add(p, [0, -5 - (k % 2) * 3, 0]), 3, 0.4); }
      const p = add(chest(b, 0.04, -0.6, 3), [0, -3, 0]);
      kit.kept(() => { kit.next().ball(GREENISH, p, 4.4); kit.next().limb([214, 240, 226], add(p, [0, 3, 0]), add(p, [0, 8, 0]), 1.7, 1.7); for (const y of [11, 14.4]) kit.next().ball(GREENISH, add(p, [0.6, y, (y - 12) * 0.8]), 1.3); });
    },
  },
  /** Salt, green water and what lives in it. */
  drippingWeed: {
    body(b) {
      const { kit, on, trunk, shoulder } = b;
      const weed: Rgb = [62, 120, 84];
      for (const s of BOTH) for (let k = 0; k < 5; k++) { const p = on([shoulder * (0.7 - k * 0.32), trunk * 1.0, s * shoulder * (0.66 + (k % 2) * 0.2)]); kit.next().pipe(shade(weed, k % 2 ? 1.3 : 0.9), bend(5, p, add(p, [2, -6, s * 3]), add(p, [3, -14, s * 3]), add(p, [1, -20 - (k % 3) * 5, s * 4.4])), 1.8, 0.6); }
      kit.next().ball([232, 128, 104], chest(b, 0.62, 0.46, 1.6), [1.4, 3, 3]); for (let k = 0; k < 5; k++) { const a = k * 1.257; const p = chest(b, 0.62, 0.46, 1.6); kit.next().spike([232, 128, 104], p, add(p, [0.6, Math.sin(a) * 5.4, Math.cos(a) * 5.4]), 1.7); }
      kit.next().rod([130, 138, 146], Array.from({ length: 10 }, (_, k) => chest(b, 0.86 - k * 0.09, 0.8 - k * 0.18, 1.6)), 1.5);
    },
  },
} satisfies Record<string, Extra>;
