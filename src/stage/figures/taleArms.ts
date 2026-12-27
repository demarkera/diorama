/** What is at hand in a small town full of legends (Crit and Run's Folclore): out of the kitchen, the field and the party. Each as arms.ts does its own. */
import { shade, STEEL, type Weapon } from '../people.js';
import type { Rgb } from '../looks.js';
import { add, between, type V } from './kit.js';
import { BRIGHT, DULL, GRIP, type Tools } from './arms.js';
import { onGround } from './moreArms.js';

const [WOOD, PALE, BAMBOO]: [Rgb, Rgb, Rgb] = [[134, 88, 52], [208, 160, 108], [196, 146, 92]];
const [RED, YELLOW, GREEN, BLUE]: [Rgb, Rgb, Rgb, Rgb] = [[212, 62, 48], [246, 198, 64], [62, 154, 90], [52, 112, 190]];
const PARTY = [RED, YELLOW, GREEN, BLUE] as const;
const [HOT, SPARK]: [Rgb, Rgb] = [[255, 158, 56], [255, 236, 150]];
const ROPE: Rgb = [198, 164, 112];
const BOTH = [1, -1] as const;

/** A fuse that is lit. */
const fuse = ({ kit }: Tools, from: V, long = 7) => {
  const end = add(from, [-2, long, 1.6]);
  kit.next().rod([70, 60, 54], [from, add(between(from, end, 0.5), [-1.4, 0, 1]), end], 0.8);
  kit.kept(() => { kit.next().ball(HOT, end, 2.4); for (const [x, y, z] of [[4, 3, 0], [-3, 4.4, 1], [0, 5, -3], [-4, 0, -2]] as V[]) kit.next().spike(SPARK, end, add(end, [x, y, z]), 1); });
};
/** A paper rocket on its stick, from where it stands to its point. */
const rocket = ({ kit, at }: Tools, from: number, y: number, z: number, c: Rgb) => {
  kit.next().limb(c, at(from, y, z), at(from + 13, y, z), 2.7, 2.7);
  kit.next().limb(YELLOW, at(from + 4, y, z), at(from + 6.4, y, z), 3, 3);
  kit.next().spike(shade(c, 1.3), at(from + 12.6, y, z), at(from + 21, y, z), 3.4);
};

export const TALE_ARMS = {
  pocketKnife({ kit, at, blade }) {
    kit.next().limb(WOOD, at(-8), at(4), 2.2, 2.6);
    for (const k of [-6, 2]) kit.next().ball(STEEL, at(k, 0, 2.2), 0.9);
    kit.next();
    blade([[-2.2, 4], [2.2, 4], [2.6, 14], [0.6, 20], [-1.6, 17]], 1.6, BRIGHT);
  },
  rollingPin({ kit, at }) {
    kit.next().limb(WOOD, at(-9), at(-1), 2.2, 1.8);
    kit.next().limb(PALE, at(-1), at(25), 5, 5);
    for (const k of [-1.4, 24.4]) kit.next().limb(DULL, at(k), at(k + 1.6), 3.6, 3.6);
    kit.next().limb(WOOD, at(25), at(33), 1.8, 2.2);
    // Flour, still on it.
    kit.next().limb([244, 240, 230], at(8), at(16), 5.2, 5.2);
  },
  caneCutter({ kit, at, blade }) {
    kit.next().limb(WOOD, at(-9), at(5), 2.4, 2.8);
    for (const k of [-5, 1]) kit.next().ball(STEEL, at(k, 0, 2.4), 1);
    // As wide as a hand, blunt at the end, with a hook on its back.
    kit.next();
    blade([[-3, 5], [3, 5], [6.4, 18], [7, 40], [-4, 42], [-3.8, 18]], 2, DULL);
    blade([[-3.6, 41], [-3.8, 33], [-11, 38], [-9.4, 41], [-6.4, 39.6]], 2, DULL);
    blade([[5, 17], [6.6, 18], [7.4, 40], [5.4, 40.4]], 2.6, BRIGHT);
  },
  fishingSpear({ kit, at }) {
    kit.next().limb(BAMBOO, at(-34), at(38), 1.9, 1.8);
    for (const k of [-24, -10, 8, 24]) kit.next().limb(shade(BAMBOO, 0.76), at(k), at(k + 1.4), 2.4, 2.4);
    kit.next().limb(ROPE, at(35), at(41), 2.8, 2.8);
    for (const z of [-1, 0, 1]) { kit.next().rod(DULL, [at(40), at(45, z * 4.4), at(56 + (z ? 0 : 5), z * 5)], 1.1); kit.next().spike(BRIGHT, at(55 + (z ? 0 : 5), z * 5), at(63 + (z ? 0 : 5), z * 5), 1.9); }
    // Its float.
    kit.next().rod(ROPE, [at(36, -2), at(30, -6, 2), at(24, -5, 3)], 0.7);
    kit.next().ball(RED, at(22, -5, 3), 2.8); kit.next().ball([244, 240, 230], at(20.4, -5, 3), 2.2);
  },
  walkingStick({ kit, at }) {
    // A branch, as it grew.
    kit.next().pipe(WOOD, [at(-42), at(-22, 1.4), at(-4, -0.6), at(16, 1), at(34, -1)], 2.2, 2.4);
    for (const [k, y] of [[-20, 2.6], [15, 3], [27, -2.6]] as const) kit.next().ball(shade(WOOD, 1.2), at(k, y), 2.1);
    kit.next().pipe(WOOD, [at(33, -1), at(43, 0), at(50, 5), at(48, 11), at(41, 11)], 2.5, 2);
    kit.next().limb(DULL, at(-43), at(-38), 2.7, 2.8);
    // A gourd to drink from hangs in the crook.
    kit.next().rod(ROPE, [at(41, 11), at(37, 11.4), at(34, 11)], 0.8);
    kit.next().ball([208, 150, 72], at(32, 11), 2.6); kit.next().ball([208, 150, 72], at(27, 11), 4.2); kit.next().limb(RED, at(30, 11), at(31, 11), 2.5, 2.4);
  },
  giantPestle({ kit, at }) {
    kit.next().limb(WOOD, at(-22), at(20), 2.7, 2.7);
    for (const [a, b] of [[-28, -14], [18, 56]] as const) { kit.next().bone(PALE, at(a), at(b), 5.6, b > 20 ? 7.4 : 5); kit.next().limb(shade(PALE, 0.8), at(a + 4), at(a + 6), 6, 6.2); }
    kit.next().ball([244, 240, 230], at(56), 7);
    for (const k of [23, -21]) kit.next().limb(DULL, at(k), at(k + 2.4), 6.6, 6.7);
  },
  canoePaddle({ kit, at, blade }) {
    kit.next().limb(PALE, at(-30), at(24), 2.3, 2.3);
    kit.next().limb(PALE, at(-31, -5), at(-31, 5), 2.2, 2.2);
    kit.next();
    blade([[-2, 18], [2, 18], [8.4, 30], [9, 46], [4.6, 59], [0, 64], [-4.6, 59], [-9, 46], [-8.4, 30]], 2.6, PALE);
    kit.next().limb(DULL, at(17), at(20), 2.8, 2.8);
    // Painted, as each family has it.
    kit.next();
    blade([[-7.6, 32], [7.6, 32], [8.4, 37], [0, 42], [-8.4, 37]], 3.2, RED);
    blade([[-8.4, 43], [0, 48], [8.4, 43], [7.4, 51], [0, 56], [-7.4, 51]], 3.2, [54, 48, 46]);
  },
  greasyPole({ kit, at }) {
    kit.next().limb(PALE, at(-36), at(46), 2.3, 2.3);
    // It shines: that is the grease.
    for (const k of [-26, 6, 26]) kit.next().limb([250, 236, 190], at(k, 1), at(k + 9, 1), 1.8, 1.8);
    kit.next().rod(WOOD, Array.from({ length: 13 }, (_, k): V => { const a = (k / 12) * Math.PI * 2; return at(44, Math.cos(a) * 8, Math.sin(a) * 8); }), 1.4);
    // The prizes hang where nobody comes.
    for (const [k, c] of PARTY.entries()) { const a = (k / 4) * Math.PI * 2 + 0.4; const p = at(44, Math.cos(a) * 8, Math.sin(a) * 8); kit.next().limb(c, p, add(p, [0, -9, 0]), 1, 2.7); }
    kit.next().spike(STEEL, at(45), at(60), 3.4, 0.5);
    kit.next().ball(YELLOW, at(46), 3.2);
  },
  umbrella({ kit, at }) {
    kit.next().limb([52, 44, 48], at(-6), at(12), 1.3, 1.3);
    kit.next().rod([84, 52, 34], [at(-5), at(-11), at(-14, 3), at(-12, 7), at(-8, 7)], 1.7);
    // Closed, its colors folded one over the other.
    for (const [k, c] of [...PARTY, ...PARTY].entries()) { const a = (k / 8) * Math.PI * 2; const [y, z] = [Math.cos(a), Math.sin(a)]; kit.next().limb(c, at(11, y * 3.6, z * 3.6), at(45, y * 0.7, z * 0.7), 2.4, 1); }
    kit.next().limb([244, 240, 230], at(24), at(26), 4.4, 4.2);
    kit.next().spike(BRIGHT, at(44), at(57), 1.5);
  },
  coconutRope({ kit, at, way }) {
    kit.next().limb(WOOD, at(-11), at(15), 2.2, 2.2);
    kit.next().limb(DULL, at(11), at(17), 2.9, 2.9);
    const [from, nut] = [at(16), way[1] < 0.2 ? at(38) : onGround(add(at(16), [9, -20, 0]))];
    kit.next().rod(ROPE, [from, between(from, nut, 0.5), nut], 1.4);
    kit.next().ball([112, 74, 44], nut, [7.4, 7, 7]);
    for (const [x, y, z] of [[4, 4, 3], [-4, 4, -3], [3, -4, -4], [-3, -4, 4], [0, 6, 0]] as V[]) kit.next().spike([158, 114, 70], add(nut, [x, y, z]), add(nut, [x * 1.7, y * 1.7, z * 1.7]), 1.6);
    // Every coconut has a face.
    for (const [y, z] of [[2, 2.4], [2, -2.4], [-2, 0]] as const) kit.next().ball([48, 30, 22], add(nut, [6.2, y, z]), 1.5);
  },
  spinningTops({ kit, at }) {
    for (const [k, y, z, c] of [[9, 1, 0, RED], [3, -6, 5, BLUE]] as [number, number, number, Rgb][]) {
      kit.next().limb(c, at(k, y, z), at(k + 6, y, z), 6.2, 6.6); kit.next().spike(shade(c, 0.8), at(k + 6, y, z), at(k + 15, y, z), 6.4);
      kit.next().limb(YELLOW, at(k + 2, y, z), at(k + 3.8, y, z), 6.8, 6.8); kit.next().limb(PALE, at(k - 4, y, z), at(k, y, z), 1.4, 1.8); kit.next().spike(BRIGHT, at(k + 13, y, z), at(k + 19, y, z), 1.3);
    }
    kit.next().rod(ROPE, [at(0), at(-5, 2, 3), at(-9, -2, 4), at(-13, 1, 2)], 0.9);
  },
  firecracker(t) {
    const { kit, at } = t;
    for (const [y, z, c] of [[0, 0, RED], [4.6, 2.4, RED], [4.6, -2.4, shade(RED, 0.8)]] as [number, number, Rgb][]) { kit.next().limb(c, at(-5, y, z), at(14, y, z), 2.7, 2.7); kit.next().limb(YELLOW, at(10, y, z), at(12, y, z), 3, 3); }
    kit.next().limb(DULL, at(2, 3), at(5, 3), 5.6, 5.6);
    // On a stick, to have a hand left after it.
    kit.next().limb(WOOD, at(-16, 1), at(-4, 2), 1.6, 1.8);
    fuse(t, at(14, 4));
  },
  bottleRocket(t) {
    const { kit, at } = t;
    // A bottle, tied to a piece of a chair.
    kit.next().limb(WOOD, at(-22, -4), at(2, -1), 3.4, 2.6);
    kit.next().limb(GRIP, at(0, -2), at(-3, -9), 2.2, 2.5);
    kit.next().limb([72, 150, 104], at(-6, 3), at(11, 3), 4.6, 4.6); kit.next().limb([72, 150, 104], at(11, 3), at(18, 3), 4.6, 2.2); kit.next().limb([116, 196, 148], at(18, 3), at(24, 3), 2.2, 2.4);
    kit.next().limb([244, 236, 206], at(-1, 3), at(6, 3), 4.9, 4.9);
    for (const k of [-4, 9]) kit.next().limb(ROPE, at(k, 1), at(k + 1.6, 1), 5.6, 5.6);
    rocket(t, 24, 3, 0, RED);
    fuse(t, at(27, 6), 6);
  },
  horseshoe({ kit, at }) {
    const arch = Array.from({ length: 13 }, (_, k): V => { const a = -2.4 + (k / 12) * 4.8; return at(12 + Math.cos(a) * 9, Math.sin(a) * 8); });
    kit.next().rod(DULL, arch, 2.3);
    kit.next().rod(BRIGHT, arch.map((p) => add(p, [0, 0.5, 0])), 1.6);
    // A strip of leather, for a throw that comes back round the post.
    kit.next().rod(WOOD, arch.slice(5, 8).map((p) => add(p, [0, 1.4, 0])), 2.6);
    for (const k of [2, 4, 8, 10]) kit.next().ball([64, 62, 70], add(arch[k]!, [0.6, 1.8, 0]), 1);
  },
  rocketTube(t) {
    const { kit, at } = t;
    kit.next().limb(BAMBOO, at(-26, 1), at(38, 1), 5.2, 5.6);
    for (const k of [-24, -8, 10, 26]) kit.next().limb(shade(BAMBOO, 0.76), at(k, 1), at(k + 1.8, 1), 6.2, 6.2);
    for (const [k, c] of [[-4, RED], [0, YELLOW], [4, BLUE]] as [number, Rgb][]) kit.next().limb(c, at(k + 16, 1), at(k + 18.6, 1), 6, 6);
    kit.next().limb(ROPE, at(-2, 1), at(4, 1), 6, 6);
    kit.next().limb(GRIP, at(2, -4), at(-1, -11), 2.4, 2.6);
    // Three at a time.
    for (const [y, z, c] of [[3.4, 0, RED], [-0.6, 2.6, GREEN], [-0.6, -2.6, BLUE]] as [number, number, Rgb][]) rocket(t, 30, y, z, c);
    fuse(t, at(-20, 6), 6);
  },
  spareBone({ kit, at }) {
    const bone: Rgb = [240, 232, 208];
    kit.next().limb(bone, at(-9), at(27), 2.2, 2.4);
    // Cloth and a wire, for the grip.
    kit.next().limb(WOOD, at(-5), at(5), 2.9, 2.9); kit.next().limb(DULL, at(5), at(6.6), 3, 3);
    for (const s of BOTH) { kit.next().ball(bone, at(28, s * 2.8), 3.6); kit.next().ball(bone, at(-10, s * 2.2), 2.8); }
  },
} satisfies Partial<Record<Weapon, (t: Tools) => void>>;
