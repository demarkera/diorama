/** Who lives between the stars, or stayed there. Each has the name of what it looks like. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { DARK, GOLD, shade, STEEL } from '../people.js';
import { BEAST_SHAPES, beastEyes, brush, cord, dog, ratOf, type BeastShape } from './beast.js';
import { calm, lit, made, round, upright, type Build } from './city.js';
import { BOTH, buildHead, eyesOf } from './head.js';
import { add, bend, between, joint, type Kit, type V } from './kit.js';
import { fangs, maw, MONSTERS, vest, type Monster } from './monster.js';
import { at } from './person.js';
import { glassBowl } from './spaceWear.js';
import { batOf, roars, shut, spiderOf, spirit } from './wild.js';
import { beast, belted, glows, wild } from './west.js';

const WHITE: Rgb = [232, 236, 242];
const RUBBER: Rgb = [58, 60, 70];
const ORANGE: Rgb = [226, 118, 54];
const TOOTH: Rgb = [248, 243, 226];
const MOUTH: Rgb = [92, 26, 58];
const RAY: Rgb = [110, 236, 250];
const [STAR, HOT]: [Rgb, Rgb] = [[255, 240, 176], [255, 150, 60]];
const ICE: Rgb = [176, 220, 244];
const ring = (c: V, r: number, up = 0, n = 16): V[] => Array.from({ length: n + 1 }, (_, k) => { const t = (k / n) * Math.PI * 2; return add(c, [Math.cos(t) * r, Math.sin(t) * up, Math.sin(t) * r]); });
/** A stone with corners. */
const rock = (kit: Kit, c: Rgb, p: V, r: number, turn = 0) => kit.as('stone', () => { kit.next().box(c, p, [r * 1.7, r * 1.5, r * 1.6], [turn, turn * 1.7 + 0.5, 0.4 - turn]); kit.box(shade(c, 1.1), p, [r * 1.5, r * 1.7, r * 1.4], [0.7 + turn, turn, 0.8]); });
/** A thing of six sides that grows out of something, bright inside. */
const crystal = (kit: Kit, c: Rgb, p: V, out: V, r: number) => kit.as('paint', () => { kit.next().limb(c, p, add(p, out, 0.66), r, r * 0.86); kit.spike(shade(c, 1.4), add(p, out, 0.62), add(p, out), r * 0.9); });

// ---------- on more legs than two ----------

/** Too long to drink with its head on the ground: it would leave its photo. */
const grazing = (b: Build): Build => (kit, stance, accent, weapon, held) => b(kit, stance === 'use' ? 'cast' : stance, accent, weapon, held);

const jarRat = beast((accent) => {
  const base = ratOf([238, 172, 196]);
  return {
    ...base, fur: [136, 122, 172],
    head(kit, f, look) {
      base.head(kit, f, look);
      for (const s of BOTH) { kit.next().pipe(shade(f, 0.7), [[-2, 9, s * 3], [-1, 17, s * 5], [4, 22, s * 6]], 1.1, 0.8); glows(kit, () => kit.next().ball(RAY, [5, 23, s * 6], 2.2)); }
    },
    coat(kit, _f, top, thick) {
      // Somebody gave it a tank to breathe from.
      const p = top(0.36);
      for (const q of [0.14, 0.62]) { const [x, y] = [top(q)[0], top(q)[1] - thick(q)]; kit.next().rod(RUBBER, Array.from({ length: 13 }, (_, n): V => { const t = (n / 12) * Math.PI * 2; return [x, y + Math.cos(t) * thick(q) * 1.03, Math.sin(t) * thick(q) * 0.84]; }), 1.4); }
      kit.next().bone(accent, add(p, [-7, 4, 0]), add(p, [8, 4, 0]), 5, 5);
      kit.next().limb(WHITE, add(p, [12, 4, 0]), add(p, [15, 4, 0]), 3, 2.4);
      kit.next().pipe(RUBBER, bend(6, add(p, [14, 5, 0]), add(p, [22, 14, 4]), add(p, [32, 6, 7]), add(top(1), [8, -4, 7])), 1.2, 1.2);
    },
  };
});

const MOON: Rgb = [198, 208, 230];
const INDIGO: Rgb = [104, 98, 186];
const twoTailed = beast({
  fur: MOON, made: 'fur', long: 48, back: 66, rump: 13, chest: 18, legs: 4.6, paw: [92, 104, 146], neck: [23, 14], thick: 10,
  head(kit, f, look) { dog(20, 15, INDIGO, [120, 240, 255])(kit, f, look); lit(kit, () => { kit.next().rod(RAY, Array.from({ length: 7 }, (_, n): V => { const t = -1 + (n / 6) * 2; return [8 + Math.cos(t) * 1.4, 9.4 + Math.cos(t) * 3.4, Math.sin(t) * 5]; }), 1); }); },
  tail(kit, f, p, sway, rise) { for (const s of BOTH) brush(4.4, 25, INDIGO)(kit, f, add(p, [0, 1, s * 4]), sway + s * 13, rise); },
  coat(kit, f, top, thick) {
    for (let k = 0; k < 16; k++) { const q = 0.52 + (k % 8) * 0.075; const s = k < 8 ? 1 : -1; const p = add(top(q), [0, -3, s * thick(q) * 0.36]); if (k % 2 === 0) kit.next(); kit.spike(k % 2 ? INDIGO : shade(INDIGO, 1.24), p, add(p, [-9, 8, s * 5]), 4.6, 0.7); }
    // The moon it was born under, on both sides.
    lit(kit, () => { for (const s of BOTH) { const m = add(top(0.3), [0, -14, s * thick(0.3) * 0.79]); kit.next().rod(RAY, Array.from({ length: 9 }, (_, n): V => { const t = 0.6 + (n / 8) * 3.6; return add(m, [Math.cos(t) * 6, Math.sin(t) * 6, s * 0.6]); }), 1.3); for (const [x, y] of [[13, 5], [20, -2], [27, 6]] as const) kit.next().ball(RAY, add(m, [x, y, s * 2.4]), 1.5); } });
  },
});

const shardLegs: Build = (kit, stance, accent) => {
  const c: Rgb = [128, 214, 232];
  spiderOf([92, 82, 148], [170, 236, 244])(kit, stance, accent);
  const down = stance === 'down';
  const y = at({ idle: 32, step1: 33, step2: 31, windup: 38, strike: 30, cast: 38, hurt: 24, down: 15, dodge: 26, kneel: 18, use: 28 }, stance);
  const x = at({ windup: -9, strike: 12, hurt: -7, dodge: -10 }, stance);
  if (down) return;
  for (const [px, py, z, out, r] of [[-26, 22, 0, [-4, 30, 0], 6], [-16, 21, 7, [3, 20, 9], 4.4], [-17, 21, -8, [2, 17, -10], 4], [-37, 19, 6, [-14, 17, 6], 4.6], [-36, 19, -7, [-12, 20, -9], 4.4], [4, 8, 0, [2, 13, 0], 3.4]] as [number, number, number, V, number][]) crystal(kit, c, [x + px, y + py, z], out, r);
};

const RUST: Rgb = [128, 74, 56];
const pittedTusker = grazing(beast((accent) => ({
  fur: [156, 148, 146], made: 'hide', long: 40, back: 58, rump: 20, chest: 24, legs: 5.4, paw: 'hooves', neck: [24, -8], thick: 14, hangs: 21,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [-3, 1, 0], [15, 15, 14.4]);
    kit.next().limb(shade(f, 0.9), [6, -3, 0], [20, -6, 0], 9, 7.4);
    kit.next().limb([206, 158, 150], [19, -5.6, 0], [22, -6.2, 0], 7.4, 6.8);
    for (const s of BOTH) kit.ball(DARK, [22, -5.6, s * 2.8], 1.3);
    if (open) kit.next().ball(MOUTH, [12, -13, 0], [7, 3, 5]);
    glows(kit, () => { for (const s of BOTH) kit.next().pipe(TOOTH, bend(7, [12, -11, s * 6], [22, -18, s * 13], [32, -10, s * 15], [31, 5, s * 11]), 3.6, 0.7); });
    for (const s of BOTH) kit.next().spike(RUST, [-6, 10, s * 8], [-14, 22, s * 18], 6, 0.5);
    beastEyes(kit, closed, [8.6, 5, 8.4], 2.3, [255, 196, 84], shade(f, 0.56));
  },
  tail(kit, f, p) { kit.next().pipe(f, bend(6, p, add(p, [-10, 6, 0]), add(p, [-14, -6, 6]), add(p, [-9, 4, 3])), 1.9, 1.2); },
  coat(kit, f, top, thick) {
    // Craters, as on any moon.
    for (const s of BOTH) for (const [q, d, r] of [[0.02, 10, 7.4], [0.5, 8, 6.4], [0.34, 23, 7], [0.92, 13, 8.4], [0.8, 29, 5.4]] as const) {
      const t = thick(q); const a = d / t; const m = add(top(q), [0, -t, 0]); const out: V = [0, Math.cos(a), s * Math.sin(a) * 0.79]; const p = add(m, out, t);
      kit.next().limb(shade(f, 1.3), add(p, out, -1.6), add(p, out, 1.8), r, r * 0.8); kit.next().limb(RUST, add(p, out, 0.4), add(p, out, 2), r * 0.62, r * 0.6);
    }
    for (const q of [0.2, 0.7]) rock(kit, RUST, add(top(q), [0, 1, 0]), 5.4, q);
    lit(kit, () => kit.next().ball(accent, add(top(0.45), [0, 3, 0]), 2.2));
  },
})));

const bear = BEAST_SHAPES.bear as BeastShape;
const STONE: Rgb = [112, 102, 126];
const boulderBack = beast({
  ...bear, fur: [96, 82, 116],
  coat(kit, _f, top, thick) {
    for (const [q, z, r] of [[-0.02, 0, 8], [0.22, 9, 7], [0.24, -10, 7.4], [0.5, 1, 9.4], [0.76, 11, 8.4], [0.8, -11, 8], [1.02, 2, 9]] as const) rock(kit, r > 8 ? shade(STONE, 1.24) : STONE, add(top(q), [0, -2 - Math.abs(z) * 0.3, z]), r, q + z * 0.1);
    // It is still hot in the cracks, and small stones never left it.
    lit(kit, () => { for (const s of BOTH) for (const [q, y] of [[0.1, 14], [0.44, 12], [0.8, 15]] as const) { const p = add(top(q), [0, -y, s * thick(q) * 0.76]); kit.next().rod(HOT, [add(p, [-6, 4, 0]), p, add(p, [2, -6, 0]), add(p, [8, -8, 0])], 1.3); } });
    for (const [q, y, z, r] of [[0.1, 19, 13, 3.6], [0.5, 25, -9, 4.4], [0.96, 22, 14, 3.4], [0.72, 27, 5, 2.6]] as const) rock(kit, shade(STONE, 1.1), add(top(q), [0, y, z]), r, y);
  },
});

const HIDE: Rgb = [186, 88, 74];
const threeHorns = grazing(beast((accent) => ({
  fur: HIDE, made: 'hide', long: 46, back: 64, rump: 21, chest: 24, legs: 7.4, paw: 'hooves', neck: [27, -8], thick: 15, hangs: 24,
  head(kit, f, { shut: closed, open }) {
    // The frill stands up behind the head; its edge is in the color of its token.
    const edge = (r: number): V[] => Array.from({ length: 15 }, (_, n) => { const t = -0.5 + (n / 14) * (Math.PI + 1); return [-5 - Math.sin(t) * r * 0.16, 5 + Math.sin(t) * r, Math.cos(t) * r * 1.1]; });
    kit.next().sheet(shade(f, 1.3), [edge(4), edge(18), edge(33)]); kit.next().sheet(accent, [edge(25), edge(29.4)].map((row) => row.map((p) => add(p, [1.4, 0, 0]))));
    edge(33).forEach((p, n) => { if (n % 2 === 0) kit.next().spike(TOOTH, p, add(p, add(p, [-5, 5, 0], -1), 0.24), 3); });
    kit.next().ball(f, [0, 0, 0], [14, 13, 13]); kit.limb(f, [4, -2, 0], [24, -6, 0], 11, 5.4, 0.9);
    kit.next().spike([226, 206, 160], [20, -4, 0], [32, -13, 0], 6);
    kit.next().limb(shade(f, 0.86), [4, -9, 0], [21, open ? -18 : -11, 0], 7, 3.6);
    glows(kit, () => { kit.next().spike(TOOTH, [19, 0, 0], [27, 14, 0], 3.6); for (const s of BOTH) kit.next().pipe(TOOTH, bend(6, [4, 9, s * 7], [12, 20, s * 11], [24, 22, s * 11], [38, 19, s * 8]), 4, 0.8); });
    beastEyes(kit, closed, [9.6, 3.4, 9], 2.3, [255, 226, 90], shade(f, 0.56));
  },
  tail: cord(5, 34),
  coat(kit, f, top, thick) { for (let n = 0; n < 6; n++) { const p = top(-0.06 + n * 0.17); kit.next().spike(shade(f, 0.62), add(p, [2, -3, 0]), add(p, [-5, 9, 0]), 5, 0.5); } for (const s of BOTH) for (const [q, y] of [[0.05, 12], [0.4, 9], [0.36, 20], [0.8, 10], [0.86, 22]] as const) kit.next().ball(shade(f, 0.72), add(top(q), [0, -y, s * thick(q) * 0.72]), [5, 4, 3]); },
})));

/** A dragon that swallowed a night: long, on four short legs, with a mane of light. */
const nightDrake: Build = (kit, stance, accent) => {
  const [skin, belly, glow]: [Rgb, Rgb, Rgb] = [[62, 66, 142], [172, 142, 206], [126, 226, 250]];
  const down = stance === 'down';
  const y = down ? 13 : at({ idle: 35, step1: 36, step2: 34, windup: 39, strike: 32, cast: 36, hurt: 30, dodge: 29, kneel: 21, use: 31 }, stance, 35);
  const x = -10 + at({ windup: -3, strike: 4, hurt: -4, dodge: -5 }, stance);
  const step = at({ step1: 7, step2: -7 }, stance);
  const [hx, hy] = at<[number, number]>({ idle: [38, 80], step1: [40, 78], step2: [37, 81], windup: [22, 86], strike: [52, 54], cast: [42, 78], hurt: [24, 66], down: [34, 12], dodge: [18, 64], kneel: [42, 50], use: [44, 44] }, stance, [38, 80]);
  // From the tip of the tail over the back to the head.
  const tail = down ? bend(8, [x - 14, y, 0], [x - 36, y - 6, 4], [x - 44, 5, 22], [x - 26, 5, 38]) : bend(8, [x - 14, y, 0], [x - 38, y - 16, step], [x - 52, 8, 12 + step], [x - 46, 34, 10 + step * 1.6]);
  const neck = bend(9, [x + 24, y + 5, 0], [x + 48, y + 2, 0], [hx - 32, hy - 10, 0], [hx - 5, hy - 1, 0]);
  kit.next().pipe(skin, tail, 11, 2.4); kit.next().pipe(skin, neck, 12.6, 8);
  const end = tail.at(-1)!;
  lit(kit, () => { kit.next().ball(STAR, end, 4.6); for (let k = 0; k < 5; k++) { const a = k * 1.256; kit.spike(STAR, end, add(end, [Math.cos(a) * 11, Math.sin(a) * 11, 0]), 2.8); } });
  neck.slice(0, -1).forEach((p, n) => kit.next().ball(belly, add(p, down ? [0, -3, 0] : [4 - n * 0.2, -4, 0]), [7.6 - n * 0.3, 7 - n * 0.3, 8.6 - n * 0.4]));
  // Fins of thin skin on the shoulders: more to look at than to fly with.
  const beat = down ? -0.2 : at({ idle: 0.5, step1: 0.7, step2: 0.3, windup: 1.1, strike: 0.6, cast: 1, hurt: -0.2, dodge: 0.7, kneel: 0, use: 0.4 }, stance);
  for (const s of BOTH) {
    const root: V = [x + 14, y + 11, s * 10];
    const tips: V[] = [[x + 12, y + 26 + beat * 26, s * 40], [x - 8, y + 18 + beat * 26, s * 50], [x - 26, y + 6 + beat * 18, s * 44], [x - 30, y - 2 + beat * 6, s * 27]];
    kit.next().sheet(accent, [tips.map(() => root), tips.map((p) => between(root, p, 0.55)), tips.map((p, n) => (n ? p : add(p, [-1, 0, 0])))]);
    for (const p of tips) kit.next().pipe(skin, [root, between(root, p, 0.5), p], 2.4, 1);
  }
  for (const s of BOTH) for (const [px, hind] of [[x - 11, true], [x + 21, false]] as const) {
    const from: V = [px, y - 2, s * 12];
    let foot: V = [px + (hind ? -2 : 2) + (hind === s > 0 ? -step : step), 3.4, s * 17];
    if (down) foot = [px + 14, 4, s * 29]; else if (!hind && stance === 'windup') foot = [px + 17, y + 4, s * 15]; else if (!hind && s > 0 && stance === 'strike') foot = [px + 27, y - 6, s * 9];
    const half = Math.max(15, Math.hypot(from[0] - foot[0], from[1] - foot[1], from[2] - foot[2]) * 0.55);
    const [knee, to] = joint(from, foot, half, half, [hind ? 1 : -1, down ? 1 : 0.1, s * 0.3]);
    kit.next().bone(skin, from, knee, hind ? 8.6 : 6.8, 4.8); kit.next().bone(shade(skin, 1.14), knee, to, 4.6, 3.8);
    kit.next().ball(skin, add(to, [3, -1, 0]), [7, 3.6, 5.6]); glows(kit, () => { for (const z of [-3, 0, 3]) kit.spike(TOOTH, add(to, [8, -1.4, z]), add(to, [14, -3, z * 1.3]), 1.6); });
  }
  kit.next().ball(skin, [x - 9, y, 0], [17, 15.4, 14]); kit.next().ball(shade(skin, 1.1), [x + 12, y + 2, 0], [22, 17, 15.6]); kit.next().ball(belly, [x + 10, y - 6, 0], [21, 11, 12]);
  // The night is still in it.
  lit(kit, () => { for (let n = 0; n < 26; n++) { const t = n * 2.4; const q = (n / 26) * 2 - 1; const s = n % 2 ? 1 : -1; kit.next().ball(n % 3 ? [255, 255, 255] : STAR, [x + 4 + q * 25, y + 3 + Math.sin(t) * 9, s * (14.6 - q * q * 5 - Math.abs(Math.sin(t)) * 3.4)], n % 4 ? 1.1 : 1.9); } for (const p of [...tail.slice(1, 6), ...neck.slice(2, 8)]) for (const s of BOTH) kit.next().ball([255, 255, 255], add(p, [0, 4, s * 8]), 1.1); });
  // Its mane, from the brow to the tail.
  lit(kit, () => { for (const [n, p] of [...neck].reverse().entries()) { kit.next().pipe(n % 2 ? glow : [164, 130, 246], bend(5, add(p, [-3, 6, 0]), add(p, [-9, 15, 3]), add(p, [-17, 15, -3]), add(p, [-25, 9 + (n % 3) * 3, n % 2 ? 4 : -4])), 4, 0.8); } });
  const open = roars(stance);
  kit.within(new THREE.Matrix4().makeTranslation(hx, hy, 0).multiply(new THREE.Matrix4().makeRotationZ(at({ windup: 0.2, strike: -0.15, cast: -0.05, hurt: -0.25, use: -0.5 }, stance))), () => {
    kit.next().ball(skin, [1, 1, 0], [12.6, 11, 11]); kit.next().limb(skin, [6, 0, 0], [28, -3, 0], 8.6, 5, 0.8); kit.ball(skin, [28, -2, 0], [4.4, 4, 5]);
    for (const s of BOTH) kit.ball(DARK, [31, -0.6, s * 2.6], 1);
    kit.next().limb(belly, [2, -7, 0], [24, open ? -16 : -8.4, 0], 6.4, 3.8);
    if (open) kit.next().ball(MOUTH, [13, -7, 0], [11, 4, 5.4]);
    glows(kit, () => { for (const s of BOTH) for (const q of [14, 19, 24]) kit.spike(TOOTH, [q, -4.4, s * (6.6 - q * 0.1)], [q, -10, s * (6.2 - q * 0.1)], 1.4); if (stance === 'cast') for (const [fx, r] of [[33, 6], [42, 8]] as const) { kit.next().ball(glow, [fx, -9, 0], r); kit.next().ball([255, 255, 255], [fx + 2, -8, 2], r * 0.56); } });
    for (const s of BOTH) {
      // Whiskers and horns.
      kit.next().pipe(glow, bend(7, [27, -3, s * 4], [36, 2, s * 15], [24, -10, s * 24], [30, -20, s * 22]), 1.4, 0.7);
      kit.next().pipe([232, 220, 190], [[-4, 8, s * 5], [-10, 19, s * 9], [-21, 26, s * 10]], 3.2, 0.9);
      glows(kit, () => { if (shut(stance)) return kit.next().box(DARK, [9.4, 5, s * 7.6], [5, 1.4, 2]); kit.next().ball(STAR, [9, 5, s * 7.4], [3.6, 3, 2.6]); kit.ball(DARK, [10.6, 5, s * 9], [1.2, 2.2, 1.2]); });
    }
  });
};

// ---------- without any legs ----------

const LEAF: Rgb = [74, 142, 92];
/** A plant that does not wait for flies. */
const toothedBloom: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  const [lobe, inner]: [Rgb, Rgb] = [[92, 168, 100], [214, 78, 128]];
  const sway = at({ step1: 5, step2: -5 }, stance);
  const [hx, hy] = at<[number, number]>({ windup: [-8, 82], strike: [44, 44], cast: [14, 84], hurt: [-10, 58], dodge: [-14, 56], kneel: [18, 40], use: [28, 36], down: [36, 12] }, stance, [16 + sway, 70]);
  // Roots, and the ground it came with.
  kit.next().ball([110, 88, 108], [-6, 3, 0], [20, 7, 20]);
  round(7, (c, s, k) => kit.next().pipe(shade(LEAF, 0.72), bend(5, [-6 + c * 6, 8, s * 6], [-6 + c * 18, 12, s * 18], [-6 + c * 25, 1, s * 25], [-6 + c * (34 + (k % 3) * 4), 2, s * (33 + (k % 2) * 6)]), 4, 1.2), 0.3);
  round(6, (c, s, k) => { const q = 20 + (k % 2) * 7; const [a, b]: [V, V] = [[-6 + c * 5, 10, s * 5], [-6 + c * q * 1.4, down ? 5 : 17 + (k % 3) * 5, s * q * 1.4]]; const side: V = [-s * 6, 0, c * 6]; const m = add(between(a, b, 0.55), [0, down ? 2 : 8, 0]); kit.next().sheet(k % 2 ? LEAF : shade(LEAF, 1.2), [[a, a, a], [add(m, side), add(m, [0, -2, 0]), add(m, side, -1)], [b, b, b]]); });
  const stalk = bend(9, [-6, 8, 0], down ? [8, 16, 6] : [-26, 30, 5], [hx - 30, hy - 6, 0], [hx - 9, hy - 2, 0]);
  kit.next().pipe(LEAF, stalk, 6, 4.4);
  stalk.slice(1, 8).forEach((p, n) => { if (n % 2) kit.next().spike(shade(LEAF, 0.7), p, add(p, [-7, 4, n % 4 ? 5 : -5]), 2); });
  // Two young ones on stalks of their own.
  for (const s of BOTH) {
    const to: V = down ? [-20, 6, s * 34] : add([-2, 40, s * 32], at<V>({ windup: [-8, 16, 4], strike: [22, -4, s * -6], cast: [4, 20, 0], hurt: [-10, -10, 4], step1: [3, 2, s * 3], step2: [-3, -2, s * -3] }, stance, [0, 0, 0]));
    kit.next().pipe(LEAF, bend(6, [-6, 9, s * 4], [-16, 24, s * 14], [to[0] - 14, to[1] - 4, to[2]], to), 3, 2.2);
    for (const u of BOTH) { kit.next().ball(lobe, add(to, [5, u * 3.4, 0]), [8, 4, 6.4]); glows(kit, () => { for (const z of [-4, 0, 4]) kit.spike(TOOTH, add(to, [10 - Math.abs(z) * 0.4, u * 3, z]), add(to, [12 - Math.abs(z) * 0.4, u * -1.4, z]), 1.1); }); }
  }
  const gape = shut(stance) ? 0.12 : roars(stance) ? 0.72 : 0.36;
  kit.within(new THREE.Matrix4().makeTranslation(hx, hy, 0).multiply(new THREE.Matrix4().makeRotationZ(at({ windup: 0.4, strike: -0.2, cast: 0.5, hurt: 0.3, use: -0.6, down: -0.1 }, stance))), () => {
    for (const u of BOTH) kit.within(new THREE.Matrix4().makeTranslation(-9, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(u * gape)), () => {
      // One half: a shell, with teeth like lashes.
      const shell = (q: number, lift: number): V[] => Array.from({ length: 13 }, (_, n) => { const t = -1.75 + (n / 12) * 3.5; return [16 + Math.cos(t) * 19 * q, u * (2 + lift), Math.sin(t) * 19 * q]; });
      kit.next().sheet(lobe, [shell(1, 0), shell(0.86, 8), shell(0.5, 13), shell(0.02, 14.6)]);
      kit.next().sheet(inner, [shell(0.98, 0), shell(0.6, 5), shell(0.02, 7)]);
      glows(kit, () => shell(1, 0).forEach((p, n) => { if (n > 0 && n < 12) kit.spike(TOOTH, p, add(p, [(p[0] - 16) * 0.16, u * -9, p[2] * 0.12]), 1.7); }));
      for (const [px, z, r] of [[6, 8, 3], [18, -7, 3.6], [16, 6, 2.4]] as const) if (u > 0) kit.next().ball(accent, [px, 15.6 - Math.hypot(px - 16, z) * 0.3, z], [r, 1.6, r]);
    });
    if (gape > 0.3) kit.next().pipe([236, 120, 160], bend(6, [-4, 0, 0], [8, 2, 0], [20, -2, 0], [30 + (roars(stance) ? 12 : 0), 6, 3]), 3.4, 1.4);
  });
};

const JELLY: Rgb = [232, 142, 206];
/** A bell in the air, and it sings. */
const bellDrifter: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  const y = down ? 16 : at({ idle: 64, step1: 67, step2: 61, windup: 72, strike: 56, cast: 68, hurt: 58, dodge: 70, kneel: 46, use: 60 }, stance, 64);
  const x = at({ windup: -6, strike: 10, hurt: -6, dodge: -9 }, stance);
  const puff = at({ step1: 0.94, step2: 1.06, windup: 0.9, cast: 1.12, hurt: 0.9 }, stance, 1);
  const wave = at({ step1: 5, step2: -5, windup: 7, strike: -9, hurt: 6 }, stance);
  kit.within(new THREE.Matrix4().makeTranslation(x, y, 0).multiply(new THREE.Matrix4().makeRotationZ(down ? 1.1 : at({ strike: 0.3, windup: -0.2, hurt: -0.3, dodge: -0.3 }, stance, -0.08))), () => {
    const rim = (q: number, r: number, dip = 0): V[] => Array.from({ length: 25 }, (_, n) => { const t = (n / 24) * Math.PI * 2; return [Math.cos(t) * r * puff, q - (dip && n % 3 === 0 ? dip : 0), Math.sin(t) * r * puff]; });
    // Behind the hem: what stings.
    round(12, (c, s, k) => { const r = 17 + (k % 2) * 5; const long = down ? 13 : (stance === 'kneel' ? 28 : 38) + (k % 3) * 7; kit.next().pipe(k % 3 ? shade(JELLY, 1.24) : accent, bend(8, [c * r, 0, s * r], [c * r + wave, -long * 0.4, s * r + 5], [c * r - wave - 5, -long * 0.7, s * r - 5], [c * r * 1.1 - wave * 0.6 + (stance === 'strike' ? 16 : 0), -long, s * r * 1.1]), 2.2, 0.8); });
    for (const [a, b] of [[5, 5], [-5, 5], [0, -7]] as const) kit.next().pipe([250, 206, 232], bend(7, [a, 2, b], [a + 7, -12, b + 4], [a - 7, -22, b - 4], [a + wave, down ? -14 : -34, b]), 4.6, 1.8);
    kit.next().sheet(JELLY, [rim(-2, 27, 4), rim(5, 27.4), rim(15, 24.4), rim(23, 18), rim(29, 9.4), rim(31, 0.4)]);
    kit.next().sheet(shade(JELLY, 0.62), [rim(-1, 26), rim(3, 14), rim(5, 0.4)]);
    lit(kit, () => { for (const [q, r, n] of [[13, 25.6, 8], [23.4, 18.6, 5]] as const) round(n, (c, s) => kit.next().ball([255, 236, 170], [c * r * puff, q, s * r * puff], [2, 2.6, 2.6]), 0.4); });
    kit.next().rod(accent, rim(1.4, 27.6), 1.4);
    // Its face is on the bell.
    glows(kit, () => {
      for (const s of BOTH) { if (shut(stance)) kit.next().box(DARK, [23.6 * puff, 10, s * 9], [2.4, 1.6, 6], [s * -0.35, 0, 0]); else { kit.next().ball([66, 40, 84], [23.4 * puff, 10.6, s * 8.6], [3.2, 4.6, 3.8]); kit.ball([255, 255, 255], [26 * puff, 12.4, s * 7.8], 1.4); } }
      kit.next().ball(MOUTH, [26.4 * puff, 4, 0], [2, roars(stance) ? 4.6 : 1.6, roars(stance) ? 4 : 4.6]);
    });
    if (stance === 'cast' || stance === 'windup') lit(kit, () => { for (const [a, b, c] of [[36, 22, -12], [44, 12, 9], [30, 32, 12]] as const) { kit.next().ball(STAR, [a, b, c], [3, 2.2, 2.6]); kit.rod(STAR, [[a, b, c + 2.2], [a, b + 9, c + 2.2], [a - 1, b + 7, c + 6]], 0.8); } });
  });
};

const GOO: Rgb = [110, 202, 92];
const [IRON, EYE]: [Rgb, Rgb] = [[150, 158, 172], [250, 250, 230]];
/** It ate the lost and found. */
const lostAndFound: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  const tall = down ? 0.2 : at({ windup: 1.12, strike: 0.9, cast: 1.1, hurt: 0.82, kneel: 0.66, dodge: 0.86, step1: 1.04, step2: 0.96 }, stance, 1);
  const lean = at({ step1: 4, step2: -2, windup: -8, strike: 13, hurt: -9, dodge: -10 }, stance);
  const wide = down ? 1.34 : 1 + (1 - tall) * 0.3;
  const middle = (q: number): V => [lean * q * q, 2 + q * 66 * tall, 0];
  const r = (q: number) => (q < 0.12 ? 33 - q * 60 : 26 - (q - 0.12) * 11 - Math.max(0, q - 0.8) * 62) * wide;
  const lap = (q: number): V[] => Array.from({ length: 23 }, (_, n) => { const t = (n / 22) * Math.PI * 2; const w = r(q) * (1 + 0.06 * Math.sin(t * 5 + q * 7) + (q < 0.1 ? 0.1 * Math.sin(t * 7) : 0)); return add(middle(q), [Math.cos(t) * w * 0.94, 0, Math.sin(t) * w]); });
  kit.next().sheet(GOO, [0, 0.05, 0.14, 0.3, 0.5, 0.68, 0.82, 0.92, 0.99].map(lap)); kit.ball(GOO, middle(0.95), [14 * wide, 7 * tall, 14 * wide]);
  // It runs down, and stands in a pool.
  round(9, (c, s, k) => kit.next().ball(shade(GOO, k % 2 ? 0.86 : 1.16), [c * (30 + (k % 3) * 5) * wide, 2, s * (30 + (k % 2) * 6) * wide], [9, 2.6, 8]));
  round(6, (c, s, k) => { const a = add(middle(0.72), [c * r(0.72), 0, s * r(0.72)]); kit.next().limb(shade(GOO, 1.2), a, add(a, [c * 3, -(15 + (k % 3) * 6) * tall, s * 3]), 2.6, 3.8); }, 0.5);
  if (down) return void glows(kit, () => { for (const [ex, z] of [[14, 8], [4, -16], [24, -8]] as const) { kit.next().ball(EYE, [ex, 13, z], 5); kit.box(DARK, [ex, 17.4, z], [6, 1.2, 1.6]); } });
  // What was in the hold is in it now.
  glows(kit, () => { const p = add(middle(0.32), [r(0.32) * 0.86, 0, 9]); kit.as('metal', () => kit.next().limb(IRON, add(p, [2, -8, 0]), add(p, [3, 8, 5]), 2.2, 2.2)); kit.as('metal', () => kit.next().ball(IRON, add(p, [3, 10, 6]), [3, 5, 5])); kit.next().ball(ORANGE, add(middle(0.3), [r(0.3) * 0.86, -3, -10]), [5, 7, 7]); kit.next().box([232, 204, 120], add(middle(0.46), [-r(0.46) * 0.9, 0, 6]), [6, 9, 12], [0.4, 0, 0.3]); });
  for (const [ex, up, z, size] of [[2, 17, 0, 7.4], [-1, 11, 13, 5.6], [-1, 10, -13, 5.6]] as const) {
    const top = add(middle(0.97), [ex, up * tall, z]);
    kit.next().pipe(GOO, [add(middle(0.9), [0, 0, z * 0.6]), between(middle(0.92), top, 0.6), top], 4.6, 3.4);
    glows(kit, () => { kit.next().ball(shut(stance) ? shade(GOO, 1.2) : EYE, add(top, [0, 3, 0]), size); if (shut(stance)) kit.box(DARK, add(top, [size * 0.9, 3, 0]), [1.6, 1.4, size * 1.3]); else kit.ball(DARK, add(top, [size * 0.76, 3.4, 0]), [size * 0.34, size * 0.44, size * 0.44]); });
  }
  const m = add(middle(0.7), [r(0.7) * 0.94, 0, 0]);
  kit.next().ball(MOUTH, m, [5, roars(stance) ? 10 : 6, 14]); glows(kit, () => { for (const z of [-8, -3, 3, 8]) kit.spike(TOOTH, add(m, [4.6 - Math.abs(z) * 0.2, roars(stance) ? 8 : 5, z]), add(m, [5 - Math.abs(z) * 0.2, roars(stance) ? 0 : -1, z]), 2); });
  for (const s of BOTH) {
    const from = add(middle(0.6), [2, 0, s * r(0.6) * 0.8]);
    const to = add(from, at<V>({ windup: [-4, 36, s * 20], strike: s > 0 ? [46, -4, -14] : [36, -12, 8], cast: [16, 34, s * 18], hurt: [-6, -12, s * 22], dodge: [8, 4, s * 18] }, stance, [22, -12 + s * 3, s * 18]));
    kit.next().pipe(GOO, bend(8, from, add(from, [2, 8, s * 14]), add(to, [-12, 8, s * 5]), to), 8, 5.4);
    kit.next().ball(shade(GOO, 1.1), to, 8.4); for (const o of [-1, 0, 1]) kit.next().limb(GOO, to, add(to, [9, -5 + o, o * 7]), 3.6, 2.6);
    kit.next().limb(GOO, add(to, [-5, -4, 0]), add(to, [-5, -15, 0]), 2.6, 1.4);
  }
  kit.next().rod(accent, lap(0.86), 1.8);
};

const SLIME: Rgb = [156, 92, 196];
/** A lady of slime. One of her arms is as long as she wants it. */
const jellyCrown: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  const pale = shade(SLIME, 1.34);
  const sway = at({ step1: 5, step2: -5 }, stance);
  if (down) {
    round(11, (c, s, k) => kit.next().ball(k % 2 ? SLIME : pale, [c * (20 + (k % 3) * 7), 3, s * (18 + (k % 2) * 8)], [13, 4.4, 11]));
    kit.next().ball(SLIME, [0, 6, 0], [22, 9, 18]); kit.next().ball(pale, [18, 10, 0], [10, 8, 10]);
  }
  const low = at({ kneel: 13 }, stance);
  const lean = at({ windup: -6, strike: 10, hurt: -8, dodge: -9, cast: 2 }, stance);
  const lap = (y: number, r: number, wave = 0): V[] => Array.from({ length: 25 }, (_, n) => { const t = (n / 24) * Math.PI * 2; const w = r * (1 + wave * Math.sin(t * 6 + y * 0.1)); return [lean * (y / 90) + sway * (1 - y / 60) * 0.4 + Math.cos(t) * w * 0.9, y, Math.sin(t) * w]; });
  const crown = (c: V) => kit.as('metal', () => glows(kit, () => { kit.next().limb(GOLD, c, add(c, [0, 4, 0]), 8.4, 8.8); round(5, (a, b) => { const p = add(c, [a * 8.4, 4, b * 8.4]); kit.next().spike(GOLD, p, add(p, [a * 2.4, 9, b * 2.4]), 2.8); kit.next().ball([240, 82, 120], add(p, [a * 2.4, 10, b * 2.4]), 1.5); }); }));
  if (down) return crown([26, 14, -14]);
  // A skirt that never quite stops, and what floats in it.
  kit.next().sheet(SLIME, [lap(1, 40, 0.08), lap(4, 36, 0.07), lap(14 - low * 0.4, 27, 0.05), lap(28 - low * 0.7, 18, 0.03), lap(42 - low, 10.4)]);
  round(8, (c, s, k) => kit.next().ball(k % 2 ? pale : shade(SLIME, 0.82), [c * (37 + (k % 3) * 3), 2.4, s * (37 + (k % 2) * 4)], [8, 2.8, 7]));
  round(6, (c, s, k) => { const [a, b] = [[c * 19, 27 - low * 0.7, s * 19] as V, [c * 28, 9 + (k % 3) * 3, s * 28] as V]; kit.next().limb(pale, a, b, 2, 3.4); }, 0.3);
  glows(kit, () => { for (const [t, y, r] of [[0.4, 16, 28], [-0.5, 11, 31], [1.5, 20, 23], [-1.8, 14, 29], [3, 15, 28]] as const) kit.next().ball(shade(pale, 1.4), [Math.cos(t) * r * 0.92, y, Math.sin(t) * r], [2.6, 2.6, 2.6]); });
  const on = (p: V): V => add([lean * 0.5, 42 - low, 0], p);
  kit.next().limb(SLIME, on([0, -2, 0]), on([lean * 0.2, 22, 0]), 8.4, 11, 0.76); kit.ball(SLIME, on([lean * 0.2, 22, 0]), [8.6, 5, 11.4]);
  kit.next().sheet(accent, [[0, 9.2], [5, 9.4]].map(([y, r]) => Array.from({ length: 15 }, (_, n): V => { const t = (n / 14) * Math.PI * 2; return on([Math.cos(t) * r! * 0.84, y!, Math.sin(t) * r!]); })));
  kit.next(); for (let n = 0; n < 7; n++) { const q = n / 3 - 1; glows(kit, () => kit.ball(n % 2 ? GOLD : [250, 240, 250], on([7.4 - q * q * 2.4 + lean * 0.2, 20 + q * q * 4, q * 7.6]), 1.8)); }
  const [near, far] = at<[V, V]>({ windup: [[-6, 40, 20], [14, 28, -20]], strike: [[28, 26, 6], [16, 14, -20]], cast: [[14, 42, 20], [16, 42, -20]], hurt: [[-2, 10, 22], [8, 14, -20]], dodge: [[8, 24, 20], [12, 22, -18]] }, stance, [[13, 12, 19], [14, 26, -18]]);
  for (const [s, to] of [[1, near], [-1, far]] as const) {
    const [elbow, hand] = joint(on([lean * 0.2, 21, s * 11]), on(to), 14, 14, [-0.5, -1, s * 0.7]);
    kit.next().bone(SLIME, on([lean * 0.2, 21, s * 11]), elbow, 4.4, 3.8); kit.next().bone(SLIME, elbow, hand, 3.8, 3.6); kit.next().ball(pale, hand, 4);
    kit.next().limb(SLIME, elbow, add(elbow, [-2, -12, 0]), 3, 1.6);
    // The right one goes on as a lash.
    if (s > 0) kit.next().pipe(pale, stance === 'strike' ? bend(10, hand, add(hand, [20, 12, 4]), add(hand, [30, -6, -6]), add(hand, [44, -4, 2])) : stance === 'windup' ? bend(10, hand, add(hand, [-10, 20, 6]), add(hand, [-32, 10, 10]), add(hand, [-28, -16, 8])) : bend(10, hand, add(hand, [14, 6, 4]), add(hand, [18, -26, 10]), [on([0, 0, 0])[0] + 40, 6, 32]), 3.8, 1.4);
  }
  kit.next().limb(shade(SLIME, 0.88), on([lean * 0.2, 24, 0]), on([lean * 0.24 + 1, 31, 0]), 3.8, 3.6);
  kit.within(new THREE.Matrix4().makeTranslation(...on([lean * 0.24 + 2, 40, 0])).multiply(new THREE.Matrix4().makeScale(0.92, 0.92, 0.92)), () => {
    kit.next().ball(SLIME, [0, 0, 0], [10, 11.6, 9.8]); kit.ball(SLIME, [3, -6, 0], [6.4, 5.4, 6]);
    eyesOf(kit, shut(stance), 8.8, 1, 4, [250, 244, 190], [70, 30, 90], shade(SLIME, 0.5));
    if (roars(stance)) kit.next().ball(MOUTH, [8.8, -6.4, 0], [2.4, 3.4, 3.4]); else kit.next().box(MOUTH, [9.8, -6.4, 0.6], [1.2, 1.6, 6]);
    // Hair that drips.
    kit.next().ball(pale, [-3, 4.6, 0], [11, 10.8, 11.4]);
    for (const [z, long] of [[-10, 24], [-5.6, 30], [0, 34], [5.6, 29], [10, 25]] as const) { kit.next().pipe(pale, bend(6, [-6, 7, z], [-15, 0, z * 1.1], [-10, -12, z * 1.2], [-15, 6 - long, z * 1.3]), 4.4, 2.2); kit.next().ball(pale, [-15, 6 - long, z * 1.3], 3); }
    crown([-1, 12.6, 0]);
  });
};

/** With a suitcase, and a ticket that is still good. */
const ticketHolder: Build = (kit, stance, accent) => {
  const robe: Rgb = [164, 180, 226];
  spirit(robe, false, {
    neck(k, on) { k.next().limb(accent, on([1, 3, 0]), on([1.4, 8, 0]), 9.6, 7.4); k.next().sheet(accent, [[on([8, 6, -4]), on([9, 6, 3])], [on([12, -6, -5]), on([12.6, -6, 2])], [on([11, -17, -4]), on([11.6, -15, 2])]]); k.next().box([246, 226, 160], on([12, -4, 9]), [1.4, 6, 9], [0.3, 0, 0]); },
    head(k) { k.next().limb([86, 92, 140], [-1, 6.4, 0], [-1, 8, 0], 18, 18); k.next().limb([86, 92, 140], [-1, 8, 0], [-2, 18, 0], 11.4, 10); k.next().limb(accent, [-1, 8, 0], [-1.2, 11, 0], 11.9, 11.6); },
  })(kit, stance, accent);
  const p: V = stance === 'down' ? [-20, 12, 22] : add([22, 25, 23], at<V>({ step1: [3, 2, 0], step2: [-3, -2, 0], windup: [-14, 12, 4], strike: [16, 4, -8], cast: [0, 10, 4], hurt: [-10, -4, 4], dodge: [-8, 8, 4], kneel: [2, -9, 0] }, stance, [0, 0, 0]));
  glows(kit, () => {
    kit.as('leather', () => kit.next().box([152, 98, 62], p, [22, 16, 8], [0, 0, 0.12])); for (const o of [-7, 7]) kit.next().box([222, 176, 96], add(p, [o, o * 0.12, 0]), [2.6, 16.8, 8.8], [0, 0, 0.12]);
    kit.next().rod(RUBBER, [add(p, [-5, 8, 0]), add(p, [-4, 12, 0]), add(p, [4, 13, 0]), add(p, [5, 9, 0])], 1.1);
    for (const [x, y, c] of [[-2, 2, [232, 92, 84]], [3, -3, [110, 206, 220]]] as [number, number, Rgb][]) for (const s of BOTH) kit.next().limb(c, add(p, [x, y, s * 4]), add(p, [x, y, s * 4.8]), 2.6, 2.6);
  });
};
/** There is no body in the cloak: only a hole, and what turns round it. */
const holeInside: Build = (kit, stance, accent) => {
  spirit([42, 34, 78], true, {
    neck(k, on) {
      if (stance === 'down') return;
      const c = on([14, -12, 0]);
      lit(k, () => {
        k.next().ball([8, 6, 16], c, [5, 9.4, 9.4]);
        for (const [r, col, w] of [[11, STAR, 1.7], [14.4, HOT, 1.5], [17.4, [206, 80, 160], 1.1]] as [number, Rgb, number][]) k.next().rod(col, Array.from({ length: 21 }, (_, n): V => { const t = (n / 20) * Math.PI * 2; return add(c, [Math.cos(t) * r * 0.24 + 3, Math.sin(t) * r * 0.62 + Math.cos(t) * r * 0.5, Math.cos(t) * r * 0.86 - Math.sin(t) * r * 0.2]); }), w);
        for (let n = 0; n < 18; n++) { const t = 1.2 + n * 0.23; const h = -8 - (n % 5) * 9; k.next().ball([255, 255, 255], on([Math.cos(t) * (14 - h * 0.09), h, Math.sin(t) * (15 - h * 0.09)]), n % 3 ? 0.9 : 1.6); }
      });
    },
    head() { /* its hood is all there is */ },
  })(kit, stance, accent);
  if (stance !== 'down') kit.next().rod(accent, ring([0, 12, 0], 19, 2, 20), 1.4);
};

// ---------- on two legs ----------

const bowlBones: Monster = {
  ...MONSTERS.skeleton, weapon: 'wrench',
  face(kit, hurt) { buildHead(kit, calm('#e8dfc8', { head: 'skull' }), hurt); if (!hurt) lit(kit, () => { for (const s of BOTH) kit.ball([255, 176, 84], [10.8, 0.4, s * 4.1], 1.5); }); glassBowl(kit, [206, 212, 220], 16.4); },
  dress(b) {
    const { kit, on, trunk } = b;
    // What is left of a suit: the collar, half a chest, one shoulder and the belt.
    kit.as('paint', () => kit.next().sheet(WHITE, [0.98, 0.72, 0.44].map((y, row) => Array.from({ length: 11 }, (_, n): V => { const t = 0.2 + (n / 10) * 3.6; return on([Math.cos(t) * 10.4, trunk * y - (row === 2 && n % 2 ? 4 : 0), Math.sin(t) * 12.8]); }))));
    kit.as('paint', () => kit.next().ball(WHITE, on([0, trunk, 13]), [7.4, 6, 6.6])); kit.next().limb(ORANGE, on([0, trunk - 5, 13.6]), on([0, trunk - 3, 13.4]), 7, 7);
    kit.next().box([186, 194, 206], on([10.6, trunk * 0.62, 5]), [3.4, 8, 9]); lit(kit, () => { kit.next().ball([255, 90, 80], on([12.8, trunk * 0.66, 7]), 1.4); });
    kit.next().limb(b.accent, on([0, -1, 0]), on([0, 4, 0]), 9.6, 9.6, 0.86); kit.next().box(STEEL, on([8.4, 1.4, 0]), [1.8, 5, 6]);
  },
};
const SUIT: Rgb = [214, 224, 236];
const thawed: Monster = {
  skin: SUIT, leg: 30, trunk: 31, arm: 14, limb: 7, shoulders: 16.4, waist: 13, stoop: 0.18, head: 1.02, feet: 'boots', boots: [94, 108, 136], fists: [104, 118, 144],
  face(kit, hurt) {
    kit.as('paint', () => kit.next().ball(SUIT, [-0.8, 1, 0], [14.6, 14.4, 14])); kit.next().limb([140, 152, 176], [0, -13, 0], [0, -9, 0], 12.6, 12.6);
    kit.as('paint', () => kit.next().ball([70, 104, 150], [4.4, 1, 0], [11.6, 9.4, 11.4]));
    lit(kit, () => { for (const s of BOTH) { if (hurt) kit.next().box(ICE, [15, 1.6, s * 4.4], [1.4, 1.4, 5]); else kit.next().ball([206, 246, 255], [14.6, 1.6, s * 4.4], [1.8, 2.4, 2.4]); } kit.next().rod(WHITE, [[14.4, 7, 5], [15.4, 3, 8], [13.4, -2, 9]], 0.7); });
    for (const [x, y, z] of [[-4, 13, 4], [2, 14, -4], [-9, 9, -5]] as const) crystal(kit, ICE, [x, y, z], [x * 0.5, 12, z * 0.9], 4);
    for (const z of [-7, -2, 4, 8]) kit.next().spike(ICE, [9 - Math.abs(z) * 0.4, -9, z], [9.6 - Math.abs(z) * 0.4, -19 + Math.abs(z), z], 2);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    vest(b, SUIT, 13.4, 17, 0, 0.94); kit.next().box([140, 152, 176], on([13, trunk * 0.6, 0]), [6, 11, 15]); lit(kit, () => { kit.next().ball(RAY, on([16.6, trunk * 0.68, 4]), 1.5); kit.next().ball([70, 80, 104], on([16.6, trunk * 0.68, -1]), 1.5); });
    for (const y of [0.1, 0.28]) kit.next().limb(b.accent, on([0, trunk * y, 0]), on([0, trunk * y + 2.6, 0]), 14.4, 14.4, 0.84);
    kit.next().box([140, 152, 176], on([-14, trunk * 0.62, 0]), [10, trunk * 0.7, 22]);
    for (const [x, y, z, o] of [[8, 0.94, 10, [6, 12, 6]], [-8, 1, 9, [-6, 15, 5]], [-10, 0.98, -8, [-7, 17, -5]], [6, 0.94, -12, [6, 11, -8]], [-19, 0.6, 6, [-11, 7, 4]], [-19, 0.7, -7, [-12, 9, -4]]] as [number, number, number, V][]) crystal(kit, ICE, on([x, trunk * y, z]), o, 4.8);
  },
  over({ kit }, arms) { arms.forEach(({ from, elbow, end }, i) => { crystal(kit, ICE, add(from, [0, 3, i ? -3 : 3]), [-1, 14, i ? -8 : 8], 5.4); for (const q of [0.3, 0.7]) { const p = between(elbow, end, q); kit.next().spike(ICE, add(p, [0, -3, 0]), add(p, [0, -13, 0]), 2.2); } }); },
};
const VOLT: Rgb = [150, 172, 128];
const wallSocket: Monster = {
  ...MONSTERS['fanged-skull'], skin: VOLT,
  face(kit, hurt, open) {
    kit.ball(VOLT, [0, 1, 0], [10.4, 11.4, 9.8]); kit.ball(VOLT, [4.6, -6, 0], [7.4, 5.6, 7]);
    maw(kit, 9.6, -7, 5, true); fangs(kit, 12.2, -4, true, [-4, -1.4, 1.4, 4], 4.4); fangs(kit, 11.8, open ? -12 : -10, false, [-2.8, 0, 2.8], 3.4);
    for (const s of BOTH) kit.next().spike(VOLT, [-1, 3, s * 9], [-9, 15, s * 18], 4, 0.5);
    glows(kit, () => { for (const s of BOTH) { kit.next().ball([40, 48, 40], [8.6, 2, s * 4.4], [2.6, 3.8, 3.6]); if (hurt) kit.box(DARK, [11.2, 2, s * 4.4], [0.8, 1.2, 4]); else kit.ball([255, 240, 110], [10.4, 2, s * 4.3], 2.2); } });
    // Two poles, and the spark between.
    for (const [s, c] of [[1, [214, 84, 66]], [-1, [70, 84, 110]]] as [number, Rgb][]) { kit.next().limb(c, [-2, 10, s * 5], [-3, 17, s * 8], 3, 3); kit.next().ball(STEEL, [-3.2, 19, s * 8.6], 3); }
    if (!hurt) lit(kit, () => kit.next().rod([255, 244, 140], [[-3, 20, 7], [-2, 25, 3], [-4, 21, 1], [-2, 26, -3], [-3, 20, -7]], 0.9));
  },
  dress(b) {
    MONSTERS['fanged-skull'].dress(b);
    const { kit, on, trunk } = b;
    // Its dinner, on its back.
    kit.next().limb(RUBBER, on([-14, -2, 0]), on([-14, trunk * 0.66, 0]), 8.4, 8.4); kit.next().limb([206, 140, 72], on([-14, trunk * 0.66, 0]), on([-14, trunk * 0.98, 0]), 8.6, 8.6); kit.next().limb(STEEL, on([-14, trunk * 0.98, 0]), on([-14, trunk * 1.1, 0]), 3.4, 3.4);
    lit(kit, () => { for (const y of [0.12, 0.28, 0.44]) kit.next().box([255, 236, 110], on([-22.4, trunk * y, 0]), [1.4, 2.6, 8]); });
    for (const s of BOTH) kit.next().pipe(s > 0 ? [214, 84, 66] : [70, 84, 110], bend(7, on([-14, trunk * 1.06, s * 2]), on([-8, trunk * 1.5, s * 12]), on([8, trunk * 1.2, s * 16]), on([8.4, trunk * 0.6, s * 5])), 1.5, 1.5);
    kit.next().limb(b.accent, on([0, -0.2, 0]), on([0, 3.6, 0]), 8.4, 8.4, 0.86);
  },
};
const IMP: Rgb = [146, 108, 206];
/** Three eyes, and none of them is on its work. */
const impFace = (kit: Kit, hurt: boolean, open: boolean) => {
  kit.ball(IMP, [0, 0, 0], [11.4, 11, 11.8]); kit.ball(IMP, [3.4, -6, 0], [8, 6, 8.4]);
  for (const s of BOTH) { kit.next().spike(IMP, [-1, 2, s * 9], [-9, 13, s * 29], 7, 0.45); kit.spike([232, 150, 190], [0.6, 2, s * 10], [-7, 11.6, s * 25], 4.4, 0.4); }
  kit.next().ball(MOUTH, [9.4, -7.4, 0], [3.4, open ? 5 : 2.6, 7]); fangs(kit, 12, -5, true, [-4.6, 0, 4.6], 3); fangs(kit, 11.6, open ? -11.4 : -9.4, false, [-2.4, 2.4], 3);
  glows(kit, () => { for (const [y, z, r] of [[2, 6, 3.4], [2, -6, 3.4], [7.4, 0, 3.8]] as const) { if (hurt) kit.next().box(DARK, [11, y, z], [1.4, 1.4, r * 1.7]); else { kit.next().ball([250, 246, 170], [9 - y * 0.12, y, z], r); kit.ball(DARK, [11.8 - y * 0.12, y, z * 0.9], r * 0.46); } } });
};
const looseScrew: Monster = {
  ...MONSTERS['goblin-head'], skin: IMP, weapon: 'screwdriver', face(kit, hurt, open) { impFace(kit, hurt, open); kit.next().pipe(shade(IMP, 0.7), [[-2, 10, 0], [-3, 19, 0], [2, 25, 0]], 1.4, 1); glows(kit, () => kit.next().ball([255, 120, 96], [3, 26, 0], 3)); },
  dress(b) {
    const { kit, on, trunk } = b;
    vest(b, ORANGE, 9.4, 11.4, -0.08, 0.94); belted(b, 10.6);
    // Its pockets are full of what holds the ship together.
    kit.next().sheet(b.accent, [[0.9, 0.62], [0.56, 0.7]].map(([y, w]) => [-1, 0, 1].map((z): V => on([11.4 - Math.abs(z) * 1.4, trunk * y!, z * 11 * w!]))));
    for (const [z, h] of [[6, 7], [8, 4], [-7, 6]] as const) { kit.next().limb(STEEL, on([9.4, 3, z]), on([10.4, 3 + h, z]), 1.4, 1.4); kit.next().limb(STEEL, on([10.4, 3 + h, z]), on([10.6, 5 + h, z]), 2.8, 2.8); }
  },
};
const headMirror: Monster = {
  ...MONSTERS.goblin, skin: IMP, weapon: 'gravityStaff',
  face(kit, hurt, open) { impFace(kit, hurt, open); kit.next().limb(RUBBER, [-0.6, 10, 0], [-0.6, 12.4, 0], 9.8, 9); kit.next().limb(STEEL, [8.4, 14, 3], [10.4, 14.6, 3.4], 5, 5); kit.next().sheet(WHITE, [[[11.6, -3, 7], [13, -3, 0], [11.6, -3, -7]], [[10, -11, 6], [12.4, -11, 0], [10, -11, -6]]]); },
  dress(b) {
    const { kit, on, trunk, hips, pose } = b;
    vest(b, WHITE, 11, 11.6);
    const low = pose === 'down' ? hips[1] - 13 : Math.max(3.4, hips[1] - 16);
    kit.next().sheet(WHITE, [[hips[1] + 3, 10.4], [between([0, hips[1] + 3, 0], [0, low, 0], 0.5)[1], 12.4], [low, 14.4]].map(([y, r]) => Array.from({ length: 17 }, (_, n): V => { const t = 0.5 + (n / 16) * (Math.PI * 2 - 1); return [hips[0] + Math.cos(t) * r! * 0.9, y!, Math.sin(t) * r!]; })));
    glows(kit, () => { kit.next().box([98, 214, 140], on([11.4, trunk * 0.66, 4.4]), [1.6, 7, 2.6]); kit.box([98, 214, 140], on([11.4, trunk * 0.66, 4.4]), [1.6, 2.6, 7]); });
    kit.next().limb(b.accent, on([0, 0, 0]), on([0, 3.4, 0]), 11.6, 11.6, 0.84);
    kit.next().pipe(RUBBER, bend(7, on([4, trunk * 1.02, 8]), on([13, trunk * 0.8, 7]), on([14, trunk * 0.3, 0]), on([10, trunk * 0.4, -5])), 1.1, 1.1); kit.next().ball(STEEL, on([11.4, trunk * 0.38, -5]), 2.4);
  },
};
const TEAL: Rgb = [84, 162, 176];
const fourFists: Monster = {
  skin: TEAL, leg: 30, trunk: 37, arm: 16.4, limb: 7.4, shoulders: 21, waist: 13.6, stoop: 0.1, head: 0.84, weapon: 'asteroidDrill', feet: 'boots', legs: [84, 78, 98],
  face(kit, hurt, open) {
    kit.ball(TEAL, [0, 0, 0], [11.4, 11.4, 11]); kit.ball(TEAL, [4, -7.4, 0], [10.6, 7.4, 11.4]);
    maw(kit, 12.8, -8, 6.4, open); fangs(kit, 14.6, -10.6, false, [-4.6, 4.6], 5, 1.8);
    glows(kit, () => { for (const [y, z, r] of [[4.4, 4.4, 2.7], [4.4, -4.4, 2.7], [0.6, 7.6, 1.8], [0.6, -7.6, 1.8]] as const) { if (hurt) kit.next().box(DARK, [10.4 - Math.abs(z) * 0.2, y, z], [1.6, 1.2, r * 1.7]); else { kit.next().ball([255, 214, 90], [9.6 - Math.abs(z) * 0.2, y, z], r); kit.ball(DARK, [11.6 - Math.abs(z) * 0.2, y, z], r * 0.46); } } });
    kit.next().box(shade(TEAL, 0.6), [9.4, 8, 0], [4, 2.4, 15]);
    for (const [x, h] of [[6, 7], [0, 10], [-6, 9], [-10, 6]] as const) kit.next().spike([232, 128, 74], [x, 8 - Math.abs(x) * 0.3, 0], [x - 5, 11 + h, 0], 4, 0.5);
    for (const s of BOTH) kit.next().ball(shade(TEAL, 0.8), [-1, -1, s * 11], [3, 4, 2]);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    // A singlet with one strap, and a belt that was won.
    vest(b, b.accent, 14, 18, 0, 0.6); kit.next().sheet(b.accent, [[0.58, 16.4], [0.86, 14.8], [1.02, 6]].map(([y, x]) => [3, 11].map((z): V => on([x!, trunk * y!, z]))));
    kit.next().limb(RUBBER, on([0, 0, 0]), on([0, 6, 0]), 15, 15, 0.84); glows(kit, () => { kit.next().limb(GOLD, on([12, 3, 0]), on([14.6, 3, 0]), 7, 6.4); kit.next().ball(RAY, on([15, 3, 0]), 2.6); });
    for (const [y, z] of [[0.84, -8], [0.72, -11], [0.5, -13]] as const) kit.next().ball(shade(TEAL, 0.7), on([13 - Math.abs(z) * 0.2, trunk * y, z]), [2, 2.8, 2.8]);
  },
  over(b, arms) {
    const { kit, on, trunk, pose } = b;
    // The other two, under the first.
    for (const s of BOTH) {
      const from = on([1, trunk * 0.56, s * 16]);
      const to = at<V>({ windup: [14, trunk * 0.3, 30], strike: [27, trunk * 0.5, 20], cast: [14, trunk * 0.8, 36], hurt: [6, trunk * 0.2, 32], down: [2, trunk * 0.2, 32], step1: [s > 0 ? 18 : 2, 2, 27], step2: [s > 0 ? 2 : 18, 2, 27] }, pose, [12, 4, 28]);
      const [elbow, end] = joint(from, on([to[0], to[1], to[2] * s]), 15.6, 15.6, [-0.6, -0.8, s * 0.8]);
      kit.next().ball(TEAL, from, 7.4); kit.next().bone(TEAL, from, elbow, 6.8, 5.8); kit.next().bone(shade(TEAL, 0.95), elbow, end, 5.8, 5); kit.next().limb([84, 78, 98], between(elbow, end, 0.5), between(elbow, end, 0.9), 6, 6); kit.next().ball(TEAL, end, 6.8);
    }
    for (const { elbow, end } of arms) kit.next().limb([84, 78, 98], between(elbow, end, 0.4), between(elbow, end, 0.8), 6.4, 6.4);
  },
};
const CLIFF: Rgb = [140, 124, 120];
const stackedStones: Monster = {
  skin: CLIFF, leg: 25, trunk: 40, arm: 19, limb: 9, shoulders: 24, waist: 18, stoop: 0.16, head: 0.76, feet: 'plates', legs: [116, 104, 104], fists: [116, 104, 104], armsWide: 1.06,
  face(kit, hurt, open) {
    rock(kit, CLIFF, [0, 1, 0], 11, 0.1); kit.next().box(CLIFF, [3, 8, 0], [21, 7, 25]); kit.next().box(shade(CLIFF, 0.86), [4, open ? -13 : -10, 0], [19, 9, 21]);
    glows(kit, () => { for (const s of BOTH) { if (hurt) kit.next().box(DARK, [11.6, 1.6, s * 5.4], [2, 1.6, 6]); else kit.next().ball(HOT, [11.4, 1.6, s * 5.4], [2.4, 2.8, 3.2]); } if (open) kit.next().box(HOT, [11, -6.6, 0], [4, 3, 13]); });
    crystal(kit, [128, 214, 232], [-4, 11, 5], [-3, 14, 5], 4); crystal(kit, [128, 214, 232], [-6, 11, -4], [-7, 11, -6], 3.4);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    for (const [x, y, z, r] of [[7, 0.76, 9, 11.4], [8, 0.72, -10, 11], [-9, 0.8, 5, 12], [-9, 0.74, -9, 11], [8, 0.36, 3, 11], [1, 0.3, -12, 9.4], [-4, 0.32, 11, 10]] as const) rock(kit, shade(CLIFF, 0.86 + ((x + z + 40) % 5) * 0.07), on([x, trunk * y, z]), r, x * 0.07 + y);
    glows(kit, () => { kit.next().rod(HOT, [on([20, trunk * 0.86, 0]), on([19.4, trunk * 0.62, -2]), on([19.6, trunk * 0.5, 4]), on([18, trunk * 0.24, 0])], 1.6); });
    // Somebody planted a flag on it.
    const p = on([-8, trunk * 1.02, 8]); kit.next().limb(STEEL, p, add(p, [-3, 30, 2]), 1.2, 1); kit.next().sheet(b.accent, [[add(p, [-3, 30, 2]), add(p, [-11, 29, 3]), add(p, [-19, 30, 1])], [add(p, [-2.2, 19, 2]), add(p, [-10, 18, 3]), add(p, [-18, 19, 1])]]);
  },
  over({ kit }, arms) { arms.forEach(({ from, elbow, end }, i) => { const s = i ? -1 : 1; rock(kit, shade(CLIFF, 1.1), add(from, [0, 3, s * 3]), 11.4, 0.4 * s); rock(kit, shade(CLIFF, 0.9), between(from, elbow, 0.8), 8, 0.9); rock(kit, CLIFF, between(elbow, end, 0.6), 9, 0.2 * s); rock(kit, shade(CLIFF, 1.16), add(end, [2, 0, 0]), 10.4, 0.6); }); },
};
const [PLATE, UNDER]: [Rgb, Rgb] = [[204, 212, 224], [58, 76, 124]];
const broadPlates: Monster = {
  skin: PLATE, leg: 34, trunk: 30, arm: 14.5, limb: 6, shoulders: 16, waist: 10, stoop: 0.05, head: 0.98, weapon: 'laserSword', feet: 'plates', legs: UNDER, arms: UNDER, fists: RUBBER,
  face(kit, hurt, _open) {
    // A helmet as broad as it is high, with two short fins and one long window of light.
    kit.next().ball(PLATE, [0, 1, 0], [13, 12.6, 13]); kit.next().limb(RUBBER, [2, -12, 0], [2, -8, 0], 9.4, 10.4); kit.next().box(UNDER, [6, -7, 0], [15, 6, 17]);
    kit.next().box(UNDER, [-1, 13, 0], [20, 3.4, 5]);
    lit(kit, () => kit.next().ball(hurt ? [124, 92, 60] : [255, 190, 88], [4.6, 2, 0], [9.8, 2.8, 11.6]));
    for (const s of BOTH) { kit.next().limb(UNDER, [-1, 1, s * 12], [-1, 1, s * 15], 4.6, 4); kit.next().spike(PLATE, [-4, 5, s * 13], [-15, 21, s * 17], 3.6, 0.5); }
  },
  dress(b) {
    const { kit, on, trunk } = b;
    kit.next().ball(PLATE, on([3.4, trunk * 0.68, 0]), [11, trunk * 0.3, 15]); kit.next().limb(UNDER, on([0, 0, 0]), on([0, trunk * 0.26, 0]), 10.6, 10.6, 0.86);
    lit(kit, () => { kit.next().ball([255, 190, 88], on([13.6, trunk * 0.7, 0]), [2.4, 3.6, 3.6]); for (const s of BOTH) kit.next().box([255, 190, 88], on([12.6, trunk * 0.62, s * 8]), [2, 1.8, 6], [s * 0.4, 0, 0]); });
    kit.next().sheet(b.accent, [[0.36, 11], [0.1, 11.4], [-0.26, 11]].map(([y, x]) => [-4, 0, 4].map((z): V => on([x!, trunk * y!, z]))));
    for (const s of BOTH) { kit.next().bone(RUBBER, on([-11, trunk * 0.3, s * 6]), on([-12, trunk * 0.9, s * 6]), 5.4, 5); lit(kit, () => kit.next().spike(RAY, on([-11, trunk * 0.24, s * 6]), on([-13, -trunk * 0.16, s * 6.4]), 3.2)); }
  },
  over({ kit, accent }, arms) {
    arms.forEach(({ from, elbow, end }, i) => {
      const s = i ? -1 : 1;
      // Plates in two layers, as a roof has them.
      for (const [k, w] of [16, 13].entries()) kit.next().box(k ? shade(PLATE, 0.86) : PLATE, add(from, [0, 6 - k * 6, s * (5 + k * 3)]), [w + 5, 5, w], [s * -0.4, 0, 0]);
      kit.next().box(accent, add(from, [0, 9.4, s * 5]), [20, 1.8, 4], [s * -0.4, 0, 0]); kit.next().ball(PLATE, elbow, 6.2); kit.next().bone(PLATE, between(elbow, end, 0.3), between(elbow, end, 0.86), 6.8, 6.4);
    });
  },
};

export const SPACE = {
  'jar-rat': jarRat, 'rust-wings': wild(batOf([108, 96, 122], [206, 112, 78])), 'two-tailed': twoTailed, 'shard-legs': shardLegs, 'pitted-tusker': pittedTusker, 'toothed-bloom': toothedBloom, 'boulder-back': boulderBack,
  'broad-plates': made('paint', upright(broadPlates)), 'bowl-bones': upright(bowlBones), thawed: upright(thawed), 'wall-socket': upright(wallSocket), 'ticket-holder': ticketHolder, 'hole-inside': holeInside,
  'loose-screw': upright(looseScrew), 'head-mirror': upright(headMirror), 'four-fists': upright(fourFists), 'bell-drifter': made('slime', bellDrifter), 'stacked-stones': made('stone', upright(stackedStones)), 'lost-and-found': made('slime', lostAndFound), 'three-horns': threeHorns,
  'night-drake': made('scale', nightDrake), 'jelly-crown': made('slime', jellyCrown),
} satisfies Record<string, Build>;
export type SpaceName = keyof typeof SPACE;
