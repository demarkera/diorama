/** What is at hand in an old house of an old city, at night (Crit and Run's Nightmare): off the desk, the kitchen wall and the chimney, out of the museum and the harbor. Each as arms.ts does its own. */
import { GOLD, shade, STEEL, type Weapon } from '../people.js';
import type { Rgb } from '../looks.js';
import { add, between, type V } from './kit.js';
import { BRIGHT, DULL, GRIP, WOOD, type Tools } from './arms.js';
import { onGround, ROPE } from './moreArms.js';
import { longGun } from './westArms.js';

const [BRASS, IRON, SILVER, WALNUT, BLUED]: [Rgb, Rgb, Rgb, Rgb, Rgb] = [[204, 160, 78], [92, 94, 104], [226, 232, 240], [118, 72, 40], [84, 92, 110]];
const [IVORY, WAX, HOT, FLAME, RED]: [Rgb, Rgb, Rgb, Rgb, Rgb] = [[238, 228, 204], [246, 240, 222], [255, 158, 56], [255, 232, 140], [178, 44, 44]];
const BOTH = [1, -1] as const;

/** Turned on a lathe: rings along a rod, so thick at each place. */
const turned = ({ kit, at }: Tools, c: Rgb, rings: [along: number, r: number][]) => rings.slice(1).forEach(([to, r], k) => { const [from, was] = rings[k]!; kit.next().limb(c, at(from), at(to), was, r); });
/** Along a line and back, a few times round something. */
const wound = ({ kit, at }: Tools, c: Rgb, from: number, to: number, r: number, thick: number) => {
  const n = Math.round((to - from) / (thick * 1.7));
  for (let k = 0; k <= n; k++) { const y = from + ((to - from) * k) / n; kit.next().limb(shade(c, k % 2 ? 0.86 : 1), at(y - thick, 0.4), at(y + thick * 0.4, -0.4), r, r); }
};
/** What a barbed head looks like from both sides. */
const barbs = ({ kit, at, blade }: Tools, from: number, long: number, c: Rgb = STEEL) => {
  kit.next();
  blade([[-1.6, from], [1.6, from], [6.4, from + long * 0.34], [2.4, from + long * 0.42], [0, from + long], [-2.4, from + long * 0.42], [-6.4, from + long * 0.34]], 1.8, c);
  kit.next().limb(BRIGHT, at(from + long * 0.3), at(from + long * 0.92), 0.9, 0.3);
};

export const NIGHT_ARMS = {
  letterOpener(t) {
    const { kit, at, blade } = t;
    turned(t, IVORY, [[-9, 1.4], [-6, 2.4], [-2, 1.5], [2, 2.2]]);
    kit.next().ball(BRASS, at(-9.6), 2.2); kit.next().limb(BRASS, at(2, -4.4), at(2, 4.4), 1.4, 1.4);
    kit.next(); blade([[-1.9, 2.6], [1.9, 2.6], [1.6, 17], [0, 26], [-1.6, 17]], 1.2, SILVER);
  },
  candlestick(t) {
    const { kit, at } = t;
    // Held by the top, the foot of it goes first.
    turned(t, [188, 194, 204], [[-9, 4], [-6, 2], [-2, 1.8], [4, 2.4], [6, 1.7], [17, 2.1], [19, 4], [21, 2], [27, 2.4], [29, 8.6], [32, 9.4]]);
    kit.next().limb(DULL, at(32), at(34.4), 9.4, 8.4); for (const k of [5, 20, 29]) kit.next().limb(BRASS, at(k), at(k + 1.4), k === 29 ? 9 : 3.8, k === 29 ? 9.4 : 3.8);
    kit.next().limb(GRIP, at(-2), at(4), 2.6, 2.6);
    kit.next().limb(WAX, at(-9), at(-15), 2.1, 2); kit.next().ball(WAX, at(-11, 2.2), 1.1);
  },
  cleaver({ kit, at, blade }) {
    kit.next().limb(WOOD, at(-8), at(4), 2, 2.4);
    for (const k of [-5, 0]) kit.next().ball(BRASS, at(k, 0, 2.2), 0.9);
    kit.next(); blade([[-3, 4], [3, 4], [8.6, 8], [9.4, 29], [-3.4, 30]], 1.7);
    blade([[7.4, 8.4], [8.6, 8], [9.4, 29], [8, 29.4]], 2.3, BRIGHT);
    kit.next().ball([40, 36, 42], at(26, -0.4, 0.8), 1.5); kit.ball([40, 36, 42], at(26, -0.4, -0.8), 1.5);
  },
  kitchenKnife({ kit, at, blade }) {
    kit.next().limb([58, 40, 34], at(-9), at(3), 2.1, 2.3);
    for (const k of [-6, -1]) kit.next().ball(STEEL, at(k, 0, 2), 0.8);
    kit.next().limb(DULL, at(3), at(5.4), 2.5, 2.2);
    kit.next(); blade([[-2.4, 5], [4.6, 5], [4.4, 18], [2.6, 28], [-2.4, 39]], 1.5);
    blade([[3.6, 5.6], [4.6, 5], [4.4, 18], [2.6, 28], [-2.4, 39], [1.4, 27], [3.2, 17]], 2.1, BRIGHT);
  },
  firePoker({ kit, at }) {
    kit.next().limb(BRASS, at(-13), at(-10.6), 2.8, 2.4); kit.next().limb(GRIP, at(-10), at(1), 2, 2);
    kit.next().limb(IRON, at(1), at(41), 1.5, 1.4);
    for (const k of [6, 9, 12, 15]) kit.next().limb(shade(IRON, 1.3), at(k, 0.7), at(k + 1.4, -0.7), 2, 2);
    kit.next().pipe(IRON, [at(31), at(33, 5), at(29, 8.4)], 1.6, 1); kit.next().spike([232, 104, 48], at(40), at(50), 1.7);
  },
  museumSword({ kit, at, blade }) {
    kit.next().limb(RED, at(-15), at(4), 2.1, 2.1); for (const k of [-11, -5, 1]) kit.next().limb(GOLD, at(k), at(k + 1.2), 2.5, 2.5);
    kit.next().ball(GOLD, at(-17), 3.6); kit.ball(RED, at(-17, 0, 2.4), 1.9);
    kit.next().pipe(GOLD, [at(7.6, -11), at(5.4, -5), at(5, 0), at(5.4, 5), at(7.6, 11)], 2.1, 2.1); for (const s of BOTH) kit.next().ball(GOLD, at(8.4, s * 11.6), 2.6);
    kit.next(); blade([[-4.4, 6], [4.4, 6], [3.8, 56], [0, 67.5], [-3.8, 56]], 2.2); blade([[-1, 8], [1, 8], [0.8, 50], [-0.8, 50]], 3, DULL);
    blade([[3.2, 8], [4.4, 6], [3.8, 56], [0, 67.5], [2.8, 55]], 2.8, BRIGHT);
    // Its number, still on a string. It is on loan.
    kit.next().rod(ROPE, [at(5, 9, 1), at(1, 12, 3), at(-3, 12, 3)], 0.7); kit.next().box(IVORY, at(-6.4, 12, 3), [5.4, 7, 1.4]); kit.box(RED, at(-6.4, 12, 3.6), [3, 1.2, 1]);
  },
  whalingLance(t) {
    const { kit, at, shaft, blade } = t;
    kit.next(); shaft(-34, 34, 2.1);
    kit.next().limb(IRON, at(28), at(56), 2.3, 1.3); wound(t, ROPE, 24, 31, 2.9, 1.2);
    kit.next(); blade([[-1.2, 55], [1.2, 55], [4.4, 62], [3.4, 69], [0, 75], [-3.4, 69], [-4.4, 62]], 1.7); kit.next().limb(BRIGHT, at(58), at(72), 0.9, 0.3);
    kit.next().pipe(ROPE, [at(-30, 1), at(-24, -4, 2), at(-12, -5, 3), at(0, -3, 3)], 0.9, 0.9);
  },
  swordCane({ kit, at, blade }) {
    // A cane, until it isn't.
    kit.next().limb(shade(GRIP, 0.8), at(-11), at(3), 1.9, 1.9);
    kit.next().ball(SILVER, at(-13), 3.4); kit.next().limb(SILVER, at(2.4), at(5), 2.5, 2.5);
    kit.next(); blade([[-1.5, 5], [1.5, 5], [1, 42], [0, 53], [-1, 42]], 1.5, BRIGHT);
  },
  crowbar({ kit, at }) {
    const red: Rgb = [176, 52, 46];
    kit.next().limb(red, at(-13), at(33), 1.9, 1.9); kit.next().limb([58, 50, 52], at(-6), at(5), 2.5, 2.5);
    kit.next().pipe(red, [at(32), at(39, 1.4), at(43, 6), at(41, 11.4)], 2, 1.9);
    for (const s of BOTH) kit.next().spike(DULL, at(41.4, 10.6, s * 1.2), at(34, 14, s * 2.4), 1.6);
    kit.next().spike(DULL, at(-12), at(-20, 1.4), 2);
  },
  silverKnives({ kit, at, blade }) {
    // Out of the drawer with the good ones: one to throw, the rest to come.
    kit.next(); blade([[-1.7, 3], [2, 3], [2.4, 14], [0, 23], [-1.6, 15]], 1.2, SILVER); kit.next().limb(GRIP, at(-9), at(2), 2.3, 1.6); kit.next().limb(BRASS, at(1.4), at(3.6), 2.2, 2.2);
    for (const s of BOTH) { const [a, b, c]: V[] = [at(-8, s * 5, -3), at(2, s * 6.4, -3), at(15, s * 10, -3)] as [V, V, V]; kit.next().limb(shade(GRIP, 1.2), a!, b!, 2, 1.3); kit.next().spike(SILVER, b!, c!, 2.2, 0.5); }
  },
  revolver({ kit, at }) {
    kit.next().limb(BLUED, at(3, 4.4), at(24, 4.4), 1.8, 1.6); kit.limb(BLUED, at(4, 1.8), at(18, 1.8), 1, 1);
    kit.next().limb(STEEL, at(-3, 3), at(5, 3), 3.4, 3.4); for (const [y, z] of [[5.6, 0], [3, 2.8], [3, -2.8]] as const) kit.next().limb(shade(STEEL, 0.6), at(-2, y, z), at(4, y, z), 1, 1);
    kit.next().spike(DULL, at(-4, 5), at(-8, 9.6), 1.5); kit.next().ball(BRIGHT, at(23, 6.6), 0.9);
    kit.next().limb(WALNUT, at(-2.4, 1), at(-6.4, -8), 2.3, 3.2); kit.next().ball(BRASS, at(-6.8, -8.6), 2);
    kit.next().rod(BRASS, [at(3, 0.4), at(3, -4), at(-2, -4.4), at(-3, -1)], 0.8);
  },
  armyRifle(t) {
    const { kit, at, blade } = t;
    longGun(t, { long: 39, wide: 1.5, wood: 33, lock: STEEL });
    // The bolt, a sling, and a bayonet that nobody asked for.
    kit.next().limb(BRIGHT, at(-1, 2.6, 2), at(-1, 0.6, 7), 1, 1); kit.next().ball(BRIGHT, at(-1, 0, 8), 1.9); kit.next().box(DULL, at(4, -4), [5, 6, 3.4]);
    kit.next().rod([88, 60, 40], [at(30, -1.6), at(17, -7), at(0, -9), at(-16, -6.4)], 1.1);
    kit.next(); blade([[-0.8, 37], [2.4, 37], [1.6, 49], [-0.2, 54]], 1.2, BRIGHT);
  },
  sawedOff({ kit, at }) {
    // Two barrels that somebody made short, in a hurry.
    kit.next(); for (const s of BOTH) kit.limb(BLUED, at(2, 3, s * 1.9), at(20, 3, s * 1.9), 2.3, 2.3);
    for (const s of BOTH) { kit.next().limb([30, 28, 34], at(19.6, 3, s * 1.9), at(20.6, 3, s * 1.9), 1.7, 1.7); kit.next().spike(DULL, at(-3, 5, s * 1.8), at(-6, 9, s * 1.8), 1.3); }
    kit.next().limb(WALNUT, at(7, 0.6), at(16, 0.8), 2.9, 2.4); kit.next().limb(STEEL, at(-4, 2), at(5, 2), 3.9, 3.9);
    kit.next().limb(WALNUT, at(-3, 0.6), at(-12, -5), 3, 2.6); wound({ kit, at: (k: number, o = 0, z = 0) => at(k, o - 3.4 + (k + 9) * 0.62, z) } as Tools, [70, 58, 60], -10, -7, 3.1, 1);
  },
  elephantGun(t) {
    const { kit, at } = t;
    longGun(t, { long: 50, wide: 2.2, wood: 25, lock: BRASS });
    kit.next().limb(BLUED, at(5, 6.4), at(50, 6.4), 2.5, 2.2); kit.limb(DULL, at(47, 6.4), at(50, 6.4), 2.9, 2.9);
    for (const k of [12, 30]) kit.next().limb(BRASS, at(k, 4), at(k + 2, 4), 4.6, 4.6);
    // The shoulder remembers: a pad on the stock, and the next two on the side.
    kit.next().limb([112, 60, 48], at(-26, -5.2), at(-23, -4.6), 5, 5); for (const k of [-16, -12]) { kit.next().limb(BRASS, at(k, -3, 4), at(k + 1, 2, 4), 1.4, 1.4); kit.next().ball(DULL, at(k + 1.2, 3, 4), 1.4); }
  },
  harpoonGun(t) {
    const { kit, at } = t;
    kit.next().limb(IRON, at(4, 1.6), at(32, 1.6), 4, 3.6); for (const k of [6, 17, 28]) kit.next().limb(BRASS, at(k, 1.6), at(k + 2.4, 1.6), 4.8, 4.8);
    kit.next().limb(WALNUT, at(-7, 0.4), at(8, 0.8), 3.9, 3.7); kit.next().limb(WALNUT, at(-24, -5), at(-6, 0), 4.6, 2.9);
    kit.next().limb(DULL, at(30, 1.6), at(48, 1.6), 1.4, 1.4); barbs({ ...t, at: (k: number, o = 0, z = 0) => at(k, o + 1.6, z), blade: (outline, deep, c) => t.blade(outline.map(([a, b]) => [a + 1.6, b]), deep, c) } as Tools, 46, 17);
    // The line, on its drum under the barrel.
    for (const s of BOTH) kit.next().limb(BRASS, at(13, -6.4, s * 3.4), at(13, -6.4, s * 4.8), 6, 6); kit.next().limb(ROPE, at(13, -6.4, -3.4), at(13, -6.4, 3.4), 4.8, 4.8);
    kit.next().rod(ROPE, [at(17, -8), at(30, -6), at(40, 0), at(47, 1.6)], 0.9);
  },
  curtainRope(t) {
    const { kit, at } = t;
    const [c, tassel]: [Rgb, Rgb] = [ROPE, [170, 44, 62]];
    // Two tassels that are heavier than they look.
    const loop = (r: number, y: number) => Array.from({ length: 15 }, (_, k): V => { const a = (k / 14) * Math.PI * 2; return onGround(at(y + Math.cos(a) * r, Math.sin(a) * r * 0.8, (k % 2) * 0.8)); });
    for (const [r, y] of [[9, 9], [7.4, 8]] as const) kit.next().rod(shade(c, r > 8 ? 1 : 0.84), loop(r, y), 1.5);
    for (const s of BOTH) {
      const [a, b] = [onGround(at(16, s * 5, s)), onGround(at(29, s * 11, s * 2))]; kit.next().rod(c, [a, onGround(add(between(a, b, 0.5), [0, 2, 0])), b], 1.5);
      kit.next().ball(tassel, b, 3.4); const end = onGround(at(40, s * 14, s * 2)); kit.next().limb(tassel, b, end, 2.4, 4.8); for (const q of [-2.6, 0, 2.6]) kit.next().spike(shade(tassel, 1.3), add(end, [0, 0, q]), onGround(at(45, s * 15 + q * 0.4, s * 2 + q)), 1.5);
    }
  },
  bigScissors({ kit, at, blade }) {
    for (const s of BOTH) {
      kit.next().rod(BRASS, Array.from({ length: 13 }, (_, k): V => { const a = (k / 12) * Math.PI * 2; return at(-6 + Math.cos(a) * 6.4, s * 5 + Math.sin(a) * 4.4, s * 0.8); }), 1.5);
      kit.next().limb(BRASS, at(0, s * 4, s * 0.8), at(10, 0, s * 0.8), 1.8, 1.9);
      kit.next(); blade([[-s * 2, 8], [s * 2, 9], [s * 6.6, 32], [s * 7, 45], [s * 3, 31]], s > 0 ? 1.5 : 1.9, s > 0 ? BRIGHT : [206, 216, 228]);
    }
    kit.next().ball(DULL, at(11, 0, 1.6), 2.2); kit.ball(DULL, at(11, 0, -1.6), 2.2);
  },
  curtainPole(t) {
    const { kit, at, shaft } = t;
    kit.next(); shaft(-36, 48, 2.4, [104, 60, 40]);
    kit.next().ball(GOLD, at(49.6), 3.4); kit.next().ball(GOLD, at(54), 4.6); kit.next().spike(GOLD, at(56), at(64), 3); kit.next().limb(GOLD, at(-37), at(-33), 3, 3);
    // It still has its rings, and a bit of the curtain.
    for (const k of [22, 28, 34, 40]) kit.next().rod(BRASS, Array.from({ length: 10 }, (_, n): V => { const a = (n / 9) * Math.PI * 2; return at(k + Math.sin(a) * 0.8, Math.cos(a) * 4 - 1, Math.sin(a) * 4); }), 0.8);
    kit.next().sheet([134, 38, 58], [0, 1, 2].map((r) => [22, 28, 34, 40].map((k, n): V => add(at(k, 0, 0), [n % 2 ? 1.6 : -1.2, -4 - r * (6 + (n % 2) * 3), (n % 2 ? 1 : -1) * 1.4]))));
  },
  watchHook(t) {
    const { kit, at, shaft } = t;
    kit.next(); shaft(-34, 42, 1.9);
    kit.next().limb(IRON, at(36), at(44), 2.7, 2.4); kit.next().spike(DULL, at(44), at(60), 2.2);
    kit.next().pipe(DULL, [at(44, 1), at(50, 6), at(48, 13), at(41, 14)], 1.9, 1); kit.next().spike(BRIGHT, at(42, 14.4), at(35, 11.4), 1.4);
    for (const k of [-10, 8, 24]) kit.next().limb(BRASS, at(k), at(k + 1.6), 2.4, 2.4);
    // A light on it, for the corners.
    kit.kept(() => { kit.next().rod(IRON, [at(32, 1), at(32, 7), at(29, 8)], 0.9); kit.next().limb(IRON, at(28, 8), at(26, 8), 2, 3.6); kit.next().limb(FLAME, at(26, 8), at(19, 8), 3, 3); kit.next().ball(HOT, at(22, 8), 3.4); kit.next().limb(IRON, at(19, 8), at(17.4, 8), 3.6, 3.2); });
  },
} satisfies Partial<Record<Weapon, (t: Tools) => void>>;
