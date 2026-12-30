/** Who lives round a small town full of legends (Crit and Run's Folclore), in the woods, the river and the stories. Each has the name of what it looks like. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { BONE, DARK, GOLD, shade } from '../people.js';
import { BEAST_SHAPES, beastEyes, brush, cat, cord, dog, grazer, type BeastShape } from './beast.js';
import { calm, lit, made, placed, round, upright, type Build } from './city.js';
import { BOTH, buildHead, eyesOf } from './head.js';
import { add, bend, between, joint, type Kit, type V } from './kit.js';
import { fangs, gown, maw, MONSTERS, vest, type Monster } from './monster.js';
import { at } from './person.js';
import { beast, belted, glows, tuft, wild } from './west.js';
import { batOf, roars, shut, snakeOf, spiderOf, spirit } from './wild.js';

const [TOOTH, MOUTH, WHITE]: [Rgb, Rgb, Rgb] = [[248, 243, 226], [104, 24, 38], [244, 238, 224]];
const [HOT, FLAME, DEEP]: [Rgb, Rgb, Rgb] = [[255, 146, 50], [255, 230, 130], [232, 78, 40]];
const [LEAF, STRAW]: [Rgb, Rgb] = [[88, 146, 70], [226, 190, 108]];
/** Fire that blows back, from here. */
export const fire = (kit: Kit, p: V, r: number, up: number, back = 0.4, side = 0) => {
  kit.next().spike(DEEP, add(p, [-r * 0.5, 0, 0]), add(p, [-up * back - r * 0.4, up, side]), r * 0.9);
  for (const s of BOTH) { kit.next().spike(HOT, add(p, [r * 0.1, 0, s * r * 0.5]), add(p, [-up * back * 0.6, up * 0.8, side + s * r * 0.7]), r * 0.74); kit.next().spike(FLAME, add(p, [r * 0.5, 0, s * r * 0.62]), add(p, [-up * back * 0.2, up * 0.52, side * 0.6 + s * r * 0.9]), r * 0.56); }
};
/** Fur in locks round something, all of it hanging down. */
const shaggy = (kit: Kit, c: Rgb, middle: V, r: number, long: number, n: number, from = 0, wide = 1) => round(n, (a, b, k) => { const p = add(middle, [a * r * 0.86, (k % 3) * 1.6, b * r * wide]); tuft(kit.next(), shade(c, [0.8, 1, 1.22][k % 3]!), p, add(p, [a * long * 0.34, -long, b * long * 0.34]), long * 0.3); }, from);
/** Too long to drink with its head on the ground: it would leave its photo. */
const grazing = (b: Build): Build => (kit, stance, accent, weapon, held) => b(kit, stance === 'use' ? 'cast' : stance, accent, weapon, held);

// ---------- out of the woods ----------

const CHITIN: Rgb = [148, 66, 42];
/** Six legs, two feelers, and a leaf for home. */
const sixLegs: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  const y = at({ idle: 31, step1: 32, step2: 30, windup: 36, strike: 29, cast: 35, hurt: 24, down: 14, dodge: 26, kneel: 18, use: 28 }, stance, 31);
  const x = at({ windup: -8, strike: 11, hurt: -7, dodge: -10 }, stance);
  const rear = stance === 'windup' || stance === 'cast';
  for (const s of BOTH) for (const [n, [a, long]] of ([[0.7, 44], [-0.05, 38], [-0.76, 48]] as [number, number][]).entries()) {
    const from: V = [x + 4 + a * 8, y, s * 8];
    const step = at({ step1: 7, step2: -7 }, stance) * (n % 2 ? 1 : -1) * s;
    const way = [Math.sin(a * 1.4), Math.cos(a * 1.4)] as const;
    let foot: V = down ? [x + 4 + a * 14, y + 27, s * 9] : [x + 4 + way[0] * long + step, 1.6, s * (8 + way[1] * long)];
    if (n === 0 && rear) foot = [x + 42, y + 34, s * 17];
    const [knee, end] = joint(from, foot, down ? 20 : 30, down ? 20 : 36, down ? [way[0], 0, s * way[1]] : n === 0 && rear ? [1, 0.1, s * 0.3] : [0, 1, 0]);
    kit.next().bone(CHITIN, from, knee, 3.1, 2.7); kit.next().bone(shade(CHITIN, 0.76), knee, end, 2.6, 1.4); kit.ball(shade(CHITIN, 1.3), knee, 3);
  }
  kit.next().ball(shade(CHITIN, 0.8), [x - 31, y + 7, 0], [22, 17, 17]);
  for (const q of [-12, -4, 4]) kit.next().limb(shade(CHITIN, 1.24), [x - 31 + q, y + 7, 0], [x - 29 + q, y + 7, 0], 17.2 - Math.abs(q + 2) * 0.34, 17.2 - Math.abs(q + 2) * 0.34);
  kit.next().ball(CHITIN, [x - 10, y + 3, 0], [5, 6, 5]); kit.next().ball(shade(CHITIN, 1.1), [x + 4, y + 1, 0], [13, 9.4, 10]);
  const h: V = [x + 25, y + at({ windup: 7, strike: -5, cast: 6, use: -12, kneel: 2 }, stance, 4), 0];
  kit.next().limb(CHITIN, [x + 12, y + 2, 0], h, 5, 6); kit.next().ball(shade(CHITIN, 1.16), h, [12, 11, 12.6]);
  const bite = roars(stance) ? 9 : 4;
  for (const s of BOTH) {
    kit.next().pipe([72, 40, 34], bend(6, add(h, [8, -4, s * 6]), add(h, [18, -5, s * (8 + bite)]), add(h, [24, -8, s * (6 + bite)]), add(h, [25, -9, s * bite * 0.5])), 3, 1);
    kit.next().pipe(shade(CHITIN, 0.7), [add(h, [5, 9, s * 4]), add(h, [10, 24, s * 11]), add(h, [24, 27, s * 14])], 1.6, 1);
  }
  beastEyes(kit, shut(stance), add(h, [6.4, 3, 8.4]), 3.4, [40, 26, 34]);
  glows(kit, () => { if (!shut(stance)) for (const s of BOTH) kit.next().ball(WHITE, add(h, [9, 5, s * 9.6]), 1.1); });
  // What it cut, held up over its back.
  if (down) return;
  const tip: V = [x - 34, y + 44, 0];
  kit.next().sheet(accent, [0, 0.3, 0.7, 1].map((q) => [-1, -0.5, 0, 0.5, 1].map((z): V => [x + 8 - q * 44, y + 12 + q * 32 - Math.abs(z) * 2, z * [3, 15, 14, 1][Math.round(q * 3.01)]!]))); kit.next().rod(shade(accent, 0.6), [[x + 10, y + 11, 0], [x - 14, y + 29, 0], tip], 1.2);
};

const boar = BEAST_SHAPES.boar as BeastShape;
const whiteCollar = beast({
  ...boar, fur: [98, 92, 92],
  coat(kit, f, top, thick) {
    boar.coat?.(kit, f, top, thick);
    // The band that it has its other name from.
    for (let k = 0; k < 15; k++) { const t = (k / 15) * Math.PI * 2; const p = add(top(0.94), [Math.cos(t) * 3, -thick(0.94) + Math.cos(t) * thick(0.94) * 0.98, Math.sin(t) * thick(0.94) * 0.84]); kit.next().spike(k % 2 ? WHITE : shade(WHITE, 0.86), p, add(p, [-10, Math.cos(t) * 4 - 1, Math.sin(t) * 4]), 4.2, 0.6); }
  },
});

/** It came with the fruit, and it is not for sale. */
const fruitLegs: Build = (kit, stance, accent) => {
  spiderOf([132, 88, 52], [246, 206, 78], true)(kit, stance, accent);
  if (stance === 'down') return;
  const y = at({ idle: 32, step1: 33, step2: 31, windup: 38, strike: 30, cast: 38, hurt: 24, dodge: 26, kneel: 18, use: 28 }, stance, 32);
  const x = at({ windup: -9, strike: 12, hurt: -7, dodge: -10 }, stance);
  const stalk: V = [x - 31, y + 32, 0];
  for (const [k, z] of [-13, -6.6, 0, 6.6, 13].entries()) { const c = shade([250, 212, 74], k % 2 ? 1 : 0.9); const end: V = [x - 1 - Math.abs(z) * 0.5, y + 24 - Math.abs(z) * 0.5, z * 1.35]; kit.next().pipe(c, bend(7, stalk, [x - 22, y + 36, z * 0.6], [x - 9, y + 34, z], end), 4.2, 2.6); kit.next().ball([92, 70, 44], end, 1.8); }
  kit.next().limb([112, 128, 58], stalk, add(stalk, [-6, 6, 0]), 3.4, 2);
};

const PLATE: Rgb = [182, 148, 112];
const bandedBack = grazing(beast({
  fur: [206, 168, 146], made: 'hide', long: 36, back: 41, rump: 15, chest: 14, legs: 4.2, paw: [236, 222, 196], neck: [22, -4], thick: 8, hangs: 22,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [-1, 1, 0], [10, 8.6, 8.4]); kit.limb(f, [4, -1, 0], [23, -7, 0], 6.4, 3); kit.next().ball([112, 78, 78], [24, -7, 0], 2.4);
    if (open) kit.next().ball(MOUTH, [15, -9, 0], [6, 2, 2.6]);
    kit.next().ball(PLATE, [-1, 5, 0], [9.4, 5.6, 7.6]); kit.limb(PLATE, [4, 4.6, 0], [15, -1.6, 0], 4.8, 2.4);
    for (const s of BOTH) { kit.next().ball(shade(f, 0.86), [-6, 13, s * 6.4], [2.4, 7.4, 4]); kit.ball([232, 156, 150], [-4.4, 13, s * 6.4], [1.6, 5.4, 2.6]); }
    beastEyes(kit, closed, [6.6, 1.6, 6.6], 1.9, [46, 32, 30]);
  },
  tail(kit, _f, p, sway) { const all = bend(8, add(p, [6, -8, 0]), add(p, [-8, -9, sway * 0.4]), add(p, [-7, -17, sway]), add(p, [-12, -18, sway * 1.4])); kit.next().pipe(PLATE, all, 5.4, 1.4); all.slice(1, 6).forEach((q, k) => kit.next().ball(shade(PLATE, 0.72), q, [1.6, 5.4 - k * 0.7, 5.4 - k * 0.7])); },
  coat(kit, _f, top, thick) {
    // A house of rings; the middle ones let it roll up.
    const dome = (q: number, grow: number): V[] => { const r = thick(Math.min(1, Math.max(0, q))) * grow; return Array.from({ length: 15 }, (_, n): V => { const t = -1.9 + (n / 14) * 3.8; return add(top(q), [0, -thick(0.5) + Math.cos(t) * r, Math.sin(t) * r * 0.98]); }); };
    kit.next().sheet(PLATE, [[-0.42, 0.42], [-0.3, 0.92], [-0.06, 1.24], [0.3, 1.36], [0.7, 1.32], [1.02, 1.12], [1.2, 0.72]].map(([q, g]) => dome(q!, g!)));
    for (let k = 0; k < 9; k++) { const q = -0.16 + k * 0.14; const g = 1.4 - (q - 0.42) ** 2 * 0.72; kit.next().rod(k > 1 && k < 7 ? [116, 84, 66] : shade(PLATE, 1.3), dome(q, g), 1.5); }
  },
}));

const JAGUAR: Rgb = [232, 168, 74];
const [INK, HEART]: [Rgb, Rgb] = [[56, 38, 32], [194, 118, 48]];
/** Gold, and painted by somebody with patience. */
const rosettes = beast({
  ...(BEAST_SHAPES.tiger as BeastShape), fur: JAGUAR, back: 61, chest: 18.6, legs: 6,
  head: cat((kit) => {
    for (const [x, y, z] of [[3, 11, 3], [-2, 11.6, -3], [-6, 9.6, 2], [5, 10, -4]] as V[]) kit.next().ball(INK, [x, y, z], [1.9, 1.2, 1.7]);
    for (const s of BOTH) for (const [x, y] of [[1, -1], [-3, 3], [-4, -5], [4, -6]] as const) kit.next().ball(INK, [x, y, s * 11], [1.8, 1.8, 1.2]);
  }),
  tail(kit, f, p, sway, rise) { cord(3, 36, f, INK)(kit, f, p, sway, rise); },
  coat(kit, _f, top, thick) {
    for (const s of BOTH) for (const [q, a] of [[0.02, 0.5], [0.05, 1.3], [0.2, 0.9], [0.22, 1.7], [0.38, 0.4], [0.4, 1.3], [0.56, 0.86], [0.58, 1.75], [0.74, 0.4], [0.76, 1.3], [0.93, 0.8], [0.95, 1.6]] as const) {
      const t = thick(q); const out: V = [0, Math.cos(a), s * Math.sin(a) * 0.82]; const p = add(add(top(q), [0, -t, 0]), out, t * 0.99);
      const size = (r: number): V => [r, Math.max(1, r * (0.3 + Math.abs(Math.sin(a)) * 0.7)), Math.max(1, r * (0.3 + Math.abs(Math.cos(a)) * 0.7))];
      kit.next().ball(INK, p, size(4.6)); kit.next().ball(HEART, add(p, out, 0.7), size(2.9));
    }
  },
});

// ---------- those who scare at night ----------

const partyBones: Monster = {
  ...MONSTERS.skeleton, weapon: 'spareBone',
  face(kit, hurt) {
    buildHead(kit, calm('#efe6cc', { head: 'skull' }), hurt);
    if (!hurt) lit(kit, () => { for (const s of BOTH) kit.ball([255, 206, 84], [10.8, 0.4, s * 4.1], 1.6); });
    // The hat is still on, and so is the party.
    const ring = (r: number, y: number): V[] => Array.from({ length: 19 }, (_, n) => { const t = (n / 18) * Math.PI * 2; return [Math.cos(t) * r - 0.5, y, Math.sin(t) * r]; });
    kit.next().sheet(STRAW, [ring(10.6, 8), ring(14, 7.6), ring(18, 5.6)]); kit.next().limb(STRAW, [-0.4, 7.4, 0], [-0.8, 17, 0], 11.4, 9); kit.next().limb([214, 62, 52], [-0.4, 7.8, 0], [-0.5, 10.6, 0], 11.9, 11.4);
    for (const [k, c] of ([[248, 204, 70], [56, 118, 196], [64, 160, 92]] as Rgb[]).entries()) kit.next().pipe(c, bend(5, [-10, 9, (k - 1) * 5], [-18, 6, (k - 1) * 6], [-16, -6, (k - 1) * 8], [-21, -16, (k - 1) * 9]), 1.8, 1.3);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    // A shirt of squares, open on the ribs, a patch on it.
    const cloth = (y: number, t: number, out = 0): V => on([Math.cos(t) * (10.6 + out), trunk * y, Math.sin(t) * (13.4 + out)]);
    const lap = (y: number, out = 0) => Array.from({ length: 15 }, (_, n) => cloth(y, 0.66 + (n / 14) * (Math.PI * 2 - 1.32), out));
    kit.next().sheet(b.accent, [lap(1), lap(0.62), lap(0.2)]);
    for (const y of [0.9, 0.62, 0.34]) kit.next().sheet(shade(b.accent, 1.5), [lap(y, 0.5), lap(y - 0.08, 0.5)]);
    for (const t of [1.1, 1.9, 2.7, -1.1, -1.9, -2.7]) kit.next().rod(shade(b.accent, 0.6), [1, 0.6, 0.2].map((y) => cloth(y, t, 0.7)), 0.9);
    kit.next().box([248, 204, 70], cloth(0.42, 1.2, 1.2), [5, 5.4, 5], [0, 0.5, 0.2]);
    // Paper flags for a belt.
    for (let k = 0; k < 7; k++) { const t = -1.3 + k * 0.43; const p = on([Math.cos(t) * 9.4, 0.6, Math.sin(t) * 9.8]); kit.next().spike([[214, 62, 52], [248, 204, 70], [56, 118, 196]][k % 3] as Rgb, p, add(p, [Math.cos(t) * 2, -9, Math.sin(t) * 2]), 3, 0.4); }
    kit.next().limb([240, 232, 214], on([0, 0, 0]), on([0, 2, 0]), 9.4, 9.4, 0.86);
  },
};

const BARK: Rgb = [132, 104, 78];
/** Not even the earth wanted him. */
const dryBark: Monster = {
  skin: BARK, leg: 33, trunk: 31, arm: 15.6, limb: 3.8, shoulders: 12, waist: 6.6, stoop: 0.3, head: 0.96, claws: true, feet: 'claws',
  face(kit, hurt, open) {
    kit.ball(BARK, [0, 1, 0], [9.8, 12, 9]); kit.ball(shade(BARK, 0.9), [2.4, -7, 0], [6, 5.6, 6]);
    kit.next().ball([38, 26, 24], [8.6, open ? -8.4 : -7, 0], [3, open ? 5 : 2.6, 3.4]);
    for (const s of BOTH) {
      kit.next().ball([38, 26, 24], [8, 2, s * 4.2], [2.6, 3.8, 3.2]); lit(kit, () => { if (!hurt) kit.next().ball([190, 232, 110], [9.8, 2, s * 4.1], 1.5); });
      // Twigs, and a leaf that did not give up.
      kit.next().spike(shade(BARK, 0.7), [-2, 1, s * 8], [-7, 3, s * 15], 3);
    }
    for (const [x, z, long] of [[3, -4, 7], [-1, 5, 11], [-5, -6, 9], [-7, 3, 13], [-3, 0, 8]] as const) kit.next().spike(shade(BARK, 0.76), [x, 9, z], [x - 4, 10 + long, z * 1.6], 2.1);
    kit.next().spike(LEAF, [-9, 21, 4], [-17, 25, 7], 3.6, 0.36); kit.next().spike(shade(LEAF, 1.3), [-9, 21, 4], [-6, 29, 8], 3, 0.36);
    for (const [y, z] of [[7, -3], [6.4, 4], [-1, 7.4]] as const) kit.next().rod(shade(BARK, 0.6), [[9.4 - Math.abs(z) * 0.24, y + 3, z], [10 - Math.abs(z) * 0.24, y, z * 1.08], [9.4 - Math.abs(z) * 0.3, y - 4, z]], 0.7);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    for (const t of [-1.2, -0.7, -0.2, 0.3, 0.8, 1.3, 2.2, 3, 3.9]) kit.next().rod(shade(BARK, t % 0.5 > 0 ? 0.62 : 0.72), [0.96, 0.66, 0.34, 0.04].map((y, k): V => { const r = 7.4 + y * 4.6; const a = t + (k % 2 ? 0.12 : -0.08); return on([Math.cos(a) * r * 0.86, trunk * y, Math.sin(a) * r * 1.06]); }), 1.1);
    // The hole where the heart was, and mushrooms.
    kit.next().ball([38, 26, 24], on([9.4, trunk * 0.66, 3]), [2.4, 5, 4]);
    for (const [y, z] of [[0.8, -11], [0.7, -12], [0.36, 9]] as const) { const p = on([2, trunk * y, z]); kit.next().ball([226, 150, 92], p, [4.4, 1.8, 4.4]); }
    for (let k = 0; k < 9; k++) { const t = k * 0.7; const p = on([Math.cos(t) * 6.6, 1, Math.sin(t) * 7]); kit.next().spike(shade(b.accent, k % 2 ? 0.7 : 0.9), p, add(p, [Math.cos(t) * 4, -12 - (k % 3) * 3, Math.sin(t) * 4]), 3.6, 0.5); }
  },
  over({ kit }, arms) { arms.forEach(({ from, elbow }, i) => { const s = i ? -1 : 1; kit.next().pipe(shade(BARK, 0.76), [from, add(from, [-3, 10, s * 5]), add(from, [-9, 19, s * 9])], 2.6, 0.8); kit.next().spike(shade(BARK, 0.76), elbow, add(elbow, [-11, 4, s * 3]), 2); }); },
};

const GREY: Rgb = [176, 172, 158];
/** From the roof, once everybody had too much for dinner. */
const longNails: Monster = {
  skin: GREY, leg: 29, trunk: 27, arm: 17, limb: 3.6, shoulders: 11, waist: 8, stoop: 0.46, head: 1.04, claws: true, feet: 'claws',
  face(kit, hurt, open) {
    kit.ball(GREY, [0, 0, 0], [10.4, 11.6, 9.8]); kit.ball(GREY, [5, -7.4, 0], [6, 5, 5.4]); kit.next().spike(GREY, [10, -9, 0], [15, -13, 0], 3);
    kit.next().pipe(shade(GREY, 1.12), [[9, 2, 0], [17, -1, 0], [18, -6, 0]], 3, 1.5); kit.next().ball([140, 112, 92], [15.6, 0.6, 1.8], 1.3);
    maw(kit, 10, -7.4, 4.4, open); fangs(kit, 12.4, -5.6, true, [-2.4, 1.6], 3);
    eyesOf(kit, hurt, 9.6, 2, 4.4, [255, 108, 72], [60, 16, 20], shade(GREY, 0.5));
    // Hair that no comb came near.
    kit.next().ball([236, 234, 228], [-3, 4, 0], [10, 10.4, 11]);
    for (const [k, z] of [-12, -9, -6, -3, 0, 3, 6, 9, 12].entries()) kit.next().pipe(k % 2 ? [246, 244, 240] : [206, 204, 202], bend(6, [-3, 11 - Math.abs(z) * 0.4, z * 0.7], [-14, 17 - (k % 3) * 5, z * 1.2], [-13, -6, z * 1.7], [-21 + (k % 3) * 4, -17 - (k % 4) * 3, z * 1.9]), 3.4, 0.9);
  },
  dress(b) {
    gown(b, WHITE, 9.4, 15); vest(b, WHITE, 8, 11); const { kit, on, trunk } = b;
    kit.next().sheet(b.accent, [[1.06, 5], [0.9, 12.4], [0.7, 13.4]].map(([y, r]) => Array.from({ length: 15 }, (_, n): V => { const t = 0.5 + (n / 14) * (Math.PI * 2 - 1); return on([Math.cos(t) * r! * 0.8, trunk * y! - (n % 2 && r === 13.4 ? 4 : 0), Math.sin(t) * r!]); })));
    for (const y of [0.8, 0.56, 0.32]) kit.next().ball(b.accent, on([9.4, trunk * y, 0]), 1.2);
  },
  over({ kit }, arms) {
    glows(kit, () => { for (const { elbow, end } of arms) { const way = add(end, elbow, -1); const long = Math.hypot(...way); for (const n of [-1.5, -0.5, 0.5, 1.5]) { const p = add(end, [0, 0, n * 2]); kit.next().pipe([250, 236, 190], bend(5, p, add(add(p, way, 7 / long), [0, 1.4, n]), add(add(p, way, 13 / long), [0, 0, n * 1.6]), add(add(p, way, 17 / long), [0, -3.4, n * 1.6])), 1.5, 0.5); } } });
  },
};

/** His own scream goes before him, and the earth of his grave comes with him. */
const wideMouth: Build = (kit, stance, accent) => {
  const cloth: Rgb = [156, 170, 158];
  spirit(cloth, false, {
    neck(k, on) {
      k.next().rod(accent, Array.from({ length: 13 }, (_, n): V => { const t = (n / 12) * Math.PI * 2; return on([Math.cos(t) * 8, 5 - Math.cos(t) * 4, Math.sin(t) * 11]); }), 2);
      for (const [x, y, z] of [[9, -9, 8], [11, -17, -7], [-7, 2, 12], [10, -27, 6]] as V[]) k.next().ball([104, 78, 58], on([x, y, z]), [3, 2.6, 3.6]);
    },
    head(k) {
      const open = shut(stance) ? 0.5 : roars(stance) ? 1.3 : 1;
      k.next().ball(shade(cloth, 1.2), [4, -11 - open * 3, 0], [7.4, 6, 7]);
      glows(k, () => { k.next().ball([30, 22, 34], [8.4, -7.4 - open * 2, 0], [5, 8.6 * open, 6]); if (!shut(stance)) for (const s of BOTH) { k.next().ball([30, 22, 34], [9.4, 3, s * 4.4], [2.4, 4.4, 3.4]); k.ball([190, 250, 226], [11.2, 3, s * 4.2], 1.6); } });
    },
  })(kit, stance, accent);
  if (!roars(stance)) return;
  // To be seen as well as heard.
  const lean = at({ windup: -4, strike: 24, cast: 4 }, stance);
  glows(kit, () => { for (const [k, r] of [7, 12, 17].entries()) kit.next().rod(k % 2 ? WHITE : [170, 236, 220], Array.from({ length: 9 }, (_, n): V => { const t = -0.9 + (n / 8) * 1.8; return [lean + 16 + k * 8 + Math.cos(t) * 5, 66 + Math.sin(t) * r, Math.sin(t) * r * 0.4]; }), 1.5); });
};

// ---------- what the grandmothers tell of ----------

const [PLUM, SLATE]: [Rgb, Rgb] = [[126, 84, 142], [84, 102, 150]];
/** More teeth than body. */
const bigTeeth: Monster = {
  skin: PLUM, leg: 17, trunk: 25, arm: 13, limb: 4.4, shoulders: 15, waist: 16, stoop: 0.08, head: 1.24, claws: true, feet: 'claws',
  face(kit, hurt, open) {
    kit.ball(PLUM, [0, 0, 0], [13, 13.4, 14]); shaggy(kit, PLUM, [-3, 11, 0], 7, 11, 9, 0.3);
    kit.next().ball(MOUTH, [9.6, -5, 0], [5, open ? 8 : 5, 11]);
    glows(kit, () => { for (const z of [-8, -4, 0, 4, 8]) { const x = 14 - z * z * 0.05; kit.next().spike(TOOTH, [x, 0, z], [x + 0.6, open ? -7 : -6, z], 2.4); if (z % 8) kit.next().spike(TOOTH, [x - 1, open ? -13 : -10, z], [x, open ? -7 : -5, z], 2.1); } });
    for (const s of BOTH) {
      glows(kit, () => { if (hurt) return kit.next().box(DARK, [11, 6.6, s * 5.4], [2, 1.6, 7]); kit.next().ball([250, 244, 180], [9.4, 7, s * 5.4], [4, 5, 5]); kit.ball(DARK, [12.8, 6.8, s * 5], 1.8); });
      kit.next().spike(shade(PLUM, 0.8), [-3, 9, s * 10], [-7, 23, s * 17], 4.6);
    }
  },
  dress(b) {
    const { kit, on, trunk } = b;
    kit.next().ball(PLUM, on([1, trunk * 0.4, 0]), [16, trunk * 0.6, 17]); for (const [y, r] of [[0.86, 13], [0.5, 15.6], [0.16, 14.6]] as const) shaggy(kit, PLUM, on([1, trunk * y, 0]), r, 11, 11, y * 3, 1.06);
    // A sock that somebody still looks for.
    const p = on([14, trunk * 0.34, 7]); kit.next().pipe(b.accent, [add(p, [0, 9, 0]), p, add(p, [6, -3, 2])], 3.2, 3); kit.next().limb(WHITE, add(p, [0, 7, 0]), add(p, [0, 10, 0]), 3.8, 3.8);
  },
};
/** It lives where the dust is, with a blanket of its own. */
const underTheBed: Monster = {
  skin: SLATE, leg: 23, trunk: 33, arm: 16, limb: 6.4, shoulders: 18, waist: 17, stoop: 0.2, head: 1.06, claws: true, feet: 'claws',
  face(kit, hurt, open) {
    kit.ball(SLATE, [0, 0, 0], [13.4, 12.4, 14]); shaggy(kit, SLATE, [-2, 10, 0], 9, 13, 11, 0.2);
    kit.next().ball(MOUTH, [9, -7, 0], [6, open ? 6 : 3, 11]); fangs(kit, 13, -4, true, [-8, -4, 0, 4, 8], 4.4, 1.8); fangs(kit, 12, open ? -13 : -10, false, [-6, 6], 6, 2);
    glows(kit, () => { for (const [y, z, r] of [[5, 6.4, 4.4], [6, -6, 3.6]] as const) { if (hurt) kit.next().box(DARK, [12, y, z], [1.6, 1.4, r * 1.7]); else { kit.next().ball([255, 236, 120], [10, y, z], r); kit.ball(DARK, [13.4, y, z * 0.94], r * 0.42); } } });
    for (const s of BOTH) kit.next().pipe([232, 214, 180], [[-1, 9, s * 9], [-2, 16, s * 17], [4, 22, s * 20]], 3.6, 0.9);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    kit.next().ball(SLATE, on([1, trunk * 0.44, 0]), [18, trunk * 0.58, 19]); for (const [y, r] of [[0.8, 16], [0.48, 18], [0.16, 17]] as const) shaggy(kit, SLATE, on([1, trunk * y, 0]), r, 13, 13, y * 3, 1.05);
    kit.next().ball(shade(SLATE, 1.5), on([12, trunk * 0.44, 0]), [7, trunk * 0.36, 11]);
    // Squares of four grandmothers.
    const at = (q: number, r: number): V[] => Array.from({ length: 13 }, (_, n): V => { const t = 1.05 + (n / 12) * (Math.PI * 2 - 2.1); return on([Math.cos(t) * r * 0.94, trunk * q, Math.sin(t) * r]); });
    kit.next().sheet(b.accent, [at(1.04, 15), at(0.8, 22.4), at(0.4, 24.4), at(0.02, 26)]);
    for (const [q, r] of [[0.8, 22.9], [0.4, 24.9]] as const) kit.next().rod(WHITE, at(q, r), 1.1); for (const [k, c] of ([[248, 204, 70], [214, 62, 52], [64, 160, 92], [244, 238, 224]] as Rgb[]).entries()) for (const [q, r] of [[0.6, 24.2], [0.2, 25.8]] as const) { const t = 1.5 + k * 1.02 + (q > 0.4 ? 0.3 : 0); kit.next().ball(c, on([Math.cos(t) * r * 0.94, trunk * q, Math.sin(t) * r]), [3.4, 3.6, 3.4]); }
  },
};

const SOOT: Rgb = [70, 58, 64];
/** It asks politely at the door first. */
const emberGoat = beast((accent) => ({
  ...(BEAST_SHAPES.goat as BeastShape), fur: SOOT, back: 62, chest: 18, rump: 15, legs: 4.4, neck: [21, 14], thick: 9.4,
  head(kit, f, look) {
    grazer({ muzzle: [112, 70, 70] })(kit, f, { ...look, shut: true });
    for (const s of BOTH) {
      kit.next().pipe([208, 184, 148], bend(8, [-1, 7, s * 3.4], [-2, 24, s * 8], [-24, 26, s * 14], [-22, 6, s * 19]), 4.2, 1.1);
      lit(kit, () => { if (look.shut) return; kit.next().ball(HOT, [6, 2.4, s * 6.4], [3, 2.6, 2]); kit.ball(FLAME, [7, 2.4, s * 7.4], 1.3); fire(kit, [2, 4, s * 7], 2.6, 10, 1.1, s * 2); fire(kit, [20.6, -8, s * 2.6], 1.8, 8, -0.2, s * 3); });
    }
    kit.next().spike(shade(f, 0.7), [14, -12, 0], [10, -26, 0], 3.6);
    if (look.open) lit(kit, () => { for (const [x, y, r] of [[25, -13, 4.4], [34, -14, 6.4], [44, -12, 5]] as const) { kit.next().ball(HOT, [x, y, 0], r); kit.next().ball(FLAME, [x + 1, y + 1, 1], r * 0.6); } });
  },
  tail(kit, _f, p) { lit(kit, () => fire(kit, p, 4.4, 17, 0.9)); },
  coat(kit, f, top, thick) {
    for (let k = 0; k < 8; k++) { const q = 0.04 + k * 0.13; for (const s of BOTH) { const p = add(top(q), [0, -8, s * thick(q) * 0.8]); tuft(kit.next(), shade(f, k % 2 ? 1.3 : 0.8), p, add(p, [-5, -18, s * 2]), 4.4); } }
    lit(kit, () => { for (let k = 0; k < 6; k++) fire(kit, add(top(0.08 + k * 0.17), [0, -2, 0]), 3.6, 11 + (k % 2) * 5, 0.8); });
    // A bell on a ribbon: it was somebody's once.
    const r = thick(1) * 0.98; const c = add(top(1), [3, -thick(1), 0]); kit.next().rod(accent, Array.from({ length: 15 }, (_, n): V => { const t = (n / 14) * Math.PI * 2; return add(c, [Math.cos(t) * 4, Math.cos(t) * r, Math.sin(t) * r * 0.84]); }), 2); kit.next().ball(GOLD, add(c, [-2, -r - 3, 0]), 3.4);
  },
}));

/** A whistle over the roof at night, and in the morning an old lady at the door. */
const nightWhistle: Build = (kit, stance, accent) => {
  const [feather, face]: [Rgb, Rgb] = [[88, 72, 84], [206, 166, 134]];
  const down = stance === 'down';
  const up = down ? -0.1 : at({ idle: 0.5, step1: 1, step2: -0.6, windup: 1.1, strike: 0.7, cast: 0.8, hurt: -0.5, dodge: 0.9, kneel: -0.3, use: 0.3 }, stance, 0.5);
  placed(kit, stance, { up: 40, low: 14, over: 1.5 }, () => {
    for (const s of BOTH) {
      const from: V = [0, 17, s * 10]; const span = down ? 0.42 : 1;
      const elbow = add(from, [-2, 4 + up * 15, s * 23 * span]); const tip = add(from, [-8, up * 27, s * 55 * span]);
      const along = (q: number) => (q < 0.42 ? between(from, elbow, q / 0.42) : between(elbow, tip, (q - 0.42) / 0.58));
      for (let n = 0; n < 12; n++) { const q = n / 11; const long = 23 + Math.sin(q * 2.5) * 9; kit.next().spike(n % 2 ? feather : shade(feather, 0.7), along(q), add(along(q), [-long * 0.6, -14 - (1 - q) * 9, s * (2 + q * 13)]), 5.4, 0.4); }
      for (let n = 0; n < 7; n++) kit.next().spike([188, 164, 140], along(n / 7), add(along(n / 7), [-8, -9, s * (2 + n)]), 4.2, 0.5);
      kit.next().pipe(shade(feather, 1.2), [from, elbow, tip], 4.4, 1.8);
      const foot: V = stance === 'strike' ? [24, -16 + s * 3, s * 8] : [2, -30, s * 7];
      const [knee, end] = joint([-2, -10, s * 5], foot, 12, 13, [1, 0, 0]);
      kit.next().bone(shade(feather, 0.9), [-2, -10, s * 5], knee, 5, 3); kit.next().bone([226, 178, 96], knee, end, 2, 1.7);
      glows(kit, () => { for (const [x, z] of [[1, -0.7], [1.2, 0], [1, 0.7], [-0.8, 0]] as const) kit.spike([56, 44, 46], end, add(end, [(stance === 'strike' ? 9 : 6) * x, stance === 'strike' ? 1 : -4, z * 6]), 1.7); });
    }
    for (const z of [-7, -3.4, 0, 3.4, 7]) kit.next().spike(shade(feather, 0.76), [-7, -10, z * 0.7], [-22, -26, z * 1.7], 4.8, 0.4);
    kit.next().ball(feather, [0, 3, 0], [13, 19, 13]);
    for (const [y, r] of [[13, 10], [6, 11], [-1, 11], [-8, 9.4]] as const) for (const z of [-0.8, -0.4, 0, 0.4, 0.8]) { const p: V = [Math.sqrt(1 - z * z * 0.8) * r + 2.4, y, z * r]; kit.next().spike([204, 182, 154], p, add(p, [2, -8, z * 1.4]), 3.4, 0.5); }
    // A shawl, tied before the chest.
    kit.next().sheet(accent, [[22, 6], [16, 14.4], [6, 16.4]].map(([y, r], row) => Array.from({ length: 15 }, (_, n): V => { const t = 0.5 + (n / 14) * (Math.PI * 2 - 1); return [Math.cos(t) * r!, y! - (row === 2 && n % 2 ? 4 : 0), Math.sin(t) * r!]; }))); kit.next().ball(accent, [13, 15, 0], 3); for (const s of BOTH) kit.next().spike(accent, [13, 15, 0], [15, 5, s * 5], 2.6, 0.5);
    kit.within(new THREE.Matrix4().makeTranslation(5, 32, 0).multiply(new THREE.Matrix4().makeRotationZ(roars(stance) ? 0.2 : 0)), () => {
      kit.next().ball(face, [0, 0, 0], [10.4, 11, 10.4]); kit.next().spike([232, 172, 84], [9, -1, 0], [18, -8, 0], 3.2);
      for (const s of BOTH) { kit.next().ball([238, 226, 206], [6.4, 2, s * 4.8], [4.4, 5.4, 4.8]); kit.next().spike([204, 200, 198], [-1, 8, s * 6], [-5, 20, s * 13], 4, 0.6); }
      glows(kit, () => { for (const s of BOTH) if (shut(stance)) kit.next().box(DARK, [11, 2, s * 4.8], [1.4, 1.4, 5]); else { kit.next().ball([255, 206, 70], [9.4, 2, s * 4.7], [2.4, 3.2, 3]); kit.ball(DARK, [11.4, 2, s * 4.5], 1.3); } });
      kit.next().ball([212, 208, 206], [-3.4, 4, 0], [10, 9.6, 11]); kit.next().ball([226, 222, 220], [-11, 9, 0], 5.4);
      if (roars(stance)) { kit.next().ball(MOUTH, [9.6, -7.4, 0], [2.4, 2.6, 2.4]); glows(kit, () => { for (const [x, y, z] of [[20, 0, 6], [29, 8, -5], [23, 16, 2]] as V[]) { kit.next().ball(FLAME, [x, y, z], [3, 2.2, 2.6]); kit.rod(FLAME, [[x, y, z + 2.2], [x, y + 9, z + 2.2], [x - 1, y + 7, z + 6]], 0.8); } }); }
    });
  });
};

const NIGHT: Rgb = [66, 58, 74];
/** As wide as the door, and the lullaby is about him. */
const blackMane: Monster = {
  skin: NIGHT, leg: 23, trunk: 38, arm: 19, limb: 8.6, shoulders: 23, waist: 17, stoop: 0.28, head: 0.9, feet: 'claws', armsWide: 1.1, fists: [48, 42, 54],
  face(kit, hurt, open) {
    kit.ball(NIGHT, [0, 0, 0], [12.4, 12, 12.6]);
    // A snout like a boar's, with what goes with it.
    kit.next().limb([124, 100, 108], [6, -5, 0], [18, -7, 0], 8, 6.4); for (const s of BOTH) { kit.ball(DARK, [19, -5.6, s * 2.6], 1.3); kit.next().pipe(TOOTH, [[13, -11, s * 6.4], [17, -10, s * 10], [17, -2, s * 11]], 2.4, 0.8); }
    if (open) kit.next().ball(MOUTH, [12, -13, 0], [6, 3.4, 6]);
    eyesOf(kit, hurt, 10.4, 3.4, 5, [255, 92, 66], [40, 12, 16], shade(NIGHT, 0.6));
    for (const [r, n, o] of [[8, 11, 0.1], [12, 14, 0.4]] as const) shaggy(kit, NIGHT, [-4, 13 - r * 0.5, 0], r, 17, n, o, 1.12);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    kit.next().ball(NIGHT, on([0, trunk * 0.5, 0]), [19, trunk * 0.56, 22]); for (const [y, r] of [[0.96, 17], [0.66, 21], [0.34, 20], [0.08, 17]] as const) shaggy(kit, NIGHT, on([0, trunk * y, 0]), r, 15, 15, y * 5, 1.12);
    kit.next().ball([112, 98, 110], on([15, trunk * 0.6, 0]), [7, trunk * 0.26, 14]);
    // Bones of small things on a string.
    for (let k = 0; k < 7; k++) { const q = k / 3 - 1; const p = on([22 - q * q * 5, trunk * (0.66 + q * q * 0.26), q * 14]); kit.next().spike(BONE, p, add(p, [2, -8, 0]), 2.2); } kit.next().rod(b.accent, Array.from({ length: 9 }, (_, n): V => { const q = n / 4 - 1; return on([21.6 - q * q * 5, trunk * (0.68 + q * q * 0.26), q * 14]); }), 1.6);
  },
  over({ kit }, arms) { arms.forEach(({ from, elbow, end }) => { shaggy(kit, NIGHT, add(from, [0, 5, 0]), 9, 14, 8, 0.2); shaggy(kit, NIGHT, between(from, elbow, 0.8), 7.6, 12, 7, 0.5); shaggy(kit, NIGHT, between(elbow, end, 0.6), 7.4, 11, 7, 0.1); }); },
};

const MOSS: Rgb = [154, 88, 54];
/** One eye, and the mouth where nobody looks for it. */
const bellyMouth: Monster = {
  skin: MOSS, leg: 26, trunk: 42, arm: 21, limb: 8, shoulders: 22, waist: 19, stoop: 0.14, head: 0.82, claws: true, feet: 'claws', armsWide: 1.08,
  face(kit, hurt) {
    kit.ball(MOSS, [0, 0, 0], [12.4, 13, 12.4]); kit.next().ball([206, 156, 112], [6, -2, 0], [8.4, 9, 9.6]);
    glows(kit, () => { if (hurt) return kit.next().box(DARK, [14, 1.6, 0], [2, 2, 11]); kit.next().ball([252, 246, 214], [10.4, 1.6, 0], [5, 6.4, 6.8]); kit.next().ball([92, 156, 70], [14, 1.6, 0], [2, 3.8, 3.8]); kit.ball(DARK, [15.6, 1.6, 0], [1, 2, 2]); });
    kit.next().ball(DARK, [13.6, -7, 0], [2, 1.7, 2.8]); shaggy(kit, MOSS, [-2, 13, 0], 8, 15, 12, 0.1);
  },
  dress(b) {
    const { kit, on, trunk } = b; const open = roars(b.pose === 'shoot' ? 'strike' : b.pose);
    kit.next().ball(MOSS, on([0, trunk * 0.46, 0]), [20, trunk * 0.58, 21]);
    for (const [y, r] of [[0.96, 16], [0.7, 20], [0.4, 20.6], [0.1, 18]] as const) round(15, (c, s, k) => { if (c > 0.42 && y < 0.9) return; const p = on([c * r * 0.94, trunk * y, s * r * 1.05]); tuft(kit.next(), shade(k % 4 ? MOSS : LEAF, [0.8, 1, 1.24][k % 3]!), p, add(p, [c * 5, -15, s * 5]), 5); }, y * 4);
    // It goes from hip to hip, and it is always hungry.
    const m = on([16.4, trunk * 0.4, 0]); const high = open ? 11 : 8;
    kit.next().ball(shade(MOSS, 0.7), m, [5, high + 3, 15.4]); kit.next().ball(MOUTH, add(m, [2, 0, 0]), [4.4, high, 13]);
    glows(kit, () => { for (const z of [-10, -6, -2, 2, 6, 10]) { const [x, h] = [5.6 - z * z * 0.028, high - z * z * 0.045]; kit.next().spike(TOOTH, add(m, [x, h, z]), add(m, [x + 1, h - 7, z]), 2.2); kit.next().spike(TOOTH, add(m, [x, -h, z + 1]), add(m, [x + 1, 6 - h, z + 1]), 2); } });
    kit.next().pipe([226, 96, 110], [add(m, [3, -4, 0]), add(m, [open ? 13 : 8, -7, 1]), add(m, [open ? 18 : 9, open ? -15 : -12, 3])], 4.4, 2.6);
    kit.next().rod(b.accent, Array.from({ length: 11 }, (_, n): V => { const t = -1.2 + (n / 10) * 2.4; return on([Math.cos(t) * 20.4, trunk * (1 - Math.cos(t) * 0.16), Math.sin(t) * 20]); }), 1.9);
  },
  over({ kit }, arms) { arms.forEach(({ from, elbow, end }) => { shaggy(kit, MOSS, add(from, [0, 4, 0]), 9, 14, 8, 0.2); shaggy(kit, MOSS, between(from, elbow, 0.86), 7.4, 13, 7, 0.5); shaggy(kit, MOSS, between(elbow, end, 0.56), 7.4, 12, 7, 0.1); }); },
};

const BAY: Rgb = [124, 76, 52];
/** Where the head was there is fire, and it neighs. */
const neckOfFire = grazing(beast((accent) => ({
  fur: BAY, long: 50, back: 74, rump: 17.6, chest: 19, legs: 5, paw: 'hooves', neck: [24, 20], thick: 10.4,
  head(kit, f, { shut: closed, open }) {
    const big = closed ? 0.6 : open ? 1.2 : 1;
    kit.next().limb(shade(f, 0.8), [-9, -8, 0], [-3, 0, 0], 10, 8.6);
    lit(kit, () => {
      kit.next().ball(DEEP, [2, 4, 0], [11 * big, 11 * big, 9 * big]); kit.next().ball(HOT, [5, 4, 0], [9 * big, 8.4 * big, 7.6 * big]); kit.next().ball(FLAME, [8, 3, 0], [7 * big, 6 * big, 6 * big]);
      for (const [x, y, z, r, up, back] of [[-2, 8, 0, 9, 26, 0.6], [6, 7, 4, 6.4, 21, 0.2], [4, 7, -5, 6.4, 23, 0.4], [-9, 5, 5, 6.4, 23, 0.9], [-9, 4, -5, 6.4, 21, 0.9], [-15, -3, 0, 6, 18, 1.1]] as const) fire(kit, [x, y, z], r * big, up * big, back, z);
      for (const [x, y, z] of [[-20, 26, 9], [-6, 34, -6], [12, 28, 8], [-26, 16, -5]] as V[]) kit.next().ball(FLAME, [x, y, z], 1.5);
    });
    // The bridle hangs in the fire. Who takes it off ends this.
    kit.next().rod(accent, [[14, 2, 0], [11, 6, 7], [2, 9, 9.6], [-6, 4, 9]], 1.7); kit.next().rod(accent, [[14, 2, 0], [11, 6, -7], [2, 9, -9.6], [-6, 4, -9]], 1.7); kit.next().rod(accent, Array.from({ length: 13 }, (_, n): V => { const t = (n / 12) * Math.PI * 2; return [13, 2 + Math.cos(t) * 6.4, Math.sin(t) * 6.8]; }), 1.7);
    for (const s of BOTH) { kit.next().ball(GOLD, [11, 5, s * 7.4], 2.4); kit.next().rod(accent, [[12, 0, s * 7], [0, -14, s * 10], [-16, -16, s * 9]], 1.2); }
  },
  tail(kit, f, p, sway, rise) { brush(4, 14, DEEP)(kit, f, p, sway, rise); lit(kit, () => { for (const [z, k] of [[-3, 0], [0, 1], [3, 2]] as const) { const q = add(p, [-8 - k * 2, -8 + k * 2, z + sway * 0.5]); kit.next().spike(k === 1 ? FLAME : HOT, q, add(q, [-20 - k * 3, -8 + k * 9, z * 2 + sway]), 5); } }); },
  coat(kit, _f, top, thick) { lit(kit, () => { for (let k = 0; k < 4; k++) fire(kit, add(top(0.72 + k * 0.1), [0, -1, 0]), 4, 11 + k * 3, 0.9); }); for (const s of BOTH) kit.next().ball(shade(BAY, 1.3), add(top(0.2), [0, -12, s * thick(0.2) * 0.76]), [7, 6, 3]); },
})));

const PELT: Rgb = [112, 98, 92];
/** The youngest of seven brothers, on a Friday. */
const seventhSon: Monster = {
  skin: PELT, leg: 34, trunk: 37, arm: 19, limb: 6.8, shoulders: 20, waist: 11.4, stoop: 0.34, head: 0.94, claws: true, feet: 'claws', legs: [82, 84, 104], armsWide: 1.08,
  face(kit, hurt, open) {
    dog(21, 17, shade(PELT, 0.5), [255, 196, 60])(kit, PELT, { hurt, shut: hurt, open });
    for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; tuft(kit.next(), shade(PELT, k % 2 ? 0.72 : 1.2), [-4, Math.cos(t) * 8, Math.sin(t) * 9], [-13, Math.cos(t) * 17 - 3, Math.sin(t) * 18], 5); }
  },
  dress(b) {
    const { kit, on, trunk, hips, pose } = b;
    kit.next().ball(PELT, on([2, trunk * 0.72, 0]), [15, trunk * 0.34, 18]); for (let k = 0; k < 13; k++) { const t = -1.3 + (k / 12) * 2.6; const p = on([Math.cos(t) * 14, trunk * 0.92, Math.sin(t) * 15]); tuft(kit.next(), shade(PELT, k % 2 ? 1.36 : 1.16), p, add(p, [2, -14 - Math.cos(t) * 6, 0]), 4.4); }
    for (let k = 0; k < 7; k++) { const p = on([-12 - (k % 2) * 2, trunk * (0.98 - k * 0.13), 0]); tuft(kit.next(), shade(PELT, 0.7), p, add(p, [-8, -4, 0]), 5); }
    // What the shirt was, and trousers that will not see another Saturday.
    const lap = (y: number, r: number, rag = 0) => Array.from({ length: 17 }, (_, n): V => { const t = 0.8 + (n / 16) * (Math.PI * 2 - 1.6); return on([Math.cos(t) * r * 0.84, trunk * y - (n % 2 ? rag : 0), Math.sin(t) * r]); });
    kit.next().sheet(b.accent, [lap(0.86, 20), lap(0.5, 17.4), lap(0.2, 15, 6)]); belted(b, 12.4);
    if (pose !== 'down') for (const s of BOTH) for (const o of [-3, 2]) kit.next().spike([82, 84, 104], [hips[0] + o, hips[1] - 10, s * 8], [hips[0] + o + 2, hips[1] - 22, s * 10], 4.4);
  },
  over({ kit, accent }, arms) { arms.forEach(({ from, elbow, end }, i) => { kit.next().bone(accent, add(from, [0, 1, 0]), between(from, elbow, 0.5), 10.2, 9.4); for (let k = 0; k < 5; k++) { const p = add(between(from, elbow, 0.5), [Math.cos(k * 1.26) * 8, 0, Math.sin(k * 1.26) * 8]); kit.next().spike(accent, p, add(p, [0, -7, 0]), 3, 0.6); } shaggy(kit, PELT, between(elbow, end, 0.7), 6, 10, 7, i); }); },
};

/** It ate the eyes of the others, and each still shines. */
const burningCoils: Build = (kit, stance, accent) => {
  const skin: Rgb = [214, 96, 42];
  snakeOf(skin, [255, 216, 110], 'bare')(kit, stance, accent);
  const [hx, hy] = at<[number, number]>({ idle: [20, 66], step1: [24, 64], step2: [17, 67], windup: [-2, 76], strike: [58, 40], cast: [12, 78], hurt: [0, 52], dodge: [-14, 58], kneel: [22, 40], use: [34, 30], down: [56, 5] }, stance, [20, 66]);
  lit(kit, () => {
    if (stance === 'down') { for (let k = 0; k < 6; k++) fire(kit, [-44 + k * 17, 7, Math.sin(k * 1.4) * 16], 3, 8, 0.5); return; }
    // Along the coils, up the neck, and a crown of it.
    for (const [r, y, n, o] of [[27, 13, 9, 0], [20, 26, 7, 0.4]] as const) round(n, (c, s, k) => fire(kit, [-8 + c * r, y, s * r], 4.4, 13 + (k % 3) * 4, 0.3, s * 4), o);
    const neck = bend(8, [-8, 22, 0], [-34, 40, 0], [hx - 34, hy - 10, 0], [hx - 4, hy - 2, 0]);
    neck.slice(2).forEach((p, k) => fire(kit, add(p, [-5, 3, 0]), 5, 13 + (k % 2) * 5, 1.2));
    for (const [x, y, z, up] of [[-2, 6, 0, 24], [-3, 5, 6, 18], [-3, 5, -6, 18]] as const) fire(kit, [hx + x, hy + y, z], 5, up, 0.6, z);
    // The eyes that it ate.
    for (let k = 0; k < 14; k++) { const [r, y] = k < 8 ? [34.6, 7] : [27, 20]; const t = -1.4 + (k % 8) * 0.42; const p: V = [-8 + Math.cos(t) * r, y, Math.sin(t) * r]; if (shut(stance)) kit.next().ball(DEEP, p, 2); else { kit.next().ball(WHITE, p, 3); kit.ball([60, 90, 190], add(p, [Math.cos(t) * 2, 0.4, Math.sin(t) * 2]), 1.7); } }
    if (stance === 'cast') for (const [x, r] of [[34, 5], [43, 7], [53, 6]] as const) { kit.next().ball(HOT, [hx + x - 8, hy - 7, 0], r); kit.next().ball(FLAME, [hx + x - 7, hy - 6, 1], r * 0.6); }
  });
  kit.next().rod(accent, Array.from({ length: 13 }, (_, n): V => { const t = (n / 12) * Math.PI * 2; return [hx - 9, hy - 2 + Math.cos(t) * 7.6, Math.sin(t) * 7.6]; }), 1.7);
};

const SCALE: Rgb = [92, 148, 84];
/** Old, green, and awake once every seven years. */
const scaledWitch: Monster = {
  skin: SCALE, made: 'scale', leg: 31, trunk: 33, arm: 16, limb: 5.4, shoulders: 15, waist: 12, stoop: 0.24, head: 1, claws: true, feet: 'claws',
  face(kit, hurt, open) {
    kit.ball(SCALE, [0, 0, 0], [11.4, 10.4, 10.6]); kit.next().limb(SCALE, [4, -2, 0], [30, -5, 0], 8, 5, 0.86); kit.ball(SCALE, [30, -4.6, 0], [4.4, 4, 5]); for (const s of BOTH) kit.ball(DARK, [32, -2.4, s * 2.4], 1.1);
    const drop = open ? 11 : 3.6; if (open) kit.next().ball(MOUTH, [16, -10, 0], [12, 4, 5]);
    kit.next().limb([206, 214, 150], [3, -7, 0], [27, -7 - drop, 0], 6, 3.8, 0.9);
    glows(kit, () => { for (const s of BOTH) for (const q of [13, 18, 23, 28]) kit.next().spike(TOOTH, [q, -6.4, s * (6.4 - q * 0.08)], [q, -11, s * (6.4 - q * 0.08)], 1.3); });
    for (const s of BOTH) { kit.next().ball(shade(SCALE, 1.2), [3, 8, s * 6.4], [5.4, 5, 4.8]); glows(kit, () => { if (hurt) return kit.next().box(DARK, [7.6, 8.4, s * 7], [2, 1.4, 5]); kit.next().ball([255, 216, 80], [6, 8.8, s * 7], [3, 3.4, 3.2]); kit.ball(DARK, [8.4, 8.8, s * 7.4], [0.9, 2.6, 1]); }); }
    // White as a hen, and as well kept.
    const hair: Rgb = [232, 230, 236]; kit.next().as('fur', () => kit.ball(hair, [-5, 5, 0], [9, 9.4, 11.4]));
    for (const [k, z] of [-11, -7.4, -3.6, 0, 3.6, 7.4, 11].entries()) kit.next().as('fur', () => kit.pipe(k % 2 ? hair : shade(hair, 0.82), bend(6, [-5, 11 - Math.abs(z) * 0.5, z * 0.8], [-17, 14, z * 1.2], [-15, -8, z * 1.6], [-23, -23 + (k % 3) * 4, z * 1.8]), 4, 1.2));
    kit.next().pipe([112, 78, 58], [[-7, 13, -13], [-9, 15, 0], [-7, 13, 13]], 1.6, 1.6);
  },
  dress(b) {
    const { kit, on, trunk, hips, pose } = b; const robe: Rgb = [118, 76, 142];
    gown(b, robe, 14, 6); vest(b, robe, 12, 15, 0, 0.94);
    // Patches, each from another year.
    for (const [y, t, c] of [[0.72, 0.5, [226, 168, 74]], [0.4, -0.5, [92, 160, 150]], [0.24, 0.8, [206, 92, 110]]] as [number, number, Rgb][]) kit.next().box(c, on([Math.cos(t) * 12.4, trunk * y, Math.sin(t) * 14.6]), [2, 6.4, 6], [0, -t, 0.2]);
    for (let k = 0; k < 9; k++) { const q = k / 4 - 1; const p = on([13.4 - q * q * 3.4, trunk * (0.72 + q * q * 0.3), q * 12.4]); kit.next().ball(k % 2 ? [214, 60, 56] : [58, 42, 40], p, 2.1); }
    kit.next().limb(b.accent, on([0, -1, 0]), on([0, 4, 0]), 13.6, 13.6, 0.84); kit.next().sheet(b.accent, [[2, 13], [-9, 15], [-20, 14]].map(([y, x]) => [4, 9].map((z): V => on([x! - z * 0.3, y!, z]))));
    // The rest of her, behind.
    const end = 4; const tail = pose === 'down' ? bend(9, [hips[0] - 8, hips[1], 0], [hips[0] - 14, hips[1] - 10, 6], [hips[0] - 12, hips[1] - 16, 20], [hips[0] + 4, hips[1] - 18, 30]) : bend(9, [hips[0] - 8, hips[1] - 2, 0], [hips[0] - 24, hips[1] - 12, 3], [hips[0] - 26, end + 2, 12], [hips[0] - 42, end, 20]);
    kit.next().pipe(SCALE, tail, 8, 1.8); tail.slice(1, 8).forEach((p, k) => kit.next().spike(shade(SCALE, 0.66), add(p, [0, 5 - k * 0.5, 0]), add(p, [-5, 13 - k, 0]), 3, 0.5));
  },
  over({ kit }, arms) { for (const { from, elbow, end } of arms) { kit.next().bone([118, 76, 142], from, elbow, 8.8, 8); kit.next().limb([118, 76, 142], elbow, between(elbow, end, 0.56), 6, 10); } },
};

export const LEGENDS = {
  'six-legs': made('paint', sixLegs), 'leaf-nose': wild(batOf([116, 66, 60], [188, 74, 74])), 'white-collar': whiteCollar, 'fruit-legs': fruitLegs, 'banded-back': bandedBack, 'river-coils': wild(snakeOf([112, 124, 62], [226, 206, 126], 'bare')), rosettes,
  'party-bones': upright(partyBones), 'dry-bark': upright(dryBark), 'long-nails': upright(longNails), 'wide-mouth': wideMouth,
  'big-teeth': upright(bigTeeth), 'under-the-bed': upright(underTheBed), 'ember-goat': emberGoat, 'night-whistle': made('feather', nightWhistle), 'black-mane': upright(blackMane), 'belly-mouth': upright(bellyMouth), 'neck-of-fire': neckOfFire,
  'seventh-son': upright(seventhSon), 'burning-coils': burningCoils, 'scaled-witch': upright(scaledWitch),
} satisfies Record<string, Build>;
export type LegendName = keyof typeof LEGENDS;
