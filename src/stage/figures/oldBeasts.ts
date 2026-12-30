/** The beasts of the old stories, and what has no legs at all. Those on two legs are in oldFolk.ts. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { BONE, DARK, GOLD, shade, STEEL } from '../people.js';
import { BEAST_SHAPES, beastEyes, beastTeeth, brush, buildBeast, cord, grazer, loft, type BeastShape } from './beast.js';
import { calm, hoop, placed, round, scaled, type Build } from './city.js';
import { headUp, longJaws, swell } from './farWorlds.js';
import { BOTH, buildHead } from './head.js';
import { add, bend, between, joint, type Kit, type V } from './kit.js';
import { fire } from './legends.js';
import type { Stuff } from './photo.js';
import { at, type Stance } from './person.js';
import { beast, glows, wild } from './west.js';
import { BEAT, impOf, roars, shut, skinWings, snakeOf } from './wild.js';

const [TOOTH, MOUTH, CLAW, HORN]: [Rgb, Rgb, Rgb, Rgb] = [[248, 243, 226], [54, 18, 26], [214, 204, 184], [226, 214, 184]];
const YELLOW: Rgb = [255, 214, 70];

// ---------- parts ----------

/** All of `b` is made of this, but for what says something else. */
const of = (made: Stuff, b: Build): Build => (kit, ...rest) => kit.as(made, () => b(kit, ...rest));
/** What gives light, whatever it is part of. */
export const lit = (kit: Kit, build: () => void) => kit.as('glow', () => glows(kit, build));
/** A feather: flat and broad, round at its end; `flat` is how thick it is. */
export const plume = (kit: Kit, c: Rgb, a: V, b: V, r: number, flat = 0.22) =>
  kit.as('feather', () => loft(kit, c, [[a, r * flat, r * 0.5], [between(a, b, 0.45), r * flat, r], [between(a, b, 0.82), r * flat * 0.8, r * 0.76], [b, r * 0.06, r * 0.16]], 8));

/** Spikes along the back, the longest in the middle. */
const ridge = (c: Rgb, n: number, high: number, r = 3.6): NonNullable<BeastShape['coat']> => (kit, _f, top) => {
  for (let k = 0; k < n; k++) { const q = k / (n - 1); const long = high * (0.55 + Math.sin(q * Math.PI) * 0.45); kit.next().spike(shade(c, k % 2 ? 1 : 0.84), add(top(q), [2, -3, 0]), add(top(q), [-long * 0.45, long, 0]), r); }
};
/** A lizard's: thick where it begins, and on the ground. */
const lizardTail = (r: number, long = 1, more?: (kit: Kit, points: V[]) => void): NonNullable<BeastShape['tail']> => (kit, f, p, sway, rise) => {
  const points = bend(9, add(p, [10, -2, 0]), add(p, [-14 * long, rise * 0.4, 0]), add(p, [-22 * long, -12 + rise * 0.9, sway]), add(p, [-32 * long, -9 + rise, 6 + sway * 2]));
  swell(kit.next(), f, points, (q) => r * (1 - q * 0.8));
  more?.(kit, points);
};
/** More legs than four, between those that every beast has. They reach the ground from `back`. */
const midLegs = (kit: Kit, f: Rgb, top: (q: number) => V, thick: (q: number) => number, at: number[], r: number) => {
  for (const q of at) for (const s of BOTH) {
    const [x, y] = [top(q)[0], top(q)[1] - thick(q)];
    const from: V = [x, y, s * thick(q) * 0.62];
    const [knee, end] = joint(from, [x + 1, 2.4, s * (thick(q) + 7)], y * 0.62, y * 0.62, [-0.3, 0.6, s]);
    kit.next().bone(shade(f, 0.9), from, knee, r, r * 0.8); kit.next().bone(shade(f, 0.8), knee, end, r * 0.8, r * 0.62);
    kit.kept(() => { for (const z of [-1, 0, 1]) kit.spike(CLAW, end, add(end, [6, -1.6, z * 2.4]), 1.2); });
  }
};
/** Wings of feathers at `from`, on both sides. */
export const featherWings = (kit: Kit, stance: Stance, c: Rgb, from: V, span: number, tip: Rgb = shade(c, 0.7), bone: Rgb = shade(c, 1.1)) => {
  const folded = stance === 'down';
  const up = folded ? 0.1 : at(BEAT, stance);
  for (const s of BOTH) {
    const root: V = [from[0], from[1], s * from[2]];
    const elbow = add(root, [-3, 5 + up * span * 0.28, s * span * 0.4 * (folded ? 0.36 : 1)]);
    const end = add(root, [-12, up * span * 0.5, s * span * (folded ? 0.36 : 1)]);
    const along = (q: number) => (q < 0.42 ? between(root, elbow, q / 0.42) : between(elbow, end, (q - 0.42) / 0.58));
    for (let n = 0; n < 11; n++) { const q = n / 10; const long = span * (0.36 + Math.sin(q * 2.5) * 0.16) * (folded ? 0.7 : 1); plume(kit.next(), n % 2 ? c : tip, along(q), add(along(q), [-long * 0.75, -long * (0.62 - q * 0.3), s * (2 + q * 12)]), span * 0.066); }
    for (let n = 0; n < 8; n++) { const q = n / 8; plume(kit.next(), shade(c, n % 2 ? 1.06 : 0.94), add(along(q), [1.6, 0, 0]), add(along(q), [-span * 0.17, -span * 0.14, s * (2 + q * 7)]), span * 0.072, 0.3); }
    for (let n = 0; n < 6; n++) plume(kit.next(), shade(c, n % 2 ? 1.22 : 1.14), add(along(n / 6.4), [3.4, 0.8, 0]), add(along(n / 6.4), [-span * 0.07, -span * 0.07, s * (3 + n)]), span * 0.06, 0.4);
    kit.next().as('feather', () => loft(kit, bone, [[root, 4.6, 5], [elbow, 3.6, 3.6], [between(elbow, end, 0.6), 2.6, 2.6], [end, 1, 1]], 8));
  }
};
/** A beast that has more over it, which moves with the pose: wings, other heads. */
const more = (shape: (stance: Stance, accent: Rgb) => BeastShape, as: (s: Stance) => Stance = (s) => s): Build => (kit, stance, accent) => buildBeast(kit, shape(stance, accent), as(stance));
/** Legs with one high joint, `list`: the way each goes, as an angle from the side, and how far. */
export const jointedLegs = (kit: Kit, stance: Stance, c: Rgb, body: V, list: [number, number][], r = 2.8, wide = 9) => {
  const down = stance === 'down';
  for (const s of BOTH) for (const [n, [a, long]] of list.entries()) {
    const way = [Math.sin(a * 1.45), Math.cos(a * 1.45)] as const;
    const from: V = add(body, [a * 12, 0, s * wide]);
    const step = at({ step1: 6, step2: -6 }, stance) * (n % 2 ? 1 : -1) * s;
    const foot: V = down ? add(body, [a * 16, 24, s * 8]) : [body[0] + way[0] * long + step, 1.5, s * (wide + way[1] * long)];
    const half = down ? 17 : Math.max(20, Math.hypot(...add(foot, from, -1)) * 0.62);
    const [knee, end] = joint(from, foot, half, half, down ? [way[0], 0, s * way[1]] : [0, 1, 0]);
    kit.next().bone(c, from, knee, r, r * 0.86); kit.next().bone(shade(c, 0.82), knee, end, r * 0.86, r * 0.4);
  }
};
/** The rest of who has eight legs or six: how high, and how far ahead. */
const crawl = (stance: Stance, y: number, low = 12): [number, number] => [at({ windup: -8, strike: 11, hurt: -7, dodge: -10 }, stance), stance === 'down' ? low : y + at({ step1: 1, step2: -1, windup: 6, strike: -2, cast: 5, hurt: -6, dodge: -5, kneel: -10, use: -4 }, stance)];
const lookOut = (kit: Kit, stance: Stance, p: V, r: number, c: Rgb = YELLOW) => beastEyes(kit, shut(stance), p, r, c);

// ---------- heavy lizards ----------

const MOSS: Rgb = [104, 122, 84];
const basilisk = beast(() => ({
  fur: MOSS, long: 58, back: 36, rump: 15, chest: 16, legs: 4.8, paw: CLAW, neck: [23, 3], thick: 11, hangs: 23,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [0, 1, 0], [12.4, 10, 12]); longJaws(kit, f, 21, 10.4, open, [170, 176, 130]);
    for (const s of BOTH) for (const [x, y, z] of [[-4, 7, 7], [-7, 2, 10], [-6, -4, 10]] as const) kit.next().as('hide', () => kit.spike(HORN, [x, y, s * z], [x - 9, y + 7, s * (z + 7)], 2.4));
    // It turns to stone whoever looks into them.
    lit(kit, () => { for (const s of BOTH) if (closed) kit.next().box(DARK, [7, 6.6, s * 7], [5, 1.2, 3]); else { kit.next().ball([150, 255, 170], [7, 6.6, s * 7], 3.4); kit.box([16, 60, 40], [8.6, 7, s * 9], [1.2, 4.6, 2]); } });
  },
  tail: lizardTail(10), coat(kit, f, top, thick) { midLegs(kit, f, top, thick, [0.34, 0.66], 4); ridge([72, 82, 62], 9, 13)(kit, f, top, thick); },
}), headUp);
const STORM: Rgb = [62, 104, 168];
const behir = beast(() => ({
  fur: STORM, long: 64, back: 33, rump: 12, chest: 13.4, legs: 3.8, paw: CLAW, neck: [22, 9], thick: 9, hangs: 24,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [0, 1, 0], [11, 8.6, 9.6]); longJaws(kit, f, 27, 9, open, [206, 214, 224]);
    for (const s of BOTH) { kit.next().pipe(HORN, [[-4, 6, s * 5], [-13, 13, s * 8], [-24, 13, s * 8]], 2.6, 0.9); kit.next().spike(shade(f, 1.2), [-3, -2, s * 8], [-14, 0, s * 17], 3, 0.5); }
    if (open) lit(kit, () => { kit.next().rod([190, 236, 255], [[26, -5, 0], [31, -1, 3], [35, -8, -2], [42, -4, 1]], 1.2); });
    beastEyes(kit, closed, [7, 5.6, 6], 2.2, YELLOW, shade(f, 0.5));
  },
  tail: lizardTail(9, 1.15), coat(kit, f, top, thick) { midLegs(kit, f, top, thick, [0.18, 0.39, 0.61, 0.82], 3); ridge([214, 222, 232], 11, 8, 2.8)(kit, f, top, thick); },
}), headUp);
const PLATE: Rgb = [116, 122, 138];
const bulette = beast(() => ({
  fur: PLATE, long: 44, back: 58, rump: 23, chest: 27, legs: 8, paw: CLAW, neck: [28, -5], thick: 17, hangs: 24,
  head(kit, f, { shut: closed, open }) {
    // A nose to break the ground with.
    kit.ball(f, [0, 0, 0], [16, 14, 16]); kit.next().spike(shade(f, 1.12), [0, 4, 0], [35, 0, 0], 13.6, 1.05);
    kit.next().ball(MOUTH, [11, -8, 0], [11.4, open ? 6.4 : 1.4, 8.6]); kit.next().limb(shade(f, 1.3), [0, -10, 0], [21, open ? -19 : -10, 0], 9, 5);
    kit.next(); for (const x of [9, 14, 19]) beastTeeth(kit, x, -4, 8 - x * 0.22, open ? 6 : 4, 1.5);
    beastEyes(kit, closed, [9, 7, 9], 2, [255, 120, 60], shade(f, 0.5));
  },
  tail: lizardTail(9, 0.7),
  coat(kit, f, top, thick) {
    for (let n = 0; n < 6; n++) { const q = 1.08 - n * 0.22; kit.next().ball(n % 2 ? shade(f, 0.86) : [156, 132, 104], add(top(q), [0, -thick(q) * 0.72, 0]), [10, thick(q) * 0.86, thick(q) * 0.96]); }
    kit.next().plate(shade(f, 0.7), [[-16, 0], [16, 0], [-10, 26], [-15, 24]], add(top(0.62), [0, -3, 0]), [0, 1, 0], [1, 0, 0], 4);
  },
}), headUp);
const lizard = beast(() => ({
  fur: [128, 152, 70], long: 52, back: 27, rump: 9.4, chest: 10, legs: 3.4, paw: CLAW, neck: [19, 3], thick: 7.4, hangs: 15,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [0, 0, 0], [10, 7.4, 8]); kit.limb(f, [2, 0, 0], [15, -2, 0], 7, 4.6); kit.next().limb([206, 206, 150], [1, -4, 0], [14, open ? -9 : -5.4, 0], 5.6, 3.6);
    if (open) kit.kept(() => kit.next().rod([214, 60, 70], [[13, -4, 0], [22, -4, 0], [27, -2, 2]], 0.9));
    beastEyes(kit, closed, [5, 4.4, 5.4], 2.2, [255, 196, 70]);
  },
  tail: lizardTail(7, 1.3), coat(kit, _f, top, thick) { kit.next(); loft(kit, [160, 178, 106], [0, 0.25, 0.5, 0.75, 1].map((q) => [add(top(q), [0, -thick(q) * 1.5, 0]), thick(q) * 0.48, thick(q) * 0.62])); for (let n = 0; n < 6; n++) kit.next().ball([84, 104, 46], add(top(n / 5), [0, -1.6, (n % 2 ? 1 : -1) * thick(n / 5) * 0.3]), [4, 1.6, 3]); },
}), headUp);

// ---------- lions with something more ----------

/** A short smooth coat with a full shadow side: skin has next to none, hide is blotched, and some of these browns pass for gold. */
export const coated = (shape: BeastShape): BeastShape => ({ ...shape, made: 'cloth' });
const LION = coated(BEAST_SHAPES.lion);
/** A person's face on a beast. */
const personFace = (skin: string, hair: string, beard: 'long' | 'none', over?: (kit: Kit) => void): BeastShape['head'] => (kit, f, { shut: closed }) => {
  kit.ball(f, [-5, -5, 0], [10, 10, 11]);
  // The face is a person's, whatever the body is made of.
  kit.as('skin', () => kit.within(new THREE.Matrix4().makeTranslation(2, 2, 0).multiply(new THREE.Matrix4().makeScale(1.06, 1.06, 1.06)), () => { buildHead(kit, calm(skin, { hair: beard === 'long' ? 'long' : 'short', hairColor: hair, beard }), closed); over?.(kit); }));
};
/** The cloth of the old kings of the desert. */
const headcloth = (c: Rgb) => (kit: Kit) => {
  for (const s of BOTH) for (let n = 0; n < 4; n++) kit.next().limb(n % 2 ? GOLD : c, [-3, 9 - n * 6, s * (9 + n * 1.4)], [-2, 3 - n * 6, s * (10.4 + n * 1.4)], 5.4, 5.8, 0.7);
  kit.next().ball(c, [-2.6, 6, 0], [11.6, 9, 11.8]); kit.next().rod(GOLD, [[7.6, 6.6, -8], [10.8, 7, 0], [7.6, 6.6, 8]], 1.6);
};
const sphinx = (he: boolean) => more((stance, accent) => ({
  ...LION, fur: he ? [198, 150, 86] : [222, 186, 126], neck: [22, 20], thick: 11,
  head: personFace(he ? '#b98452' : '#d9a878', he ? '#5a3418' : '#2a1c18', he ? 'long' : 'none', he ? (kit) => round(11, (a, b, k) => kit.next().spike(k % 2 ? [122, 72, 34] : [92, 52, 26], [-4, a * 7, b * 7], [-9, a * 19, b * 19], 5)) : headcloth(accent)),
  coat(kit, _f, top) { featherWings(kit, stance, he ? [214, 178, 118] : [236, 224, 200], add(top(0.8), [0, -7, 9]), he ? 60 : 54, undefined, he ? undefined : shade([236, 224, 200], 0.7)); },
}));
const manticore = more((stance) => ({
  ...LION, fur: [168, 74, 52], neck: [23, 14], thick: 12,
  head: personFace('#a85a3e', '#3a1c16', 'long', (kit) => { round(10, (a, b, k) => kit.next().spike(k % 2 ? [92, 36, 30] : [64, 26, 24], [-3, a * 7, b * 7], [-9, a * 18, b * 18], 5)); kit.kept(() => { for (const z of [-3, 0, 3]) kit.spike(TOOTH, [10.6, -5, z], [11, -9, z], 1.2); }); }),
  tail(kit, f, p, sway) {
    // Its tail is full of nails, and it throws them.
    const over = stance === 'strike' || stance === 'windup';
    const points = stance === 'down' ? bend(9, add(p, [6, 0, 0]), add(p, [-14, -4, 0]), add(p, [-21, -17, 4]), add(p, [-11, -31, 6])) : bend(9, add(p, [6, 0, 0]), add(p, [-26, 6, sway]), add(p, [-26, 40, sway]), add(p, over ? [2, 46, sway] : [-14, 36, sway]));
    kit.next().pipe(shade(f, 0.8), points, 4, 3); const end = points.at(-1)!;
    kit.next().ball(shade(f, 0.6), end, 6); glows(kit, () => round(9, (a, b, k) => kit.spike(HORN, end, add(end, [b * 13, a * 13, (k % 3 - 1) * 9]), 1.6)));
  },
  coat(kit, f, top) { kit.as('leather', () => skinWings(kit, shade(f, 0.7), [98, 36, 40], add(top(0.8), [0, -5, 7]), stance === 'down' ? 46 : 50, 32, at(BEAT, stance), 12, 2.4)); },
}));
const chimera = more((stance) => {
  const open = roars(stance);
  return {
    ...LION, neck: [25, 11],
    coat(kit, _f, top) {
      kit.as('leather', () => skinWings(kit, [122, 44, 40], [160, 62, 50], add(top(0.72), [0, -5, 7]), 50, 30, at(BEAT, stance), 12, 2.4));
      const [goat, drake]: [V, V] = [add(top(1), [15, 18, 17]), add(top(1), [17, 21, -18])];
      kit.next().as('cloth', () => kit.bone([214, 206, 190], add(top(0.94), [0, -8, 7]), goat, 8, 6));
      kit.within(new THREE.Matrix4().makeTranslation(...goat).multiply(new THREE.Matrix4().makeRotationY(-0.35)).multiply(new THREE.Matrix4().makeScale(0.9, 0.9, 0.9)), () => kit.as('cloth', () => { grazer({ muzzle: [232, 226, 214] })(kit, [214, 206, 190], { hurt: false, shut: shut(stance), open }); kit.as('hide', () => { for (const s of BOTH) kit.next().pipe([96, 84, 70], [[-2, 8, s * 4], [-10, 17, s * 7], [-20, 12, s * 9]], 2.8, 0.9); }); }));
      kit.as('scale', () => kit.next().pipe([168, 52, 44], bend(6, add(top(0.94), [0, -8, -7]), add(top(1), [10, 4, -14]), add(drake, [-10, -8, 0]), drake), 8, 5.6));
      kit.within(new THREE.Matrix4().makeTranslation(...drake).multiply(new THREE.Matrix4().makeRotationY(0.35)).multiply(new THREE.Matrix4().makeScale(0.82, 0.82, 0.82)), () => kit.as('scale', () => {
        kit.ball([168, 52, 44], [0, 0, 0], [10, 8.6, 8.6]); longJaws(kit, [168, 52, 44], 21, 8, open, [214, 150, 96]); for (const s of BOTH) kit.next().spike(HORN, [-3, 5, s * 5], [-18, 12, s * 8], 2.4);
        beastEyes(kit, shut(stance), [6, 5, 5.4], 2, YELLOW); if (stance === 'cast') lit(kit, () => fire(kit, [30, -4, 0], 5, 9, -0.9));
      }));
    },
  };
});

// ---------- horses and birds ----------

const pegasus = more((stance) => ({
  ...coated(BEAST_SHAPES.horse), fur: [240, 238, 236], head: grazer({ mane: [206, 214, 228], muzzle: [214, 200, 198] }), tail: brush(5.4, 34, [206, 214, 228]),
  coat(kit, _f, top) { featherWings(kit, stance, [246, 246, 250], add(top(0.76), [0, -8, 10]), 66, [196, 206, 224]); },
}));
const beakHead = (c: Rgb, beak: Rgb, more?: (kit: Kit) => void): BeastShape['head'] => (kit, _f, { shut: closed, open }) => {
  kit.ball(c, [0, 0, 0], [11, 10.4, 9.8]);
  round(9, (a, b, k) => plume(kit.next(), shade(c, k % 2 ? 1 : 0.84), [-2, a * 7, b * 7], [-16, a * 11 - 5, b * 12], 4.6, 0.4));
  kit.kept(() => { kit.next().limb(beak, [7, 1, 0], [16, -1, 0], 5.6, 3.6); kit.spike(beak, [15, -0.6, 0], [21, -9, 0], 3.4); if (open) kit.next().ball(MOUTH, [9, -5, 0], [5, 3, 3.6]); kit.next().spike(shade(beak, 0.8), [7, -5, 0], [16, open ? -11 : -6, 0], 3.4); });
  beastEyes(kit, closed, [6.4, 4, 6.4], 2.2, YELLOW, shade(c, 0.5));
  more?.(kit);
};
const hippogriff = more((stance) => ({
  ...coated(BEAST_SHAPES.horse), fur: [156, 116, 80], neck: [22, 21], thick: 11, head: beakHead([226, 214, 192], [230, 174, 70]),
  coat(kit, _f, top) { featherWings(kit, stance, [176, 134, 92], add(top(0.78), [0, -8, 10]), 64, [92, 66, 48]); for (let n = 0; n < 9; n++) { const t = (n / 8 - 0.5) * 2.8; plume(kit.next(), n % 2 ? [226, 214, 192] : [196, 178, 148], add(top(1), [7, -8 - Math.cos(t) * 6, Math.sin(t) * 11]), add(top(1), [13, -26 - Math.cos(t) * 6, Math.sin(t) * 13]), 4.6, 0.4); } },
}));
/** Two legs of a bird, from the hips to the ground. */
const birdLegs = (kit: Kit, stance: Stance, hips: V, c: Rgb, r = 5.4) => {
  for (const s of BOTH) {
    const step = at({ step1: 9, step2: -9 }, stance) * s;
    const foot: V = stance === 'down' ? add(hips, [14, 10, s * 14]) : stance === 'strike' && s > 0 ? [hips[0] + 30, hips[1] - 8, 7] : [hips[0] + step, 2, s * 9];
    const half = Math.max(11, Math.hypot(...add(foot, hips, -1)) * 0.56);
    const [knee, end] = joint(add(hips, [0, 0, s * 6]), foot, half, half, [1, 0.1, 0]);
    kit.next().bone(shade(c, 0.9), add(hips, [0, 0, s * 6]), knee, r, r * 0.6);
    kit.kept(() => { kit.next().bone([222, 176, 80], knee, end, 2.2, 1.8); for (const [x, z] of [[1, -0.7], [1.2, 0], [1, 0.7], [-0.8, 0]] as const) kit.spike([84, 66, 50], end, add(end, [9 * x, stance === 'strike' ? 1 : -1.4, z * 7]), 1.6); });
  }
};
const cockatrice: Build = (kit, stance) => {
  const [c, web]: [Rgb, Rgb] = [[178, 148, 92], [120, 74, 60]];
  placed(kit, stance, { low: 26, over: 1.3, falls: 36, lean: 0.5 }, () => {
    birdLegs(kit, stance, [-2, 34, 0], c);
    kit.as('leather', () => skinWings(kit, shade(c, 0.7), web, [-2, 54, 9], 44, 26, stance === 'down' ? 0 : at(BEAT, stance), 9, 1.9));
    // The tail of a lizard, on a rooster.
    kit.as('scale', () => swell(kit.next(), [98, 124, 82], bend(9, [-10, 40, 0], [-34, 34, 0], [-34, 4 + (stance === 'down' ? 30 : 0), at({ step1: 8, step2: -8 }, stance)], [-58, 10 + (stance === 'down' ? 30 : 0), 6]), (q) => 8 - q * 6));
    kit.next().ball(c, [0, 45, 0], [16, 15, 13]); for (let n = 0; n < 10; n++) plume(kit.next(), shade(c, n % 2 ? 1.2 : 1), [9 - (n % 3), 55 - n * 2, (n % 5 - 2) * 4], [15, 41 - n * 1.6, (n % 5 - 2) * 5], 4, 0.45);
    kit.next().pipe(shade(c, 1.1), bend(5, [8, 52, 0], [18, 58, 0], [12, 68, 0], [16, 76, 0]), 8.4, 6.4);
    kit.within(new THREE.Matrix4().makeTranslation(18 + at({ strike: 7 }, stance), 82, 0), () => beakHead(shade(c, 1.2), [232, 190, 90], (k) => { for (const [x, y] of [[5, 15], [-1, 18], [-7, 15]] as const) k.next().ball([206, 48, 44], [x, y - 3, 0], [4, 5.6, 2]); for (const s of BOTH) k.next().ball([206, 48, 44], [8, -9, s * 2.6], [2.4, 5, 2]); })(kit, c, { hurt: stance === 'hurt', shut: shut(stance), open: roars(stance) }));
  });
};
const owl: Build = (kit, stance) => {
  const [c, pale]: [Rgb, Rgb] = [[150, 112, 74], [232, 216, 184]];
  placed(kit, stance, { up: 46, low: 14, over: 1.5, falls: 8 }, () => {
    featherWings(kit, stance, c, [-1, 12, 10], 62, [102, 74, 50]);
    for (const z of [-7, -2.4, 2.4, 7]) plume(kit.next(), shade(c, 0.76), [-7, -10, z * 0.7], [-21, -27, z * 1.5], 4.4);
    kit.next().ball(c, [0, 0, 0], [13.6, 18, 13.6]); for (const [y, r] of [[8, 11], [1, 12], [-6, 11]] as const) for (const z of [-0.8, -0.4, 0, 0.4, 0.8]) { const p: V = [Math.sqrt(1 - z * z * 0.8) * r + 2, y, z * r]; plume(kit.next(), pale, p, add(p, [1.6, -9, z]), 3.2, 0.4); }
    for (const s of BOTH) { const to: V = stance === 'strike' ? [22, -14, s * 8] : [6, -24, s * 7]; kit.next().bone(pale, [2, -12, s * 6], to, 3.4, 2.4); kit.kept(() => { for (const z of [-0.7, 0, 0.7]) kit.spike([56, 46, 44], to, add(to, [7, stance === 'strike' ? 0 : -5, z * 6]), 1.6); }); }
    kit.next().ball(c, [3, 23, 0], [13, 12, 14]);
    for (const s of BOTH) { kit.next().ball(pale, [10, 23.4, s * 5.6], [5, 7.4, 6.4]); plume(kit.next(), shade(c, 0.8), [0, 31, s * 7], [-3, 43, s * 12], 3.6, 0.4); }
    kit.kept(() => { kit.next().as('hide', () => kit.spike([222, 178, 90], [14, 22, 0], [18.4, 15, 0], 2.8)); kit.as('eye', () => { for (const s of BOTH) if (shut(stance)) kit.next().box(DARK, [15, 24, s * 5.4], [1.4, 1.4, 6]); else { kit.next().ball([255, 190, 50], [13.6, 24.4, s * 5.4], [2.6, 4, 4]); kit.ball(DARK, [15.8, 24.4, s * 5.2], 1.8); } }); });
  });
};

// ---------- many legs ----------

const ankheg: Build = (kit, stance) => {
  const c: Rgb = [146, 118, 70]; const [x, y] = crawl(stance, 30);
  jointedLegs(kit, stance, shade(c, 0.86), [x, y, 0], [[0.7, 40], [0.06, 38], [-0.62, 44]], 3.4, 9);
  const back = bend(8, [x - 46, y - 8, 0], [x - 22, y + 14, 0], [x + 4, y - 4, 0], [x + 26, y + 14, 0]);
  for (let n = 0; n < 8; n++) kit.next().ball(n % 2 ? c : shade(c, 0.8), back[n]!, [7.4, 9 + Math.sin(n / 2.4) * 5, 10 + Math.sin(n / 2.4) * 4]);
  const h: V = [x + 33, y + 17 + at({ windup: 6, strike: -5 }, stance), 0]; kit.next().ball(shade(c, 1.14), h, [12, 9.4, 11]);
  const wide = roars(stance) ? 11 : 5;
  for (const s of BOTH) { kit.next().pipe(shade(c, 0.6), [add(h, [8, -3, s * 6]), add(h, [17, -5, s * (wide + 3)]), add(h, [25, -6, s * wide * 0.3])], 2.8, 1); kit.next().pipe(shade(c, 0.7), bend(6, add(h, [2, 8, s * 5]), add(h, [8, 24, s * 8]), add(h, [20, 28, s * 13]), add(h, [32, 20, s * 17])), 1.2, 0.8); }
  if (stance === 'cast') kit.as('slime', () => { for (const k of [0, 1, 2, 3]) kit.next().ball([170, 226, 90], add(h, [22 + k * 6, -4 + k * 1.4, k % 2 ? 2 : -2]), 2.6 + k * 0.6); });
  lookOut(kit, stance, [h[0] + 7, h[1] + 4, 7], 3, [40, 34, 40]);
};
const rustMonster: Build = (kit, stance) => {
  const c: Rgb = [172, 96, 54]; const [x, y] = crawl(stance, 27);
  jointedLegs(kit, stance, shade(c, 0.86), [x - 4, y - 2, 0], [[0.6, 32], [-0.6, 36]], 4, 10);
  for (let n = 0; n < 5; n++) kit.next().ball(n % 2 ? shade(c, 1.14) : shade(c, 0.86), [x - 22 + n * 9, y + 4 + Math.sin(n) * 2, 0], [9, 10 + Math.sin(n / 1.3) * 5, 13 + Math.sin(n / 1.3) * 4]);
  for (let n = 0; n < 5; n++) kit.next().spike(shade(c, 0.6), [x - 18 + n * 8, y + 15, 0], [x - 23 + n * 8, y + 24, 0], 3);
  const tail = bend(6, [x - 28, y + 2, 0], [x - 42, y + 2, 0], [x - 46, y + 10, 0], [x - 56, y + 9, 0]); kit.next().pipe(c, tail, 5, 2.4);
  // The end of its tail is like an oar, crosswise.
  kit.next().box(shade(c, 0.8), [x - 58, y + 9, 0], [5, 4, 26]); kit.next().box(shade(c, 0.8), [x - 58, y + 9, 0], [5, 22, 4]);
  const h: V = [x + 23, y + 3, 0]; kit.next().ball(shade(c, 1.1), h, [11, 9, 10]); if (roars(stance)) kit.next().ball(MOUTH, add(h, [9, -5, 0]), [3, 3, 5]);
  for (const s of BOTH) { const feeler = bend(8, add(h, [5, 6, s * 5]), add(h, [12, 26, s * 10]), add(h, [24, 22, s * 14]), add(h, stance === 'strike' ? [40, 4, s * 7] : [32, 9, s * 19])); kit.next().pipe([222, 176, 128], feeler, 1.8, 1.2); feeler.slice(3).forEach((p) => { for (const o of BOTH) kit.next().spike([240, 206, 160], p, add(p, [2, -2, o * 7]), 1.3); }); }
  lookOut(kit, stance, [h[0] + 7, h[1] + 3, 6], 2.4);
};
const scorpion: Build = (kit, stance) => {
  const c: Rgb = [96, 62, 48]; const [x, y] = crawl(stance, 18, 10); const down = stance === 'down';
  jointedLegs(kit, stance, shade(c, 0.86), [x - 2, y, 0], [[0.5, 30], [0.12, 32], [-0.3, 33], [-0.7, 36]], 2.4, 9);
  for (let n = 0; n < 6; n++) kit.next().ball(n % 2 ? c : shade(c, 1.16), [x - 20 + n * 7.4, y + 1, 0], [6.4, 8, 9 + Math.sin(n / 1.6) * 5]);
  const hit = stance === 'strike'; const tail = down ? bend(8, [x - 24, y, 0], [x - 44, 8, 8], [x - 52, 6, 20], [x - 40, 5, 32]) : bend(8, [x - 24, y + 1, 0], [x - 60, y + 14, 0], [x - 44, y + 66, 0], hit ? [x + 26, y + 38, 0] : [x - 8, y + 54, 0]);
  tail.forEach((p, i) => { kit.next().ball(i % 2 ? c : shade(c, 1.16), p, 6.4 - i * 0.24); if (i) kit.limb(c, tail[i - 1]!, p, 4, 4); });
  const tip = tail.at(-1)!; kit.kept(() => kit.next().spike([232, 190, 110], tip, add(tip, down ? [8, 0, 6] : [15, hit ? -10 : -8, 0]), 3.4));
  const grab = at({ windup: 24, strike: 4, cast: 18 }, stance, 8);
  for (const s of BOTH) {
    const [elbow, hand] = joint([x + 20, y, s * 9], [x + (hit ? 54 : 44), (down ? 4 : y) + grab, s * (hit ? 12 : 21)], 20, 20, [0, 0.4, s]);
    kit.next().bone(c, [x + 20, y, s * 9], elbow, 3, 2.8); kit.next().bone(c, elbow, hand, 2.8, 2.8); kit.next().ball(shade(c, 1.2), add(hand, [5, 0, 0]), [9, 6, 6.4]);
    const gap = roars(stance) ? 7 : 3; for (const o of BOTH) kit.next().spike(shade(c, 1.2), add(hand, [9, 0, o * 4]), add(hand, [23, 0, o * gap]), 3);
  }
  lookOut(kit, stance, [x + 24, y + 5, 3.4], 1.8, [230, 60, 50]);
};
const CLAYED: Rgb = [124, 74, 54];
const xorn: Build = (kit, stance) => {
  const c: Rgb = [142, 126, 112];
  placed(kit, stance, { low: 26, over: 1.45, lean: 0.8, falls: 36 }, () => {
    const turn = at({ step1: 0.22, step2: -0.22 }, stance);
    // Three legs, three arms and three eyes, and all of it goes round.
    round(3, (a, b) => { kit.next().bone(shade(c, 0.86), [a * 11, 24, b * 11], [a * 18, 5, b * 18], 8.4, 7); kit.next().ball(CLAYED, [a * 20, 3, b * 20], [8, 3.6, 8]); }, turn + Math.PI);
    kit.next().limb(c, [0, 16, 0], [0, 52, 0], 22, 19); kit.ball(c, [0, 18, 0], [22, 10, 22]); kit.next().ball(shade(c, 1.1), [0, 53, 0], [20, 13, 20]);
    const open = roars(stance) ? 9 : 6; kit.next().limb(MOUTH, [0, 63, 0], [0, 67, 0], open + 2, open + 2); round(9, (a, b) => kit.kept(() => kit.next().spike(TOOTH, [a * (open + 3), 64, b * (open + 3)], [a * open * 0.6, 73, b * open * 0.6], 2.2)));
    round(3, (a, b, k) => {
      const from: V = [a * 18, 50, b * 18]; const ahead = k === 0;
      const to: V = ahead && stance === 'strike' ? [46, 34, 0] : stance === 'windup' ? [a * 30, 82, b * 30] : stance === 'cast' ? [a * 38, 66, b * 38] : [a * 33, 26 + turn * 20 * (k - 1), b * 33];
      const [elbow, end] = joint(from, to, 21, 21, [a, 0.5, b]); kit.next().bone(shade(c, 0.94), from, elbow, 6.4, 5.4); kit.next().bone(CLAYED, elbow, end, 5.4, 4.8); kit.kept(() => { for (const o of [-1, 0, 1]) kit.spike([72, 66, 66], end, add(end, [a * 9 - b * o * 4, -5, b * 9 + a * o * 4]), 2); });
    });
    kit.kept(() => kit.as('eye', () => round(3, (a, b) => { if (shut(stance)) return kit.next().ball(shade(c, 0.6), [a * 18, 50, b * 18], [3, 2, 3]); kit.next().ball([250, 196, 60], [a * 17.4, 51, b * 17.4], 4.6); kit.ball(DARK, [a * 21, 51, b * 21], 2); }, Math.PI / 3)));
    for (let n = 0; n < 14; n++) { const t = n * 2.4; kit.next().ball(shade(c, n % 2 ? 0.78 : 1.2), [Math.cos(t) * 20.4, 20 + ((n * 7) % 28), Math.sin(t) * 20.4], [3.4, 3, 3.4]); }
  });
};

// ---------- long ones ----------

/** Up out of its own coils of body: `high` is its neck; the head comes at the end, looking ahead. */
const rearing = (kit: Kit, stance: Stance, c: Rgb, belly: Rgb, r: number, high: number, head: (kit: Kit) => void, along?: (points: V[]) => void) => {
  const sway = at({ step1: 8, step2: -8 }, stance);
  if (stance === 'down') {
    const flat = bend(13, [-66, r * 0.6, 8], [-28, r * 0.8, -34], [4, r, 34], [40, r, -2]);
    flat.forEach((p, i) => { kit.next().ball(i % 2 ? c : shade(c, 0.82), p, r * (0.4 + 0.6 * Math.min(1, i / 6))); if (i) kit.limb(c, flat[i - 1]!, p, r * 0.6, r * 0.7); }); along?.(flat);
    return kit.within(new THREE.Matrix4().makeTranslation(50, r, -4), () => head(kit));
  }
  const x = at({ windup: -10, strike: 20, cast: 4, hurt: -12, dodge: -14 }, stance, 4); const y = high + at({ step1: 3, windup: 10, strike: -high * 0.36, hurt: -8, dodge: -6, kneel: -high * 0.3, use: -high * 0.24 }, stance);
  const points = bend(15, [-58, r * 0.55, 10 + sway], [14, r * 0.4, 22 + sway], [-34, y * 0.9, -8], [x + 4, y, 0]);
  points.forEach((p, i) => { const k = r * (0.42 + 0.58 * Math.min(1, i / 7)); kit.next().ball(i % 2 ? c : shade(c, 0.82), p, k); if (i) kit.limb(c, points[i - 1]!, p, k * 0.9, k * 0.94); if (i > 7) kit.next().ball(belly, add(p, [k * 0.46, -k * 0.3, 0]), k * 0.72); });
  along?.(points);
  kit.within(new THREE.Matrix4().makeTranslation(x + 8, y, 0).multiply(new THREE.Matrix4().makeRotationZ(at({ windup: 0.25, strike: -0.3, cast: 0.3, hurt: 0.2, use: -0.3 }, stance))), () => head(kit));
};
const purpleWorm: Build = (kit, stance) => {
  const c: Rgb = [126, 66, 138]; const wide = roars(stance) ? 18 : 14;
  rearing(kit, stance, c, [196, 140, 176], 17, 70, (k) => {
    k.next().limb(shade(c, 1.14), [-6, 0, 0], [12, 0, 0], 18, wide + 3); k.next().limb(MOUTH, [9, 0, 0], [13, 0, 0], wide, wide);
    k.kept(() => round(12, (a, b, n) => k.next().spike(TOOTH, [12, a * wide, b * wide], [n % 2 ? 23 : 18, a * wide * 0.5, b * wide * 0.5], 2.6)));
  }, (points) => { const end = points[0]!; kit.kept(() => kit.next().spike([226, 196, 120], end, add(end, [-15, stance === 'down' ? 0 : 12, 2]), 4)); });
};
const grick: Build = (kit, stance) => {
  const c: Rgb = [112, 124, 108]; const reach = at({ strike: 22, windup: 8, cast: 16 }, stance, 13);
  rearing(kit, stance, c, [188, 186, 160], 11, 56, (k) => {
    k.next().ball(c, [0, 0, 0], 11.4);
    k.kept(() => { k.next().spike([70, 62, 58], [6, 3, 0], [22, -4, 0], 6); k.next().spike([92, 80, 72], [6, -4, 0], [17, roars(stance) ? -14 : -7, 0], 4.6); });
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) k.next().pipe(shade(c, 1.3), bend(7, [2, a * 6, b * 7], [14, a * 14, b * 16], [reach, a * 24, b * 20], [reach + 13, a * 13, b * 15]), 3.6, 1.2);
    lookOut(k, stance, [6, 5, 8], 1.8);
  });
};
const remorhaz: Build = (kit, stance) => {
  const c: Rgb = [92, 148, 184]; const hot: Rgb = [255, 132, 58];
  rearing(kit, stance, c, [206, 226, 236], 13, 72, (k) => {
    for (const s of BOTH) k.next().sheet(shade(c, 1.2), [[[0, 9, s * 5], [-3, 0, s * 9], [0, -7, s * 6]], [[-10, 27, s * 26], [-14, 2, s * 34], [-8, -16, s * 22]]]);
    k.next().ball(c, [0, 0, 0], [13, 12, 12]); longJaws(k, shade(c, 1.1), 20, 10, roars(stance), [206, 226, 236]);
    lookOut(k, stance, [8, 6, 7], 2.6, hot);
  }, (points) => {
    // Its back is so hot that steel melts on it.
    lit(kit, () => points.slice(2, -1).forEach((p, i) => kit.next().spike(i % 2 ? hot : [255, 206, 96], add(p, stance === 'down' ? [0, 8, 0] : [-7, 6, 0]), add(p, stance === 'down' ? [0, 21, 0] : [-19, 15, 0]), 3.6)));
    points.slice(1, stance === 'down' ? 13 : 9).forEach((p) => { for (const s of BOTH) kit.next().spike(shade(c, 0.7), add(p, [0, -2, s * 7]), [p[0] + 6, Math.max(1, p[1] - 14), p[2] + s * 21], 2.2); });
  });
};
const couatl: Build = (kit, stance) => {
  const y = at({ windup: 6, strike: -8, hurt: -4, dodge: 8, kneel: -8 }, stance);
  if (stance === 'down') { snakeOf([60, 156, 132], [240, 206, 110], 'bare')(kit, stance, DARK); return kit.within(new THREE.Matrix4().makeTranslation(14, 0, 0), () => featherWings(kit, stance, [232, 108, 70], [0, 10, 5], 50, [70, 120, 204])); }
  rearing(kit, stance, [60, 156, 132], [240, 206, 110], 8.4, 66 + y, (k) => {
    k.ball([60, 156, 132], [0, 0, 0], [11, 8.6, 9.4]); k.limb([60, 156, 132], [2, 0, 0], [16, -2, 0], 8, 4.6); if (roars(stance)) k.next().ball(MOUTH, [11, -5, 0], [6, 3, 4]);
    for (let n = 0; n < 7; n++) { const t = (n / 6 - 0.5) * 2.4; plume(k.next(), [[232, 74, 62], [250, 196, 60], [70, 120, 204]][n % 3] as Rgb, [-4, 5, Math.sin(t) * 6], [-18, 9 + Math.cos(t) * 11, Math.sin(t) * 17], 3.4); }
    lookOut(k, stance, [6, 3.6, 6.4], 2.2);
  });
  kit.within(new THREE.Matrix4().makeTranslation(-14, 46 + y * 0.6, 0), () => featherWings(kit, stance, [232, 108, 70], [0, 2, 7], 58, [70, 120, 204]));
};
/** Many necks, and a head on each that has its own idea. */
const HYDRA: Rgb = [76, 118, 104];
const serpentHead = (kit: Kit, open: boolean, closed: boolean) => { kit.ball(HYDRA, [0, 0, 0], [9, 7.4, 7.6]); longJaws(kit, HYDRA, 17, 7, open, [190, 190, 140]); for (const s of BOTH) kit.next().spike(shade(HYDRA, 0.6), [-3, 4, s * 4], [-13, 10, s * 8], 2.2); beastEyes(kit, closed, [5, 4.4, 4.8], 1.8, YELLOW); };
const hydra = more((stance) => ({
  fur: HYDRA, long: 42, back: 48, rump: 21, chest: 22, legs: 7.4, paw: CLAW, neck: [24, 34], thick: 6.4, hangs: 30,
  head: (kit, _f, { shut: closed, open }) => serpentHead(kit, open, closed), tail: lizardTail(13, 1),
  coat(kit, f, top, thick) {
    ridge(shade(f, 0.6), 6, 9)(kit, f, top, thick);
    const sway = at({ step1: 4, step2: -4 }, stance); const lying = stance === 'down';
    for (const [n, [x, y, z]] of ([[30, 14, 17], [30, 14, -17], [14, 38, 25], [14, 38, -25]] as V[]).entries()) {
      const to = add(top(1), [x + at({ strike: 12, windup: -7, hurt: -8 }, stance) * (n % 2 ? 1 : 0.5), (lying ? y * 0.3 : y) + (n % 2 ? sway : -sway), z]); const from = add(top(1), [0, -11, Math.sign(z) * 9]);
      kit.next().pipe(f, bend(7, from, add(from, [16, 4, z * 0.4]), add(to, [-14, -10, 0]), to), 7.4, 5.4);
      kit.within(new THREE.Matrix4().makeTranslation(...to).multiply(new THREE.Matrix4().makeRotationY(-Math.sign(z) * 0.25)), () => serpentHead(kit.next(), n % 2 ? roars(stance) : stance === 'cast' || stance === 'idle', shut(stance)));
    }
  },
}), headUp);
const gorgon = beast(() => ({
  fur: [98, 108, 124], long: 47, back: 66, rump: 20, chest: 25, legs: 6, paw: 'hooves', neck: [27, 0], thick: 14, hangs: 26,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [0, 0, 0], [13, 12.4, 11.4]); kit.limb(f, [3, -2, 0], [18, -8, 0], 9.6, 7.4); kit.next().ball(shade(f, 0.66), [20, -8, 0], [4.4, 6, 7]); kit.kept(() => kit.as('metal', () => hoop(kit, STEEL, [24, -11, 0], 3.4, 0.9, 'x')));
    for (const s of BOTH) kit.next().pipe(HORN, [[-1, 7, s * 8], [2, 12, s * 18], [12, 17, s * 22]], 3.6, 1.1);
    // Whoever breathes it in is stone.
    if (open) kit.as('slime', () => { for (const k of [0, 1, 2, 3]) kit.next().ball([156, 210, 130], [27 + k * 6, -12 - k * 1.4, k % 2 ? 3 : -3], 3 + k); });
    beastEyes(kit, closed, [8, 3.4, 7.6], 2.2, [255, 96, 60], shade(f, 0.5));
  },
  tail: cord(2, 32, undefined, [70, 76, 88]),
  coat(kit, f, top, thick) { kit.as('metal', () => { for (let n = 0; n < 7; n++) { const q = n / 6; for (const s of BOTH) for (const [y, z] of [[-3, 0.34], [-13, 0.78], [-24, 0.84]] as const) kit.next().box((n + (y < -5 ? 1 : 0)) % 2 ? [150, 112, 82] : shade(f, 0.84), add(top(q), [0, y, s * z * thick(q)]), [7.4, 9, 3], [s * (y > -5 ? 1.05 : 0.2), 0, 0]); } }); },
}), headUp);
const shell: Build = (kit, stance) => {
  // A long neck, four oars, and the sea on its back.
  const c: Rgb = [82, 122, 142];
  placed(kit, stance, { low: 26, over: 0.12, lean: 0.4 }, () => {
    const row = at({ step1: 13, step2: -13, windup: 8, strike: -10, cast: 5 }, stance); const y = stance === 'down' ? -8 : 24;
    kit.next().ball(c, [-8, y, 0], [31, 16, 20]); kit.next().ball([212, 220, 210], [-6, y - 5, 0], [26, 12, 16]);
    for (const s of BOTH) for (const [x, k] of [[12, 1], [-26, -1]] as const) { const from: V = [x, y - 5, s * 15]; kit.next().sheet(shade(c, 0.8), [[add(from, [7, 2, 0]), add(from, [-7, 2, 0])], [add(from, [4 + row * k * 0.5, -7, s * 16]), add(from, [-9 + row * k * 0.5, -7, s * 16])], [add(from, [-3 + row * k, -14, s * 31]), add(from, [-8 + row * k, -14, s * 30])]]); kit.next().bone(shade(c, 0.86), from, add(from, [-3 + row * k, -13, s * 27]), 4.4, 1.6); }
    swell(kit.next(), c, bend(7, [-34, y, 0], [-46, y, 0], [-52, y - 10, row * 0.4], [-64, y - 14, row]), (q) => 9 - q * 7);
    const head: V = stance === 'down' ? [66, -14, 6] : [at({ strike: 62, windup: 26, hurt: 28, use: 58 }, stance, 42), at({ strike: 44, windup: 92, hurt: 70, use: 24, kneel: 56 }, stance, 82), 0];
    kit.next().pipe(c, bend(12, [16, y + 3, 0], [44, y + 4, 0], [head[0] - 30, head[1] - 8, 0], head), 11, 5.6);
    kit.within(new THREE.Matrix4().makeTranslation(...add(head, [4, 0, 0])), () => { kit.next().ball(c, [0, 0, 0], [8.4, 7, 7]); longJaws(kit, c, 17, 6.4, roars(stance), [212, 220, 210]); lookOut(kit, stance, [4, 4, 4.6], 1.9); });
    for (let n = 0; n < 6; n++) kit.next().ball(shade(c, 0.7), [-28 + n * 8, y + 15 - Math.abs(n - 2.5) * 1.6, (n % 2 ? 1 : -1) * 5], [4, 2, 3.4]);
  });
};
const tyrant: Build = (kit, stance) => {
  const c: Rgb = [138, 104, 66];
  const down = stance === 'down'; const open = roars(stance);
  const whole = down ? new THREE.Matrix4().makeRotationX(Math.PI / 2 - 0.15).setPosition(-4, 18, -26) : new THREE.Matrix4().makeTranslation(at({ windup: -6, strike: 9, hurt: -6, dodge: -9 }, stance), 0, 0);
  kit.within(whole, () => {
    const low = at({ kneel: 13, dodge: 7, hurt: 3 }, stance); const y = 54 - low; const lean = at({ windup: 0.3, strike: -0.22, cast: 0.24, hurt: -0.1, use: -0.3 }, stance);
    for (const s of BOTH) {
      const foot: V = [2 + at({ step1: 13, step2: -13, strike: 9 }, stance) * s, 3, s * 13]; const hip: V = [-6, y - 4, s * 12];
      const [knee, hock] = joint(hip, add(foot, [-7, 17, 0]), (y - 10) * 0.52, (y - 10) * 0.46, [1, 0, 0]);
      kit.next().ball(shade(c, 0.94), between(hip, knee, 0.35), [13, 16, 8]); kit.next().bone(shade(c, 0.9), hip, knee, 9.4, 6.4); kit.next().bone(shade(c, 0.86), knee, hock, 6.4, 4.4); kit.next().bone(shade(c, 0.8), hock, foot, 4.4, 4);
      kit.kept(() => { for (const z of [-0.6, 0, 0.6]) kit.spike(CLAW, foot, add(foot, [14, -1.4, z * 13]), 2.8); });
    }
    swell(kit.next(), c, bend(10, [-12, y, 0], [-36, y + 4, 0], [-50, y - 4, at({ step1: 7, step2: -7 }, stance)], [-78, y + 2, at({ step1: 13, step2: -13 }, stance)]), (q) => 14 - q * 12);
    kit.next().ball(c, [-6, y, 0], [19, 17, 14]); kit.limb(c, [-6, y, 0], [22, y + 8 + lean * 26, 0], 16, 12); kit.next().ball([206, 180, 128], [8, y - 5 + lean * 10, 0], [20, 11, 9.4]);
    const neck: V = [25, y + 11 + lean * 30, 0]; const head: V = add(neck, [16, 16 + lean * 12, 0]); kit.next().pipe(c, [[18, y + 7 + lean * 22, 0], neck, head], 13, 11);
    for (let n = 0; n < 8; n++) kit.next().box(shade(c, 0.6), [-30 + n * 7, y + 11 + Math.min(n, 4) * 1.6 + Math.max(0, n - 4) * lean * 7, 0], [3.4, 9, 12]);
    // Small hands, and nobody laughs.
    for (const s of BOTH) { const from: V = [24, y + 1 + lean * 24, s * 10]; const elbow = add(from, [5, -8, s * 2]); kit.next().bone(c, from, elbow, 3, 2.4); kit.next().bone(shade(c, 0.86), elbow, add(elbow, [8, 1, 0]), 2.4, 2); kit.kept(() => { for (const z of BOTH) kit.spike(CLAW, add(elbow, [8, 1, 0]), add(elbow, [13, -2, z * 2]), 1.2); }); }
    kit.within(new THREE.Matrix4().makeTranslation(...head).multiply(new THREE.Matrix4().makeRotationZ(lean * 0.3)), () => {
      kit.next().ball(c, [0, 0, 0], [14, 13, 11.4]); kit.next().limb(c, [3, 1, 0], [28, -1, 0], 11.4, 7.4, 1); kit.ball(c, [28, -1, 0], [6, 7, 7]);
      kit.next().ball(MOUTH, [14, -9, 0], [14, open ? 8 : 3, 7]); kit.next().limb(shade(c, 0.84), [0, -11, 0], [26, open ? -23 : -11.4, 0], 7.4, 5);
      kit.next(); for (const x of [10, 15, 20, 25, 30]) beastTeeth(kit, x, -6, 6.4, open ? 7 : 5, 1.5);
      beastEyes(kit, shut(stance), [9, 9, 8], 2.4, [255, 190, 60], shade(c, 0.5));
    });
  });
};

// ---------- of air, fire, water and stone ----------

/** A streak of wind: a band that is wide in the middle and ends in nothing. */
const gust = (kit: Kit, c: Rgb, line: (q: number) => V, wide: number, n = 16) => {
  const side = (e: number) => Array.from({ length: n + 1 }, (_, i): V => { const q = i / n; return add(line(q), [0, e * wide * Math.sin(Math.PI * (0.06 + q * 0.88)) ** 1.3, 0]); });
  kit.next().sheet(c, [side(1), side(0), side(-1)]);
};
/** What is only a wind: bands that go up and round. `r` how wide it is at the top. */
export const whirl = (kit: Kit, c: Rgb, light: Rgb, stance: Stance, high: number, r: number, bands = 5, thick = 4) => {
  const turn = at({ step1: 0.7, step2: 1.5, windup: 2.3, strike: 3.1, cast: 3.9, hurt: 4.6, dodge: 5.2, kneel: 5.8, use: 0.4 }, stance);
  const round_ = (from: number, long: number, start: number, out: number) => (u: number): V => { const q = from + u * long; const t = q * 7 + start; const w = (3 + r * q ** 1.25) * out; return [Math.cos(t) * w, 2 + q * high, Math.sin(t) * w]; };
  for (let k = 0; k < bands; k++) {
    const start = turn + (k / bands) * Math.PI * 2;
    gust(kit, k % 2 ? c : light, round_(0, 0.62, start, 1), thick * 0.9, 22);
    gust(kit, k % 2 ? light : c, round_(0.42 + (k % 3) * 0.04, 0.54, start + 0.9, 1.06), thick * 1.15, 20);
  }
  // Thin threads that have come loose.
  kit.as('glow', () => { for (let k = 0; k < bands; k++) gust(kit, light, round_(0.2 + ((k * 3) % bands) / bands * 0.55, 0.22, turn * 1.4 + k * 2.3, 1.22), thick * 0.24, 10); });
};
const air = (c: Rgb, light: Rgb, r: number, bands: number, thick: number, eye: Rgb): Build => (kit, stance) => {
  placed(kit, stance, { low: 24, over: 1.3, lean: 1.2, falls: 44 }, () => {
    const high = at({ windup: 100, kneel: 66, strike: 78, dodge: 76 }, stance, 88); whirl(kit, c, light, stance, high, r, bands, thick);
    // A thin eye of the storm, and a head of cloud.
    kit.next().pipe(shade(c, 0.9), bend(8, [0, 3, 0], [5, high * 0.3, 3], [-5, high * 0.6, -3], [0, high * 0.84, 0]), 1.6, r * 0.24);
    kit.next().ball(shade(c, 1.06), [r * 0.16, high * 0.9, 0], [r * 0.44, r * 0.4, r * 0.4]);
    for (const [k, up] of [[0, 1], [1, 0.3], [2, -0.6]] as const) gust(kit, k % 2 ? c : light, (q) => [r * (0.62 - q * 1.5), high * 0.9 + up * r * 0.34 + Math.sin(q * 3) * 5, (k - 1) * r * 0.34 * (1 - q) + Math.sin(q * 5 + k) * 4], thick * 0.7, 10);
    const arm = at<V>({ strike: [48, 58, 9], windup: [-8, 104, 30], cast: [32, 90, 26], hurt: [4, 56, 40] }, stance, [18, 60, 40]);
    for (const s of BOTH) {
      const way = bend(10, [0, high * 0.8, s * r * 0.5], [6, high * 0.96, s * (r + 8)], [arm[0] - 9, arm[1] + 8, s * (arm[2] + 9)], [arm[0], arm[1], s * arm[2]]);
      kit.next(); loft(kit, shade(light, 0.94), way.map((p, i) => [p, thick * (1.5 - i * 0.12), thick * (1.5 - i * 0.12)]), 8);
      const hand = way.at(-1)!;
      for (const k of [-1, 0, 1]) gust(kit, k ? c : light, (q) => add(hand, [q * 13 - 3, k * 5 * q + Math.sin(q * 4) * 2, s * (k * 3 * q + q * 4)]), thick * 0.56, 8);
      gust(kit, light, (q) => add(way[3 + Math.round(q * 4)]!, [-q * 8, 3 + q * 6, s * 2]), thick * 0.7, 8);
    }
    const face = r * 0.6;
    kit.kept(() => kit.as('glow', () => { for (const s of BOTH) if (shut(stance)) kit.next().box(eye, [face, high * 0.91, s * r * 0.19], [2, 1.6, r * 0.22]); else kit.next().ball(eye, [face, high * 0.91, s * r * 0.19], [2.4, r * 0.11, r * 0.15]); }));
  });
};
/** A tongue of flame from `a`, which bends and ends in a point. */
const tongue = (kit: Kit, c: Rgb, a: V, b: V, r: number, curl: number) => {
  const way = add(b, a, -1);
  loft(kit.next(), c, [[a, r * 0.8, r * 0.8], [add(add(a, way, 0.32), [curl, 0, curl * 0.6]), r, r], [add(add(a, way, 0.68), [-curl * 0.5, 0, -curl * 0.3]), r * 0.5, r * 0.5], [b, 0.2, 0.2]], 8);
};
const fireElemental: Build = (kit, stance) => {
  const [core, heart, flame, deep]: [Rgb, Rgb, Rgb, Rgb] = [[255, 238, 150], [255, 196, 70], [255, 146, 50], [214, 76, 36]];
  placed(kit, stance, { low: 20, over: 1.35, lean: 1.2, falls: 40 }, () => kit.as('skin', () => {
    const t0 = at({ step1: 0.5, step2: 1, windup: 1.5, strike: 2, cast: 2.5, hurt: 3, dodge: 3.4, kneel: 4 }, stance); const high = at({ windup: 1.12, kneel: 0.76, hurt: 0.86 }, stance, 1);
    const y = (v: number) => v * high;
    kit.next(); loft(kit, flame, [[[0, 9, 0], 12, 13], [[0, 13, 0], 15, 16], [[0, y(20), 0], 10, 11], [[1, y(38), 0], 10.4, 13], [[2, y(54), 0], 13, 18], [[2, y(66), 0], 11, 12], [[2, y(75), 0], 7, 8]], 16);
    // Yellow licks that rise from the foot, close on the body.
    const skin = (q: number) => (q < 38 ? 12.5 - Math.min(1, (q - 8) / 14) * 2 : 10.5 + Math.min(1, (q - 38) / 16) * 4);
    kit.kept(() => kit.as('glow', () => round(9, (_a, _b, k) => {
      const top = 34 + ((k * 5) % 9) * 3.4; const start = (k / 9) * Math.PI * 2;
      const way = Array.from({ length: 7 }, (_, i): V => { const q = i / 6; const v = 8 + (top - 8) * q; const t = start + Math.sin(q * 4 + t0 + k) * 0.22; const r = skin(v) - 0.4 + q * q * 1.6; return [Math.cos(t) * r + Math.min(2, v / 27), y(v), Math.sin(t) * r * 1.15]; });
      loft(kit.next(), k % 2 ? heart : core, way.map((p, i) => { const r = [2.6, 3.4, 3.1, 2.4, 1.7, 1, 0.1][i]!; return [p, r, r]; }), 8);
    })));
    // The fire of its foot: many thin licks of unlike height, yellow within and red outside, pointed at both ends.
    const lick = (c: Rgb, turn: number, from: number, top: number, r: number, k: number) => loft(kit.next(), c, Array.from({ length: 6 }, (_, i): [V, number, number] => {
      const q = i / 5; const t = turn + Math.sin(q * 3.6 + t0 + k * 1.7) * 0.2; const out = from * (1 - q * 0.3) + q * q * 3; const thin = [0.35, 1, 0.9, 0.62, 0.34, 0.05][i]! * r;
      return [[Math.cos(t) * out - q * q * 4, 2 + (y(top) - 2) * q, Math.sin(t) * out], thin, thin];
    }), 8);
    for (let k = 0; k < 18; k++) lick(k % 3 ? deep : flame, (k / 18) * Math.PI * 2 + t0 * 0.3, 18, 17 + ((k * 7) % 11) * 1.9, 2.7, k);
    kit.kept(() => kit.as('glow', () => { for (let k = 0; k < 14; k++) lick(k % 2 ? heart : core, ((k + 0.5) / 14) * Math.PI * 2 + t0 * 0.3, 15.5, 26 + ((k * 5) % 9) * 2.3, 2.3, k + 3); }));
    for (const s of BOTH) { tongue(kit, deep, [-4, y(54), s * 12], [-10, y(94), s * 17], 5, s * 3 + Math.sin(t0) * 3); tongue(kit, flame, [-8, y(36), s * 9], [-16, y(72), s * 13], 4.4, Math.cos(t0) * 4); tongue(kit, heart, [-2, y(62), s * 9], [-8, y(95), s * 10], 3.2, s * 3); }
    tongue(kit, deep, [-8, y(54), 0], [-17, y(92), 0], 5.6, Math.sin(t0) * 5);
    // The head, and its hair of fire.
    kit.next().ball(flame, [4, y(72), 0], [10.6, 10, 10]);
    tongue(kit, heart, [2, y(77), 0], [-5 + Math.sin(t0) * 4, y(100), 0], 5.6, 4);
    for (const s of BOTH) tongue(kit, deep, [1, y(76), s * 6], [-9, y(97), s * 7], 3.4, -3);
    tongue(kit, flame, [-4, y(74), 0], [-16, y(96), 0], 4, 3);
    const arm = at<V>({ strike: [42, 48, 8], windup: [0, 96, 27], cast: [30, 82, 25], hurt: [2, 42, 34] }, stance, [21, 46, 33]);
    for (const s of BOTH) {
      const way = bend(7, [0, y(58), s * 13], [8, 66, s * 29], [arm[0] - 9, arm[1] + 5, s * arm[2]], [arm[0], arm[1], s * arm[2]]);
      kit.next(); loft(kit, flame, way.map((p, i) => [p, 6.4 - i * 0.3, 6.4 - i * 0.3]), 10);
      way.slice(1, 6).forEach((p, i) => tongue(kit, i % 2 ? deep : heart, p, add(p, [-9, 13 - i, s * 3]), 3.4, 2));
      const hand = way.at(-1)!;
      kit.next().ball(heart, hand, 5.4);
      for (const k of [-1, 0, 1]) tongue(kit, k ? flame : core, hand, add(hand, [9, 3 + k * 6, s * k * 3]), 3.2, k * 2);
    }
    kit.kept(() => kit.as('eye', () => {
      for (const s of BOTH) { kit.next().box([90, 20, 14], [13.8, y(74), s * 4.6], [2, shut(stance) ? 1.2 : 3.8, 6], [s * -0.34, 0, 0]); if (!shut(stance)) kit.box([255, 246, 190], [14.9, y(74) - 0.4, s * 4.4], [0.6, 1.8, 2.4]); }
      kit.next().ball([90, 20, 14], [13.6, y(68), 0], [1.6, roars(stance) ? 3.2 : 0.8, 4]);
    }));
  }));
};
const waterElemental: Build = (kit, stance) => {
  const [c, foam]: [Rgb, Rgb] = [[58, 134, 184], [226, 244, 250]];
  const turn = at({ step1: 0.5, step2: 1, windup: 1.5, strike: 2, cast: 2.5, hurt: 3, dodge: 3.4, kneel: 4 }, stance); const down = stance === 'down';
  const high = at({ windup: 92, kneel: 54, strike: 74, hurt: 68 }, stance, 82); const lean = at({ strike: 26, windup: -12, hurt: -14, dodge: -16, step1: 5 }, stance, 0);
  kit.as('slime', () => {
    // The water round its foot: a flat pool.
    const far = down ? 46 : 36;
    const rim = (q: number, y: number) => Array.from({ length: 25 }, (_, n): V => { const t = (n / 24) * Math.PI * 2; const r = far * q * (1 + 0.09 * Math.sin(t * 5 + turn) + 0.05 * Math.sin(t * 9 - turn)); return [Math.cos(t) * r, y, Math.sin(t) * r]; });
    kit.next().sheet(c, [rim(0.04, down ? 8 : 5), rim(0.6, down ? 5 : 3.6), rim(0.9, 2.2), rim(1, 0.6)]);
    // The foam on the pool.
    kit.next().rod(foam, rim(0.62, down ? 6 : 4.6), 2.2);
    if (down) { for (const [x, z, r] of [[-12, 8, 15], [10, -10, 12], [14, 14, 9]] as const) kit.next().ball(shade(c, 1.14), [x, 4, z], [r, 5, r * 0.8]); return; }
    // Wave tops that run round the foot: each is a broad sheet that rises along its way and rolls over at its front.
    for (const [k, tall] of [30, 23, 17].entries()) {
      const from = turn * 0.4 + 0.5 + k * 2.1; const roll = tall * 0.34;
      // The crest seen from the side, as (how far round, how high): a hollow back, then the curl.
      const crest: [number, number][] = [[0, 0.5], [0.3, tall * 0.14], [0.6, tall * 0.34], [0.9, tall * 0.66], [1.15, tall * 0.92]];
      for (let i = 0; i <= 7; i++) { const a = (i / 7) * 4.2; const size = roll * (1 - i / 15); crest.push([1.34 + (Math.sin(a) * size) / 24, tall - roll + Math.cos(a) * size]); }
      const line = (r: (i: number) => number, up = (h: number) => h) => crest.map(([a, h], i): V => [Math.cos(from + a) * r(i), 1 + up(h), Math.sin(from + a) * r(i)]);
      const thin = (i: number) => Math.sin(Math.PI * (0.12 + (i / (crest.length - 1)) * 0.86));
      const edge = line((i) => 24 + thin(i) * 8);
      const water = shade(c, [1.16, 1.04, 1.24][k]!);
      // Its face down to the pool, and its back up to the column.
      kit.next().sheet(water, [crest.map(([a], i): V => [Math.cos(from + Math.min(a, 1.25)) * (28 + thin(i) * 6), 1, Math.sin(from + Math.min(a, 1.25)) * (28 + thin(i) * 6)]), edge]);
      kit.sheet(water, [edge, line((i) => 25 - thin(i) * 2, (h) => h + 1.4), line((i) => 23 - thin(i) * 7, (h) => h * 0.86)]);
      loft(kit.next(), foam, edge.slice(4).map((p, i) => { const r = 0.7 + Math.sin((i / (edge.length - 5)) * Math.PI) * 2.6; return [p, r, r]; }), 8);
    }
    const y = (q: number) => q * high;
    const column: [V, number, number][] = [[[0, 2, 0], 24, 25], [[0, 7, 0], 17.5, 19], [[0, 13, 0], 14, 15.4], [[lean * 0.1, y(0.24), 0], 11, 12.4], [[lean * 0.3, y(0.45), 0], 9, 11], [[lean * 0.62, y(0.66), 0], 13, 18], [[lean * 0.84, y(0.82), 0], 12.4, 21], [[lean, y(0.92), 0], 6, 9], [[lean, y(0.95), 0], 0.4, 0.6]];
    kit.next().sheet(c, column.map(([p, deep, wide]) => Array.from({ length: 17 }, (_, n): V => { const t = ((n % 16) / 16) * Math.PI * 2; return add(p, [Math.cos(t) * deep, 0, Math.sin(t) * wide]); })));
    // Its head, and the crest of the wave that rolls back from it.
    kit.next().ball(shade(c, 1.12), [lean + 5, high + 3, 0], [10, 10.4, 9.6]);
    kit.next(); loft(kit, shade(c, 1.2), [[[lean + 8, high + 8, 0], 3.6, 8], [[lean - 2, high + 13, 0], 5.6, 11], [[lean - 12, high + 10, 0], 3.6, 7], [[lean - 18, high + 6, 0], 0.6, 2]], 14);
    kit.next(); loft(kit, foam, [[[lean + 10, high + 10, 0], 0.8, 4], [[lean + 3, high + 17, 0], 3.2, 10], [[lean - 6, high + 17.4, 0], 2.8, 8], [[lean - 13, high + 13, 0], 0.4, 1.6]], 8);
    // Streaks of foam that run round the body.
    for (let k = 0; k < 2; k++) gust(kit, foam, (u): V => { const q = 0.14 + k * 0.2 + u * 0.26; const t = u * 3.6 + turn + k * 2.2; const r = 11.6 + Math.max(0, q - 0.45) * 22; return [Math.cos(t) * r + lean * q, y(q), Math.sin(t) * (r + 1.6)]; }, 2.2, 12);
    const arm = at<V>({ strike: [58, 46, 9], windup: [-10, 104, 30], cast: [36, 86, 25], hurt: [0, 50, 40] }, stance, [25, 46, 38]);
    for (const s of BOTH) {
      const hand: V = [arm[0], arm[1], s * arm[2]];
      const way = bend(8, [lean * 0.8, y(0.8), s * 15], [6 + lean, y(0.9), s * 33], [arm[0] - 8, arm[1] + 10, s * arm[2]], hand);
      kit.next(); loft(kit, c, way.map((p, i) => { const r = [7.4, 6.4, 5.6, 5, 5, 5.8, 7.4, 8.6, 6.6][i]!; return [p, r, r]; }), 12);
      for (const k of [-1, 0, 1]) { kit.next(); loft(kit, shade(c, 1.2), [[add(hand, [2, -2, k * 4]), 3.2, 3.2], [add(hand, [10, -5 - k, k * 7]), 2.2, 2.2], [add(hand, [13, -11 - k * 2, k * 8]), 0.6, 0.6]], 8); }
      // What drips from it.
      kit.next().ball(c, add(hand, [6, -19, s * 2]), [1.8, 3, 1.8]); kit.next().ball(c, add(way[5]!, [0, -13, 0]), [1.5, 2.6, 1.5]);
    }
    kit.kept(() => kit.as('glow', () => { for (const s of BOTH) kit.next().ball(foam, [lean + 14.4, high + 4, s * 4], [1.6, shut(stance) ? 0.6 : 1.6, 2.6]); }));
    if (roars(stance)) kit.next().ball(shade(c, 0.4), [lean + 14, high - 2.6, 0], [1.6, 2.4, 3.6]);
  });
};

// ---------- things that should lie still, and what has no shape ----------

const flyingSword: Build = (kit, stance, accent) => {
  const y = at({ step1: 48, step2: 42, windup: 60, strike: 42, hurt: 40, dodge: 56, kneel: 40 }, stance, 45); const down = stance === 'down';
  // A little to the side: from the front it would be a line.
  kit.within(new THREE.Matrix4().makeTranslation(at({ windup: -14, strike: 18, hurt: -9, dodge: -13 }, stance), down ? 4 : y, 0).multiply(new THREE.Matrix4().makeRotationY(at({ cast: 0.9, use: 0.9, down: 0 }, stance, 0.36))).multiply(new THREE.Matrix4().makeRotationX(down ? Math.PI / 2 : 0)).multiply(new THREE.Matrix4().makeRotationZ(down ? 0.4 : at({ idle: 0.5, step1: 0.42, step2: 0.6, windup: 1.35, strike: -0.12, cast: Math.PI / 2, hurt: 0.9, dodge: 1, kneel: -0.6, use: Math.PI / 2 }, stance))), () => {
    kit.next().plate(STEEL, [[-8, -8], [46, -6.4], [64, 0], [46, 6.4], [-8, 8]], [0, 0, 0], [0, 1, 0], [1, 0, 0], 4.4); kit.next().box(shade(STEEL, 1.3), [18, 0, 0], [50, 2.6, 5.4]);
    kit.next().box(GOLD, [-10, 0, 0], [7, 34, 9]); for (const s of BOTH) kit.ball(GOLD, [-9, s * 18, 0], 5.4);
    kit.next().limb(shade(accent, 0.8), [-12, 0, 0], [-31, 0, 0], 4.2, 4); for (const x of [-16, -21, -26]) kit.next().limb(shade(accent, 1.2), [x, 0, 0], [x - 2, 0, 0], 4.8, 4.8);
    kit.next().ball(GOLD, [-34, 0, 0], 6.6); glows(kit, () => { for (const s of BOTH) kit.next().ball([150, 236, 255], [-10, 0, s * 4], 2.8); });
  });
};
const rug: Build = (kit, stance, accent) => {
  const wave = at({ step1: 1.4, step2: 2.8, strike: 0.6, cast: 3.6, hurt: 4.4, use: 2 }, stance); const down = stance === 'down';
  // It stands up on one end to fall on somebody.
  const stands = at({ windup: 1, strike: 0.55, cast: 0.85, dodge: 0.3 }, stance, 0); const h = down ? 1.5 : at({ kneel: 10, hurt: 17 }, stance, 25);
  const on = (q: number, z: number, up = 0): V => { const along = q * 88; const bent = stands * Math.min(1, Math.max(0, q * 1.3 - 0.1)); const x = -44 + along * (1 - bent * 0.62); const y = h + (down ? Math.sin(q * 9) * 1.4 + 1.4 : Math.sin(q * 7 + wave) * 5) + along * bent * 0.95 + (stance === 'strike' ? Math.max(0, q - 0.7) * -70 : 0); return [x + (stance === 'strike' ? 22 * q : 0), y + up, z]; };
  const strip = (c: Rgb, from: number, to: number, z1: number, z2: number, up: number) => kit.next().sheet(c, Array.from({ length: 17 }, (_, n) => { const q = from + ((to - from) * n) / 16; return [z1, (z1 + z2) / 2, z2].map((z) => on(q, z, up)); }));
  strip(accent, 0, 1, -27, 27, 0); for (const up of [0.7, -0.7]) { for (const s of BOTH) strip(GOLD, 0.03, 0.97, s * 24, s * 20, up); strip(shade(accent, 0.6), 0.1, 0.9, -15, 15, up); for (const q of [0.25, 0.5, 0.75]) strip([236, 214, 160], q - 0.07, q + 0.07, -9, 9, up * 2); }
  kit.next(); for (const q of [0, 1]) for (let n = 0; n < 12; n++) { const p = on(q, -25 + n * 4.6); kit.limb([236, 214, 160], p, add(p, [q ? 6 : -6, down ? 0 : -3, 0]), 1, 0.6); }
};
/** It has no shape: it takes one, for as long as it needs it. */
const ooze = (c: Rgb, light: Rgb, n0: number): Build => (kit, stance) => {
  const down = stance === 'down'; const wave = at({ step1: 1, step2: 2.2, windup: 3, strike: 4, cast: 5, hurt: 5.6, dodge: 6.4, kneel: 7, use: 7.6 }, stance);
  const high = down ? 0.24 : at({ windup: 1.5, step1: 1.1, step2: 0.92, strike: 0.84, cast: 1.35, hurt: 0.74, kneel: 0.62, dodge: 0.86 }, stance, 1);
  const tall = 44 * high; const far = down ? 48 : 38;
  /** A point of the mound: `q` from its rim (0) to its top (1), at the angle `t`. */
  const on = (q: number, t: number, lift = 0): V => {
    const lumps = 1 + (0.13 * Math.sin(t * 3 + n0 + q * 4) + 0.08 * Math.sin(t * 5 - n0 * 2 - q * 7 + wave)) * (1 - q * q);
    const r = far * Math.pow(Math.max(0, 1 - q ** 1.7), 0.8) * lumps + lift;
    const y = 0.8 + tall * Math.sin((q * Math.PI) / 2) ** 1.25 * (1 + 0.14 * Math.sin(t * 4 + q * 9 + n0) * q * (1 - q) * 2) + lift;
    return [Math.cos(t) * r, y, Math.sin(t) * r];
  };
  kit.as('slime', () => {
    kit.next().sheet(c, [0, 0.04, 0.16, 0.34, 0.54, 0.74, 0.9, 1].map((q) => Array.from({ length: 25 }, (_, n) => on(q, (n / 24) * Math.PI * 2))));
    // Swellings that come and go, and what has run out of it.
    for (let n = 0; n < 6; n++) { const t = n * 2.4 + n0; const [x, y, z] = on(0.24 + (n % 3) * 0.2, t, -6); kit.next().ball(shade(c, 0.94 + (n % 3) * 0.07), [x, y, z], [11 - (n % 3) * 1.6, Math.max(2.6, (9 - (n % 3)) * high), 11 - (n % 3) * 1.6]); }
    for (let n = 0; n < 5; n++) { const t = n * 1.9 + n0 + 0.6; kit.next().ball(c, [Math.cos(t) * (far + 4 + (n % 2) * 4), 1.4, Math.sin(t) * (far + 4 + (n % 2) * 4)], [5 - (n % 3), 1.8, 5 - (n % 3)]); }
    if (down) return;
    const arm = (line: V[], radii: number[], k: number) => { kit.next(); loft(kit, shade(c, k), line.map((p, i) => [p, radii[i]!, radii[i]!]), 14); };
    const to = at<V>({ strike: [64, 22, 0], windup: [20, 86, 0], cast: [42, 60, 0], hurt: [12, 46, 6] }, stance, [31, 50, 6]);
    arm(bend(7, [4, tall * 0.45, 0], [15, 58 * high, 0], add(to, [-15, 13, 0]), to), [15, 11, 8, 6.4, 5.6, 5.8, 7, 7.4], n0 ? 1.08 : 1.12);
    arm(bend(5, [0, tall * 0.4, -12], [6, 50, -25], [16, 50 + Math.sin(wave) * 8, -35], [31, 31 + Math.sin(wave) * 9, -37]), [10, 7, 4.6, 3.6, 3.8, 4.4], 0.92);
  });
  kit.kept(() => kit.as('slime', () => { for (let n = 0; n < 11; n++) { const t = n * 1.9 + wave * 0.2; const size = 2.6 + (n % 3); kit.next().ball(light, on(0.2 + ((n * 4) % 11) / 15, t, 0.4), [size, size * 0.6, size]); } }));
};
const cube: Build = (kit, stance) => {
  const [c, edge]: [Rgb, Rgb] = [[140, 204, 178], [214, 246, 232]]; const down = stance === 'down';
  const [w, h] = down ? [40, 13] : [31 + at({ strike: -2, kneel: 5, hurt: 3 }, stance), at({ step1: 66, step2: 60, windup: 74, strike: 58, cast: 70, hurt: 54, kneel: 46, dodge: 58, use: 64 }, stance, 63)];
  kit.within(new THREE.Matrix4().makeTranslation(at({ strike: 14, windup: -7, hurt: -6, dodge: -12, step1: 3 }, stance), 0, 0).multiply(new THREE.Matrix4().makeRotationZ(-at({ strike: 0.07, windup: -0.06, step1: 0.03, hurt: -0.05 }, stance))), () => {
    kit.next().as('slime', () => kit.box(c, [0, h / 2 + 1, 0], [w * 2, h, w * 2]));
    const corner = (a: number, y: number, b: number): V => [a * w, y, b * w];
    kit.next().as('slime', () => { for (const y of [1.5, h + 1]) kit.rod(edge, [corner(1, y, 1), corner(1, y, -1), corner(-1, y, -1), corner(-1, y, 1), corner(1, y, 1)], 1.8); for (const a of BOTH) for (const b of BOTH) kit.rod(edge, [corner(a, 1.5, b), corner(a, h + 1, b)], 1.8); });
    // Who was here before.
    kit.kept(() => {
      for (const s of BOTH) { const x = s * (w + 0.6); kit.next().ball(BONE, [x, h * 0.62, -s * 8], [2.4, 8, 7]); kit.ball(DARK, [x + s * 2, h * 0.64, -s * 5], [1, 2.4, 2]); kit.ball(DARK, [x + s * 2, h * 0.64, -s * 11], [1, 2.4, 2]); kit.next().rod(BONE, [[x, h * 0.3, s * 4], [x, h * 0.44, s * 19]], 2.2); kit.as('metal', () => { kit.next().box(STEEL, [s * 7, h * 0.5, x], [4, h * 0.5, 2], [0, 0, 0.5]); kit.next().box(GOLD, [s * 7 + 4.4, h * 0.36, x], [13, 3, 3], [0, 0, 0.5]); }); kit.next().limb(BONE, [-s * 16, h * 0.24, x], [-s * 5, h * 0.2, x], 2.2, 2.2); }
      kit.as('slime', () => { for (let n = 0; n < 9; n++) kit.next().ball(edge, [Math.cos(n * 2.4) * w * 0.7, h + 1, Math.sin(n * 2.4) * w * 0.7], [3, 1.6, 3]); });
    });
  });
};
const roper: Build = (kit, stance) => {
  const c: Rgb = [126, 112, 104]; const down = stance === 'down';
  placed(kit, stance, { low: 22, over: 1.4, lean: 0.6, falls: 40 }, () => {
    for (let n = 0; n < 7; n++) kit.next().limb(shade(c, n % 2 ? 0.86 : 1.06), [0, n * 12, 0], [Math.sin(n) * 1.4, n * 12 + 13, 0], 25 - n * 3.2, 21.6 - n * 3.1);
    kit.next().spike(c, [0, 82, 0], [-2, 101, 0], 5.4); for (let n = 0; n < 12; n++) { const t = n * 2.4; const y = 8 + ((n * 17) % 64); const r = 24 - y * 0.26; kit.next().spike(shade(c, 0.74), [Math.cos(t) * r, y, Math.sin(t) * r], [Math.cos(t) * (r + 5), y + 10, Math.sin(t) * (r + 5)], 3.6); }
    kit.next().ball(MOUTH, [18, 34, 0], [6, roars(stance) ? 11 : 6, 12]); kit.kept(() => { for (const z of [-9, -4.5, 0, 4.5, 9]) { kit.next().spike(TOOTH, [22, 42, z], [23.4, 33, z], 2); kit.next().spike(TOOTH, [22, 26, z + 2], [23.4, 33, z + 2], 1.8); } });
    kit.kept(() => kit.as('eye', () => { if (shut(stance)) kit.next().box(DARK, [16.4, 58, 0], [3, 2, 13]); else { kit.next().ball([246, 214, 110], [14, 58, 0], [5, 8, 8]); kit.ball([150, 40, 34], [18, 58, 0], [2, 3.6, 3.6]); } }));
    const wave = at({ step1: 7, step2: -7 }, stance);
    for (const [n, a] of [0.5, 1.4, 2.5, -0.5, -1.4, -2.5].entries()) { const [cx, cz] = [Math.cos(a), Math.sin(a)]; const ahead = Math.abs(a) < 1; const far = down ? 32 : ahead && stance === 'strike' ? 72 : stance === 'windup' ? 34 : 44; const y = down ? 40 : stance === 'windup' ? 92 : ahead && stance === 'strike' ? 26 : 22 + (n % 2 ? wave : -wave); kit.next().pipe(shade(c, 1.3), bend(9, [cx * 14, 50, cz * 14], [cx * 36, 74, cz * 36], [cx * far, y + 24, cz * far], [cx * far, y, cz * far]), 3.4, 2); }
  });
};
const darkmantle: Build = (kit, stance) => {
  const c: Rgb = [74, 66, 92]; const open = at({ step1: 1.16, step2: 0.8, windup: 1.4, strike: 0.72, cast: 1.35, hurt: 1.2, dodge: 0.7 }, stance, 1);
  placed(kit, stance, { up: 34, low: 10, over: 0.2, lean: 1.2 }, () => kit.as('hide', () => {
    const flat = stance === 'down' ? 0.35 : 1;
    /** Round at the top, and with eight points to its hem. */
    const ring = (q: number, dy = 0, grow = 1) => Array.from({ length: 33 }, (_, n): V => { const t = (n / 32) * Math.PI * 2; const point = Math.abs(Math.cos(t * 4)); const r = Math.sin(q * 1.5) * 36 * open * (1 + 0.14 * (point - 0.5) * q ** 3) * grow; return [Math.cos(t) * r, (42 - q * q * 37 - point * q ** 4 * 6 + dy) * flat, Math.sin(t) * r]; });
    kit.next().sheet(shade(c, 1.1), [0.02, 0.2, 0.4, 0.6, 0.8, 1].map((q) => ring(q)));
    kit.next().sheet([150, 92, 112], [ring(0.99, -1.4, 0.98), ring(0.7, -6, 0.9), ring(0.4, -9)]);
    // Its back is like the foot of a stalactite.
    kit.next(); loft(kit, shade(c, 0.8), [[[0, 38 * flat, 0], 9, 9], [[-0.6, 45 * flat, 0], 4.4, 4.4], [[-1.6, 50 * flat, 0], 3, 3], [[-2.4, 58 * flat, 0], 0.3, 0.3]], 10);
    for (let n = 0; n < 7; n++) { const t = n * 2.4; const q = 0.34 + (n % 3) * 0.16; const r = Math.sin(q * 1.5) * 34 * open; kit.next().ball(shade(c, 0.86), [Math.cos(t) * r, (42.6 - q * q * 37) * flat, Math.sin(t) * r], [3.4 - (n % 2), 2, 3.4 - (n % 2)]); }
    round(8, (a, b, k) => {
      const to = at({ strike: 12, windup: 30 }, stance, 22) * open;
      const line = bend(7, [a * 29 * open, 9 * flat, b * 29 * open], [a * 36 * open, -3, b * 36 * open], [a * to * 1.2, -13 * flat, b * to * 1.2], [a * to, (-19 - (k % 2) * 4) * flat, b * to]);
      kit.next(); loft(kit, [170, 110, 128], line.map((p, i) => [p, 4.2 - i * 0.6, 4.2 - i * 0.6]), 8);
    });
    kit.kept(() => kit.as('eye', () => { for (const s of BOTH) if (shut(stance)) kit.next().box([230, 90, 70], [27 * open, 27 * flat, s * 8], [3, 1.4, 6]); else { kit.next().ball([240, 96, 70], [26.4 * open, 27, s * 8], [3.4, 3.4, 4.4]); kit.ball(DARK, [29.4 * open, 27, s * 7.6], [1, 2.4, 1.2]); } }));
  }));
};
/** They grow where it is dark: one that cries out, and one that grabs. */
const fungus = (cap: Rgb, spot: Rgb, arms: boolean): Build => (kit, stance) => {
  const stalk: Rgb = arms ? [178, 146, 186] : [222, 208, 178];
  placed(kit, stance, { low: 16, over: 1.4, falls: 36 }, () => {
    const puff = at({ windup: 1.16, cast: 1.2, hurt: 0.88, kneel: 0.86 }, stance, 1); const wave = at({ step1: 6, step2: -6 }, stance);
    kit.next().limb(stalk, [0, 1, 0], [wave * 0.4, 56, 0], 15, 10); for (let n = 0; n < 7; n++) { const t = n * 0.9; kit.next().bone(shade(stalk, 0.8), [Math.cos(t) * 10, 6, Math.sin(t) * 10], [Math.cos(t) * 23, 1.6, Math.sin(t) * 23], 3.4, 1.8); }
    const lid = (p: V, r: number) => { kit.next().ball(shade(cap, 0.6), add(p, [0, -1, 0]), [r * 0.94, r * 0.2, r * 0.94]); kit.next().ball(cap, p, [r, r * 0.62, r]); kit.kept(() => round(7, (a, b, k) => kit.next().ball(spot, add(p, [a * r * (k % 2 ? 0.74 : 0.42), r * (k % 2 ? 0.4 : 0.55), b * r * (k % 2 ? 0.74 : 0.42)]), [r * 0.13, r * 0.09, r * 0.13]))); };
    lid([wave * 0.4, 62, 0], 35 * puff);
    for (const [x, z, h, r] of [[13, 17, 30, 12], [-9, -19, 36, 13], [19, -13, 19, 9]] as const) { kit.next().limb(stalk, [x * 0.8, 1, z * 0.8], [x, h, z], 5, 3.6); lid([x, h + 2, z], r); }
    kit.kept(() => kit.as('eye', () => { kit.next().ball([54, 30, 46], [12.4, 34, 0], [3.4, roars(stance) ? 9 : 3.4, 6]); if (!shut(stance)) for (const s of BOTH) kit.next().ball([54, 30, 46], [11.4, 45, s * 5], [2.4, 3, 2.4]); if (!arms && roars(stance)) for (const k of [1, 2, 3]) kit.next().rod([250, 236, 170], Array.from({ length: 9 }, (_, n): V => { const t = (n / 8 - 0.5) * 1.5; return [15 + Math.cos(t) * k * 11, 34, Math.sin(t) * k * 13]; }), 1.1); }));
    if (arms) for (const [n, a] of [0.5, -0.5, 2, -2].entries()) { const far = n < 2 && stance === 'strike' ? 68 : 40; const y = stance === 'windup' ? 80 : n < 2 && stance === 'strike' ? 32 : 26 + (n % 2 ? wave : -wave); kit.next().pipe(shade(cap, 1.2), bend(8, [Math.cos(a) * 8, 40, Math.sin(a) * 8], [Math.cos(a) * 28, 58, Math.sin(a) * 28], [Math.cos(a) * far, y + 18, Math.sin(a) * far], [Math.cos(a) * far, y, Math.sin(a) * far]), 4, 1.8); }
  });
};

const mephit = (c: Rgb, over: (kit: Kit, stance: Stance) => void): Build => (kit, stance, accent) => { impOf(c)(kit, stance, accent); if (stance !== 'down') over(kit, stance); };
/** Round it, always. */
const about = (c: Rgb, r: number, spiky: boolean) => (kit: Kit, stance: Stance) => { const turn = at({ step1: 0.5, step2: 1, windup: 1.6, strike: 2, cast: 2.6 }, stance); kit.kept(() => { for (let n = 0; n < 9; n++) { const t = n * 2.4 + turn; const p: V = [Math.cos(t) * 25 - 5, 11 + ((n * 23) % 52), Math.sin(t) * 25]; if (spiky) kit.next().spike(c, p, add(p, [0, r * 3, 0]), r); else kit.next().ball(c, p, r * (0.7 + (n % 3) * 0.3)); } }); };

/** What flies round a mephit. */
const bits = (made: Stuff, c: Rgb, r: number, spiky: boolean) => { const all = about(c, r, spiky); return (kit: Kit, stance: Stance) => kit.as(made, () => all(kit, stance)); };

export const OLD_BEASTS = {
  basilisk: of('scale', basilisk), behir: of('scale', behir), bulette: of('hide', bulette), lizard: of('scale', scaled(0.95, lizard)), androsphinx: sphinx(true), gynosphinx: sphinx(false), manticore, chimera: scaled(0.94, chimera), pegasus, hippogriff, cockatrice: of('feather', scaled(0.95, cockatrice)), owl: of('feather', owl), ankheg: of('hide', ankheg), 'rust-monster': of('hide', rustMonster), scorpion: of('hide', scorpion), xorn: of('stone', xorn),
  'purple-worm': of('hide', purpleWorm), grick: of('hide', scaled(0.97, grick)), remorhaz: of('scale', remorhaz), couatl: of('scale', couatl), hydra: of('scale', hydra), gorgon: of('hide', gorgon), plesiosaurus: of('hide', scaled(0.92, shell)), tyrannosaurus: of('scale', tyrant),
  'air-elemental': air([150, 176, 200], [226, 236, 244], 31, 6, 5, [70, 110, 190]), stalker: air([196, 208, 216], [164, 208, 244], 21, 4, 2.8, [120, 130, 150]), 'fire-elemental': fireElemental, 'water-elemental': waterElemental,
  'flying-sword': flyingSword, rug, 'black-pudding': ooze([48, 44, 56], [112, 104, 130], 0), 'gray-ooze': ooze([136, 140, 144], [160, 200, 146], 1.1), 'ochre-jelly': ooze([206, 152, 52], [184, 82, 40], 2.3), 'gelatinous-cube': scaled(0.97, cube), roper: of('stone', roper), darkmantle,
  shrieker: of('hide', scaled(0.98, fungus([146, 78, 88], [240, 214, 190], false))), 'violet-fungus': of('hide', scaled(0.98, fungus([112, 58, 148], [214, 170, 236], true))),
  'dust-mephit': of('stone', mephit([172, 150, 116], bits('stone', [206, 190, 160], 2.4, false))), 'ice-mephit': of('slime', mephit([146, 196, 222], bits('slime', [226, 246, 255], 2.2, true))), 'magma-mephit': of('stone', mephit([92, 52, 46], bits('glow', [255, 140, 50], 2.6, true))), 'steam-mephit': of('skin', mephit([176, 190, 196], bits('cloth', [240, 246, 250], 4.4, false))), homunculus: of('hide', wild(impOf([186, 148, 116]))),
} satisfies Record<string, Build>;
export type OldBeastName = keyof typeof OLD_BEASTS;
