/** What is at hand between the stars (Crit and Run's Outer Space): tools of a ship, and what shines when it cuts. Each as arms.ts does its own. */
import { GOLD, shade, STEEL, type Weapon } from '../people.js';
import type { Rgb } from '../looks.js';
import { add, between, type V } from './kit.js';
import { BRIGHT, DULL, GRIP, type Tools } from './arms.js';
import { GUN, LIGHT, onGround, POLY } from './moreArms.js';

/** The enamel of an old rocket, and brass that was polished. */
const [ENAMEL, ORANGE, BRASS]: [Rgb, Rgb, Rgb] = [[226, 232, 238], [222, 124, 70], [214, 172, 84]];
const CORE: Rgb = [240, 254, 255];
const BOTH = [1, -1] as const;

/** A blade of light: `wide` to each side, from `from` to `to`, and white inside. */
const beam = ({ kit, blade }: Tools, from: number, to: number, wide: number) => {
  kit.next();
  blade([[-wide, from], [wide, from], [wide, to - wide * 2], [0, to], [-wide, to - wide * 2]], wide * 0.8, LIGHT);
  blade([[-wide * 0.36, from + 1], [wide * 0.36, from + 1], [wide * 0.36, to - wide * 2], [0, to - wide], [-wide * 0.36, to - wide * 2]], wide * 1.1, CORE);
};
/** Rings that get smaller towards the muzzle: that is how one knows it shoots rays. */
const rings = ({ kit, at }: Tools, from: number, y: number, n: number, r: number, each = 3.4) => { for (let k = 0; k < n; k++) kit.next().limb(k % 2 ? ENAMEL : LIGHT, at(from + k * each, y), at(from + k * each + 1.5, y), r - k * 0.7, r - k * 0.7); };
/** A round thing with an edge of light, flat towards the edge. */
const disc = (t: Tools, middle: V, r: number) => {
  t.kit.next().limb(GUN, add(middle, t.flat, -1), add(middle, t.flat, 1), r * 0.62, r * 0.62);
  t.kit.rod(LIGHT, Array.from({ length: 13 }, (_, k): V => { const a = (k / 12) * Math.PI * 2; return add(add(middle, t.way, Math.cos(a) * r), t.edge, Math.sin(a) * r); }), 1.2);
  t.kit.limb(BRASS, add(middle, t.flat, -1.6), add(middle, t.flat, 1.6), r * 0.2, r * 0.2);
};

export const SPACE_ARMS = {
  laserKnife(t) {
    const { kit, at } = t;
    kit.next().limb(ENAMEL, at(-7), at(4), 2, 2.2);
    kit.limb(BRASS, at(3.6), at(5.4), 2.8, 2.4);
    kit.ball(ORANGE, at(-7.4), 2.4);
    beam(t, 5.6, 25, 1.7);
  },
  wrench({ kit, at, blade }) {
    kit.next().limb(STEEL, at(-11), at(24), 2.2, 2.4);
    kit.limb(ORANGE, at(-10), at(3), 2.8, 2.8);
    kit.next();
    blade([[-4, 22], [4, 22], [8.4, 28], [8, 39], [3.6, 36], [3, 30], [-3, 30], [-3.6, 36], [-8, 39], [-8.4, 28]], 3.4, DULL);
    blade([[7, 29], [8.4, 28], [8, 39], [5.4, 37]], 4, BRIGHT);
  },
  hullCutter(t) {
    const { kit, at, blade } = t;
    kit.next().limb(GUN, at(-9), at(24), 2, 2);
    kit.limb(ORANGE, at(-8), at(2), 2.8, 2.8);
    kit.next();
    blade([[1, 14], [8, 13], [10, 26], [1, 27]], 3, ENAMEL);
    kit.next();
    blade([[8, 11], [13, 14], [14, 21], [11, 29]], 1.8, LIGHT);
    blade([[8.6, 13], [11.4, 16], [12, 21], [10, 27]], 2.4, CORE);
  },
  clawGlove({ kit, at }) {
    kit.next().limb(ENAMEL, at(-12), at(-1), 5.4, 6.4);
    kit.limb(ORANGE, at(-10), at(-7.6), 6.4, 6.6);
    kit.next().ball(GUN, at(2), [6.6, 6, 6.6]);
    for (const k of [-4.4, 0, 4.4]) { kit.next().limb(DULL, at(5, 1, k), at(13, 2.6, k * 1.2), 1.7, 1.6); kit.spike(BRIGHT, at(13, 2.6, k * 1.2), at(28, -1, k * 1.5), 1.8); }
    kit.next().ball(LIGHT, at(3, 6), 2.2);
  },
  laserSword(t) {
    const { kit, at } = t;
    kit.next().limb(ENAMEL, at(-9), at(6), 2.3, 2.5);
    for (const k of [-6, -2.4]) kit.limb(GUN, at(k), at(k + 1.6), 2.8, 2.8);
    kit.ball(ORANGE, at(-10), 2.7);
    // Two small fins for a guard.
    for (const s of BOTH) kit.next().spike(BRASS, at(5, s * 2), at(9, s * 9), 2.4, 0.6);
    kit.next().limb(BRASS, at(5), at(8), 3.4, 2.8);
    beam(t, 8, 53, 2.6);
  },
  laserAxe(t) {
    const { kit, at, blade } = t;
    kit.next().limb(ENAMEL, at(-14), at(40), 2.1, 2.1);
    for (const k of [-10, 14]) kit.limb(ORANGE, at(k), at(k + 5), 2.8, 2.8);
    kit.next().limb(GUN, at(25), at(39), 3.6, 3.6);
    kit.next();
    blade([[3, 26], [14, 18], [19, 31], [14, 46], [3, 38]], 1.8, LIGHT);
    blade([[4, 28], [12, 23], [15, 31], [12, 41], [4, 36]], 2.6, CORE);
    kit.next().spike(DULL, at(32, -3), at(32, -13), 3);
  },
  energySpear({ kit, at }) {
    kit.next().limb(ENAMEL, at(-34), at(38), 1.9, 1.9);
    for (const k of [-20, 18]) kit.limb(ORANGE, at(k), at(k + 7), 2.6, 2.6);
    kit.limb(GRIP, at(-5), at(6), 2.6, 2.6);
    kit.next().limb(BRASS, at(37), at(41), 3.6, 2.6);
    for (const s of BOTH) kit.next().spike(BRASS, at(38, s * 2), at(45, s * 8), 1.8);
    kit.next().spike(LIGHT, at(41), at(62), 3.6, 0.6);
    kit.spike(CORE, at(41), at(56), 2.4, 0.8);
  },
  gravityStaff({ kit, at }) {
    kit.next().limb(ENAMEL, at(-42), at(38), 1.9, 1.9);
    for (const k of [-24, -6, 24]) kit.limb(GUN, at(k), at(k + 4), 2.6, 2.6);
    // A small world that is held by nothing, with a ring round it.
    kit.next().rod(BRASS, [at(37), at(40, 5), at(46, 7)], 1.5);
    kit.rod(BRASS, [at(37), at(40, -5), at(46, -7)], 1.5);
    kit.next().ball(LIGHT, at(49), 5.4);
    kit.next().rod(BRASS, Array.from({ length: 17 }, (_, k): V => { const a = (k / 16) * Math.PI * 2; return at(49 + Math.sin(a) * 3, Math.cos(a) * 9, Math.sin(a) * 8); }), 0.9);
    kit.next().ball(ENAMEL, at(56.4, 4, 3), 1.8);
  },
  magnetMace({ kit, at }) {
    kit.next().limb(GUN, at(-12), at(24), 2.2, 2.2);
    kit.limb(GRIP, at(-11), at(3), 2.8, 2.8);
    // A magnet as in a picture book: red, with bright ends.
    kit.next().rod([206, 58, 50], [at(41, -9), at(32, -9.4), at(26, -5), at(24.6, 0), at(26, 5), at(32, 9.4), at(41, 9)], 3.6);
    for (const s of BOTH) { kit.next().limb(BRIGHT, at(40, s * 9), at(46, s * 9), 3.9, 3.9); kit.next().rod(LIGHT, [at(47, s * 9), at(50, s * 5), at(48, s * 3), at(51, s * 0.4)], 0.8); }
  },
  asteroidDrill({ kit, at }) {
    kit.next().limb(GUN, at(-22), at(13), 2.7, 2.7);
    kit.limb(GRIP, at(-6), at(4), 3.4, 3.4);
    kit.next().limb(ORANGE, at(12), at(27), 7, 7.6);
    kit.limb(GUN, at(18), at(21), 8, 8);
    kit.next().rod(DULL, [at(14, 6), at(12, 12), at(20, 13), at(24, 7)], 1.5);
    kit.next().limb(STEEL, at(27), at(31), 6.4, 8);
    kit.next().spike(DULL, at(31), at(58), 8);
    // The groove that winds up to the point.
    kit.next().rod(BRIGHT, Array.from({ length: 27 }, (_, k): V => { const q = k / 28; const [a, r] = [q * 21, 8.2 * (1 - q)]; return at(31 + q * 27, Math.cos(a) * r, Math.sin(a) * r); }), 1.1);
  },
  giantLaserSword(t) {
    const { kit, at } = t;
    kit.next().limb(ENAMEL, at(-14), at(8), 2.8, 3.2);
    for (const k of [-11, -5, 1]) kit.limb(ORANGE, at(k), at(k + 2.4), 3.5, 3.5);
    kit.ball(BRASS, at(-15), 3.6);
    kit.next().limb(GUN, at(8, -11), at(8, 11), 3.4, 3.4);
    for (const s of BOTH) kit.next().spike(BRASS, at(8, s * 11), at(15, s * 14), 3);
    beam(t, 11, 65, 5);
  },
  dockingHook({ kit, at, shaft }) {
    kit.next();
    shaft(-36, 40, 2.1, STEEL);
    for (const k of [-14, 6]) kit.limb(ORANGE, at(k), at(k + 7), 2.8, 2.8);
    kit.next().limb(GUN, at(36), at(43), 4, 4.4);
    kit.next().rod(DULL, [at(42), at(50, 2), at(57, 8), at(56, 16), at(48, 18), at(42, 14)], 2.5);
    kit.spike(BRIGHT, at(42.4, 14.4), at(36, 8), 2.5);
    kit.next().spike(BRIGHT, at(42, -2), at(56, -9), 2.6);
    kit.next().ball(LIGHT, at(40, 5), 2.2);
  },
  needleBlade({ kit, at }) {
    kit.next().limb(ENAMEL, at(-8), at(4), 2, 2);
    // A saucer over the hand.
    kit.next().limb(BRASS, at(4), at(6.6), 7.4, 4.6);
    kit.next().limb(DULL, at(6), at(14), 1.9, 1.3);
    kit.next().spike(LIGHT, at(13), at(60), 1.5);
    kit.next().ball(ORANGE, at(-9), 2.4);
  },
  cometFlail({ kit, at, way }) {
    kit.next().limb(ENAMEL, at(-12), at(18), 2.1, 2.1);
    kit.limb(ORANGE, at(-11), at(1), 2.8, 2.8);
    kit.limb(BRASS, at(17), at(20), 2.9, 2.9);
    const [from, ball] = [at(20), way[1] < 0.2 ? at(39) : onGround(add(at(20), [9, -20, 0]))];
    kit.next();
    for (let k = 0; k < 5; k++) kit.ball(k % 2 ? STEEL : DULL, between(from, ball, k / 5), 1.6);
    kit.next().ball(LIGHT, ball, 6);
    kit.ball(CORE, add(ball, [2, 1.6, 0]), 4.4);
    // Its tail, always behind it.
    for (const o of [-1, 0, 1]) kit.next().spike(LIGHT, add(ball, [-3, o * 2.6, o * 2]), add(ball, [-19 + Math.abs(o) * 5, 5 + o * 5, o * 5]), 3.2);
  },
  throwingDiscs(t) {
    disc(t, t.at(9), 8.4);
    disc(t, t.at(4, -5, 4), 7.4);
  },
  dartGun({ kit, at }) {
    kit.next().limb(ENAMEL, at(-3, 2.6), at(12, 2.6), 3, 2.8);
    kit.next().limb(GUN, at(12, 2.6), at(26, 2.6), 1.3, 1.3);
    kit.next().limb(ORANGE, at(1, 6.4), at(9, 6.4), 2.4, 2.4);
    kit.next().limb(GRIP, at(0, 0), at(-4, -7), 2.2, 2.7);
    kit.next().spike([232, 92, 92], at(25, 2.6), at(33, 2.6), 1.4);
    for (const s of BOTH) kit.spike([232, 92, 92], at(27, 2.6), at(22, 2.6 + s * 4), 1.2, 0.5);
  },
  pocketLaser(t) {
    const { kit, at } = t;
    kit.next().limb(ENAMEL, at(-4, 2.4), at(9, 2.4), 2.4, 2.2);
    kit.next().limb(GRIP, at(-1, 1), at(-4, -5.4), 2, 2.3);
    rings(t, 9.4, 2.4, 2, 3, 2.8);
    kit.next().ball(LIGHT, at(16, 2.4), 1.8);
    kit.next().spike(ORANGE, at(-2, 4), at(-7, 8.4), 1.7, 0.5);
  },
  laserRifle(t) {
    const { kit, at } = t;
    kit.next().limb(ENAMEL, at(-7, 1), at(16, 1.4), 3.6, 3);
    kit.next().limb(ORANGE, at(-22, -3), at(-6, 0.4), 4.4, 2.6);
    kit.next().limb(GUN, at(15, 1.4), at(37, 1.4), 1.7, 1.5);
    rings(t, 18, 1.4, 4, 4, 4.4);
    kit.next().ball(LIGHT, at(39, 1.4), 2.4);
    kit.next().limb(GRIP, at(2, -1), at(-1, -8), 2.1, 2.4);
    kit.next().limb(GUN, at(-1, 6.4), at(9, 6.4), 1.8, 1.8);
  },
  rayGun(t) {
    const { kit, at } = t;
    // A bulb behind, a fin on top, rings before.
    kit.next().ball(ORANGE, at(1, 3.6), [6.4, 5, 5]);
    kit.next().limb(ENAMEL, at(4, 3.6), at(12, 3.6), 3.6, 2.6);
    rings(t, 12, 3.6, 3, 5);
    kit.next().limb(GUN, at(21, 3.6), at(25, 3.6), 1.4, 1.4);
    kit.next().ball(LIGHT, at(26.4, 3.6), 2.6);
    kit.next().spike(BRASS, at(1, 7.4), at(-7, 14), 3, 0.4);
    kit.next().limb(GRIP, at(0, 0.4), at(-4.4, -7.4), 2.4, 3);
  },
  plasmaRifle(t) {
    const { kit, at } = t;
    kit.next().limb(GUN, at(-9, 0), at(13, 0.6), 4.4, 4.2);
    kit.next().limb(ENAMEL, at(-23, -3), at(-8, 0), 4.6, 3);
    // The jar where it is kept.
    kit.next().limb(LIGHT, at(-1, 7), at(9, 7), 4, 4);
    for (const k of [-3, 9]) kit.next().limb(BRASS, at(k, 7), at(k + 2, 7), 4.6, 4.6);
    kit.next().limb(DULL, at(13, 0.6), at(30, 0.6), 2.6, 2.4);
    kit.next().limb(BRASS, at(29, 0.6), at(36, 0.6), 2.6, 5.4);
    kit.next().ball(LIGHT, at(35, 0.6), 3.2);
    kit.next().rod(POLY, [at(10, 7), at(17, 6), at(20, 2)], 1);
    kit.next().limb(GRIP, at(1, -2), at(-2, -9), 2.2, 2.4);
  },
  scatterGun({ kit, at }) {
    kit.next().limb(ENAMEL, at(-6, 1), at(12, 1), 4, 4.4);
    kit.next().limb(ORANGE, at(-22, -4), at(-5, 0.4), 4.6, 2.8);
    // Five mouths.
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; const [y, z] = [Math.cos(a), Math.sin(a)]; kit.next().limb(GUN, at(11, 1 + y * 2.4, z * 2.4), at(31, 1 + y * 5, z * 5), 1.7, 2); kit.limb(LIGHT, at(31, 1 + y * 5, z * 5), at(32.4, 1 + y * 5.2, z * 5.2), 1.6, 1.4); }
    kit.next().limb(BRASS, at(19, 1), at(21.4, 1), 6.4, 6.6);
    kit.next().limb(GRIP, at(2, -2), at(-1, -9), 2.2, 2.4);
  },
  longLaser(t) {
    const { kit, at } = t;
    kit.next().limb(ENAMEL, at(-8, 0), at(16, 0.6), 3.2, 2.6);
    kit.next().limb(ORANGE, at(-23, -4), at(-7, 0), 4.4, 2.4);
    kit.next().limb(GUN, at(15, 0.6), at(56, 0.6), 1.5, 1.2);
    rings(t, 24, 0.6, 5, 4.6, 6);
    kit.next().ball(LIGHT, at(57, 0.6), 2.4);
    // A small telescope of brass.
    kit.next().limb(BRASS, at(-4, 6.6), at(13, 6.6), 1.9, 2.8);
    kit.ball(LIGHT, at(13.6, 6.6), 2.3);
    for (const s of BOTH) kit.next().limb(GUN, at(33, 0, s), at(29, -9, s * 6), 0.9, 0.9);
  },
  plasmaCannon({ kit, at }) {
    kit.next().limb(ENAMEL, at(-16, 0), at(12, 0), 7, 6.6);
    kit.next().limb(ORANGE, at(-10, 0), at(-7, 0), 7.8, 7.8);
    kit.next().limb(GUN, at(-25, -2), at(-15, 0), 5, 5.4);
    kit.next().limb(DULL, at(12, 0), at(40, 0), 4.6, 5);
    for (const k of [16, 24, 32]) kit.next().limb(LIGHT, at(k, 0), at(k + 2.6, 0), 6.2, 6.2);
    kit.next().limb(BRASS, at(39, 0), at(46, 0), 5, 8);
    kit.next().ball(LIGHT, at(45, 0), 5.4);
    kit.next().rod(POLY, [at(-6, 7), at(0, 12), at(8, 12), at(12, 6)], 1.5);
  },
  tangleOrbs(t) {
    const { kit, at, way } = t;
    const knot = at(6);
    const out = way[1] < 0.2;
    kit.next().ball(GRIP, at(0), 2.6);
    for (const [k, [x, y, z]] of ([[16, 2, 0], [10, -9, 8], [8, -11, -8]] as V[]).entries()) {
      const end = out ? at(22 + k * 3, y, z) : onGround(add(knot, [x, y - 6, z]));
      kit.next().rod(GUN, [at(0), knot, end], 0.9);
      kit.next().ball(LIGHT, end, 4.6);
      kit.next().limb(BRASS, add(end, [0, -1, 0]), add(end, [0, 1, 0]), 5.2, 5.2);
    }
  },
  screwdriver({ kit, at, blade }) {
    kit.next().limb(ORANGE, at(-9), at(5), 3.4, 2.8);
    for (const s of BOTH) kit.next().limb(shade(ORANGE, 0.7), at(-7, s * 2.6), at(3, s * 2.4), 1, 1);
    kit.next().limb(STEEL, at(5), at(26), 1.5, 1.4);
    kit.next();
    blade([[-1.4, 25], [1.4, 25], [2.8, 31], [2.4, 34], [-2.4, 34], [-2.8, 31]], 1.6, BRIGHT);
    kit.limb(GOLD, at(4.4), at(6.4), 2.6, 2.2);
  },
} satisfies Partial<Record<Weapon, (t: Tools) => void>>;
