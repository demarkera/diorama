/** Who walks an old city at night, and what lives under it (Crit and Run's Nightmare). Each has the name of what it looks like. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { DARK, GOLD, shade, STEEL } from '../people.js';
import { BEAST_SHAPES, brush, dog, grazer, ratOf } from './beast.js';
import { hoop, lit, made, oozes, placed, round, upright, type Build } from './city.js';
import { BOTH, eyesOf } from './head.js';
import { add, bend, between, joint, type Kit, type V } from './kit.js';
import { fangs, gown, maw, vest, type Body, type Monster } from './monster.js';
import { at } from './person.js';
import { barnacle, weed } from './seaWear.js';
import { beast, belted, glows, tuft } from './west.js';
import { roars, shut, spiderOf, spirit } from './wild.js';

const [TOOTH, MOUTH, WHITE]: [Rgb, Rgb, Rgb] = [[248, 243, 226], [104, 24, 38], [240, 238, 232]];
const [FOG, FLAME]: [Rgb, Rgb] = [[206, 216, 228], [255, 232, 140]];
const [SEA, BELLY]: [Rgb, Rgb] = [[72, 128, 122], [196, 212, 172]];
const VOID: Rgb = [26, 20, 34];
/** What eats grass drinks with its head down, on all fours. */
const grazing = (b: Build): Build => (kit, stance, accent, weapon, held) => b(kit, stance === 'use' ? 'kneel' : stance, accent, weapon, held);
/** Hair in locks, all of it hanging down. */
const locks = (kit: Kit, c: Rgb, middle: V, r: number, long: number, n: number, from = 0) => round(n, (a, b, k) => { const p = add(middle, [a * r * 0.86, (k % 3) * 1.6, b * r]); tuft(kit.next(), shade(c, [0.78, 1, 1.24][k % 3]!), p, add(p, [a * long * 0.32, -long, b * long * 0.32]), long * 0.29); }, from);
/** A wisp near the floor. */
const wisp = (kit: Kit, p: V, r: number) => { kit.next().ball(FOG, p, [r * 1.7, r * 0.5, r]); kit.next().ball(shade(FOG, 1.3), add(p, [r * 0.7, r * 0.3, r * 0.5]), [r, r * 0.4, r * 0.7]); };
/** Round the trunk, open before: so high, so wide, in rags or not. */
const lapOf = (b: Body, open: number) => (y: number, r: number, rag = 0): V[] => Array.from({ length: 17 }, (_, n): V => { const t = open + (n / 16) * (Math.PI * 2 - open * 2); return b.on([Math.cos(t) * r * 0.82, b.trunk * y - (n % 2 ? rag : 0), Math.sin(t) * r]); });

// ---------- what is only an animal ----------

const cheese: Rgb = [250, 206, 84];
const pantryRat = beast((accent) => ({
  ...ratOf([214, 156, 150]), fur: [104, 98, 106],
  coat(kit, _f, top) {
    // Up from the pantry, with what it came for.
    const p = add(top(0.42), [0, 3, 0]);
    kit.next().plate(cheese, [[-12, 0], [12, 0], [12, 12]], p, [0, 1, 0], [1, 0, 0], 13); for (const [x, y, s] of [[6, 5, 1], [0, 2.4, -1], [8, 9, -1]] as const) kit.next().ball(shade(cheese, 0.72), add(p, [x, y, s * 6.4]), [2, 2, 1]);
    kit.next().rod(accent, Array.from({ length: 11 }, (_, n): V => { const t = (n / 10) * Math.PI * 2; return add(top(0.42), [0, -13 + Math.cos(t) * 17, Math.sin(t) * 14]); }), 1.5);
  },
}));

const INK: Rgb = [48, 48, 62];
/** Black from beak to tail, and it looks at you as if it knows. */
const blackBird: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  const up = down ? -0.1 : at({ idle: 0.55, step1: 1, step2: -0.6, windup: 1.1, strike: 0.7, cast: 0.8, hurt: -0.5, dodge: 0.9, kneel: -0.3, use: 0.3 }, stance, 0.55);
  placed(kit, stance, { up: 44, low: 19, over: 1.5 }, () => {
    for (const s of BOTH) {
      const from: V = [2, 8, s * 9]; const span = down ? 0.42 : 1;
      const [elbow, tip] = [add(from, [2, 4 + up * 15, s * 24 * span]), add(from, [-9, up * 30, s * 58 * span])];
      const along = (q: number) => (q < 0.42 ? between(from, elbow, q / 0.42) : between(elbow, tip, (q - 0.42) / 0.58));
      for (let n = 0; n < 13; n++) { const q = n / 12; const long = 25 + Math.sin(q * 2.4) * 10; kit.next().spike(shade(INK, n % 2 ? 1.12 : 0.82), along(q), add(along(q), [-long, -4 - (1 - q) * 6, s * (1 + q * 15)]), 5.2, 0.34); }
      for (let n = 0; n < 7; n++) kit.next().spike([82, 84, 116], along(n / 7), add(along(n / 7), [-12, -3, s * (2 + n)]), 4.4, 0.5);
      kit.next().pipe(shade(INK, 1.16), [from, elbow, tip], 4, 1.4);
      const foot: V = stance === 'strike' ? [24, -14 + s * 3, s * 7] : [-1, -15, s * 5]; const [knee, end] = joint([-2, -4, s * 4], foot, 8, 8, [1, 0, 0]);
      kit.next().bone([72, 66, 70], [-2, -4, s * 4], knee, 2.4, 1.6); kit.next().bone([72, 66, 70], knee, end, 1.5, 1.3);
      glows(kit, () => { for (const [x, z] of [[1, -0.7], [1.2, 0], [1, 0.7], [-0.8, 0]] as const) kit.spike([110, 104, 108], end, add(end, [6 * x, -3, z * 5]), 1.4); });
    }
    for (const z of [-8, -4, 0, 4, 8]) kit.next().spike(shade(INK, z % 8 ? 0.84 : 1.1), [-13, 1, z * 0.5], [-38 + Math.abs(z), -4, z * 1.6], 5, 0.4);
    kit.next().ball(INK, [0, 3, 0], [18, 11.4, 11]); for (const z of [-6, 0, 6]) kit.next().spike([82, 84, 116], [13, 7, z], [6, -7, z * 1.2], 4, 0.6);
    kit.within(new THREE.Matrix4().makeTranslation(17, 14, 0).multiply(new THREE.Matrix4().makeRotationZ(at({ strike: -0.4, windup: 0.3, cast: 0.5 }, stance))), () => {
      kit.next().ball(INK, [0, 0, 0], [10, 9.4, 8.8]);
      const open = roars(stance) ? 5 : 0;
      kit.next().spike([92, 92, 104], [6, 1.6, 0], [25, -1 + open * 0.4, 0], 4.4, 0.7); kit.next().spike([70, 70, 82], [6, -1.6, 0], [20, -3 - open, 0], 3, 0.7);
      for (const z of [-3, 0, 3]) kit.next().spike(shade(INK, 0.8), [-6, 5, z], [-15, 9 - Math.abs(z), z * 1.8], 3);
      glows(kit, () => { for (const s of BOTH) if (shut(stance)) kit.next().box(DARK, [5, 2.6, s * 7.4], [4, 1.2, 1.6]); else { kit.next().ball([240, 70, 70], [5, 2.6, s * 6.8], 2.5); kit.ball(WHITE, [6.4, 3.6, s * 8.4], 0.8); } });
      // A shining thing it did not buy, on a ribbon.
      kit.next().rod(accent, [[1, -7, 7], [4, -10, 0], [1, -7, -7]], 1.2); glows(kit, () => { kit.next().ball(GOLD, [6, -12, 0], [1.4, 3.4, 3.4]); kit.ball(WHITE, [7.4, -11.4, 0.8], 1); });
    });
  });
};

const MIST: Rgb = [112, 124, 150];
/** You hear it before you see it. Sometimes you see it before it is there. */
const streetHound: Build = (kit, stance, accent) => {
  beast({
    ...BEAST_SHAPES.wolf, fur: MIST, long: 50, legs: 4, chest: 17, rump: 12, head: dog(23, 11, shade(MIST, 0.46), [190, 250, 226]), tail: brush(4.6, 34, FOG),
    coat(k, _f, top, thick) {
      for (let n = 0; n < 9; n++) for (const z of [-0.4, 0, 0.4]) tuft(k.next(), shade(FOG, z ? 0.92 : 1.1), add(top(n / 8), [2, -3, z * thick(n / 8)]), add(top(n / 8), [-16 - (n % 3) * 3, 5 + (n % 2) * 3, z * thick(n / 8) * 1.9]), 4);
      k.next().rod(accent, Array.from({ length: 13 }, (_, n): V => { const t = (n / 12) * Math.PI * 2; return add(top(1), [7, -15 + Math.cos(t) * 17, Math.sin(t) * 13.4]); }), 2); k.next().ball(STEEL, add(top(1), [13, -31, 0]), 2.6);
    },
  })(kit, stance, accent);
  if (stance !== 'down') glows(kit, () => { for (const [x, z, r] of [[-30, 11, 9], [-12, -13, 8], [10, 12, 9], [27, -9, 7]] as const) wisp(kit, [x, 3, z], r); });
};

/** Down on its thread, with next week's dinner packed. */
const longThread: Build = (kit, stance, accent) => {
  spiderOf([62, 54, 66], [214, 196, 120])(kit, stance, accent);
  if (stance === 'down') return;
  const y = at({ idle: 32, step1: 33, step2: 31, windup: 38, strike: 30, cast: 38, hurt: 24, dodge: 26, kneel: 18, use: 28 }, stance, 32);
  const x = at({ windup: -9, strike: 12, hurt: -7, dodge: -10 }, stance);
  const pack: V = [x - 24, y + 25, 0];
  kit.next().bone(WHITE, add(pack, [-7, -2, 0]), add(pack, [10, 2, 0]), 8.4, 6);
  for (const q of [-8, -3, 2, 7]) kit.next().limb(shade(WHITE, 0.8), add(pack, [q, q * 0.24, 0]), add(pack, [q + 1.4, q * 0.24 + 0.2, 0]), 9.4 - Math.abs(q) * 0.26, 9.2 - Math.abs(q) * 0.26);
  // Whose hat that was, nobody knows.
  kit.next().limb(accent, add(pack, [13, 4, 0]), add(pack, [14.4, 4.3, 0]), 8, 8); kit.next().limb(accent, add(pack, [14.4, 4.3, 0]), add(pack, [23, 6, 0]), 5, 5.4);
  kit.next().rod(WHITE, [add(pack, [-12, 0, 0]), add(pack, [-17, 22, 2]), add(pack, [-16, 52, 0])], 0.8);
};

const COAL: Rgb = [58, 54, 62];
/** Nobody bought it, and nobody dares to sell it. */
const cellarGoat = grazing(beast((accent) => ({
  fur: COAL, long: 40, back: 62, rump: 14.6, chest: 16, legs: 4.2, paw: 'hooves', neck: [21, 20], thick: 8.4,
  head: grazer({ muzzle: [104, 96, 104] }, (kit) => {
    for (const s of BOTH) {
      const horn = bend(9, [-2, 7, s * 4], [-6, 27, s * 9], [-27, 27, s * 17], [-26, 6, s * 21]); kit.next().pipe([150, 136, 118], horn, 4, 1.1); horn.slice(1, 8).forEach((p, k) => kit.next().ball([112, 98, 86], p, 4 - k * 0.32));
      glows(kit, () => { kit.next().ball([250, 206, 70], [6.6, 2, s * 6.6], [2.4, 2.6, 1.8]); kit.box(DARK, [7.2, 2, s * 8], [3.4, 1, 1]); });
    }
    for (const z of [-2, 0, 2]) kit.next().spike(shade(COAL, 1.4), [13, -13, z], [10, -29 + Math.abs(z), z * 1.4], 2.6);
  }),
  tail(kit, f, p, _s, rise) { kit.next().spike(shade(f, 1.3), p, add(p, [-9, 8 + rise * 0.2, 0]), 4); },
  coat(kit, _f, top, thick) {
    for (let n = 0; n < 9; n++) for (const s of BOTH) { const q = n / 8; const p = add(top(q), [0, -thick(q) * 0.9, s * thick(q) * 0.72]); tuft(kit.next(), shade(COAL, n % 2 ? 0.78 : 1.24), p, add(p, [-3, -17 - (n % 3) * 4, s * 2]), 4.6); }
    const neck = add(top(1), [10, -8, 0]); kit.next().rod(accent, Array.from({ length: 11 }, (_, n): V => { const t = (n / 10) * Math.PI * 2; return add(neck, [Math.cos(t) * 4, Math.cos(t) * 11, Math.sin(t) * 11]); }), 1.7); glows(kit, () => { kit.next().limb([196, 150, 76], add(neck, [6, -13, 0]), add(neck, [6, -6, 0]), 5, 2.4); });
  },
})));

/** Out of the river, or the drain, or the bath. The rest of it is not here. */
const oneArm: Build = (kit, stance, accent) => {
  const [skin, cup]: [Rgb, Rgb] = [[118, 74, 122], [230, 176, 178]];
  const down = stance === 'down';
  // The water that came with it.
  const pool = (r: number, y: number, c: Rgb) => kit.next().sheet(c, [0, 0.6, 1].map((q) => Array.from({ length: 21 }, (_, n): V => { const t = (n / 20) * Math.PI * 2; const w = r * q * (1 + Math.sin(n * 1.7) * 0.1); return [Math.cos(t) * w - 4, y - q * 1.4, Math.sin(t) * w]; })));
  glows(kit, () => { pool(38, 2.4, [58, 96, 112]); pool(24, 3.4, [96, 146, 158]); });
  const sway = at({ step1: 8, step2: -8, dodge: -14 }, stance);
  const path: V[] = down ? bend(18, [-14, 10, 0], [-8, 26, 20], [26, 10, 32], [46, 5, -10])
    : stance === 'strike' ? bend(18, [-12, 10, 0], [-34, 92, 0], [34, 92, 0], [58, 14, 0])
      : stance === 'windup' ? bend(18, [-10, 10, 0], [-4, 72, 6], [-52, 76, 0], [-34, 116, 0])
        : stance === 'hurt' ? bend(18, [-10, 10, 0], [-18, 54, 12], [-44, 48, 0], [-40, 18, 14]) : bend(18, [-12, 10, 0], [-34, 46, sway], [34, 62, sway * 1.6], [6, at({ cast: 116, kneel: 72, use: 84 }, stance, 98), sway]);
  kit.next().pipe(skin, path, 15, 2.4);
  path.forEach((p, k) => {
    if (k < 1 || k > 17) return;
    const r = 15 - (12.6 * k) / 18; const way = add(path[k + 1]!, path[k - 1]!, -1); const long = Math.hypot(...way) || 1; const n: V = [way[1] / long, -way[0] / long, 0];
    for (const s of BOTH) { const c = add(add(p, n, r * 0.8), [0, 0, s * r * 0.42]); kit.next().ball(cup, c, r * 0.36); kit.ball(shade(cup, 0.62), add(c, n, r * 0.26), r * 0.18); }
    if (k % 2) kit.next().ball(shade(skin, 0.72), add(p, n, -r * 0.72), [r * 0.42, r * 0.42, r * 0.6]);
  });
  // Somebody's scarf went with it.
  const at4 = path[5]!; const r4 = 12.4; kit.next().limb(accent, add(at4, [0, -2.4, 0]), add(at4, [1, 3, 0]), r4, r4); kit.next().sheet(accent, [[0, 0], [-12, 3], [-23, 1]].map(([y, z]) => [-3, 3].map((q): V => add(at4, [8 + (y! / -6), y!, r4 * 0.8 + z! + q]))));
};

const RUST: Rgb = [184, 92, 42];
/** The zoo wants it back. It does not want to go. */
const redApe: Monster = {
  skin: RUST, leg: 20, trunk: 36, arm: 23, limb: 6.6, shoulders: 18, waist: 17, stoop: 0.24, head: 1.02, fists: [92, 66, 62], armsWide: 1.05,
  face(kit, hurt, open) {
    const pale: Rgb = [156, 112, 98];
    kit.ball(RUST, [-2, 2, 0], [12, 12.6, 11.4]);
    kit.next().limb([104, 76, 74], [3, -1, 0], [6.4, -1, 0], 14, 12.6); kit.next().ball(pale, [7.4, 2, 0], [4, 7, 7.4]); kit.next().ball(pale, [9, -6.4, 0], [6.4, 5.6, 7.4]);
    for (const s of BOTH) kit.ball(DARK, [14, -3, s * 1.6], 0.9);
    maw(kit, 14, -8, 5, open); if (open) fangs(kit, 15.4, -6, true, [-3.4, 3.4], 4, 1.4);
    eyesOf(kit, hurt, 10.2, 3, 3.8, [250, 236, 200], [48, 30, 26], [104, 60, 40]);
    locks(kit, RUST, [-3, 12, 0], 7, 13, 11, 0.2); for (const z of [-4, 0, 4]) tuft(kit.next(), shade(RUST, 1.2), [9, -11, z], [8, -24 + Math.abs(z), z * 1.3], 3.4);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    kit.next().ball(RUST, on([1, trunk * 0.42, 0]), [16.4, trunk * 0.56, 18.4]); kit.next().ball(shade(RUST, 1.3), on([12, trunk * 0.4, 0]), [6.4, trunk * 0.32, 11]);
    for (const [y, r] of [[0.94, 13], [0.64, 17], [0.3, 17]] as const) locks(kit, RUST, on([0, trunk * y, 0]), r, 15, 13, y * 5);
    // It broke the lock, not the collar.
    kit.next().rod(STEEL, Array.from({ length: 13 }, (_, n): V => { const t = (n / 12) * Math.PI * 2; return on([3 + Math.cos(t) * 11, trunk * 1.02 - Math.cos(t) * 4, Math.sin(t) * 12]); }), 2);
    for (let k = 0; k < 4; k++) kit.next().ball(shade(STEEL, k % 2 ? 0.7 : 1), on([15 + k * 0.6, trunk * 0.92 - k * 4.4, k % 2 ? 1 : -1]), 2.2);
    kit.next().box(b.accent, on([17.4, trunk * 0.4, -5]), [1.6, 7, 9]); kit.box(WHITE, on([18.4, trunk * 0.4, -5]), [1, 2, 6]);
  },
  over({ kit }, arms) {
    arms.forEach(({ from, elbow, end }) => { locks(kit, RUST, add(from, [0, 4, 0]), 7.4, 17, 8, 0.2); locks(kit, RUST, between(from, elbow, 0.8), 6.4, 18, 7, 0.5); locks(kit, RUST, between(elbow, end, 0.5), 6, 17, 7, 0.1); });
    const p = arms[1]!.end; for (const z of [-3, 0.4, 3.8]) kit.next().pipe(cheese, bend(6, add(p, [0, 3, z * 0.4]), add(p, [6, 4, z]), add(p, [12, -2, z * 1.6]), add(p, [11, -9, z * 2])), 2.6, 1.7);
  },
};

// ---------- who should not be up any more ----------

const MARBLE: Rgb = [242, 232, 222];
/** Nobody inside. It still knows how to bow. */
const hollowSteel: Monster = {
  skin: [150, 160, 176], leg: 34, trunk: 32, arm: 15.4, limb: 6, shoulders: 16, waist: 11, stoop: 0, head: 1.06, weapon: 'museumSword', feet: 'plates', legs: [134, 144, 160],
  face(kit, hurt) {
    const steel: Rgb = [166, 176, 190];
    kit.next().limb(steel, [-1, -9, 0], [-1, 6, 0], 12, 12.6); kit.next().ball(steel, [-1, 6, 0], [12.8, 10, 12.8]);
    // The visor is up. That is how they found out.
    kit.next().ball(VOID, [5, -1, 0], [8.6, 7.4, 9]); lit(kit, () => { if (!hurt) for (const s of BOTH) kit.next().ball([150, 220, 255], [11.4, 0.6, s * 4], [2, 1.7, 2.6]); });
    kit.next().sheet(shade(steel, 1.2), [[7, 9.4], [12.6, 14], [18, 12.4]].map(([x, y]) => [-1, -0.5, 0, 0.5, 1].map((z): V => [x! - Math.abs(z) * 6, y! + Math.abs(z), z * 12.6])));
    kit.next().limb(shade(steel, 0.8), [-1, -10, 0], [-1, -7, 0], 14.4, 12.6); for (const s of BOTH) kit.next().ball(GOLD, [1, 6, s * 12.6], 2.2);
  },
  dress(b) {
    const { kit, on, trunk } = b; const steel: Rgb = [166, 176, 190];
    kit.next().ball(steel, on([2.4, trunk * 0.66, 0]), [12.4, trunk * 0.36, 14.8]); kit.next().limb(shade(steel, 1.2), on([13.6, trunk * 0.42, 0]), on([14.6, trunk * 0.92, 0]), 1.3, 1.1);
    for (const [k, y] of [0.2, 0.1, 0].entries()) kit.next().limb(shade(steel, k % 2 ? 0.8 : 0.94), on([0, trunk * y - 4, 0]), on([0, trunk * y + 1, 0]), 13.4 + k * 0.8, 11.8, 0.84);
    kit.next().sheet(b.accent, [[0.9, 14.8], [0.4, 14.4], [0, 13.4], [-0.5, 13]].map(([y, x]) => [-4.4, 4.4].map((z): V => on([x!, trunk * y!, z])))); kit.next().ball(GOLD, on([15.4, trunk * 0.62, 0]), [1.2, 3.6, 3.6]);
  },
  over({ kit }, arms) { for (const { from, elbow, end } of arms) { kit.next().ball([176, 186, 200], add(from, [0, 2, 0]), [9, 7.4, 9]); kit.next().limb([134, 144, 160], add(from, [0, -5, 0]), add(from, [0, -2, 0]), 8.6, 9); kit.next().ball(VOID, between(from, elbow, 0.86), 5.4); kit.next().ball([176, 186, 200], elbow, 6.4); kit.next().limb([166, 176, 190], between(elbow, end, 0.3), between(elbow, end, 0.84), 5.4, 7); } },
};

/** Its eyes follow you, and then the rest does. */
const paintedFace: Monster = {
  skin: MARBLE, leg: 24, trunk: 22, arm: 11.6, limb: 3.8, shoulders: 9.6, waist: 7.6, stoop: 0, head: 1.24, weapon: 'bigScissors', feet: 'boots', boots: [46, 40, 52],
  face(kit, hurt, open) {
    const hair: Rgb = [226, 178, 92];
    kit.ball(MARBLE, [0, 0, 0], [10.6, 11.6, 10.8]); for (const s of BOTH) { kit.next().ball([236, 150, 150], [8.6, -3.4, s * 6], [2, 2.6, 2.8]); }
    glows(kit, () => { for (const s of BOTH) if (hurt) kit.next().box(DARK, [9.8, 1.4, s * 4.4], [1.6, 1.2, 5]); else { kit.next().ball([40, 70, 120], [9, 1.4, s * 4.4], [2, 3.6, 2.8]); kit.ball(WHITE, [10.8, 2.8, s * 4], 0.9); for (const q of [-1.6, 0, 1.6]) kit.rod(DARK, [[10, 4.6, s * 4.4 + q], [11.4, 6.4, s * 4.6 + q * 1.5]], 0.4); } });
    kit.next().ball([196, 48, 62], [10.2, -6.4, 0], [1.6, open ? 2.4 : 1.2, 2]);
    // A crack from the last time somebody dropped it.
    kit.next().rod(DARK, [[7.4, 10, -4], [9.4, 6, -7], [8.4, 3, -8.4], [9, -1, -8]], 0.6);
    kit.next().ball(hair, [-2.6, 3.4, 0], [10.6, 11, 11.8]); for (const s of BOTH) for (const [x, y] of [[3, -4], [2, -11], [0, -18]] as const) kit.next().ball(shade(hair, y % 2 ? 1.1 : 0.9), [x, y, s * 11.4], [4, 4.4, 3.6]);
    kit.next().ball(hair, [6, 9.4, 0], [4, 3.4, 8.6]);
  },
  dress(b) {
    gown(b, b.accent, 9, 9); vest(b, b.accent, 7.4, 8.8, 0, 0.96); const { kit, on, trunk, hips } = b;
    // Lace at the neck and the hem, a bow behind.
    round(9, (c, s) => kit.next().ball(WHITE, on([c * 7.4, trunk * 1, s * 8]), [2.6, 1.6, 2.6])); kit.next().sheet(WHITE, [[0.84, 8.6], [0.3, 8.8], [-0.2, 10.6]].map(([y, x]) => [-4, 4].map((z): V => on([x!, trunk * y!, z]))));
    for (const s of BOTH) kit.next().ball(shade(b.accent, 1.3), add(hips, [-10, 5, s * 5]), [3, 4.4, 5]); kit.next().ball(shade(b.accent, 0.8), add(hips, [-11, 5, 0]), 2.6);
  },
  over({ kit, accent }, arms) { for (const { from, elbow, end } of arms) { kit.next().ball(accent, add(from, [0, -1, 0]), [5.6, 5, 5.6]); for (const p of [elbow, add(end, add(end, elbow, -1), -0.24)]) kit.next().ball(shade(MARBLE, 0.72), p, 3.2); } },
};

const LINEN: Rgb = [218, 200, 158];
/** The museum had it on a loan, and it did not like the glass. */
const unwound: Monster = {
  skin: LINEN, leg: 32, trunk: 31, arm: 15.6, limb: 4.8, shoulders: 14, waist: 9.6, stoop: 0.12, head: 1, feet: 'claws',
  face(kit, hurt, open) {
    kit.ball(LINEN, [0, 0, 0], [10.6, 12.4, 10.4]); kit.ball(LINEN, [3, -6.6, 0], [7.4, 5.8, 7.4]);
    for (const [y, turn, c] of [[8, 0.2, 1.12], [4.4, -0.16, 0.84], [-4, 0.18, 0.9], [-8, -0.2, 1.1]] as const) { const r = Math.sqrt(1 - (y / 13.4) ** 2) * 10.9; kit.next().rod(shade(LINEN, c), Array.from({ length: 15 }, (_, n): V => { const t = (n / 14) * Math.PI * 2; return [Math.cos(t) * r + (y < 0 ? 1.4 : 0), y + Math.sin(t) * turn * 9, Math.sin(t) * r]; }), 1.7); }
    kit.next().ball(VOID, [7.4, 0.6, 0], [4, 2.6, 8.6]); glows(kit, () => { if (!hurt) for (const s of BOTH) kit.next().ball([120, 250, 190], [10.6, 0.8, s * 4.2], [1.4, 1.6, 2.4]); });
    if (open) kit.next().ball(VOID, [10, -7, 0], [2, 3.4, 3.4]);
    // Gold from the lid is still on it.
    kit.next().limb(GOLD, [-1, 9, 0], [-1, 11.6, 0], 10, 9.4); kit.next().pipe(GOLD, [[8.4, 10, 0], [13, 13, 0], [13, 17, 0]], 1.7, 1.4);
  },
  dress(b) {
    const { kit, on, trunk, hips, pose } = b;
    for (const [k, y] of [0.94, 0.78, 0.62, 0.46, 0.3, 0.14].entries()) kit.next().rod(shade(LINEN, k % 2 ? 0.84 : 1.1), Array.from({ length: 15 }, (_, n): V => { const t = (n / 14) * Math.PI * 2; const r = 10.6 + y * 4.4; return on([Math.cos(t) * r * 0.8, trunk * y + Math.sin(t) * (k % 2 ? 3 : -3), Math.sin(t) * r]); }), 2);
    // A collar for kings, in stones.
    for (const [r, c] of [[13.4, [58, 128, 176]], [10.6, GOLD], [8, b.accent]] as [number, Rgb][]) kit.next().sheet(c, [0, 1].map((q) => Array.from({ length: 15 }, (_, n): V => { const t = (n / 14) * Math.PI * 2; return on([Math.cos(t) * (r + q * 2.8) * 0.84 + 1, trunk * (1.06 - (r - 8) * 0.036) - q * 3, Math.sin(t) * (r + q * 2.8)]); })));
    if (pose !== 'down') for (const [z, long] of [[7, 22], [-8, 15]] as const) kit.next().sheet(LINEN, [0, 0.5, 1].map((q) => [0, 3.4].map((w): V => [hips[0] - 7 - q * 9, hips[1] + 2 - long * q, z + w + Math.sin(q * 5) * 3])));
  },
  over({ kit }, arms) { for (const { elbow, end } of arms) { for (const q of [0.2, 0.5, 0.8]) kit.next().limb(shade(LINEN, 0.84), between(elbow, end, q), between(elbow, end, q + 0.1), 5, 5); const tail = bend(7, end, add(end, [2, -9, 2]), add(end, [-6, -15, 5]), add(end, [-1, -24, 3])); kit.next().sheet(shade(LINEN, 1.1), tail.map((p) => [p, add(p, [1, 0, 3.4])])); } },
};

/** She waits at the altar. She has for a while. */
const longVeil: Build = (kit, stance, accent) => {
  const cloth: Rgb = [196, 208, 226];
  spirit(cloth, false, {
    neck(k, on) {
      for (const s of BOTH) k.next().ball(shade(cloth, 1.3), on([0, 2, s * 12]), [7, 6, 6]);
      k.next().rod(WHITE, Array.from({ length: 11 }, (_, n): V => { const t = -1.3 + (n / 10) * 2.6; return on([Math.cos(t) * 8.4, 3 - Math.cos(t) * 5, Math.sin(t) * 9]); }), 1.3);
    },
    head(k) {
      const sad = shut(stance);
      glows(k, () => { for (const s of BOTH) { k.next().ball([44, 52, 84], [9.6, 1.4, s * 4.2], [2, sad ? 1 : 2.8, 2.6]); k.next().pipe([120, 190, 250], [[11, -1, s * 4.4], [11.2, -6, s * 4.8], [9.4, -11, s * 5]], 1, 1.3); } k.next().ball([44, 52, 84], [10.4, -7, 0], [1.6, roars(stance) ? 4 : 1.6, 2.4]); });
      // The veil, and what is left of the flowers.
      k.next().sheet(WHITE, [[11, 9, 0.9], [4, 14, 0.7], [-14, 17, 0.6], [-38, 25, 0.7]].map(([y, r, open], row) => Array.from({ length: 17 }, (_, n): V => { const t = open! + (n / 16) * (Math.PI * 2 - open! * 2); return [Math.cos(t) * r! - row * 3.4, y! - (row === 3 && n % 2 ? 6 : 0), Math.sin(t) * r! * (1 + (n % 2 ? 0.05 : -0.05))]; })));
      round(9, (c, s, n) => { k.next().ball(n % 3 ? accent : shade(accent, 1.5), [c * 10.4 - 0.6, 10.6, s * 10.4], 2.9); });
    },
  })(kit, stance, accent);
  if (stance === 'down') return;
  // A bouquet that nobody caught.
  const p: V = at<V>({ strike: [38, 58, 2], windup: [2, 78, 14], cast: [16, 84, 12], hurt: [2, 46, 16], kneel: [20, 30, 6] }, stance, [21, 45, 5]);
  kit.next().limb([92, 132, 84], add(p, [0, -13, 0]), p, 1.7, 3.4); for (const [x, y, z, c] of [[0, 3, 0, accent], [3.6, 1, 4, WHITE], [3.4, 2, -4, shade(accent, 1.4)], [-3, 4, 3.6, shade(accent, 0.8)], [-2.6, 3, -4, WHITE]] as [number, number, number, Rgb][]) kit.next().ball(c, add(p, [x, y, z]), 3.5);
};

const PALE: Rgb = [214, 212, 196];
/** All of it is a scream; the rest is hair. */
const nightVoice: Build = (kit, stance, accent) => {
  const cloth: Rgb = [98, 124, 112];
  spirit(cloth, false, {
    neck(k, on) { k.next().sheet(accent, [[4, 8], [-6, 15], [-18, 17]].map(([y, r], row) => Array.from({ length: 17 }, (_, n): V => { const t = 0.3 + (n / 16) * (Math.PI * 2 - 0.6); return on([Math.cos(t) * r! * 0.84, y! - (row === 2 && n % 2 ? 8 : 0), Math.sin(t) * r!]); }))); k.next().ball([196, 206, 214], on([13, -2, 0]), [1.8, 3, 3]); },
    head(k) {
      const open = shut(stance) ? 0.5 : roars(stance) ? 1.4 : 0.8;
      k.next().ball(PALE, [1.4, 0, 0], [10, 12, 9.4]); k.next().ball(PALE, [3.4, -8 - open * 2, 0], [6.4, 5.6, 6.4]);
      glows(k, () => { k.next().ball([44, 20, 34], [8.8, -7 - open, 0], [3, 6.4 * open, 4.2]); for (const s of BOTH) { k.next().ball([38, 34, 48], [8.8, 2.4, s * 4], [2.4, 3.6, 3]); if (!shut(stance)) k.ball([255, 90, 90], [10.8, 2.4, s * 3.9], 1.3); } });
      const blown = roars(stance) ? 1 : 0.35;
      for (const [n, z] of [-12, -9, -6, -3, 0, 3, 6, 9, 12].entries()) k.next().pipe(n % 2 ? [232, 232, 226] : [186, 194, 192], bend(7, [-1, 11 - Math.abs(z) * 0.4, z * 0.6], [-13, 17 + blown * 9, z * 1.1], [-20, 2 + blown * 20, z * 1.8], [-31 - (n % 3) * 5, -22 + blown * 32 + (n % 4) * 4, z * 2.3]), 3.6, 0.8);
    },
  })(kit, stance, accent);
  if (!roars(stance)) return;
  const lean = at({ windup: -4, strike: 24, cast: 4 }, stance);
  glows(kit, () => { for (const [k, r] of [6, 11, 16, 21].entries()) kit.next().rod(k % 2 ? WHITE : [236, 150, 170], Array.from({ length: 10 }, (_, n): V => { const t = -1 + (n / 9) * 2; const zig = n % 2 ? 2 : -2; return [lean + 17 + k * 8 + Math.cos(t) * 5 + zig, 66 + Math.sin(t) * r, Math.sin(t) * r * 0.5]; }), 1.3); });
};

// ---------- up from the harbor ----------

/** Eyes to the sides, a mouth for two, and fins where ears go. */
const fishFace = (skin: Rgb, more?: (kit: Kit, hurt: boolean) => void) => (kit: Kit, hurt: boolean, open: boolean) => {
  kit.ball(skin, [0, 0, 0], [13, 12, 10.4]); kit.limb(skin, [2, -1, 0], [14, -3, 0], 11, 8, 0.96); kit.next().ball(BELLY, [5, -7, 0], [10.6, open ? 7 : 5, 9]);
  kit.next().ball(MOUTH, [15, open ? -5 : -4, 0], [4.4, open ? 6 : 1.8, 8]);
  glows(kit, () => { for (const z of [-6, -3.4, -1, 1.4, 4, 6.4]) { const x = 18.4 - z * z * 0.09; kit.next().spike(TOOTH, [x, open ? 1 : -2.4, z], [x + 0.4, open ? -4 : -6, z], 1.2); if (open) kit.next().spike(TOOTH, [x - 1, -10, z + 1], [x, -5.6, z + 1], 1.1); } });
  for (const s of BOTH) {
    kit.next().ball(shade(skin, 1.14), [5, 6, s * 8], [5.4, 5.4, 4]); glows(kit, () => { if (hurt) return kit.next().box(DARK, [7, 6, s * 11.4], [5, 1.4, 1.6]); kit.next().ball([250, 236, 130], [6.4, 6.4, s * 9.4], [4.2, 4.4, 3.2]); kit.ball(DARK, [8.4, 6.4, s * 11.4], [2, 2.2, 1.6]); });
    kit.next().sheet(shade(skin, 1.3), [[0, 1], [1, 0.8]].map(([q, h]) => [-1, -0.3, 0.4, 1].map((y): V => [-4 - q! * 9, y * 9 * h! + q! * 3, s * (9 + q! * 9)]))); for (const y of [-6, 0, 6]) kit.next().rod(shade(skin, 0.7), [[-4, y, s * 9.4], [-13, y * 0.8 + 3, s * 18.4]], 0.9);
    for (const x of [-2, -5]) kit.next().box(shade(skin, 0.55), [x, -5, s * 9.6], [1, 5.4, 1.6]);
  }
  kit.next().sheet(shade(skin, 0.72), [[8, 11], [1, 20], [-8, 17], [-13, 6]].map(([x, y]) => [[x!, y! * 0.5, 0] as V, [x! - 2, y!, 0] as V]));
  more?.(kit, hurt);
};
const scales = ({ kit, on, trunk }: Body, skin: Rgb, r: number, n = 5) => { for (const [k, y] of [0.84, 0.6, 0.36].entries()) for (let q = 0; q < n; q++) { const t = Math.PI * (0.62 + (q / (n - 1)) * 0.76) + (k % 2) * 0.16; kit.next().ball(shade(skin, 0.78), on([Math.cos(t) * r * 0.86, trunk * y, Math.sin(t) * r]), [3, 3.6, 4]); } };

/** It has just learned to stand, and it is proud of it. */
const littleFin: Monster = {
  skin: SEA, leg: 20, trunk: 24, arm: 13, limb: 3.8, shoulders: 10.4, waist: 10, stoop: 0.24, head: 1.16, claws: true, feet: 'claws', face: fishFace(SEA),
  dress(b) {
    const { kit, on, trunk, hips } = b; kit.next().ball(BELLY, on([5, trunk * 0.44, 0]), [6.6, trunk * 0.44, 8]); scales(b, SEA, 11);
    // A net for a shirt, and a cork that still floats.
    const lap = lapOf(b, 0); for (const y of [0.9, 0.6, 0.3]) kit.next().rod([186, 156, 108], lap(y, 11.8), 0.8); for (let k = 0; k < 8; k++) { const t = (k / 8) * Math.PI * 2; kit.next().rod([186, 156, 108], [0.94, 0.6, 0.26].map((y, i): V => on([Math.cos(t + i * 0.3) * 9.8, trunk * y, Math.sin(t + i * 0.3) * 11.8])), 0.8); }
    kit.next().ball(b.accent, on([11, trunk * 0.62, 5]), 3); kit.next().ball(b.accent, on([10.4, trunk * 0.3, -6]), 3); kit.next().sheet(shade(SEA, 0.7), [[0, 1], [-14, 1.6]].map(([x, w]) => [-1, 0, 1].map((y): V => add(hips, [x! - 6, 2 + y * 6 * w!, 0]))));
  },
};
/** He has read the tides, and it is time. */
const tideCaller: Monster = {
  skin: [112, 126, 154], leg: 26, trunk: 29, arm: 14, limb: 4, shoulders: 11.4, waist: 10.4, stoop: 0.2, head: 1.08, weapon: 'boatHook', feet: 'claws', sleeves: [60, 74, 108],
  face: fishFace([112, 126, 154], (kit, hurt) => {
    // A light on a stalk of its own, and a crown of coral.
    kit.next().pipe([92, 104, 130], bend(7, [2, 11, 0], [2, 30, 0], [20, 34, 0], [25, 20, 0]), 1.7, 1); glows(kit, () => { kit.next().ball(hurt ? [120, 150, 150] : [150, 255, 220], [25, 18, 0], 3.6); if (!hurt) kit.ball(WHITE, [27, 19, 0], 1.6); });
    round(7, (c, s, k) => { const [a, b]: [V, V] = [[c * 9 - 3, 8, s * 9], [c * 13 - 4, 18 + (k % 2) * 6, s * 13]]; kit.next().rod([236, 120, 104], [a, b], 1.7); kit.next().rod([236, 120, 104], [between(a, b, 0.5), add(b, [c * 5, -5, s * 5])], 1.2); });
  }),
  dress(b) {
    gown(b, [60, 74, 108], 10.4, 5); vest(b, [60, 74, 108], 10.4, 11.4, 0, 0.96); const { kit, on, trunk } = b;
    kit.next().sheet(b.accent, [[0.96, 10.4], [0.5, 11], [0, 11.4], [-0.5, 12.4]].map(([y, x]) => [-4.4, 4.4].map((z): V => on([x!, trunk * y!, z])))); for (const y of [0.74, 0.3, -0.14]) kit.next().ball([244, 232, 200], on([12.6, trunk * y, 0]), [1.2, 3, 3]);
    for (let k = 0; k < 9; k++) { const q = k / 4 - 1; kit.next().ball(k % 2 ? [244, 232, 200] : [236, 120, 104], on([11.4 - q * q * 3, trunk * (0.72 + q * q * 0.28), q * 10.4]), 2); } weed(kit, on([-8, trunk * 0.98, 6]), 26, 2); weed(kit, on([-8, trunk * 0.98, -6]), 21, -2);
  },
};
/** He pulled up the anchor. Nobody had the heart to tell him about the ship. */
const deepBrute: Monster = {
  skin: [84, 108, 92], leg: 30, trunk: 37, arm: 17, limb: 8, shoulders: 20, waist: 17, stoop: 0.14, head: 0.92, weapon: 'anchor', feet: 'claws', armsWide: 1.08, face: fishFace([84, 108, 92], (kit) => { for (const [x, y, z] of [[2, 11, 6], [-6, 9, -7]] as V[]) barnacle(kit, [x, y, z], [0, 1, 0], 2.8); }),
  dress(b) {
    const { kit, on, trunk } = b; kit.next().ball(BELLY, on([9, trunk * 0.42, 0]), [9.4, trunk * 0.44, 14]); scales(b, [84, 108, 92], 20.4, 6);
    for (const [x, y, z] of [[9, 0.92, 15], [4, 0.98, -17], [15, 0.7, -9], [-6, 0.96, 12]] as V[]) barnacle(kit, on([x, trunk * y, z]), [0.4, 0.8, z > 0 ? 0.4 : -0.4], 3.6);
    kit.next().rod(STEEL, [on([11, trunk * 0.98, -14]), on([18, trunk * 0.6, -3]), on([16, trunk * 0.2, 11])], 2.4); belted(b, 18); kit.next().sheet(b.accent, [[1, 16.4], [-9, 17], [-19, 15]].map(([y, x], k) => [-8, -3, 3, 8].map((z, n): V => on([x!, y! - (k === 2 && n % 2 ? 5 : 0), z]))));
    kit.next().sheet(shade([84, 108, 92], 0.66), [[0.98, 8], [0.7, 15], [0.4, 13], [0.12, 5]].map(([y, out]) => [on([-12, trunk * y!, 0]), on([-13 - out!, trunk * y! + 4, 0])]));
  },
  over({ kit }, arms) { for (const { from, elbow, end } of arms) { kit.next().ball(shade([84, 108, 92], 0.7), add(from, [0, 3, 0]), [9.4, 6.4, 9]); const p = between(elbow, end, 0.4); kit.next().sheet(shade([84, 108, 92], 1.3), [[p, add(p, [-10, 8, 0])], [between(elbow, end, 0.9), add(end, [-7, 1, 0])]]); } },
};

// ---------- made, not born ----------

const [GREEN, THREAD]: [Rgb, Rgb] = [[136, 160, 120], [52, 40, 46]];
/** Three of them, and they agree on most things. */
const sewnTogether: Monster = {
  skin: GREEN, leg: 32, trunk: 38, arm: 19.4, limb: 7.4, shoulders: 21.4, waist: 14.4, stoop: 0.08, head: 0.98, feet: 'boots', boots: [58, 48, 52], legs: [82, 74, 82], armsWide: 1.1, fists: [160, 150, 126],
  face(kit, hurt, open) {
    kit.ball(GREEN, [0, -1, 0], [10.6, 12, 10.6]); kit.box(GREEN, [0, 6, 0], [19, 13, 20]); kit.ball(GREEN, [4, -7.4, 0], [8.4, 6, 8.8]); kit.next().box(shade(GREEN, 0.8), [9, 5.6, 0], [4, 3, 18]);
    eyesOf(kit, hurt, 9.8, 1.6, 4.4, [252, 240, 160], [60, 44, 30], shade(GREEN, 0.5)); kit.next().ball(shade(GREEN, 0.9), [11.6, -2.4, 0], [2, 3, 2.4]); kit.next().box(MOUTH, [11.6, -8, 0], [1.6, open ? 4 : 1.4, 8]);
    kit.next().limb([44, 38, 44], [-1, 10, 0], [-1, 14, 0], 11.4, 11); for (const z of [-7, -3.4, 0, 3.4, 7]) kit.next().spike([44, 38, 44], [8, 13, z], [11, 7.4 - (Math.abs(z) % 2) * 2, z], 2);
    kit.next().rod(THREAD, [[10, 11, 3], [11, 7, 5], [10.4, 3, 9]], 0.7); for (const q of [0.2, 0.5, 0.8]) kit.next().rod(THREAD, [add(between([10, 11, 3], [10.4, 3, 9], q), [1, 1, -2]), add(between([10, 11, 3], [10.4, 3, 9], q), [1, -1, 2])], 0.6);
    for (const s of BOTH) { kit.next().limb(STEEL, [-1, -9, s * 8], [-1, -9, s * 15], 2.4, 2.4); kit.next().limb(shade(STEEL, 0.7), [-1, -9, s * 14], [-1, -9, s * 17], 3.8, 3.8); }
  },
  dress(b) {
    const { kit, on, trunk } = b; const lap = lapOf(b, 0.56);
    kit.next().rod(THREAD, [0.94, 0.7, 0.44, 0.2].map((y) => on([18.4 - Math.abs(y - 0.7) * 6, trunk * y, (y - 0.5) * 6])), 0.9); for (const y of [0.86, 0.72, 0.58, 0.44, 0.3]) kit.next().rod(THREAD, [on([18.6 - Math.abs(y - 0.7) * 6, trunk * y + 1.4, (y - 0.5) * 6 - 4]), on([18.6 - Math.abs(y - 0.7) * 6, trunk * y - 1.4, (y - 0.5) * 6 + 4])], 0.9);
    // The largest coat there was, and still too small.
    kit.next().sheet(b.accent, [lap(1.02, 16), lap(0.84, 22.6), lap(0.4, 19), lap(-0.1, 18.4, 3)]); for (const s of BOTH) kit.next().sheet(shade(b.accent, 1.2), [[on([14, trunk * 1, s * 9]), on([15, trunk * 0.94, s * 15])], [on([19, trunk * 0.56, s * 8.4]), on([18.4, trunk * 0.62, s * 12])]]); kit.next().box([196, 176, 120], on([16.6, trunk * 0.26, 11.6]), [2, 7, 7]); belted(b, 15.4);
  },
  over({ kit, accent }, arms) { arms.forEach(({ from, elbow, end }, i) => { kit.next().bone(accent, add(from, [0, 1, 0]), between(from, elbow, 0.86), 9.6, 8.6); const p = between(elbow, end, 0.3); kit.next().limb(THREAD, p, between(elbow, end, 0.36), 7, 7); kit.next().bone(i ? [160, 150, 126] : [178, 142, 116], between(elbow, end, 0.4), between(elbow, end, 0.9), 7, 6.4); }); },
};

const SLIME: Rgb = [104, 128, 72];
/** It came up through the sink, with all it found on the way. */
const drainCrawler = oozes(SLIME, [70, 92, 66], [[250, 240, 150], [166, 196, 110], [206, 220, 160]], (kit) => {
  // The grate is still on its head.
  kit.next().limb([92, 98, 110], [-0.6, 10, 0], [-0.6, 13, 0], 13, 13); for (const z of [-7, -2.4, 2.4, 7]) kit.next().box(VOID, [-0.6, 13.4, z], [Math.sqrt(169 - z * z) * 1.6, 0.8, 2]);
  kit.next().rod([236, 230, 210], [[-6, 4, 9], [-10, 0, 14]], 1.4); for (const q of [0.2, 0.5, 0.8]) kit.next().rod([236, 230, 210], [add([-6 - q * 4, 4 - q * 4, 9 + q * 5], [2, 3, 0]), add([-6 - q * 4, 4 - q * 4, 9 + q * 5], [-2, -3, 0])], 0.8);
});

const ASH: Rgb = [128, 124, 134];
/** Until ten o'clock he was in good company. */
const torn: Monster = {
  skin: ASH, leg: 34, trunk: 38, arm: 19.6, limb: 7, shoulders: 20.6, waist: 11.6, stoop: 0.3, head: 0.98, claws: true, feet: 'claws', legs: [70, 66, 82], armsWide: 1.1,
  face(kit, hurt, open) {
    dog(22, 19, shade(ASH, 0.46), [150, 214, 255])(kit, ASH, { hurt, shut: hurt, open });
    for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; tuft(kit.next(), shade(ASH, k % 2 ? 0.7 : 1.24), [-4, Math.cos(t) * 8, Math.sin(t) * 9], [-14, Math.cos(t) * 18 - 3, Math.sin(t) * 19], 5); }
    // The hat stayed on. Manners.
    kit.next().limb([46, 40, 50], [-4, 10, 2], [-4.4, 11.8, 2], 12, 12); kit.next().limb([46, 40, 50], [-4.4, 11.8, 2], [-7, 28, 3], 8, 8.6); kit.next().limb([170, 44, 58], [-4.6, 12, 2], [-5, 15, 2.2], 8.4, 8.4);
  },
  dress(b) {
    const { kit, on, trunk, hips, pose } = b; const lap = lapOf(b, 0.7);
    kit.next().ball(ASH, on([2, trunk * 0.74, 0]), [15, trunk * 0.34, 18.4]); for (let k = 0; k < 13; k++) { const t = -1.3 + (k / 12) * 2.6; const p = on([Math.cos(t) * 14, trunk * 0.94, Math.sin(t) * 15]); tuft(kit.next(), shade(ASH, k % 2 ? 1.4 : 1.16), p, add(p, [4, -15 - (k % 3) * 3, 0]), 4.2); }
    // An evening waistcoat, a watch on its chain, and a collar that gave up.
    kit.next().sheet(b.accent, [lap(0.8, 20.4), lap(0.46, 17), lap(0.12, 14.6, 5)]); kit.next().rod(GOLD, [on([12.6, trunk * 0.4, 9]), on([14.6, trunk * 0.24, 3]), on([12.8, trunk * 0.34, -8])], 0.9); kit.next().ball(GOLD, on([15.4, trunk * 0.22, 2]), [1.4, 3, 3]);
    kit.next().limb(WHITE, on([1, trunk * 0.98, 0]), on([2, trunk * 1.07, 0]), 10.4, 9.4); for (const s of BOTH) kit.next().spike([46, 40, 50], on([11, trunk * 0.98, 0]), on([12, trunk * 0.9 + s, s * 8]), 2.6, 0.6); belted(b, 12.6);
    if (pose !== 'down') for (const s of BOTH) for (const o of [-3, 2]) kit.next().spike([70, 66, 82], [hips[0] + o, hips[1] - 10, s * 8], [hips[0] + o + 2, hips[1] - 23, s * 10], 4.4);
  },
  over({ kit }, arms) { arms.forEach(({ from, elbow, end }) => { kit.next().bone(WHITE, add(from, [0, 1, 0]), between(from, elbow, 0.6), 10.4, 9.8); for (let k = 0; k < 6; k++) { const p = add(between(from, elbow, 0.6), [Math.cos(k) * 8, 0, Math.sin(k) * 8]); kit.next().spike(WHITE, p, add(p, [0, -9, 0]), 3.2); } locks(kit, ASH, between(elbow, end, 0.6), 6.8, 12, 7, 0.2); }); },
};

/** A coat, a hat, and gloves. There is nothing else to arrest. */
const coatOnly: Monster = {
  skin: VOID, leg: 34, trunk: 33, arm: 15.6, limb: 4.6, shoulders: 15, waist: 10, stoop: 0.05, head: 1, weapon: 'kitchenKnife', fists: WHITE, feet: 'boots', boots: [30, 26, 36], legs: [36, 30, 44],
  face(kit, hurt) {
    const felt: Rgb = [44, 38, 48];
    // Between the collar and the hat: the night, and two lights far off in it.
    kit.next().ball(VOID, [0, -1, 0], [8.6, 10.6, 8.6]); lit(kit, () => { if (!hurt) for (const s of BOTH) kit.next().ball([190, 150, 255], [8, 1, s * 3.8], [1.4, 1, 2.4]); });
    kit.next().limb(felt, [-0.4, 8, 0], [-0.4, 9.8, 0], 17, 17); kit.next().limb(felt, [-0.4, 9.8, 0], [-1.6, 34, 0], 10.4, 12); kit.next().limb([92, 40, 62], [-0.4, 10, 0], [-0.6, 14, 0], 11, 11.2);
  },
  dress(b) {
    const { kit, on, trunk, hips, pose } = b; const c = shade(b.accent, 0.5); const lap = lapOf(b, 0.34);
    kit.next().sheet(c, [lap(1.02, 11), lap(0.84, 16.6), lap(0.4, 13.4), lap(0, 13)]);
    // The skirts of the coat end in rags of dark, and stars show where it is torn.
    const low = pose === 'down' ? 12 : 7; const row = (q: number, r: number, rag = 0) => Array.from({ length: 21 }, (_, n): V => { const t = 0.34 + (n / 20) * (Math.PI * 2 - 0.68); return [hips[0] * (1 - q * 0.5) + Math.cos(t) * r - q * 4, hips[1] + 3 + (low - hips[1] - 3) * q + (n % 2 ? rag : 0), Math.sin(t) * r * 1.08]; });
    kit.next().sheet(c, [row(0, 12), row(0.4, 14.6), row(0.8, 18), row(1, 19.6, 9)]); kit.next().sheet([68, 44, 96], [row(0, 11), row(0.8, 16.6), row(0.96, 17.6, 8)]);
    lit(kit, () => { for (const [t, q] of [[1.2, 0.5], [2.1, 0.7], [2.9, 0.36], [4.2, 0.62], [5, 0.4], [0.9, 0.8]] as const) { const r = 14 + q * 5; kit.next().ball(WHITE, [Math.cos(t) * r - q * 4, hips[1] + 3 + (low - hips[1] - 3) * q, Math.sin(t) * r * 1.08], 1.1); } });
    // A short cape over the shoulders, the collar up, nothing in it.
    kit.next().sheet(shade(c, 1.24), [lap(1.03, 9.4), lap(0.9, 17.6), lap(0.56, 20, 2)]); kit.next().sheet(shade(c, 0.8), [[0.94, 9], [1.2, 11.4]].map(([y, r]) => Array.from({ length: 13 }, (_, n): V => { const t = 0.7 + (n / 12) * (Math.PI * 2 - 1.4); return on([Math.cos(t) * r!, trunk * y!, Math.sin(t) * r!]); })));
    for (const y of [0.66, 0.42, 0.18]) for (const s of BOTH) kit.next().ball(GOLD, on([13.4 - y * 0.6, trunk * y, s * 4]), 1.3);
  },
  over({ kit, accent }, arms) { const c = shade(accent, 0.5); for (const { from, elbow, end } of arms) { kit.next().bone(c, from, elbow, 6, 5.4); kit.next().limb(c, elbow, between(elbow, end, 0.86), 5.4, 7); kit.next().limb(shade(c, 1.3), between(elbow, end, 0.76), between(elbow, end, 0.88), 7.2, 7.6); } },
};

const DEEP: Rgb = [62, 96, 104];
/** It was asleep under the city before there was one. */
const oldSleeper: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  const open = roars(stance); const lift = down ? -16 : at({ windup: 5, strike: -5, hurt: -7, kneel: -12, dodge: -5 }, stance); const x = at({ windup: -6, strike: 9, hurt: -7, dodge: -9 }, stance);
  const wave = at({ step1: 0.5, step2: -0.5, windup: 1, strike: -0.6, cast: 1.2, hurt: -0.8, dodge: 0.8 }, stance);
  // Wings that were folded too long.
  if (!down) for (const s of BOTH) { const from: V = [x - 12, 56 + lift, s * 11]; const top = add(from, [-15, 34 + wave * 6, s * 25]); const tips = [add(top, [-6, 5, s * 26]), add(top, [-9, -17, s * 24]), add(top, [-11, -36, s * 16]), add(from, [-12, -18, s * 9])] as V[]; kit.next().pipe(shade(DEEP, 0.7), [from, top], 4, 2.6); for (const t of tips) kit.next().pipe(shade(DEEP, 0.7), [top, t], 2, 0.8); for (let k = 0; k < 3; k++) kit.next().sheet(shade(DEEP, k % 2 ? 1.16 : 1.3), [[top, top], [tips[k]!, tips[k + 1]!]]); kit.next().sheet(shade(DEEP, 1.1), [[top, from], [tips[3]!, from]]); }
  // Arms all round, and the river with them.
  glows(kit, () => { for (const [r, c] of [[41, [48, 82, 96]], [29, [92, 142, 150]]] as [number, Rgb][]) kit.next().sheet(c, [0, 0.6, 1].map((q) => Array.from({ length: 21 }, (_, n): V => { const t = (n / 20) * Math.PI * 2; const w = r * q * (1 + Math.sin(n * 1.9) * 0.09); return [Math.cos(t) * w, (r > 30 ? 2.2 : 3.2) - q, Math.sin(t) * w]; }))); });
  for (let n = 0; n < 8; n++) {
    const t = 0.38 + (n / 8) * Math.PI * 2; const [c, s] = [Math.cos(t), Math.sin(t)]; const from: V = [x + c * 13, 22 + lift * 0.5, s * 15];
    const up = !down && (n === 0 || n === 7 || n === 3 || n === 4);
    const path = up ? (stance === 'strike' && n % 7 === 0 ? bend(9, from, [x + 34, 50, s * 40], [x + 58, 40, s * 28], [x + 78, 14, s * 10]) : bend(9, from, add(from, [c * 26, 4, s * 28]), add(from, [c * 34, 38, s * 38]), add(from, [c * 20 + wave * 6, 50, s * 25 - wave * 5]))) : bend(9, from, [x + c * 27, 14, s * 29], [x + c * 42, 4, s * 42], [x + c * 54 - s * (13 + wave * 7), 8, s * 54 + c * (13 + wave * 7)]);
    kit.next().pipe(shade(DEEP, n % 2 ? 0.92 : 1.08), path, 8.4, 1.6); path.forEach((p, k) => { if (k > 1 && k < 9) kit.next().ball([206, 176, 160], add(p, [1, (9 - k) * 0.7, 0]), Math.max(1, 3.6 - k * 0.3)); });
  }
  kit.next().ball(DEEP, [x, 33 + lift, 0], [22, 24, 24]); kit.next().ball(shade(DEEP, 1.24), [x + 10, 32 + lift, 0], [14, 18, 17]);
  // The head leans over the houses.
  kit.within(new THREE.Matrix4().makeTranslation(x + 4, 66 + lift, 0).multiply(new THREE.Matrix4().makeRotationZ(at({ strike: -0.3, windup: 0.14, cast: 0.2, hurt: 0.2, down: -0.5 }, stance))), () => {
    kit.next().ball(DEEP, [0, 0, 0], [18, 17, 18.4]); kit.next().ball(DEEP, [-7, 12, 0], [17.4, 18, 17]); for (const s of BOTH) kit.next().ball(shade(DEEP, 0.8), [-8, 21, s * 7], [11, 9, 7]);
    glows(kit, () => { for (const [ex, ey, ez, r] of [[14.4, 4, 0, 6.6], [11.6, 6, 11, 3.8], [11.6, 6, -11, 3.8], [12, 15, 6, 2.9], [12, 15, -6, 2.9], [10, -4, 13.6, 2.6], [10, -4, -13.6, 2.6]] as const) { if (shut(stance)) { kit.next().box(DARK, [ex + r * 0.6, ey, ez], [2, 1.5, r * 1.7]); continue; } kit.next().ball([255, 196, 70], [ex, ey, ez], r); kit.next().ball(DARK, [ex + r * 0.8, ey, ez * 1.02], [r * 0.34, r * 0.86, r * 0.3]); } });
    if (open) kit.next().ball(MOUTH, [13, -11, 0], [6, 5, 8]);
    for (const [n, z] of [-12, -8, -4, 0, 4, 8, 12].entries()) { const out = open ? 13 : 5; kit.next().pipe(shade(DEEP, n % 2 ? 1.2 : 0.86), bend(7, [12 - Math.abs(z) * 0.4, -8, z], [20 + out * 0.4, -14, z * 1.2], [15, -27, z * 1.4 + wave * 3], [17 + out, -34 + (n % 3) * 4, z * 1.7 - wave * 4]), 4.2, 1.2); }
    // Somebody crowned it, long ago, and it kept that.
    round(7, (c, s, k) => { kit.next().spike(GOLD, [c * 13 - 8, 25, s * 12], [c * 17 - 9, 36 + (k % 2) * 6, s * 16], 2.6); }); hoop(kit, GOLD, [-8, 25, 0], 13.4, 2); kit.next().ball(accent, [6, 26, 0], 3.2);
  });
};

const [PLASTER, BOARD]: [Rgb, Rgb] = [[150, 120, 96], [124, 88, 58]];
/** The house has a face, and it has been listening. */
const wallWoman: Build = (kit, stance, accent) => {
  const down = stance === 'down';
  const whole = new THREE.Matrix4(); if (down) whole.makeRotationZ(Math.PI / 2 - 0.08).setPosition(40, 12, 0);
  const x = at({ windup: -4, strike: 6, hurt: -5, dodge: -8, step1: 2, step2: -2 }, stance); const lean = at({ strike: -0.16, windup: 0.08, hurt: 0.14, dodge: 0.12, kneel: -0.1 }, stance);
  kit.within(whole.multiply(new THREE.Matrix4().makeTranslation(x, 0, 0)).multiply(new THREE.Matrix4().makeRotationZ(lean)), () => {
    // A piece of wall that got up: paper on it, boards under it, and a window that is somebody's ear.
    kit.next().box(PLASTER, [-10, 52, 0], [11, 92, 56]); for (const z of [-22, -11, 0, 11, 22]) kit.next().box(accent, [-4.2, 60, z], [1, 74, 4.4]); kit.next().box(BOARD, [-3.8, 15, 0], [2.6, 22, 57]); kit.next().box(shade(BOARD, 1.3), [-3.4, 27, 0], [3.4, 2.4, 58]);
    for (const [y, z, turn, long] of [[99, -17, 0.4, 20], [100, 8, -0.3, 24], [96, 24, 0.6, 15], [8, 29, 1.3, 19], [40, -30, 1.4, 22]] as const) kit.next().box(shade(BOARD, 0.8 + (z % 3) * 0.08), [-10, y, z], [3, long, 5.4], [turn, 0, 0]);
    kit.next().box([70, 54, 48], [-3.6, 73, 18], [3, 21, 15]); kit.kept(() => kit.next().box(shut(stance) ? [92, 88, 92] : FLAME, [-2.4, 73, 18], [2, 17, 11])); kit.next().box([70, 54, 48], [-1.4, 73, 18], [1.4, 17, 1.6]); kit.box([70, 54, 48], [-1.4, 73, 18], [1.4, 1.6, 11]);
    // She presses out of it.
    const face: Rgb = shade(PLASTER, 1.2);
    kit.next().ball(face, [0, 57, -4], [13, 16, 13]); kit.next().spike(face, [10, 56, -4], [23, 50, -4], 4); kit.next().ball(face, [5, 43, -4], [8, 6, 8]);
    glows(kit, () => { for (const s of BOTH) { if (shut(stance)) kit.next().box(DARK, [12.4, 61, -4 + s * 5.6], [2, 1.5, 6]); else { kit.next().ball(VOID, [10.4, 61, -4 + s * 5.6], [3, 4, 4]); kit.next().ball([140, 250, 120], [12.6, 61, -4 + s * 5.6], 2.3); } } kit.next().ball(VOID, [10.4, 47, -4], [3, roars(stance) ? 5 : 2, 6]); for (const z of [-8, -4.6, -1]) kit.next().box([210, 190, 150], [13, roars(stance) ? 50 : 48, z], [1.4, 3, 2]); });
    for (const [n, z] of [-15, -11, -6, 0, 5].entries()) kit.next().pipe(n % 2 ? [106, 98, 92] : [78, 72, 72], bend(6, [6, 70 - Math.abs(z + 4) * 0.4, z * 0.7], [13, 76, z * 1.1], [5, 56, z * 1.4 - 4], [6, 34 + (n % 3) * 5, z * 1.5 - 3]), 2.8, 0.9);
    // Floorboards for fingers.
    const [near, far] = at<[V, V]>({ windup: [[6, 88, 34], [12, 84, -36]], strike: [[50, 40, 13], [42, 52, -20]], cast: [[18, 90, 30], [18, 90, -34]], hurt: [[8, 40, 36], [10, 52, -34]] }, stance, [[27, 38, 26], [29, 52, -30]]);
    for (const [s, to] of [[1, near], [-1, far]] as const) { const from: V = [-4, 55, s * 26]; const [elbow, end] = joint(from, to, 24, 24, [-0.3, -1, s * 0.8]); kit.next().limb(BOARD, from, elbow, 5, 4.4, 0.6); kit.next().limb(shade(BOARD, 1.2), elbow, end, 4.4, 4, 0.6); kit.next().ball(shade(BOARD, 0.7), elbow, 4.4); const way = add(end, elbow, -1); const l = Math.hypot(...way); for (const q of [-1.5, -0.5, 0.5, 1.5]) kit.next().limb(shade(BOARD, 1.1), end, add(add(end, way, 15 / l), [0, q * 1.4, q * 5]), 1.9, 1.3); kit.kept(() => { kit.next().spike(STEEL, add(elbow, [0, 3, 0]), add(elbow, [2, 9, s * 2]), 1); }); }
  });
};

export const DREADS = {
  'pantry-rat': pantryRat, 'black-bird': made('feather', blackBird), 'street-hound': streetHound, 'long-thread': longThread, 'cellar-goat': cellarGoat, 'one-arm': made('slime', oneArm), 'red-ape': upright(redApe),
  'hollow-steel': made('metal', upright(hollowSteel)), 'painted-face': upright(paintedFace), unwound: upright(unwound), 'long-veil': longVeil, 'night-voice': nightVoice,
  'little-fin': upright(littleFin), 'tide-caller': upright(tideCaller), 'deep-brute': upright(deepBrute),
  'sewn-together': upright(sewnTogether), 'drain-crawler': upright(drainCrawler), torn: upright(torn), 'coat-only': upright(coatOnly), 'old-sleeper': made('hide', oldSleeper), 'wall-woman': made('wood', wallWoman),
} satisfies Record<string, Build>;
export type DreadName = keyof typeof DREADS;
