/** What is at hand on a ship (Crit and Run's Buccaneering): its tools, guns with a flint, and what was caught. Each as arms.ts does its own. */
import { GOLD, shade, STEEL, type Weapon } from '../people.js';
import type { Rgb } from '../looks.js';
import { add, bend, between, type V } from './kit.js';
import { BRIGHT, DULL, GRIP, WOOD, type Tools } from './arms.js';
import { onGround, ROPE } from './moreArms.js';

const [WALNUT, BRASS, IRON]: [Rgb, Rgb, Rgb] = [[118, 72, 40], [204, 160, 78], [92, 98, 114]];
const [ICE, FISH]: [Rgb, Rgb] = [[176, 214, 236], [104, 138, 176]];
const BOTH = [1, -1] as const;

/** The lock of a gun with a flint: a plate, the cock and the pan. */
const flintAt = ({ kit, at }: Tools, x: number, y: number, off = 0) => {
  kit.next().limb(BRASS, at(x - 4, y - 1.6, off), at(x + 4, y - 1.6, off), 2.6, 2.4);
  kit.next().rod(DULL, [at(x - 3, y + 1, off), at(x - 5, y + 5, off), at(x - 1, y + 6.6, off)], 1.1);
  kit.ball(STEEL, at(x + 3, y + 2, off), 1.6);
};
/** One with a round butt, `off` its flat side. */
function flint(t: Tools, off = 0) {
  const { kit, at } = t;
  kit.next().limb(WALNUT, at(-1, 0.4, off), at(15, 1.2, off), 2.4, 2);
  kit.next().limb(IRON, at(3, 3.2, off), at(21, 3.4, off), 1.7, 1.5);
  kit.limb(BRASS, at(19, 3.4, off), at(21.6, 3.4, off), 2.2, 2.4);
  kit.next().limb(WALNUT, at(0, 0.6, off), at(-6, -7, off), 2.3, 2.9);
  kit.next().ball(BRASS, at(-6.6, -8, off), 3.3);
  flintAt(t, 2, 3.4, off);
}
/** From the shoulder to `long`: the wood goes along to `wood`. */
function musketOf(t: Tools, long: number, wood: number, wide: number) {
  const { kit, at } = t;
  kit.next().limb(IRON, at(4, 2.4), at(long, 2.4), wide * 1.1, wide);
  kit.next().limb(WALNUT, at(-4, 0), at(wood, 0.6), 3, 2.2);
  kit.next().limb(WALNUT, at(-23, -5.4), at(-3, 0), 4.6, 2.8);
  kit.limb(BRASS, at(-24.4, -5.8), at(-22.8, -5.3), 4.8, 4.8);
  kit.next().rod(DULL, [at(4, -2.4), at(1, -5.4), at(-4, -4.8), at(-5, -1.6)], 0.8);
  flintAt(t, 0, 3);
}

export const SEA_ARMS = {
  belayingPin({ kit, at }) {
    kit.next().limb(WOOD, at(-8), at(5), 2.4, 1.9);
    kit.ball(WOOD, at(-8), 2.8);
    kit.next().limb(BRASS, at(5), at(7.4), 3.2, 3.6);
    kit.next().limb(WOOD, at(7.4), at(29), 3.4, 2.7);
    kit.ball(WOOD, at(29), 2.8);
  },
  hookHand({ kit, at }) {
    kit.next().limb(GRIP, at(-4), at(4), 5.4, 4.8);
    kit.limb(BRASS, at(3), at(5.4), 5.2, 4.8);
    kit.next().rod(BRIGHT, [at(5), at(13), at(19, 2), at(23, 7), at(22, 13), at(17, 16)], 1.9);
    kit.spike(BRIGHT, at(17.6, 15.8), at(9, 15), 1.9);
  },
  guttingKnife({ kit, at, blade }) {
    kit.next().limb(WOOD, at(-7), at(4), 2.2, 2);
    kit.limb(BRASS, at(3.4), at(5.2), 2.4, 2.4);
    kit.next();
    blade([[-2, 5], [2.4, 5], [5.4, 15], [4.4, 26], [-1, 34], [-2.2, 20]], 1.6);
    blade([[1.4, 6], [2.4, 5], [5.4, 15], [4.4, 26], [-1, 34], [3, 22]], 2.2, BRIGHT);
    // The hook on its back, for what is inside.
    kit.spike(BRIGHT, at(27, -0.6), at(19, -7), 1.7);
  },
  cutlass({ kit, at, blade }) {
    kit.next().limb(GRIP, at(-6), at(5), 2, 2);
    // A shell over the hand.
    kit.next().sheet(BRASS, [-1, 0, 1].map((s) => [[-7, 1], [-5, 7], [0, 9], [5, 7], [7, 1]].map(([k, o]) => at(k!, o! * (s ? 0.86 : 1), s * 4.6))));
    kit.limb(BRASS, at(5.4, -5), at(5.4, 5), 1.8, 1.8);
    kit.next();
    blade([[-3, 6], [2.6, 6], [5.6, 20], [7.4, 34], [4, 46], [-3.6, 52], [-1.6, 38], [-2.6, 22]], 1.9);
    blade([[1, 8], [2.6, 6], [5.6, 20], [7.4, 34], [4, 46], [-3.6, 52], [4.2, 35], [3, 21]], 2.5, BRIGHT);
  },
  boatHook({ kit, at, shaft }) {
    kit.next();
    shaft(-34, 42, 1.9);
    kit.limb(BRASS, at(37), at(44), 2.8, 2.5);
    kit.next().spike(BRIGHT, at(43), at(60), 2.3);
    kit.next().rod(DULL, [at(44), at(48, 6), at(46, 12), at(40, 13)], 1.7);
    kit.spike(BRIGHT, at(41, 13), at(33, 10), 1.7);
  },
  oar({ kit, at, shaft, blade }) {
    kit.next();
    shaft(-40, 34, 2);
    kit.next().limb(GRIP, at(-6), at(6), 2.6, 2.6);
    kit.next();
    blade([[-2, 28], [2, 28], [7, 38], [7.4, 58], [4.6, 64], [-4.6, 64], [-7.4, 58], [-7, 38]], 2.4, shade(WOOD, 1.24));
    blade([[-7.2, 48], [7.2, 48], [7.4, 56], [-7.4, 56]], 3.2, GOLD);
  },
  fryingPan({ kit, at }) {
    kit.next().limb(GRIP, at(-9), at(3), 2.2, 1.9);
    kit.limb(IRON, at(2), at(16), 1.6, 1.8);
    kit.next().limb(IRON, at(27, 0, -1.8), at(27, 0, 1.8), 10.6, 12);
    kit.next().limb(shade(IRON, 0.6), at(27, 0, 1.7), at(27, 0, 2.4), 10.4, 10.4);
  },
  anchor(t) {
    const { kit, at, shaft } = t;
    kit.next();
    shaft(-18, 42, 2.7, IRON);
    // Its ring and its stock at this end, the flukes at the other.
    kit.next().rod(IRON, Array.from({ length: 11 }, (_, k): V => { const a = (k / 10) * Math.PI * 2; return at(-22 + Math.cos(a) * 4.4, Math.sin(a) * 4.4); }), 1.2);
    kit.next().limb(WOOD, at(-13, 0, -11), at(-13, 0, 11), 2.5, 2.5);
    kit.next().rod(IRON, [at(27, -18), at(36, -14), at(42, -7), at(44, 0), at(42, 7), at(36, 14), at(27, 18)], 3);
    for (const s of BOTH) kit.next().spike(BRIGHT, at(33, s * 14), at(17, s * 19), 5.2, 0.5);
    kit.next().rod(ROPE, [at(-20, 3), onGround(add(at(-20, 4), [3, -8, 2])), onGround(add(at(-16, 2), [6, -16, 4]))], 1.2);
  },
  frozenSwordfish({ kit, at, blade }) {
    // By the tail, in both hands.
    kit.next();
    blade([[-9, -20], [-2, -12], [2, -12], [9, -20], [3, -6], [-3, -6]], 2, FISH);
    kit.next().limb(FISH, at(-9), at(10), 2.4, 5.6);
    kit.limb(FISH, at(10), at(28), 5.6, 4);
    kit.next().limb(GRIP, at(-5), at(4), 3.6, 4.8);
    kit.next().limb([226, 236, 240], at(4, 2.6), at(28, 2.4), 3.6, 2.8);
    blade([[-4, 10], [-13, 18], [-4, 24]], 1.8, shade(FISH, 0.7));
    kit.next().spike(BRIGHT, at(27), at(62), 3.2);
    for (const s of BOTH) kit.next().ball([30, 34, 44], at(27, -1, s * 3.6), 1.2);
    // Ice that never thaws.
    for (const [k, o, f] of [[0, 4, 2], [14, 6, -2], [22, -5, 2]] as const) kit.next().spike(ICE, at(k, o * 0.6, f), at(k - 6, o * 2.1, f * 1.6), 2.6);
    kit.next().ball(ICE, at(16, -3.6, 2), [4, 4, 3.4]);
  },
  ballAndChain({ kit, at, way }) {
    kit.next().limb(GRIP, at(-6), at(3), 2.6, 2.6);
    kit.next().limb(DULL, at(2.4), at(5), 3.2, 3.2);
    kit.next();
    const [from, ball] = [at(5), way[1] < 0.2 ? at(25) : onGround(add(at(5), [3, -22, 0]))];
    for (let k = 0; k < 6; k++) kit.ball(k % 2 ? STEEL : DULL, between(from, ball, k / 6), 1.7);
    kit.next().ball(IRON, ball, 7.6);
    kit.next().limb(shade(IRON, 1.4), add(ball, [0, 6.6, 0]), add(ball, [0, 8.4, 0]), 2.4, 2.4);
  },
  flintlock(t) { flint(t); },
  braceOfPistols(t) { for (const off of [3.4, -3.4]) flint(t, off); },
  harpoon({ kit, at, shaft }) {
    kit.next();
    shaft(-28, 30, 1.7);
    kit.limb(DULL, at(28), at(44), 2, 1.3);
    kit.next().spike(BRIGHT, at(42), at(56), 2.4, 0.6);
    for (const s of BOTH) kit.spike(BRIGHT, at(47, s), at(38, s * 7.4), 1.7);
    // Its line, wound round.
    for (const k of [6, 9, 12]) kit.next().limb(ROPE, at(k), at(k + 2), 2.8, 2.8);
  },
  blunderbuss(t) {
    const { kit, at } = t;
    musketOf(t, 27, 20, 2.6);
    kit.next().limb(BRASS, at(24, 2.4), at(35, 2.4), 2.8, 6.4);
    kit.limb([34, 32, 38], at(35, 2.4), at(35.5, 2.4), 5, 5);
  },
  musket(t) {
    const { kit, at } = t;
    musketOf(t, 56, 48, 1.5);
    for (const k of [20, 33, 46]) kit.limb(BRASS, at(k, 1), at(k + 1.8, 1), 3.2, 3.2);
  },
  cannonball({ kit, at }) {
    kit.next().ball(IRON, at(5), 7);
    kit.next().ball(shade(IRON, 1.5), at(8.4, 2.6, 2.6), 2);
    // A strap to throw it with.
    kit.next().rod(GRIP, Array.from({ length: 13 }, (_, k): V => { const a = (k / 12) * Math.PI * 2; return at(5 + Math.cos(a) * 7.2, Math.sin(a) * 7.2); }), 1.2);
  },
  giantSlingshot({ kit, at, string }) {
    // The fork of a tree.
    kit.next().limb(WOOD, at(0, -14), at(0, 6), 2.9, 3);
    for (const s of BOTH) kit.rod(WOOD, [at(0, 5), at(1, 13, s * 8), at(1.6, 28, s * 11)], 2.3);
    kit.next();
    for (const s of BOTH) kit.limb(BRASS, at(1.4, 23, s * 10.4), at(1.5, 26, s * 10.8), 3, 3);
    const pouch = string ? at(-19, 21) : at(-5, 15);
    kit.next();
    for (const s of BOTH) kit.rod([176, 96, 70], [at(1.5, 26, s * 11), pouch], 1.1);
    kit.next().ball(GRIP, pouch, [3.4, 3.8, 5]);
    if (string) kit.next().ball(IRON, add(pouch, [1.8, 1, 0]), 3.4);
  },
  tableFork({ kit, at }) {
    kit.next().limb(STEEL, at(-10), at(20), 2.2, 1.5);
    kit.ball(GOLD, at(-10), 2.5);
    kit.next().limb(STEEL, at(20, -5), at(20, 5), 1.7, 1.7);
    for (const o of [-5, 0, 5]) { kit.limb(STEEL, at(20, o), at(27, o), 1.5, 1.4); kit.spike(BRIGHT, at(27, o), at(36, o), 1.5); }
  },
  ladle({ kit, at }) {
    kit.next().limb(STEEL, at(-9), at(27), 1.6, 1.5);
    kit.limb(GRIP, at(-9), at(-1), 2.3, 2.1);
    kit.next().ball(DULL, at(31, 3), [6, 6, 6]);
    kit.next().ball([196, 104, 52], at(31, 6), [4.6, 4.6, 4.6]);
  },
  palmTree({ kit, at }) {
    const bark: Rgb = [150, 112, 70];
    kit.next().limb(bark, at(-18), at(38), 5.4, 3.7);
    for (let k = 0; k < 8; k++) kit.next().limb(shade(bark, k % 2 ? 0.76 : 0.88), at(-15 + k * 7), at(-13 + k * 7), 6 - k * 0.2, 5.2 - k * 0.2);
    // Its leaves bend back over the trunk; two coconuts held on.
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const out = (r: number, along: number) => at(along, Math.cos(a) * r, Math.sin(a) * r);
      const leaf = bend(5, out(1, 38), out(9, 48), out(18, 46), out(22, 32));
      const c: Rgb = k % 2 ? [86, 146, 66] : [66, 122, 58];
      kit.next().pipe(c, leaf, 2.2, 0.8);
      for (let n = 1; n < 5; n++) kit.spike(c, leaf[n]!, add(leaf[n]!, add(at(-7), at(0), -1)), 3.8, 0.7);
    }
    for (const s of BOTH) kit.next().ball([104, 68, 42], at(36, s * 4.6, 3), 3.7);
  },
  shipBell({ kit, at, shaft }) {
    kit.next();
    shaft(-41, 28, 2);
    kit.next().rod(WOOD, [at(27), at(33, 3), at(35, 9), at(32, 14)], 1.9);
    const top = at(32, 14);
    kit.next().limb(DULL, top, add(top, [0, -3, 0]), 1.1, 1.1);
    kit.next().limb(GOLD, add(top, [0, -16, 0]), add(top, [0, -5, 0]), 8.4, 4);
    kit.ball(GOLD, add(top, [0, -5, 0]), [4, 3, 4]);
    kit.next().limb(shade(GOLD, 0.76), add(top, [0, -17.4, 0]), add(top, [0, -15.4, 0]), 9.4, 8.8);
    kit.next().ball(DULL, add(top, [0, -19, 0]), 2.4);
  },
} satisfies Partial<Record<Weapon, (t: Tools) => void>>;
