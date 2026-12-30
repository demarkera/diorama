/** The beasts, the dead and the tall tales of the Wild West. Each has the name of what it looks like. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { DARK, GOLD, shade, STEEL } from '../people.js';
import { BEAST_SHAPES, beastEyes, beastTeeth, brush, buildBeast, cord, dog, grazer, loft, ratOf, type BeastShape } from './beast.js';
import { calm, hoop, lit, made, oozes, placed, round, upright, type Build } from './city.js';
import { BOTH, buildHead, eyesOf, wideHat } from './head.js';
import { add, bend, between, joint, type Kit, type V } from './kit.js';
import { fangs, maw, MONSTERS, vest, type Body, type Monster } from './monster.js';
import { at, type Stance } from './person.js';
import { batOf, roars, shut, snakeOf, spiderOf, spirit, type Wild } from './wild.js';

const IRON: Rgb = [104, 106, 116];
const FELT: Rgb = [112, 80, 52];
const FIRE: Rgb = [255, 146, 50];
/** A wild one, that holds nothing. */
export const wild = (build: Wild): Build => (kit, stance, accent) => build(kit, stance, accent);
export const glows = (kit: Kit, build: () => void) => kit.kept(build);
export const beast = (shape: BeastShape | ((accent: Rgb) => BeastShape), as: (s: Stance) => Stance = (s) => s): Build => (kit, stance, accent) => buildBeast(kit, typeof shape === 'function' ? shape(accent) : shape, as(stance));
/** A lock of fur from its root to its end: round and pointed, where a flat spike was a board. */
export const tuft = (kit: Kit, c: Rgb, root: V, tip: V, r: number) => {
  // Out from the body first, then down: it curves.
  const [x, y, z] = between(root, tip, 0.5);
  const bend: V = [x + (tip[0] - root[0]) * 0.2, y + (root[1] - tip[1]) * 0.1, z + (tip[2] - root[2]) * 0.2];
  kit.as('fur', () => loft(kit, c, [[root, r * 0.85, r], [bend, r * 0.68, r * 0.8], [tip, r * 0.08, r * 0.1]], 7));
};
/** Puffs, each larger than the last. */
const smoke = (kit: Kit, from: V, c: Rgb, n = 4) => glows(kit, () => { for (let k = 0; k < n; k++) kit.next().ball(shade(c, 1 - k * 0.05), add(from, [-k * k * 1.5 - k * 2, 5 + k * 6.4, (k % 2 ? 1.4 : -1.4) * k * 0.6]), 3.4 + k * 1.5); });

// ---------- on four legs ----------

const SAND: Rgb = [204, 164, 108];
const sandRat: BeastShape = {
  ...ratOf([224, 178, 146]), fur: SAND, long: 34, rump: 21,
  coat(kit, _f, top, thick) { for (const s of BOTH) kit.next().rod([104, 72, 50], [0, 0.2, 0.4, 0.6, 0.8, 1].map((q) => add(top(q), [0, -2.4, s * thick(q) * 0.36])), 1.7); kit.next().ball([240, 224, 192], add(top(0.86), [6, -19, 0]), [13, 8, 9]); },
  tail: brush(3, 13, [92, 66, 44]),
};
const COYOTE: Rgb = [190, 152, 104];
const leanDog: BeastShape = {
  fur: COYOTE, long: 45, back: 62, rump: 11.6, chest: 14.6, legs: 3.6, paw: [226, 220, 206], neck: [20, 17], thick: 7.8, tail: brush(5.2, 29, [66, 54, 48]),
  head: dog(21, 20, shade(COYOTE, 0.5), [255, 214, 80]),
  coat(kit, f, top, thick) { kit.next(); for (const q of [0.12, 0.34, 0.56, 0.78, 0.98]) kit.ball([124, 98, 74], add(top(q), [0, -3, 0]), [9, 4.6, thick(q) * 0.62]); kit.next().ball([236, 218, 184], add(top(1), [7, -18, 0]), [7, 11, 7.4]); },
};
const LONGHORN: Rgb = [156, 88, 54];
const CREAM: Rgb = [240, 226, 200];
const longhorn: BeastShape = {
  fur: LONGHORN, long: 49, back: 68, rump: 20, chest: 23, legs: 5, paw: 'hooves', neck: [27, 2], thick: 13, hangs: 27, tail: cord(1.8, 32, undefined, [70, 44, 32]),
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [0, 0, 0], [11.6, 11, 10.4]);
    kit.limb(f, [2, -1, 0], [19, -8, 0], 9.4, 6.4);
    kit.next().ball(CREAM, [19, -8.4, 0], [5.6, 6, 6.8]);
    for (const s of BOTH) kit.ball(DARK, [23.6, -7, s * 3], 1.4);
    if (open) kit.next().ball([112, 24, 34], [16, -14, 0], [4.6, 2, 4]);
    kit.next().ball(CREAM, [9, 5, 0], [6, 5, 4]);
    for (const s of BOTH) {
      kit.next().pipe(CREAM, [[-2, 9, s * 6], [-2, 11, s * 20], [1, 13, s * 27]], 3.8, 2.6);
      kit.spike([84, 70, 62], [0.6, 12.6, s * 26], [6, 24, s * 32], 2.6);
      kit.next().spike(shade(f, 0.8), [-3, 4, s * 8], [-6, 0, s * 21], 3.8, 0.6);
    }
    beastEyes(kit, closed, [8, 3.4, 7.4], 2, [255, 140, 60], shade(f, 0.5));
  },
  // White over the back and down the sides, as spilled.
  coat(kit, _f, top, thick) { for (const [q, y, s, r] of [[0.1, 5, 1, 7], [0.42, 12, 1, 10], [0.8, 8, 1, 7], [0.2, 11, -1, 9], [0.62, 6, -1, 9], [0.5, 1, 0, 8]] as const) kit.next().ball(CREAM, add(top(q), [0, -y, s * thick(q) * 0.62]), [r, r * 0.8, r * 0.42 + (s ? 0 : 5)]); },
};
const GRIZZLY: Rgb = [138, 100, 66];
const humpedBear: BeastShape = {
  ...BEAST_SHAPES.bear, fur: GRIZZLY, back: 73, long: 45, legs: 8.4, chest: 26,
  // The hump is its shoulders: the back rises to it, and a mass of muscle goes from there down into the neck.
  form: [[1, 1, 1], [0.96, 1.02, 0.98], [0.98, 1.04, 1], [1.46, 1.06, 1.06], [1.06, 0.96, 0.94]],
  coat(kit, f, top, thick) {
    loft(kit, f, ([[0.5, 7, 0.3], [0.68, 8, 0.5], [0.84, 8.4, 0.58], [0.98, 8, 0.52], [1.14, 7, 0.36]] as const).map(([q, deep, wide]): [V, number, number] => [add(top(q), [0, 1.6 - deep, 0]), deep, thick(q) * wide]), 9);
  },
};
/** With the horns of a small deer. `old`: with a beard, and glasses to read with. */
const hornedHare = (fur: Rgb, old: boolean): BeastShape => ({
  fur, long: 27, back: old ? 47 : 43, rump: 18, chest: 12.6, legs: 3.6, paw: [236, 226, 204], neck: [13, 15], thick: 7.4, hangs: 20,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [0, 0, 0], [11, 10.4, 9.8]);
    kit.ball(shade(f, 1.25), [8, -3.6, 0], [6, 5, 6.6]);
    kit.next().ball([226, 140, 140], [13.6, -1.6, 0], [1.6, 1.6, 2]);
    kit.next();
    beastTeeth(kit, 12, open ? -5 : -6, 1.2, 4, 1.2);
    for (const s of BOTH) {
      const tip: V = [-13, 34, s * 8];
      kit.next().pipe(f, bend(5, [-3, 7, s * 4], [-6, 16, s * 6], [-10, 26, s * 8], tip), 3.6, 2);
      kit.next().pipe([226, 160, 150], bend(5, [-1.6, 9, s * 4.6], [-4, 17, s * 6.6], [-8, 25, s * 8.4], add(tip, [1, -4, 0.4 * s])), 2, 1);
      const horn: Rgb = old ? [230, 214, 178] : [182, 146, 98];
      kit.next().pipe(horn, [[2, 8, s * 3], [3, 16, s * 9], [7, 24, s * 12], [8, old ? 36 : 31, s * 11]], 1.9, 1);
      kit.spike(horn, [3.4, 16, s * 9], [12, 20, s * 9], 1.5);
      kit.spike(horn, [7, 24, s * 12], [4, 31, s * 18], 1.4);
      if (old) kit.spike(horn, [7.6, 29, s * 11.6], [15, 32, s * 10], 1.4);
    }
    beastEyes(kit, closed, [6.6, 2.4, 6.6], 2.4, old ? [150, 210, 240] : [120, 74, 40]);
    if (old) {
      kit.next().spike([240, 238, 230], [8, -8, 0], [11, -23, 0], 6);
      kit.next();
      for (const s of BOTH) { kit.rod(GOLD, Array.from({ length: 9 }, (_, n): V => { const t = (n / 8) * Math.PI * 2; return [10.4 + Math.cos(t) * 0.4, 2 + Math.cos(t) * 3.8, s * 7 + Math.sin(t) * 3.8]; }), 0.7); kit.rod(GOLD, [[10.4, 2, s * 3.4], [11.4, 2.6, 0]], 0.7); }
    }
  },
  tail(kit, _f, p) { kit.next().ball([244, 238, 226], add(p, [-2, 3, 0]), 5.4); },
  coat(kit, f, top, thick) { kit.next(); for (const q of [0.1, 0.4, 0.7, 0.95]) kit.ball(shade(f, 0.78), add(top(q), [0, -2.6, 0]), [7, 3.8, thick(q) * 0.56]); },
});
/** A bull of boiler plate, fire in the belly and a chimney on the back. */
const boilerBull = beast((accent) => ({
  fur: IRON, long: 46, back: 68, rump: 20, chest: 25, legs: 6.4, paw: 'hooves', neck: [27, -8], thick: 14, hangs: 26,
  head(kit, f, { shut: closed, open }) {
    kit.next().limb(f, [-8, 1, 0], [18, -7, 0], 13, 9);
    kit.next().limb(shade(f, 0.7), [18, -7, 0], [21, -8, 0], 9.4, 9);
    kit.next().ball(shade(f, 1.3), [2, 9, 0], [6, 3, 9]);
    for (const s of BOTH) {
      kit.next().pipe(STEEL, [[-1, 8, s * 9], [0, 11, s * 18], [5, 15, s * 24]], 4, 3);
      kit.spike([222, 228, 236], [4, 14.4, s * 23.6], [18, 24, s * 27], 3);
      lit(kit, () => { kit.next().ball(FIRE, [21, -6, s * 3.6], [1.2, 1.8, 1.8]); if (open) kit.next().spike([236, 236, 240], [21, -6, s * 3.6], [38, -9, s * 11], -3.4); });
      if (!closed) lit(kit, () => kit.next().ball(FIRE, [9, 4, s * 9], [3, 2.6, 2.6]));
      else kit.next().box(DARK, [9, 4, s * 10], [4, 1.2, 2]);
    }
    hoop(kit, GOLD, [22.4, -12, 0], 4, 1, 'x', 10);
  },
  tail: cord(2, 30, shade(IRON, 0.8), [70, 72, 80]),
  coat(kit, f, top, thick) {
    // Rings with rivets round the boiler, and between two of them the fire.
    for (const q of [0.02, 0.5, 0.98]) { const [x, y] = [top(q)[0], top(q)[1] - thick(q)]; kit.next().rod(q === 0.5 ? accent : shade(f, 0.7), Array.from({ length: 17 }, (_, n): V => { const t = (n / 16) * Math.PI * 2; return [x, y + Math.cos(t) * thick(q) * 1.02, Math.sin(t) * thick(q) * 0.83]; }), 2.4); kit.next(); for (let n = 0; n < 10; n++) { const t = (n / 10) * Math.PI * 2; kit.ball(GOLD, [x, y + Math.cos(t) * thick(q) * 1.1, Math.sin(t) * thick(q) * 0.91], 1.3); } }
    const door = add(top(0.26), [0, -thick(0.26) * 0.9, 0]);
    lit(kit, () => { for (const s of BOTH) for (const n of [-1, 0, 1]) kit.next().box(FIRE, add(door, [n * 3.6, 0, s * thick(0.26) * 0.8]), [2, 8, 2]); });
    const pipe = top(0.72);
    kit.next().limb(shade(f, 0.6), add(pipe, [0, -4, 0]), add(pipe, [-1, 15, 0]), 4.4, 4.4);
    kit.next().limb(shade(f, 0.8), add(pipe, [-1, 15, 0]), add(pipe, [-1.2, 21, 0]), 5, 7.4);
    smoke(kit, add(pipe, [-1, 20, 0]), [206, 204, 208], 3);
  },
}), (s) => (s === 'use' ? 'cast' : s));
/** Pale as mist, and nobody's face under the hat of its rider. */
const [MIST, SHROUD]: [Rgb, Rgb] = [[132, 160, 172], [58, 62, 84]];
const cloakedRider = beast((accent) => ({
  fur: MIST, long: 41, back: 58, rump: 13, chest: 13.6, legs: 3.4, paw: 'hooves', neck: [23, 19], thick: 7.2, tail: brush(4, 28, [206, 232, 236]),
  head: grazer({ mane: [210, 234, 238] }, (kit) => { for (const s of BOTH) lit(kit, () => kit.next().ball([130, 255, 220], [7, 2.2, s * 6.4], 2)); }),
  coat(kit, _f, top) {
    const seat = top(0.5);
    kit.next().sheet(accent, [[-13, 0], [-6, 1.6], [6, 1.6], [13, 0]].map(([z, y]) => [-9, 0, 9].map((x): V => add(seat, [x, y! - Math.abs(z!) * 0.7, z!]))));
    for (const s of BOTH) { kit.next().bone(SHROUD, add(seat, [0, 3, s * 6]), add(seat, [9, -9, s * 13]), 3.6, 3); kit.next().bone(shade(SHROUD, 0.7), add(seat, [9, -9, s * 13]), add(seat, [6, -25, s * 13]), 3, 2.6); }
    // The cloak: wide below, and it blows behind.
    kit.next().sheet(SHROUD, [0, 0.4, 0.75, 1].map((q) => Array.from({ length: 15 }, (_, n): V => { const t = 0.7 + (n / 14) * (Math.PI * 2 - 1.4); const r = 5 + q * 11; return add(seat, [Math.cos(t) * r * 0.9 - q * q * 10, 27 - q * (n % 2 && q === 1 ? 30 : 36), Math.sin(t) * r]); })));
    kit.next().limb(SHROUD, add(seat, [0, 2, 0]), add(seat, [1, 26, 0]), 6.4, 8);
    for (const s of BOTH) { const hand = add(seat, [18, 15, s * 5]); kit.next().bone(shade(SHROUD, 1.16), add(seat, [0, 24, s * 8]), add(seat, [6, 13, s * 11]), 3.4, 3); kit.next().bone(shade(SHROUD, 1.16), add(seat, [6, 13, s * 11]), hand, 3, 2.6); kit.next().ball([214, 226, 220], hand, 2.8); kit.next().rod([70, 60, 58], [hand, add(top(1), [22, 14, s * 4])], 0.8); }
    kit.within(new THREE.Matrix4().makeTranslation(...add(seat, [3, 37, 0])).multiply(new THREE.Matrix4().makeScale(0.78, 0.78, 0.78)), () => {
      kit.next().ball(shade(SHROUD, 0.5), [0, 0, 0], [9.6, 11, 9.4]);
      kit.next().limb(accent, [0.6, -12, 0], [1, -5, 0], 9.6, 9.8);
      lit(kit, () => { for (const s of BOTH) kit.next().ball([130, 255, 220], [9.4, 1, s * 3.8], [1.4, 1.8, 2.2]); });
      wideHat(kit, shade(SHROUD, 0.8), [170, 214, 214]);
    });
  },
}));

// ---------- in the air ----------

/** Bald, with a ruff, and its beak open: it sings. */
const baldBird: Build = (kit, stance, accent) => {
  const [feather, skin, bone]: [Rgb, Rgb, Rgb] = [[74, 58, 58], [212, 112, 98], [236, 214, 168]];
  const down = stance === 'down';
  const up = down ? -0.1 : at({ idle: 0.5, step1: 1, step2: -0.6, windup: 1.1, strike: 0.7, cast: 0.8, hurt: -0.5, dodge: 0.9, kneel: -0.3, use: 0.3 }, stance);
  placed(kit, stance, { up: 40, low: 12, over: 1.5 }, () => {
    for (const s of BOTH) {
      const from: V = [2, 12, s * 9];
      const span = down ? 0.42 : 1;
      const elbow = add(from, [-2, 4 + up * 16, s * 25 * span]);
      const tip = add(from, [-9, up * 28, s * 60 * span]);
      const along = (q: number) => (q < 0.42 ? between(from, elbow, q / 0.42) : between(elbow, tip, (q - 0.42) / 0.58));
      for (let n = 0; n < 12; n++) {
        const q = n / 11;
        const long = 22 + Math.sin(q * 2.5) * 9;
        kit.next().spike(n % 2 ? feather : shade(feather, 0.7), along(q), add(along(q), [-long * 0.86, -6 - (1 - q) * 5, s * (2 + q * 15)]), 5, 0.4);
      }
      for (let n = 0; n < 7; n++) kit.next().spike(shade(feather, 1.3), along(n / 7), add(along(n / 7), [-12, -3, s * (2 + n)]), 4, 0.5);
      kit.next().pipe(shade(feather, 1.2), [from, elbow, tip], 4.2, 1.8);
      const foot: V = stance === 'strike' ? [24, -14 + s * 3, s * 7] : [-3, -23, s * 7];
      const [knee, end] = joint([-6, -5, s * 5], foot, 12, 13, [1, 0, 0]);
      kit.next().bone(shade(feather, 0.9), [-6, -5, s * 5], knee, 5.4, 3);
      kit.next().bone(bone, knee, end, 1.9, 1.5);
      glows(kit, () => { for (const [x, z] of [[1, -0.7], [1.2, 0], [1, 0.7], [-0.8, 0]] as const) kit.spike([60, 48, 44], end, add(end, [(stance === 'strike' ? 9 : 6) * x, stance === 'strike' ? 1 : -3.6, z * 6]), 1.5); });
    }
    for (const z of [-7, -3.4, 0, 3.4, 7]) kit.next().spike(shade(feather, 0.76), [-15, 0, z * 0.6], [-37, -7, z * 1.7], 4.6, 0.4);
    kit.next().ball(feather, [-3, 2, 0], [18, 13, 12.4]);
    kit.next().ball(shade(feather, 1.4), [6, 0, 0], [10, 10.6, 9.6]);
    for (let k = 0; k < 12; k++) { const t = (k / 12) * Math.PI * 2; kit.next().ball(k % 2 ? [244, 236, 220] : [226, 214, 194], [13, 13 + Math.cos(t) * 5, Math.sin(t) * 8], 4); }
    const neck = bend(5, [13, 13, 0], [24, 15, 0], [18, 26, 0], [26, 31, 0]);
    kit.next().pipe(skin, neck, 4.4, 4);
    const sings = roars(stance);
    kit.within(new THREE.Matrix4().makeTranslation(29, 33, 0).multiply(new THREE.Matrix4().makeRotationZ(sings ? 0.3 : 0)), () => {
      kit.next().ball(skin, [0, 0, 0], [8.6, 8, 7.4]);
      kit.next().limb(bone, [5, 0, 0], [15, -1, 0], 4.4, 3);
      kit.spike(bone, [14, -0.6, 0], [18, -8, 0], 3);
      if (sings) kit.next().ball([112, 24, 34], [9, -4.4, 0], [5, 2.6, 3]);
      kit.next().limb(shade(bone, 0.84), [4, -3.4, 0], [13, sings ? -10 : -4.4, 0], 3, 1.6);
      kit.next().ball(accent, [-1, 7.4, 0], [4.4, 3, 2]);
      eyesOf(kit, shut(stance), 5.4, 2.4, 4.4, [255, 236, 170], [40, 30, 34], shade(skin, 0.6));
    });
    if (stance === 'cast') glows(kit, () => { for (const [x, y, z] of [[50, 30, -8], [58, 42, 6], [45, 48, 12]] as const) { kit.next().ball([255, 226, 120], [x, y, z], [3, 2.2, 2.6]); kit.rod([255, 226, 120], [[x, y, z + 2.2], [x, y + 9, z + 2.2], [x - 1, y + 7, z + 6]], 0.8); } });
  });
};

/** From behind the footlights: feathers on the head, a frill at the neck. */
const featheredGhost = spirit([170, 158, 208], false, {
  neck(kit, on) { for (let n = 0; n < 12; n++) { const t = (n / 12) * Math.PI * 2; kit.next().ball(n % 2 ? [236, 226, 250] : [206, 192, 236], on([Math.cos(t) * 7, 4 + Math.cos(t) * -1.6, Math.sin(t) * 10]), 3.6); } kit.next().limb([92, 54, 112], on([1.4, 7, 0]), on([1.8, 9, 0]), 5, 5); kit.next().ball([250, 214, 120], on([6.6, 7.6, 0]), 1.6); },
  head(kit) {
    kit.next().limb([92, 54, 112], [-1, 7, 0], [-1, 10, 0], 11.4, 11);
    // Five plumes in a fan, their ends curled over.
    for (const n of [-2, 2, -1, 1, 0]) {
      const c: Rgb = n % 2 ? [242, 170, 206] : [250, 232, 252];
      const spine = [0, 0.3, 0.6, 0.85, 1].map((q): V => { const h = 9 + q * (24 - Math.abs(n) * 2.4); return [3 - Math.abs(n) * 1.4 - q * q * 8, h - Math.max(0, q - 0.7) * 12, n * (2.6 + q * 7.4)]; });
      kit.next().pipe(c, spine, 2.2, 4.4);
      kit.ball(c, add(spine.at(-1)!, [-1.6, -2.4, 0]), [4, 4, 4.4]);
    }
    kit.next().ball([250, 214, 120], [9.6, 9, 0], [1.8, 3, 3]);
    kit.next().ball([190, 70, 130], [10.4, -7.4, 0], [1.4, 1.8, 3]);
  },
});

// ---------- on two legs ----------

/** Only bones, but the hat stayed on. */
const hatBones: Monster = {
  ...MONSTERS.skeleton, weapon: 'saber',
  face(kit, hurt) { buildHead(kit, calm('#e8dfc8', { head: 'skull' }), hurt); if (!hurt) glows(kit, () => { for (const s of BOTH) kit.ball([255, 176, 70], [10.8, 0.4, s * 4.1], 1.5); }); wideHat(kit, FELT, [70, 48, 36]); },
  dress(b) {
    const { kit, on, trunk } = b;
    // A waistcoat that hangs open on the ribs.
    kit.next().sheet([118, 72, 46], [0.98, 0.6, 0.12].map((y) => Array.from({ length: 13 }, (_, n): V => { const t = 0.7 + (n / 12) * (Math.PI * 2 - 1.4); return on([Math.cos(t) * 11, trunk * y, Math.sin(t) * 13.4]); })));
    kit.next().limb(b.accent, on([-1, trunk * 0.96, 0]), on([0, trunk * 1.12, 0]), 9.4, 6, 0.9);
    kit.next().spike(b.accent, on([7, trunk * 1.04, 0]), on([9.6, trunk * 0.72, 0]), 5.4);
    belted(b, 9.4);
  },
};
export function belted({ kit, on }: Body, r: number) { kit.next().limb([84, 54, 36], on([0, -1, 0]), on([0, 3.4, 0]), r, r, 0.86); kit.next().box(GOLD, on([r * 0.88, 1.2, 0]), [1.8, 5, 5.6]); }
const PALLID: Rgb = [168, 160, 148];
/** Grey with the dust of the shaft, and the lamp still burns. */
const lampMiner: Monster = {
  skin: PALLID, leg: 32, trunk: 30, arm: 14, limb: 5.4, shoulders: 14, waist: 11, stoop: 0.26, head: 1, feet: 'boots', legs: [78, 82, 104], sleeves: [150, 74, 60],
  face(kit, hurt, open) {
    kit.next().ball(PALLID, [0, 0, 0], [10.8, 12.2, 10.4]);
    kit.ball(PALLID, [3.6, -7, 0], [7.4, 5.6, 7]);
    kit.next().ball([86, 78, 72], [4.4, -9.6, 0], [7.4, 6, 8.4]);
    kit.spike([86, 78, 72], [7, -10, 0], [9, -23, 0], 6.4);
    maw(kit, 10.6, -7.6, 4, open);
    glows(kit, () => { for (const s of BOTH) { kit.next().ball(shade(PALLID, 0.4), [8.6, 1.4, s * 4.4], [2.6, 3.4, 3.4]); if (hurt) kit.box(DARK, [11.2, 1.4, s * 4.4], [0.8, 1.2, 4.4]); else kit.ball([244, 240, 200], [10, 1.4, s * 4.3], 2); } });
    kit.next().ball([196, 160, 70], [-0.8, 5.6, 0], [12.4, 9.6, 12]);
    kit.next().limb([176, 140, 58], [0, 4.4, 0], [0, 6.2, 0], 14.6, 13.6);
    kit.next().limb(STEEL, [9.4, 9.4, 0], [14.4, 10, 0], 3.6, 4.4);
    lit(kit, () => { kit.next().ball([255, 226, 130], [14.8, 10, 0], [1.4, 3.6, 3.6]); });
  },
  dress(b) {
    const { kit, on, trunk } = b;
    vest(b, [150, 74, 60], 11, 14, 0, 0.94);
    vest(b, [78, 82, 104], 11.6, 13, -0.08, 0.5);
    for (const s of BOTH) kit.next().rod([78, 82, 104], [on([10, trunk * 0.46, s * 6]), on([10, trunk * 0.9, s * 7]), on([0, trunk * 1.02, s * 8]), on([-10, trunk * 0.86, s * 7]), on([-9, trunk * 0.46, s * 6])], 1.8);
    belted(b, 12.2);
    // Earth that never came off.
    for (const [y, z] of [[0.7, 8], [0.24, -7], [0.62, -4]] as const) kit.next().ball([112, 92, 70], on([9, trunk * y, z]), [3, 4, 4.4]);
    kit.next().rod(b.accent, [on([9.6, trunk * 0.96, -7]), on([11, trunk * 0.84, 0]), on([9.6, trunk * 0.96, 7])], 1.9);
  },
};
const DUST: Rgb = [206, 172, 120];
/** The skull of a cow on what is left of somebody, and the wind that carries them. */
const sandGhoul: Monster = {
  ...MONSTERS['fanged-skull'], skin: [190, 156, 112], head: 0.96,
  face(kit, hurt, open) {
    const bone: Rgb = [236, 226, 202];
    kit.next().ball(bone, [0, 3, 0], [10, 9.6, 9.4]);
    kit.limb(bone, [4, 0, 0], [18, -10, 0], 7.4, 4.4);
    kit.next().limb(shade(bone, 0.84), [3, -8, 0], [15, open ? -19 : -14, 0], 5, 3);
    fangs(kit, 14, -11, true, [-2.4, 2.4], 3.4);
    for (const s of BOTH) {
      kit.next().ball([48, 34, 32], [6.4, 2.4, s * 5.4], [4, 3.8, 3]);
      if (!hurt) glows(kit, () => kit.next().ball([255, 190, 70], [9.4, 2.4, s * 5.4], 1.8));
      kit.next().ball([48, 34, 32], [19, -8.6, s * 2], [2, 1.8, 1.2]);
      kit.next().pipe(shade(bone, 0.8), [[-1, 8, s * 6], [-1, 11, s * 14], [3, 20, s * 19]], 3, 1.2);
    }
  },
  dress(b) {
    MONSTERS['fanged-skull'].dress(b);
    const { kit, on, trunk } = b;
    kit.next().sheet(b.accent, [[1.04, 7], [0.86, 12], [0.6, 14]].map(([y, r]) => Array.from({ length: 13 }, (_, n): V => { const t = 1.1 + (n / 12) * (Math.PI * 2 - 2.2); return on([Math.cos(t) * r! * 0.8, trunk * y! - (n % 2 && r === 14 ? 5 : 0), Math.sin(t) * r!]); })));
  },
  over({ kit, pose }) {
    if (pose === 'down') return void kit.next().ball(DUST, [8, 3, 10], [18, 4, 14]);
    const spin = at({ step1: 0.7, step2: 1.4, windup: 2, strike: 2.8, cast: 3.4 }, pose);
    // A small whirlwind where the legs are: narrow at the ground, and its bands turn.
    const ring = (q: number) => Array.from({ length: 19 }, (_, n): V => { const t = (n / 18) * Math.PI * 2; const r = (5 + q * 11.4) * (1 + 0.1 * Math.sin(t * 3 + spin * 2 + q * 7)); return [Math.cos(t) * r + Math.sin(q * 5 + spin) * 2.4, 0.6 + q * 32 + Math.sin(t + spin + q * 4) * (1 + q * 2), Math.sin(t) * r]; });
    for (let k = 0; k < 6; k++) kit.next().sheet(shade(DUST, k % 2 ? 1.08 : 0.82), [ring(k / 6), ring((k + 1) / 6)]);
    for (let n = 0; n < 9; n++) { const t = n * 2.4 + spin; kit.next().ball([176, 140, 92], [Math.cos(t) * (15 + n * 1.4), 5 + n * 4, Math.sin(t) * (15 + n * 1.4)], 1.6); }
  },
};
const plaidGiant: Monster = {
  skin: [226, 176, 138], leg: 27, trunk: 37, arm: 16, limb: 8, shoulders: 22, waist: 18, stoop: 0.08, head: 0.76, weapon: 'treeTrunk', feet: 'boots', legs: [72, 84, 118], sleeves: [186, 52, 46],
  face(kit, hurt) {
    buildHead(kit, calm('#e2b08a', { beard: 'long', hairColor: '#7a4422' }), hurt);
    kit.next().ball([112, 60, 30], [4, -8.6, 0], [9.4, 7.4, 11]);
    kit.next().ball([54, 78, 62], [-0.8, 6, 0], [12, 9.4, 11.8]);
    kit.next().limb([72, 100, 80], [-0.4, 4, 0], [-0.4, 8, 0], 12.8, 12.6);
    kit.next().ball([226, 220, 200], [-1, 16, 0], 3.6);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    const [red, deep]: [Rgb, Rgb] = [[186, 52, 46], [92, 34, 40]];
    /** On the shirt, `t` round from the front and `y` up. */
    const cloth = (t: number, y: number, out = 0): V => on([Math.cos(t) * (18.4 + out), trunk * y, Math.sin(t) * (21 + out)]);
    const ring = (y: number, out = 0) => Array.from({ length: 21 }, (_, n) => cloth((n / 20) * Math.PI * 2, y, out));
    kit.next().sheet(red, [ring(-0.02), ring(0.3), ring(0.6), ring(0.84), Array.from({ length: 21 }, (_, n): V => { const t = (n / 20) * Math.PI * 2; return on([Math.cos(t) * 11, trunk * 0.99, Math.sin(t) * 14]); })]);
    // Squares: bands round, and bands up.
    for (const y of [0.18, 0.48, 0.78]) kit.next().sheet(deep, [ring(y, 0.5), ring(y + 0.09, 0.5)]);
    for (let n = 0; n < 9; n++) { const t = 0.35 + (n / 9) * Math.PI * 2; kit.next().sheet(deep, [0.02, 0.82].map((y) => [cloth(t - 0.08, y, 0.6), cloth(t + 0.08, y, 0.6)])); }
    for (const s of BOTH) kit.next().rod(b.accent, [cloth(s * 0.55, 0.04, 1.4), cloth(s * 0.55, 0.5, 1.4), cloth(s * 0.6, 0.86, 0.6), on([0, trunk * 1.03, s * 11]), cloth(s * 2.6, 0.84, 0.6), cloth(s * 2.6, 0.06, 1.4)], 1.9);
    belted(b, 19.4);
  },
};
const CACTUS: Rgb = [92, 146, 76];
const thorn = (kit: Kit, from: V, to: V) => glows(kit, () => kit.next().spike([244, 236, 200], from, to, 1));
const floweredCactus: Monster = {
  skin: CACTUS, leg: 19, trunk: 46, arm: 16, limb: 7.4, shoulders: 15.4, waist: 15, stoop: 0.02, head: 0.86, fists: shade(CACTUS, 1.12),
  face(kit, hurt, open) {
    // Its head is the top of it.
    kit.next().limb(CACTUS, [-1, -22, 0], [-1, 6, 0], 17.4, 16.4);
    kit.ball(CACTUS, [-1, 6, 0], [16.4, 13, 16.4]);
    for (let n = 0; n < 9; n++) { const t = 0.35 + (n / 9) * Math.PI * 2; kit.next().rod(shade(CACTUS, 0.68), [[-1 + Math.cos(t) * 17.6, -20, Math.sin(t) * 17.6], [-1 + Math.cos(t) * 16.8, 5, Math.sin(t) * 16.8], [-1 + Math.cos(t) * 11, 15, Math.sin(t) * 11]], 1); }
    kit.next().ball([44, 52, 34], [15, -7.4, 0], [2.6, open ? 5 : 2.4, 6]);
    eyesOf(kit, hurt, 15, 3, 5.6, [252, 240, 180], [40, 30, 34], shade(CACTUS, 0.45));
    const petal: Rgb = [232, 82, 134];
    round(6, (c, s) => kit.next().ball(petal, [-2 + c * 5.4, 21, s * 5.4], [4.4, 2.4, 4.4]));
    kit.next().ball([250, 206, 84], [-2, 22.4, 0], 3.4);
    for (const [x, y, z] of [[13, 12, 6], [13, 12, -6], [2, 14, 13], [2, 14, -13], [-13, 8, 8], [-13, 8, -8]] as const) thorn(kit, [x * 0.9, y * 0.8, z * 0.9], [x * 1.4, y * 1.3, z * 1.4]);
  },
  dress({ kit, on, trunk, accent }) {
    kit.next().limb(CACTUS, on([0, -8, 0]), on([0, trunk * 0.96, 0]), 14, 15.4);
    for (let n = 0; n < 9; n++) {
      const t = 0.35 + (n / 9) * Math.PI * 2;
      const [c, s] = [Math.cos(t), Math.sin(t)];
      kit.next().rod(shade(CACTUS, 0.68), [on([c * 14.2, -7, s * 14.2]), on([c * 15.4, trunk * 0.94, s * 15.4])], 1);
      for (const y of [0.1, 0.42, 0.74]) thorn(kit, on([c * 14.4, trunk * y + (n % 2) * 5, s * 14.4]), on([c * 21.4, trunk * y + (n % 2) * 5 + 2, s * 21.4]));
    }
    // Somebody's kerchief: it was here first.
    kit.next().limb(accent, on([0.4, trunk * 0.8, 0]), on([0.4, trunk * 0.92, 0]), 16.6, 16.4);
    kit.next().spike(accent, on([16, trunk * 0.86, 0]), on([18, trunk * 0.58, 0]), 7, 1.2);
  },
  over({ kit }, arms) { arms.forEach(({ from, elbow, end }, i) => { const s = i ? -1 : 1; for (const [p, o] of [[between(from, elbow, 0.6), [0, 9, s * 7]], [between(elbow, end, 0.4), [6, 9, s * 6]], [between(elbow, end, 0.75), [2, -9, s * 8]], [end, [13, 3, s * 5]], [end, [8, 12, s * 2]]] as [V, V][]) thorn(kit, p, add(p, add([0, 0, 0], o, 1.2))); }); },
};
const TAR: Rgb = [58, 50, 60];
const tarWitch = oozes(TAR, [96, 60, 108], [[255, 190, 70], [122, 108, 124], [214, 204, 190]], (kit) => {
  const felt: Rgb = [88, 70, 100];
  kit.next().limb(shade(felt, 0.8), [-0.6, 7, 0], [-0.6, 9, 0], 20, 19);
  kit.next().limb(felt, [-0.6, 9, 0], [-3, 23, 0], 11.4, 6.6);
  kit.limb(felt, [-3, 23, 0], [-13, 30, 0], 6.6, 3);
  kit.spike(felt, [-12.6, 29.6, 0], [-23, 25, 0], 3);
  kit.next().limb([206, 160, 74], [-0.6, 9.4, 0], [-1, 12.4, 0], 11.9, 11.2);
  for (const z of [-13, 3, 12]) kit.next().pipe(TAR, [[2, 7, z], [2.6, 0, z], [2.4, -5, z]], 2.2, 1.4);
});

// ---------- on wheels ----------

/** It comes without a rail, and without a driver. */
const lampEngine: Build = (kit, stance, accent) => {
  const ghost: Rgb = [120, 255, 176];
  const turn = at({ step1: 0.5, step2: 1, windup: -0.4, strike: 1.5 }, stance);
  // A little smaller than it is written: its cowcatcher and its smoke touch the edges of the photo.
  kit.within(new THREE.Matrix4().makeScale(0.97, 0.97, 0.97), () => placed(kit, stance, { low: 22, lean: 0.07, over: 1.3 }, () => {
    for (const s of BOTH) {
      for (const [x, r] of [[-31, 11], [-12, 11], [8, 7.4], [24, 7.4]] as const) {
        kit.next().limb([54, 54, 62], [x, r, s * 17], [x, r, s * 20.4], r, r); kit.next().limb([150, 44, 40], [x, r, s * 20.4], [x, r, s * 21.4], r * 0.8, r * 0.8);
        kit.next();
        for (const o of [0, 1, 2]) { const t = turn + (o * Math.PI) / 3; kit.limb(shade(IRON, 1.3), [x - Math.cos(t) * r * 0.8, r - Math.sin(t) * r * 0.8, s * 21.8], [x + Math.cos(t) * r * 0.8, r + Math.sin(t) * r * 0.8, s * 21.8], 0.9, 0.9); }
      }
      kit.as('metal', () => kit.next().limb(STEEL, [-31, 11 + Math.sin(turn) * 5, s * 23.4], [10, 11 + Math.sin(turn) * 5, s * 23.4], 1.6, 1.6));
    }
    kit.next().box(shade(IRON, 0.7), [-4, 17, 0], [72, 6, 30]);
    kit.next().limb(IRON, [-18, 34, 0], [28, 34, 0], 15, 15);
    for (const x of [-14, 0, 14]) kit.as('metal', () => hoop(kit, GOLD, [x, 34, 0], 15.2, 1.4, 'x', 18));
    // The cab, and in its window what drives.
    kit.next().box(accent, [-32, 40, 0], [20, 40, 34]);
    kit.next().box(shade(IRON, 0.6), [-32, 62, 0], [27, 4, 40]);
    lit(kit, () => { for (const s of BOTH) kit.next().box(ghost, [-32, 48, s * 17.2], [10, 11, 1.4]); });
    kit.next().limb(shade(IRON, 0.7), [18, 47, 0], [18, 62, 0], 4.6, 4.6);
    kit.next().limb(shade(IRON, 0.8), [18, 62, 0], [18, 74, 0], 5, 10.4);
    kit.next().limb([40, 38, 44], [18, 74, 0], [18, 75, 0], 9, 9);
    kit.as('metal', () => kit.next().ball(GOLD, [0, 50, 0], [5, 6, 5]));
    if (stance !== 'down') smoke(kit, [17, 74, 0], [150, 176, 164], roars(stance) ? 5 : 4);
    // Its face: two lamps, and a grate that opens.
    kit.next().limb(shade(IRON, 1.25), [28, 34, 0], [31, 34, 0], 15.6, 14.4);
    for (const s of BOTH) {
      kit.as('metal', () => kit.next().limb(GOLD, [29, 42, s * 7.4], [34, 42, s * 7.4], 5.6, 6.2));
      if (shut(stance)) kit.next().limb([70, 74, 80], [34, 42, s * 7.4], [34.6, 42, s * 7.4], 5, 5);
      else lit(kit, () => { kit.next().ball([255, 240, 170], [34, 42, s * 7.4], [2, 5, 5]); kit.next().ball(DARK, [35.6, 41.4, s * 6.8], [0.9, 2, 2]); });
      kit.next().box(shade(IRON, 0.5), [35, 48.6, s * 7.4], [3, 2.6, 13], [s * -0.34, 0, 0]);
    }
    const open = roars(stance) ? 8 : 4;
    lit(kit, () => { kit.next().ball(ghost, [31, 28.6, 0], [2.4, open, 10]); });
    kit.next();
    for (const z of [-7, -3.5, 0, 3.5, 7]) kit.limb([44, 42, 50], [33.4, 28.6 - open, z], [33.4, 28.6 + open, z], 1, 1);
    // The cowcatcher.
    for (const z of [-17, -11, -5.4, 0, 5.4, 11, 17]) kit.next().limb([170, 54, 46], [31, 18, z * 0.86], [52 - Math.abs(z) * 0.86, 3, z], 1.9, 1.7);
    kit.next().rod([170, 54, 46], [[37, 3, 17.6], [53, 3, 0], [37, 3, -17.6]], 2);
    kit.next().limb([170, 54, 46], [31, 18, -15.6], [31, 18, 15.6], 2.4, 2.4);
  }));
};

export const WEST = {
  'sand-rat': beast(sandRat), 'dust-bat': wild(batOf([150, 122, 98], [104, 74, 62])), 'lean-dog': beast(leanDog), 'hairy-spider': wild(spiderOf([112, 72, 44], [226, 142, 62], true)), longhorn: beast(longhorn),
  rattler: wild(snakeOf([184, 146, 94], [238, 220, 172], 'rattle')), 'humped-bear': beast(humpedBear), 'horned-hare': beast(hornedHare([178, 140, 98], false)), 'old-hare': beast(hornedHare([172, 166, 160], true)),
  'boiler-bull': made('metal', boilerBull), 'cloaked-rider': cloakedRider, 'bald-bird': baldBird, 'feathered-ghost': wild(featheredGhost),
  'hat-bones': upright(hatBones), 'lamp-miner': upright(lampMiner), 'sand-ghoul': upright(sandGhoul), 'plaid-giant': upright(plaidGiant), 'flowered-cactus': upright(floweredCactus), 'tar-witch': upright(tarWitch), 'lamp-engine': made('paint', lampEngine),
} satisfies Record<string, Build>;
export type WestName = keyof typeof WEST;
