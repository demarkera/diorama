/** What is at hand in a town of the Wild West (Crit and Run's third setting): tools of a farm and a mine, and guns of brass and walnut. Each as arms.ts does its own. */
import { GOLD, shade, STEEL, type Weapon } from '../people.js';
import type { Rgb } from '../looks.js';
import { add, type V } from './kit.js';
import { BRIGHT, DULL, GRIP, WOOD, type Tools } from './arms.js';
import { onGround, ROPE } from './moreArms.js';

/** The stock of a gun, a blued barrel, brass, and iron from the fire. */
const [WALNUT, BLUED, BRASS, HOT]: [Rgb, Rgb, Rgb, Rgb] = [[118, 72, 40], [84, 92, 110], [204, 160, 78], [255, 132, 48]];
const BOTH = [1, -1] as const;

const hoop = ({ kit }: Tools, c: Rgb, middle: V, a: V, b: V, r: number, thick: number, n = 14) =>
  kit.next().rod(c, Array.from({ length: n + 1 }, (_, k): V => { const t = (k / n) * Math.PI * 2; return onGround(add(add(middle, a, Math.cos(t) * r), b, Math.sin(t) * r)); }), thick);
/** Stock, lock and barrel, `long` from the hand; `lever`: the loop under the hand. */
function longGun({ kit, at }: Tools, { long, wide = 1.7, wood, lock, lever }: { long: number; wide?: number; wood: number; lock: Rgb; lever?: true }) {
  kit.next().limb(BLUED, at(5, 2), at(long, 2), wide * 1.15, wide);
  kit.limb(DULL, at(long - 2.4, 2), at(long, 2), wide + 0.6, wide + 0.6);
  kit.next().limb(WALNUT, at(8, 0.4), at(wood, 0.8), 2.9, 2.3);
  kit.next().limb(lock, at(-6, 0.8), at(9, 1.4), 3.3, 3.2);
  kit.next().limb(WALNUT, at(-23, -4.6), at(-5, 0.2), 4.4, 2.5);
  kit.limb(lock, at(-24, -4.8), at(-22.6, -4.4), 4.6, 4.6);
  kit.next().spike(DULL, at(-4, 3), at(-7, 7.4), 1.5);
  if (lever) kit.next().rod(DULL, [at(3, -2), at(2, -8.4), at(-6, -8), at(-7, -2.4)], 1);
}

export const WEST_ARMS = {
  bowieKnife({ kit, at, blade }) {
    kit.next().limb(GRIP, at(-6), at(4), 2, 2.1);
    kit.ball(GOLD, at(-6.6), 2.3);
    kit.next().limb(GOLD, at(4.6, -6), at(4.6, 6), 1.8, 1.8);
    kit.next();
    blade([[-3.6, 5], [3.4, 5], [4.4, 20], [3.4, 28], [-2.6, 37], [-1.4, 28], [-3.6, 24]], 1.8);
    blade([[2, 6], [3.4, 5], [4.4, 20], [3.4, 28], [-2.6, 37], [1.6, 27], [2.8, 20]], 2.4, BRIGHT);
  },
  saber({ kit, at, blade }) {
    kit.next().limb(GRIP, at(-6), at(5), 1.9, 1.9);
    kit.next().rod(GOLD, [at(-7, 0), at(-5, 5.6), at(1, 7), at(5.6, 4), at(6, -4)], 1.5);
    kit.next();
    blade([[-2, 6], [2.2, 6], [4.6, 22], [4, 38], [-3.4, 54], [-0.4, 38], [0.6, 22]], 1.7);
    blade([[1.2, 8], [2.2, 6], [4.6, 22], [4, 38], [-3.4, 54], [2.6, 37], [3.2, 22]], 2.2, BRIGHT);
  },
  woodAxe({ kit, at, shaft, blade }) {
    kit.next();
    shaft(-16, 40, 2);
    kit.ball(WOOD, at(-16, 1), 2.8);
    kit.next().limb([176, 52, 44], at(33, -5), at(33, 3), 5, 4.6);
    kit.next();
    blade([[2, 29], [9, 26], [9, 41], [2, 38]], 3, [176, 52, 44]);
    blade([[8, 26.4], [14, 23], [16, 33], [14, 44], [8, 40.6]], 2.4, BRIGHT);
  },
  pitchfork({ kit, at, shaft }) {
    kit.next();
    shaft(-34, 38, 1.9);
    kit.limb(DULL, at(34), at(40), 2.6, 2.4);
    kit.next().rod(DULL, [at(48, -9), at(43, -8), at(40, -3), at(40, 3), at(43, 8), at(48, 9)], 1.4);
    for (const out of [-9, -3, 3, 9]) { kit.limb(DULL, at(Math.abs(out) > 5 ? 47 : 40, out), at(54, out), 1.4, 1.2); kit.spike(BRIGHT, at(53, out), at(64, out), 1.4); }
  },
  cane({ kit, at }) {
    const black: Rgb = [84, 54, 36];
    kit.next().limb(black, at(-1), at(33), 1.9, 1.5);
    kit.next().limb(GOLD, at(-2, -4.6), at(-2, 5.6), 2.4, 2);
    kit.limb(GOLD, at(3), at(5.4), 2.3, 2.3);
    kit.next().limb(STEEL, at(33), at(36.5), 1.8, 1.6);
  },
  brandingIron(t) {
    const { kit, at } = t;
    kit.next().limb(DULL, at(-13), at(35), 1.4, 1.4);
    kit.next().limb(GRIP, at(-13), at(-1), 2.4, 2.4);
    hoop(t, HOT, at(42), t.way, t.edge, 7, 1.6);
    kit.limb(HOT, at(35.6), at(48.4), 1.5, 1.5);
    kit.limb(HOT, at(42, -6.4), at(42, 6.4), 1.5, 1.5);
  },
  twoManSaw({ kit, at, blade }) {
    // One handle in both hands, and at the far end the one of who isn't there.
    kit.next().limb(WOOD, at(-16), at(5), 2.5, 2.3);
    kit.next();
    blade([[-3, 4], [3, 4], [8, 18], [10, 34], [8, 50], [3, 62], [-3, 62]], 1.4, DULL);
    for (let k = 0; k < 12; k++) { const y = 7 + k * 4.7; const out = 3 + Math.sin(((y - 4) / 58) * Math.PI) * 6.6; kit.spike(BRIGHT, at(y, out - 1), at(y + 1.4, out + 4.6), 1.9, 0.5); }
    kit.next().limb(WOOD, at(62, -8), at(62, 8), 2.4, 2.4);
  },
  scythe({ kit, at, shaft, blade }) {
    kit.next();
    shaft(-36, 46, 2);
    for (const [k, s] of [[-8, 1], [12, -1]] as const) kit.next().limb(WOOD, at(k), at(k + 1, 7 * s), 1.8, 1.9);
    kit.next();
    blade([[-2, 42], [-2, 48], [10, 50], [21, 45], [31, 32], [20, 39], [10, 43]], 1.8);
    blade([[2, 42.6], [10, 43], [20, 39], [31, 32], [20, 41.4], [10, 45.4]], 2.4, BRIGHT);
    kit.limb(DULL, at(41), at(48), 2.8, 2.8);
  },
  pickaxe({ kit, at, shaft }) {
    kit.next();
    shaft(-14, 40, 2.1);
    kit.next().rod(DULL, [at(33, -11), at(36.4, -5), at(37, 0), at(36.4, 5), at(33, 11)], 2.7);
    for (const s of BOTH) kit.spike(BRIGHT, at(33.6, s * 10), at(26, s * 21), 2.7);
    kit.next().limb(DULL, at(33), at(41), 3.3, 3.3);
  },
  slingshot({ kit, at, string }) {
    kit.next().limb(WOOD, at(0, -8), at(0, 5), 2.2, 2.3);
    for (const s of BOTH) kit.rod(WOOD, [at(0, 5), at(1, 10, s * 5), at(1.4, 18, s * 6.4)], 1.7);
    kit.next().limb(BRASS, at(3), at(5.4), 2.7, 2.7);
    const pouch = string ? at(-15, 15) : at(-3, 9);
    kit.next();
    for (const s of BOTH) kit.rod([150, 98, 62], [at(1.4, 17, s * 6.4), add(pouch, [0, 0, 0])], 0.8);
    kit.next().ball(GRIP, pouch, [2.4, 2.6, 3]);
  },
  derringer({ kit, at }) {
    kit.next();
    for (const y of [4.4, 1.4]) kit.limb(BLUED, at(1, y), at(12, y), 1.7, 1.7);
    kit.next().limb(STEEL, at(-2.6, 3), at(3, 3), 2.9, 3);
    kit.spike(DULL, at(-2, 5), at(-4.6, 8.4), 1.3);
    kit.next().limb(WOOD, at(-1, 1), at(-4.6, -6), 2.2, 3.1);
  },
  repeater(t) { longGun(t, { long: 40, wood: 24, lock: BRASS, lever: true }); t.kit.next().limb(BLUED, t.at(20, -0.6), t.at(36, -0.4), 1.3, 1.3); },
  carbine(t) { longGun(t, { long: 30, wood: 21, lock: DULL }); hoop(t, DULL, t.at(0, -4.6), t.way, t.edge, 2.6, 0.7, 8); t.kit.next().limb(BRASS, t.at(19, 1), t.at(21.4, 1), 3.1, 3.1); },
  longRifle(t) { longGun(t, { long: 58, wide: 1.4, wood: 46, lock: DULL }); for (const k of [22, 34, 45]) t.kit.limb(BRASS, t.at(k), t.at(k + 1.6), 2.9 - k * 0.01, 2.9 - k * 0.01); t.kit.next().ball(BRASS, t.at(-15, -2, 3.2), [3.4, 2.4, 1]); },
  buffaloRifle(t) {
    longGun(t, { long: 48, wide: 2.7, wood: 27, lock: STEEL });
    // As long as its barrel nearly: how far a buffalo is.
    t.kit.next().limb(BRASS, t.at(-3, 7.6), t.at(27, 7.6), 1.7, 1.9);
    for (const k of [0, 22]) t.kit.limb(DULL, t.at(k, 3), t.at(k, 7), 1.1, 1.1);
  },
  lasso(t) {
    const { kit, hand, way } = t;
    const [x, y, z]: [V, V, V] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    if (way[1] < 0.2) {
      // Thrown: the rope flies out, and its noose opens.
      kit.next().rod(ROPE, Array.from({ length: 9 }, (_, k): V => t.at(k * 4.6, Math.sin(k * 0.9) * 2.6)), 1.1);
      return void hoop(t, ROPE, t.at(48), way, z, 11.5, 1.2);
    }
    if (way[0] < -0.3) {
      // It turns over the head.
      const middle: V = add(hand, [10, 17, -6]);
      kit.next().rod(ROPE, [hand, add(middle, x, -18)], 1.1);
      return void hoop(t, ROPE, middle, x, z, 18, 1.2);
    }
    for (const [r, off] of [[10.4, -1.6], [9.4, 0], [10, 1.6]] as const) hoop(t, ROPE, add(hand, [0, -r, off]), x, y, r, 1.1);
    kit.next().rod(ROPE, [hand, onGround(add(hand, [7, -20, 3])), onGround(add(hand, [5, -29, 4]))], 1.1);
  },
  shovel({ kit, at, shaft, blade }) {
    kit.next();
    shaft(-26, 34, 2);
    kit.next().rod(WOOD, [at(-26), at(-29, -5), at(-34, -5), at(-34, 5), at(-29, 5), at(-26)], 1.5);
    kit.next();
    blade([[-7.4, 34], [7.4, 34], [8, 47], [4.6, 55], [0, 59], [-4.6, 55], [-8, 47]], 2.2, DULL);
    blade([[-6, 50], [6, 50], [4.4, 55], [0, 59], [-4.4, 55]], 3, BRIGHT);
    kit.limb(STEEL, at(30), at(42), 2.6, 1.6);
  },
  treeTrunk({ kit, at }) {
    const [bark, wood]: [Rgb, Rgb] = [[104, 70, 44], [214, 172, 114]];
    kit.next().limb(bark, at(-16), at(45), 3.2, 9);
    for (const k of [4, 41]) kit.next().limb(DULL, at(k), at(k + 2.6), 5.6 + (k > 9 ? 3.8 : 0), 5.8 + (k > 9 ? 3.8 : 0));
    kit.next().limb(wood, at(45), at(46.6), 8.4, 8.2);
    kit.limb(shade(wood, 0.76), at(46.6), at(47), 5, 5);
    for (const [k, a, b] of [[16, 1, 0.3], [27, -0.9, 0.5], [36, 0.3, -1]] as const) { kit.next().limb(bark, at(k, a * 4, b * 4), at(k + 5, a * 13, b * 13), 2.6, 1.9); kit.limb(wood, at(k + 5, a * 13, b * 13), at(k + 5.4, a * 13.8, b * 13.8), 1.8, 1.8); }
    kit.next().ball([88, 128, 58], at(36, -13, 6), [5, 3.4, 5]);
  },
} satisfies Partial<Record<Weapon, (t: Tools) => void>>;
