/** The other weapons of the SRD, and those of a city of tomorrow (Crit and Run's Cyberpunk): each as arms.ts does its own. */
import { GOLD, shade, STEEL, type Weapon } from '../people.js';
import type { Rgb } from '../looks.js';
import { add, cross, unit, type V } from './kit.js';
import { BRIGHT, DULL, GRIP, WOOD, type Tools } from './arms.js';

/** Black steel, what is moulded, and what glows. */
export const [GUN, POLY, LIGHT]: [Rgb, Rgb, Rgb] = [[66, 73, 88], [42, 47, 57], [70, 225, 240]];
const LEATHER: Rgb = [134, 82, 44];
export const ROPE: Rgb = [168, 122, 74];
const BOTH = [1, -1] as const;

/** What hangs further down than the ground lies on it. */
export const onGround = ([x, y, z]: V): V => [x, Math.max(2, y), z];
/** A lash from the end of its handle: it hangs in a loop, and swung forward it flies out. */
function lash({ at, d }: Tools, from: number, long: number): V[] {
  const start = at(from);
  if (d[1] < 0.5) return Array.from({ length: 15 }, (_, k) => {
    const t = k / 14;
    // One long wave, its end falling.
    return add(at(from + t * (long - 11), 0, Math.sin(t * 5) * 3), [0, Math.sin(t * Math.PI) * 9 - 13 * t * t, 0]);
  });
  // Raised over the head it trails behind them.
  const trails = start[1] > 64 ? -4 : 1;
  return Array.from({ length: 17 }, (_, k): V => {
    const t = k / 16;
    // Up a little out of the hand, over, and down beside the leg with a curl at its end.
    return onGround(add(add(start, d, 13 * Math.sin(Math.min(1, t * 1.6) * Math.PI * 0.75)), [9 * t * trails + (t > 0.7 ? Math.sin((t - 0.7) * 16) * 5 : 0), -58 * t * t * (long / 60), Math.sin(t * 5) * 4]));
  });
}
/** Three small ones between the fingers. */
function fan({ hand, way, edge, flat }: Tools, each: (to: V, across: V, place: (along: number, out?: number) => V) => void) {
  for (const lean of [-0.42, 0, 0.42]) {
    const to = unit(add(way, edge, lean));
    const across = cross(flat, to);
    each(to, across, (along, out = 0) => add(add(hand, to, along), across, out));
  }
}

export const MORE_ARMS = {
  // ---------- the SRD ----------
  greatclub({ kit, at }) {
    kit.next().limb(WOOD, at(-14), at(48), 2.8, 7.6);
    kit.ball(WOOD, at(48), 7.6);
    for (const [k, a, b] of [[22, 5, 1], [36, -6, 3], [47, 4, 6]] as const) kit.ball(shade(WOOD, 0.8), at(k, a, b), 2.6);
    kit.next();
    for (const [k, r] of [[27, 6.2], [41, 7.5]] as const) kit.limb(DULL, at(k), at(k + 3), r, r + 0.3);
  },
  lightHammer({ kit, at, shaft }) {
    kit.next();
    shaft(-9, 23, 1.7);
    kit.next().limb(DULL, at(22, -7), at(22, 7), 3.5, 3.5);
    for (const s of BOTH) kit.limb(BRIGHT, at(22, s * 7), at(22, s * 8.6), 4.1, 4.1);
    kit.limb(GOLD, at(25), at(27), 2.2, 2.2);
  },
  warhammer({ kit, at, shaft }) {
    kit.next();
    shaft(-14, 38);
    kit.next().limb(DULL, at(34, -4), at(34, 10), 4.4, 5);
    kit.limb(BRIGHT, at(34, 10), at(34, 13), 6.2, 6.2);
    kit.spike(STEEL, at(34, -3), at(32, -17), 3.4);
    kit.spike(STEEL, at(37), at(48), 2.6);
    kit.limb(GOLD, at(26), at(28.5), 2.6, 2.6);
  },
  maul({ kit, at, shaft }) {
    kit.next();
    shaft(-30, 46, 2.3);
    kit.next().limb(DULL, at(42, -15), at(42, 15), 8, 8);
    for (const s of BOTH) kit.limb(STEEL, at(42, s * 13), at(42, s * 17), 9.2, 9.2);
    kit.limb(GOLD, at(31), at(34), 3.2, 3.2);
    kit.limb(GRIP, at(-18), at(-4), 2.7, 2.7);
  },
  morningstar({ kit, at, way, edge, flat, shaft }) {
    kit.next();
    shaft(-12, 29);
    kit.limb(GOLD, at(26), at(29), 2.7, 2.7);
    const c = at(36);
    kit.next().ball(DULL, c, 6.2);
    const side = (a: number, b: number, e: number) => unit(add(add([way[0] * a, way[1] * a, way[2] * a], edge, b), flat, e));
    for (const p of [[1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [1, 1, 1], [1, 1, -1], [1, -1, 1], [1, -1, -1], [-1, 1, 1], [-1, 1, -1], [-1, -1, 1], [-1, -1, -1]] as const) { const to = side(p[0], p[1], p[2]); kit.spike(BRIGHT, add(c, to, 5), add(c, to, 13), 2); }
  },
  warPick({ kit, at, shaft, blade }) {
    kit.next();
    shaft(-13, 38);
    kit.next();
    blade([[1, 30], [9, 31], [23, 21], [13, 36], [1, 38]], 3.4, BRIGHT);
    kit.limb(DULL, at(34, -1), at(34, -8), 3, 3.9);
    kit.limb(DULL, at(29), at(39), 2.8, 2.8);
  },
  scimitar({ kit, hilt, blade }) {
    hilt(5, 4, 6.5);
    kit.next();
    blade([[-2.6, 6], [2.8, 6], [5, 18], [4.6, 30], [0, 42], [-10, 52], [-5, 40], [-2, 28], [-1.4, 16]], 1.9);
    blade([[1.8, 8], [2.8, 8], [5, 18], [4.6, 30], [0, 42], [-10, 52], [-0.6, 38], [3, 28], [3.4, 18]], 2.4, BRIGHT);
  },
  glaive({ kit, at, shaft, blade }) {
    kit.next();
    shaft(-36, 40, 2.1);
    kit.limb(GOLD, at(35), at(39), 3, 3);
    kit.next();
    blade([[-2.2, 38], [3, 38], [8, 48], [7.4, 58], [-2, 70], [-2.8, 54]], 2.2);
    blade([[5, 43], [8, 48], [7.4, 58], [-2, 70], [4.6, 56], [5.6, 48]], 2.8, BRIGHT);
  },
  pike({ kit, at, shaft }) {
    kit.next();
    shaft(-36, 52, 1.8);
    for (const s of BOTH) kit.limb(DULL, at(36, s * 1.7), at(52, s * 1.4), 0.8, 0.8);
    kit.next().spike(BRIGHT, at(50), at(67), 3, 0.6);
    kit.limb(GOLD, at(48), at(51), 2.7, 2.7);
  },
  lance({ kit, at }) {
    kit.next().limb(WOOD, at(-22), at(-7), 3.3, 2.1);
    kit.limb(WOOD, at(-7), at(6), 2.1, 2.1);
    // The guard before the hand.
    kit.next().limb(STEEL, at(5), at(11), 9, 3.6);
    kit.next().limb(WOOD, at(9), at(58), 3.5, 1.6);
    for (const k of [19, 32, 45]) kit.limb(GOLD, at(k), at(k + 3), 3.6 - k * 0.018, 3.55 - k * 0.018);
    kit.next().spike(BRIGHT, at(57), at(67), 2.7);
  },
  trident({ kit, at, shaft }) {
    kit.next();
    shaft(-34, 40);
    kit.next().rod(STEEL, [at(50, -8), at(43, -7), at(39, 0), at(43, 7), at(50, 8)], 1.7);
    kit.spike(BRIGHT, at(40), at(63), 2.4);
    for (const s of BOTH) { kit.spike(BRIGHT, at(48, s * 8), at(60, s * 8.6), 2.3); kit.spike(BRIGHT, at(54, s * 8.4), at(50, s * 12), 1.4); }
    kit.limb(GOLD, at(35), at(38), 2.7, 2.7);
  },
  quarterstaff({ kit, at, shaft }) {
    kit.next();
    shaft(-42, 42, 2.1);
    kit.next();
    for (const s of BOTH) kit.limb(STEEL, at(s * 36), at(s * 43), 2.8, 2.8);
    kit.next().limb(shade(WOOD, 0.7), at(-5), at(5), 2.6, 2.6);
  },
  dart(t) {
    fan(t, (to, across, place) => {
      t.kit.next().limb(WOOD, place(-7), place(9), 1.1, 1.1);
      t.kit.spike(BRIGHT, place(8), place(18), 2);
      for (const side of [across, cross(to, across)]) t.kit.plate([200, 60, 50], [[-3.4, -12], [3.4, -12], [1, -5], [-1, -5]], t.hand, to, side, 0.7);
    });
  },
  whip(t) {
    t.kit.next().limb(LEATHER, t.at(-9), t.at(6), 2.4, 1.9);
    t.kit.ball(shade(LEATHER, 0.8), t.at(-9), 2.9);
    t.kit.next().pipe(shade(LEATHER, 1.15), lash(t, 5, 60), 2.4, 1.1);
  },
  blowgun({ kit, at }) {
    kit.next().limb(WOOD, at(-6), at(50), 1.8, 1.6);
    kit.next().limb(STEEL, at(-9), at(-5), 2.9, 2.1);
    for (const k of [10, 30, 47]) kit.limb(STEEL, at(k), at(k + 2.5), 2.3, 2.3);
  },
  net({ kit, hand, way }) {
    // Gathered in the hand; thrown, it opens towards the target.
    const to: V = way[1] < 0.2 ? way : [0, -1, 0];
    const [a, b] = Math.abs(to[1]) > 0.7 ? [[1, 0, 0] as V, [0, 0, 1] as V] : [[0, 1, 0] as V, [0, 0, 1] as V];
    const place = (long: number, wide: number, n: number): V => { const t = (n / 9) * Math.PI * 2; return onGround(add(add(add(hand, to, long), a, Math.cos(t) * wide), b, Math.sin(t) * wide)); };
    kit.next();
    for (let n = 0; n < 9; n++) kit.rod(ROPE, [hand, place(12, 5, n + 0.5), place(24, 10.5, n), place(33, 13, n + 0.5)], 0.75);
    for (const [long, wide] of [[12, 5], [24, 10.5], [33, 13]] as const) kit.rod(ROPE, Array.from({ length: 10 }, (_, n) => place(long, wide, n + (long === 24 ? 0 : 0.5))), 0.75);
    kit.next();
    for (let n = 0; n < 9; n += 2) kit.ball(DULL, place(34, 13, n + 0.5), 2.2);
  },

  // ---------- a city of tomorrow ----------
  switchblade({ kit, at, blade }) {
    kit.next().limb(POLY, at(-6), at(5), 2, 2);
    kit.limb(LIGHT, at(-3, 0, 1.7), at(3, 0, 1.7), 0.8, 0.8);
    kit.next();
    blade([[-2, 5], [2.4, 5], [2.6, 17], [-1.6, 25]], 1.6, BRIGHT);
  },
  baton({ kit, at }) {
    kit.next().limb(POLY, at(-9), at(6), 2.3, 2.3);
    kit.limb(GUN, at(6), at(21), 1.9, 1.9);
    kit.limb(DULL, at(21), at(35), 1.4, 1.4);
    kit.next().ball(LIGHT, at(36), 2.3);
    kit.limb(LIGHT, at(5), at(6.6), 2.6, 2.6);
  },
  machete({ kit, at, blade }) {
    kit.next().limb(GRIP, at(-6), at(5), 2.1, 2.1);
    kit.next();
    blade([[-2.4, 5], [2.6, 5], [4.4, 22], [6.4, 35], [2.4, 41], [-2.6, 36]], 1.7);
    blade([[1.6, 6], [2.6, 5], [4.4, 22], [6.4, 35], [2.4, 41], [3.6, 34], [2.8, 22]], 2.2, BRIGHT);
  },
  katana({ kit, at, blade }) {
    kit.next().limb([70, 47, 30], at(-12), at(5), 1.8, 1.8);
    for (const k of [-9, -5, -1]) kit.limb(GOLD, at(k), at(k + 1.2), 2.1, 2.1);
    kit.next().limb(GOLD, at(5), at(6.4), 4.4, 4.4);
    kit.next();
    blade([[-1.6, 6], [2, 6], [2.4, 26], [0.6, 44], [-5, 57], [-3.4, 43], [-1.2, 26]], 1.6, BRIGHT);
  },
  fireAxe({ kit, at, shaft, blade }) {
    kit.next();
    shaft(-18, 40, 2.1);
    kit.next();
    blade([[1, 27], [9, 21], [14, 32], [10, 43], [1, 38]], 2.6, DULL);
    blade([[9, 21], [14, 32], [10, 43], [11, 32]], 3, BRIGHT);
    kit.spike(DULL, at(33, -1), at(29, -15), 3.2);
  },
  shockSpear({ kit, at }) {
    kit.next().limb(GUN, at(-34), at(41), 1.9, 1.9);
    kit.limb(POLY, at(-6), at(12), 2.5, 2.5);
    kit.next();
    for (const s of BOTH) kit.spike(BRIGHT, at(40, s * 3.6), at(59, s * 2), 1.9);
    kit.limb(DULL, at(39, -5), at(39, 5), 1.9, 1.9);
    kit.next().ball(LIGHT, at(47), 2.7);
    for (const k of [28, 33]) kit.limb(LIGHT, at(k), at(k + 1.6), 2.5, 2.5);
  },
  steelPipe({ kit, at }) {
    kit.next().limb(DULL, at(-15), at(42), 2.6, 2.6);
    kit.next().limb(STEEL, at(38), at(43), 3.6, 3.6);
    kit.limb(DULL, at(43), at(45, 8), 3, 3);
    kit.limb(STEEL, at(44.6, 6.5), at(45.2, 9.5), 3.7, 3.7);
    kit.next().limb(GRIP, at(-12), at(3), 3, 3);
  },
  powerFist({ kit, at }) {
    kit.next().limb(GUN, at(-13), at(1), 5.4, 8);
    kit.next().limb(DULL, at(1), at(8), 8.4, 7.6);
    for (const k of [-5.4, -1.8, 1.8, 5.4]) kit.ball(STEEL, at(8.6, 1.5, k), 2.6);
    kit.next();
    for (const k of [-9, -4]) kit.limb(LIGHT, at(k), at(k + 1.6), k === -9 ? 6.8 : 7.7, k === -9 ? 6.9 : 7.8);
  },
  chainsaw({ kit, at, blade }) {
    kit.next().limb(GOLD, at(-5), at(11), 6.4, 6.8);
    kit.limb(GUN, at(11), at(14), 7, 6);
    kit.next().rod(POLY, [at(-4, -6), at(-3, -12), at(8, -12), at(10, -6)], 1.6);
    kit.limb(POLY, at(-14), at(-5), 2.3, 2.6);
    kit.next();
    blade([[-4.2, 13], [4.2, 13], [4.2, 47], [0, 52], [-4.2, 47]], 2, DULL);
    for (let k = 16; k < 49; k += 5) for (const s of BOTH) kit.spike(BRIGHT, at(k, s * 3.6), at(k + 2.5, s * 8), 1.7);
    kit.spike(BRIGHT, at(50), at(55), 1.8);
  },
  plasmaBlade({ kit, at, blade }) {
    kit.next().limb(GUN, at(-13), at(8), 2.4, 2.6);
    kit.limb(DULL, at(7, -7), at(7, 7), 2.4, 2.4);
    for (const k of [-9, -4]) kit.limb(POLY, at(k), at(k + 2.4), 3, 3);
    kit.next();
    blade([[-3.4, 9], [3.4, 9], [3.4, 58], [0, 66], [-3.4, 58]], 2, LIGHT);
    blade([[-1.2, 10], [1.2, 10], [1.2, 58], [0, 62], [-1.2, 58]], 3, [236, 253, 255]);
  },
  arcGlaive({ kit, at, blade }) {
    kit.next().limb(GUN, at(-36), at(42), 2, 2);
    for (const k of [-12, 8]) kit.limb(POLY, at(k), at(k + 8), 2.7, 2.7);
    kit.next();
    blade([[-3, 38], [1, 38], [2.4, 52], [-3, 62]], 2.6, DULL);
    kit.next();
    blade([[1.4, 40], [7, 47], [8.4, 56], [-2, 66.5], [2.6, 54]], 2, LIGHT);
  },
  monowire(t) {
    t.kit.next().limb(GUN, t.at(-7), t.at(5), 2.2, 2.2);
    t.kit.limb(DULL, t.at(4), t.at(7), 2.9, 1.5);
    const wire = lash(t, 7, 59);
    t.kit.next().rod(LIGHT, wire, 0.8);
    t.kit.ball(DULL, wire.at(-1)!, 2);
  },
  shockHammer({ kit, at }) {
    kit.next().limb(GUN, at(-14), at(34), 2, 2);
    kit.limb(POLY, at(-12), at(0), 2.7, 2.7);
    kit.next().limb(DULL, at(34, -9), at(34, 9), 5.4, 5.4);
    kit.next();
    for (const s of BOTH) kit.limb(LIGHT, at(34, s * 9), at(34, s * 11.4), 6, 6);
    kit.limb(LIGHT, at(27), at(28.6), 2.6, 2.6);
  },
  throwingStars(t) {
    fan(t, (to, across, place) => {
      const star = Array.from({ length: 8 }, (_, k): [number, number] => { const [a, r] = [(k * Math.PI) / 4, k % 2 ? 2.8 : 8.4]; return [Math.sin(a) * r, 13 + Math.cos(a) * r]; });
      t.kit.next().plate(BRIGHT, star, t.hand, to, across, 1.4);
      t.kit.ball(LIGHT, place(13), 1.9);
    });
  },
  // Shot: `out` is up.
  silencedPistol({ kit, at }) {
    kit.next().limb(GUN, at(-3, 3), at(13, 3), 2.7, 2.7);
    kit.next().limb(POLY, at(13, 3.2), at(27, 3.2), 2.4, 2.4);
    kit.limb(POLY, at(1, 1), at(-2, -6), 2.3, 2.6);
    kit.next().limb(LIGHT, at(0, 5.6), at(10, 5.6), 0.8, 0.8);
  },
  magnum({ kit, at }) {
    kit.next().limb(DULL, at(2, 4), at(23, 4), 2.1, 2.1);
    kit.limb(STEEL, at(6, 1), at(20, 1), 1.3, 1.3);
    kit.next().limb(STEEL, at(1, 2.6), at(8, 2.6), 3.9, 3.9);
    kit.spike(DULL, at(-2, 4), at(-5, 8), 1.6);
    kit.next().limb(WOOD, at(0, 1), at(-5, -7), 2.4, 3.1);
  },
  smg({ kit, at }) {
    kit.next().limb(GUN, at(-7, 3), at(15, 3), 3.2, 3.2);
    kit.limb(DULL, at(15, 3), at(23, 3), 1.5, 1.5);
    kit.next().limb(POLY, at(8, 0), at(9, -13), 1.9, 1.9);
    kit.limb(POLY, at(1, 0), at(-2, -6), 2.2, 2.5);
    kit.rod(POLY, [at(-7, 4), at(-15, 4), at(-15, -3)], 1.2);
    kit.next().limb(LIGHT, at(-4, 6.4), at(12, 6.4), 0.9, 0.9);
  },
  snareGun({ kit, at }) {
    kit.next().limb(GUN, at(-5, 2), at(9, 2), 3.4, 3.6);
    kit.next().limb(DULL, at(9, 2), at(21, 2), 3.4, 7);
    kit.limb(POLY, at(0, 0), at(-3, -6), 2.3, 2.6);
    kit.next().ball(ROPE, at(20, 2), 5.6);
    kit.limb(LIGHT, at(8, 2), at(9.8, 2), 4.4, 4.4);
  },
  assaultRifle({ kit, at }) {
    kit.next().limb(GUN, at(-5, 1), at(15, 1), 3.5, 3.1);
    kit.limb(DULL, at(15, 1.6), at(38, 1.6), 1.5, 1.5);
    kit.limb(GUN, at(35, 1.6), at(39, 1.6), 2.3, 2.3);
    kit.next().limb(POLY, at(13, 1), at(25, 1), 2.9, 2.6);
    kit.limb(POLY, at(-22, -1), at(-5, 1), 4.2, 2.4);
    kit.rod(POLY, [at(7, -1), at(8, -8), at(12, -14)], 2.2);
    kit.next().limb(GUN, at(1, 6.4), at(10, 6.4), 1.8, 1.8);
    kit.ball(LIGHT, at(10.6, 6.4), 1.7);
    for (const s of BOTH) kit.limb(LIGHT, at(-2, 1.6, s * 3.2), at(11, 1.6, s * 2.9), 0.8, 0.8);
  },
  railCarbine({ kit, at }) {
    kit.next().limb(GUN, at(-8, 0), at(14, 0), 4, 4);
    kit.limb(POLY, at(-22, -2), at(-8, 0), 4.2, 2.8);
    kit.next();
    for (const s of BOTH) kit.limb(DULL, at(12, 0, s * 3), at(37, 0, s * 2.4), 1.6, 1.4);
    kit.next().limb(LIGHT, at(12), at(35), 1, 1);
    kit.limb(LIGHT, at(4), at(6), 4.5, 4.5);
  },
  shotgun({ kit, at }) {
    kit.next();
    for (const y of [2.6, -0.8]) kit.limb(DULL, at(4, y), at(y > 0 ? 38 : 33, y), 1.9, 1.9);
    kit.limb(STEEL, at(-6, 1), at(7, 1), 3.2, 3.2);
    kit.next().limb(WOOD, at(14, -1), at(25, -1), 3, 3);
    kit.limb(WOOD, at(-22, -4), at(-5, 0.5), 4.4, 2.5);
  },
  sniperRifle({ kit, at }) {
    kit.next().limb(GUN, at(-8, 0), at(15, 0), 3, 2.8);
    kit.limb(DULL, at(15, 0.6), at(56, 0.6), 1.5, 1.3);
    kit.limb(GUN, at(52, 0.6), at(59, 0.6), 2.4, 2.4);
    kit.next().limb(POLY, at(-23, -3), at(-7, 0), 4.2, 2.3);
    for (const s of BOTH) kit.limb(POLY, at(30, 0, s), at(26, -9, s * 6), 0.9, 0.9);
    kit.next().limb(POLY, at(-2, 6.4), at(14, 6.4), 2.3, 2.6);
    kit.ball(LIGHT, at(14.6, 6.4), 2.5);
    kit.ball(LIGHT, at(-2.4, 6.4), 2);
  },
  railgun({ kit, at }) {
    kit.next().limb(GUN, at(-14, 0), at(14, 0), 6, 5.6);
    kit.limb(POLY, at(-25, -3), at(-13, 0), 5, 4.2);
    kit.next();
    for (const s of BOTH) kit.limb(DULL, at(12, 0, s * 4), at(50, 0, s * 3.4), 2.1, 1.9);
    kit.next().limb(LIGHT, at(12), at(48), 1.3, 1.3);
    for (const k of [17, 26, 35, 44]) kit.limb(GUN, at(k), at(k + 2.4), 5.4, 5.4);
    kit.limb(LIGHT, at(-4), at(-2), 6.6, 6.6);
  },
} satisfies Partial<Record<Weapon, (t: Tools) => void>>;
