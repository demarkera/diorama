/** The beasts, the drowned and the tall tales of the sea. Each has the name of what it looks like. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { DARK, GOLD, shade, STEEL } from '../people.js';
import { beastEyes, ratOf, type BeastShape } from './beast.js';
import { calm, round, upright, type Build } from './city.js';
import { BOTH, buildHead, eyesOf } from './head.js';
import { add, bend, between, joint, type Kit, type V } from './kit.js';
import { fangs, maw, MONSTERS, vest, type Body, type Monster } from './monster.js';
import { at } from './person.js';
import { barnacle, weed } from './seaWear.js';
import { batOf, roars, shut, spiderOf, spirit } from './wild.js';
import { beast, belted, glows, wild } from './west.js';

const WHITE: Rgb = [240, 236, 226];
const FOAM: Rgb = [214, 234, 240];
const WATER: Rgb = [70, 140, 176];
const WEED: Rgb = [70, 116, 78];
const TOOTH: Rgb = [248, 243, 226];
const MOUTH: Rgb = [112, 24, 34];
/** Stripes round a trunk. */
const striped = ({ kit, on, trunk }: Body, c: Rgb, waist: number, wide: number, from = 0.06, to = 0.9, n = 5) => { for (let k = 0; k < n; k++) { const q = from + ((to - from) * k) / n; const r = (y: number) => waist + (wide - waist) * y + 1.7; kit.next().limb(c, on([0, trunk * q, 0]), on([0, trunk * (q + (to - from) / n / 2), 0]), r(q), r(q + 0.08), 0.78); } };
/** The head cloth of a sailor, knotted behind. */
const kerchief = (kit: Kit, c: Rgb, r = 11.4) => { kit.next().ball(c, [-1, 5, 0], [r, r * 0.8, r]); kit.next().limb(shade(c, 0.74), [-0.6, 3, 0], [-0.6, 6, 0], r + 0.7, r + 0.5); for (const s of BOTH) kit.next().spike(c, [-r, 4, s], [-r - 9, -4, s * 5], 3, 0.6); };

// ---------- on more legs than two ----------

const ringed: BeastShape = {
  ...ratOf([222, 160, 152]), fur: [112, 104, 106],
  coat(kit, _f, top, thick) { const [x, y] = [top(0.98)[0], top(0.98)[1] - thick(0.98)]; kit.next().rod([198, 60, 52], Array.from({ length: 13 }, (_, n): V => { const t = (n / 12) * Math.PI * 2; return [x + 5, y + Math.cos(t) * thick(1) * 0.98, Math.sin(t) * thick(1) * 0.8]; }), 2.4); kit.next().spike([198, 60, 52], [x + 7, y - thick(1) * 0.8, 0], [x + 11, y - thick(1) * 1.6, 0], 4.4, 0.6); },
};
const longJaws: BeastShape = {
  fur: [104, 128, 72], long: 62, back: 37, rump: 15, chest: 15.6, legs: 5, paw: TOOTH, neck: [22, 0], thick: 12, hangs: 24,
  head(kit, f, { shut: closed, open }) {
    kit.ball(f, [-2, 1, 0], [11.4, 9, 11]);
    kit.limb(f, [2, 1, 0], [34, -1.6, 0], 9, 5.4, 0.62);
    kit.ball(f, [34, -1, 0], [5, 4, 6]);
    for (const s of BOTH) kit.next().ball(DARK, [37, 1.4, s * 2.6], 1.1);
    const drop = open ? 16 : 5.4;
    if (open) kit.next().limb(MOUTH, [4, -4, 0], [27, -9, 0], 7, 4);
    kit.next().limb([206, 206, 152], [2, -5, 0], [31, -3 - drop, 0], 7.6, 4.4, 0.7);
    glows(kit, () => { for (const s of BOTH) for (let n = 0; n < 6; n++) { const x = 9 + n * 4.6; kit.spike(TOOTH, [x, -3, s * (8 - n * 0.6)], [x + 0.6, -8, s * (8 - n * 0.6)], 1.3); if (n % 2 === 0) { const y = -5 - (drop - 2) * (x / 31); kit.spike(TOOTH, [x + 2, y, s * (6.6 - n * 0.6)], [x + 2, y + 5, s * (6.8 - n * 0.6)], 1.2); } } });
    kit.next(); for (const s of BOTH) kit.ball(f, [3, 9, s * 6], [5.4, 4.4, 4.4]);
    beastEyes(kit, closed, [6, 10.4, 7], 2.4, [244, 214, 84], shade(f, 0.6));
  },
  tail(kit, f, p, sway) { const spine = bend(9, p, add(p, [-22, -1, sway * 0.6]), add(p, [-34, -5, 12 + sway]), add(p, [-49, -7, 2 + sway * 1.4])); kit.next().pipe(f, spine, 11, 2); spine.slice(0, 8).forEach((q, n) => kit.next().spike(shade(f, 0.62), add(q, [2, 7 - n * 0.7, 0]), add(q, [-5, 17 - n * 1.1, 0]), 4.6, 0.5)); },
  coat(kit, f, top, thick) { for (const s of BOTH) for (const q of [-0.1, 0.12, 0.34, 0.56, 0.78, 1]) { const p = add(top(q), [0, -2.4, s * thick(q) * 0.42]); kit.next().spike(shade(f, 0.62), p, add(p, [-6, 10, s * 2]), 5, 0.7); } kit.next().ball([206, 206, 152], add(top(0.5), [2, -27, 0]), [25, 3.6, 7]); },
};

/** Long: a little smaller than it is written, and it never stands on two legs. */
const crawling: Build = (kit, stance, accent) => kit.within(new THREE.Matrix4().makeTranslation(4, 0, 0).multiply(new THREE.Matrix4().makeScale(0.88, 0.88, 0.88)), () => beast(longJaws, (s) => (s === 'windup' || s === 'use' ? 'cast' : s))(kit, stance, accent));

/** What is as wide as its photo, with room for the line around it. */
const smaller = (build: Build): Build => (kit, stance, accent) => kit.within(new THREE.Matrix4().makeScale(0.97, 0.97, 0.97), () => build(kit, stance, accent));
/** Wide, its eyes on stalks, one claw larger than the other. */
const wideCrab: Build = (kit, stance, accent) => {
  const [shell, pale]: [Rgb, Rgb] = [[204, 84, 54], [240, 192, 150]];
  const down = stance === 'down';
  const step = at({ step1: 6, step2: -6 }, stance);
  const up = at({ kneel: -6, dodge: 1, hurt: -4, windup: 5, cast: 5 }, stance);
  kit.within(new THREE.Matrix4().makeTranslation(at({ windup: -6, strike: 8, hurt: -7, dodge: -7 }, stance), down ? 45 : 0, 0).multiply(new THREE.Matrix4().makeRotationX(down ? Math.PI : 0)), () => {
    const y = 27 + up;
    for (const s of BOTH) for (const [n, a] of [-20, -9, 2, 13].entries()) {
      const from: V = [a * 0.8, y - 3, s * 24];
      const foot: V = down ? [a * 1.4, y + 18, s * 34] : [a * 1.7 + step * (n % 2 ? 1 : -1), 1.4, s * (56 - Math.abs(a) * 0.4)];
      const [knee, end] = joint(from, foot, 24, 28, [0, 1, s * 0.5]);
      kit.next().bone(shade(shell, 1.06), from, knee, 4, 3.4); kit.next().bone(shade(shell, 0.84), knee, end, 3.2, 1.1); kit.ball(shell, knee, 3.6);
    }
    kit.next().ball(pale, [0, y - 3, 0], [22, 10, 31]);
    kit.next().ball(shell, [0, y + 2, 0], [24, 12.4, 34]);
    for (let n = 0; n < 9; n++) { const z = (n / 8) * 2 - 1; kit.next().spike(shade(shell, 1.2), [18 - z * z * 9, y + 4, z * 29], [27 - z * z * 11, y + 6, z * 34], 3); }
    for (const [x, z, r] of [[-4, 12, 5], [-8, -10, 6], [4, -2, 4]] as const) kit.next().ball(shade(shell, 1.28), [x, y + 12.4 - Math.abs(z) * 0.12, z], [r, 2, r]);
    barnacle(kit, [-10, y + 11.6, 6], [-0.2, 1, 0.2], 3); barnacle(kit, [-14, y + 9.6, -2], [-0.4, 1, 0], 2.4);
    for (const s of BOTH) {
      const tip: V = [23, y + (shut(stance) ? 9 : 20), s * 8];
      kit.next().limb(shade(shell, 1.1), [17, y + 5, s * 6], tip, 2.2, 2);
      kit.next(); glows(kit, () => { if (shut(stance)) return kit.box(DARK, tip, [5, 1.6, 5]); kit.ball(WHITE, tip, 4.4); kit.ball(DARK, add(tip, [2.8, 0.4, 0]), 2.4); });
      // The claws.
      const big = s > 0 ? 1.24 : 0.92;
      const reach = at<V>({ windup: [16, 34, s * 32], strike: s > 0 ? [58, 14, 10] : [40, 6, -26], cast: [22, 36, s * 24], hurt: [22, -4, s * 30], dodge: [24, 8, s * 22], kneel: [36, -6, s * 24], use: [34, 10, s * 14] }, stance, [34, 6 + (s > 0 ? 6 : 0), s * 28]);
      const hand: V = add([0, y, 0], reach);
      const [elbow, end] = joint([14, y, s * 24], hand, 19, 19, [-0.2, 0.2, s]);
      kit.next().bone(shell, [14, y, s * 24], elbow, 5.4, 4.6); kit.next().bone(shell, elbow, end, 4.4, 5);
      const open = roars(stance) ? 12 : 6;
      const p = (x: number, v: number, z = 0): V => add(end, [x * big, v * big, z * big]);
      kit.next().ball(shell, p(6, 0), [11 * big, 9 * big, 8 * big]);
      kit.next().pipe(shell, [p(10, 4), p(19, 6 + open * 0.4), p(27, open * 0.5)], 5 * big, 1.6 * big); kit.next().pipe(shade(shell, 0.84), [p(10, -4), p(18, -5 - open * 0.5), p(25, -open * 0.4)], 4 * big, 1.4 * big);
      glows(kit, () => { kit.next(); for (const x of [15, 19]) kit.spike(WHITE, p(x, 3), p(x + 1, 0), 1.6); });
    }
    kit.next().rod(accent, [[20, y - 4, -8], [22, y - 6, 0], [20, y - 4, 8]], 1.8);
  });
};

/** Arms with cups, and a head behind the eyes. `tall`: the head of a squid, in one hump with fins. */
const armed = (skin: Rgb, cups: Rgb, tall: boolean): Build => (kit, stance, accent) => {
  const down = stance === 'down';
  const wave = at({ step1: 0.5, step2: -0.5, windup: 1, strike: -0.6, cast: 1.2, hurt: -0.8, dodge: 0.8 }, stance);
  const lift = down ? 0 : at({ windup: 6, strike: -2, hurt: -5, dodge: -4, kneel: -8 }, stance);
  const y = down ? 12 : (tall ? 32 : 25) + lift;
  const x = at({ windup: -5, strike: 6, hurt: -6, dodge: -8 }, stance);
  const wide = tall ? 1.12 : 1;
  const cupped = (points: V[], r: number) => points.forEach((p, n) => { if (n && n < points.length - 1) kit.next().ball(cups, add(p, [0.6, r * (1 - n / points.length) * 0.7, 0]), Math.max(1, r * 0.42 * (1.2 - n / points.length))); });
  for (let n = 0; n < 8; n++) {
    const t = 0.38 + (n / 8) * Math.PI * 2;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    const from: V = [x + c * 11 * wide, y - 6, s * 12 * wide];
    const raised = !down && (n === 0 || n === 7 || (tall && (n === 2 || n === 5)));
    const low = down ? 3 : 4.4;
    const long = (tall ? 52 : 46) * (down ? 1.06 : 1);
    let points: V[];
    if (raised && stance === 'strike' && n % 7 === 0) points = bend(9, from, [x + 26, y + 26, s * 34], [x + 54, y + 10, s * 26], [x + 78, y - 6 + s * 5, s * 9]);
    else if (raised) { const h = roars(stance) ? 34 : 20 + (n % 3) * 5; points = bend(9, from, add(from, [c * 24, 4, s * 26]), add(from, [c * 30 + 4, h * 1.1, s * 32]), add(from, [c * 18 + wave * 6, h + 14, s * 22 - wave * 5])); }
    else points = bend(9, from, [x + c * 26, low + 13, s * 28], [x + c * 40 - s * wave * 12, low, s * 40 + c * wave * 12], [x + c * long - s * (13 + wave * 7), low + (down ? 0 : 5), s * long + c * (13 + wave * 7)]);
    kit.next().pipe(shade(skin, n % 2 ? 0.94 : 1.04), points, tall ? 7.4 : 6.6, 1.6);
    cupped(points, tall ? 7.4 : 6.6);
    if (tall && n === 5 && !down) {
      // A mast it kept, with the flag of who had it.
      const end = points.at(-1)!;
      kit.next().limb([126, 86, 50], add(end, [-3, -17, 0]), add(end, [4, 25, 0]), 2.8, 2.2);
      kit.next().sheet(accent, [[24, 0], [17, 0], [10, 0]].map(([v]) => [0, 1, 2].map((q): V => add(end, [3 - q * 9, v! - q * 1.4, Math.sin(q * 2) * 2]))));
    }
  }
  kit.within(new THREE.Matrix4().makeTranslation(x, y, 0).multiply(new THREE.Matrix4().makeRotationZ(down ? 1.2 : tall ? at({ strike: -0.14, windup: 0.12, hurt: 0.2 }, stance) : 0.34 + at({ strike: -0.2, hurt: 0.24 }, stance))), () => {
    kit.next().ball(skin, [0, 0, 0], [15 * wide, 12, 15.4 * wide]);
    if (tall) {
      kit.next().limb(skin, [-2, 4, 0], [-5, 34, 0], 15.4, 13); kit.spike(skin, [-4.6, 31, 0], [-12, 64, 0], 13.4);
      for (const s of BOTH) kit.next().sheet(shade(skin, 0.8), [[[-6, 34, s * 11], [-8, 45, s * 8], [-11, 58, s * 3]], [[-9, 28, s * 25], [-12, 42, s * 27], [-13, 56, s * 11]]]);
      for (const [v, z, r] of [[18, 7, 3.4], [27, -5, 4], [36, 4, 3]] as const) kit.next().ball(shade(skin, 1.3), [9 - v * 0.09, v, z], [1.6, r, r]);
    } else {
      kit.next().ball(skin, [-7, 15, 0], [17, 19, 17]);
      for (const [v, z, r] of [[25, 8, 3.4], [29, -5, 4], [16, -13, 3]] as const) kit.next().ball(shade(skin, 1.3), [5 - (v - 20) * 0.9, v, z], [2, r, r]);
      kit.next().rod(accent, Array.from({ length: 15 }, (_, n): V => { const t = (n / 14) * Math.PI * 2; return [-5 + Math.cos(t) * 17.4, 9, Math.sin(t) * 17.6]; }), 1.9);
    }
    const [ex, ey, ez, r] = tall ? [13.4, 6, 9.6, 6] : [12.4, 4, 8.6, 4.6];
    for (const s of BOTH) {
      kit.next().ball(shade(skin, 1.16), [ex - 2.4, ey, s * ez], r * 1.16);
      glows(kit, () => { if (shut(stance)) return kit.next().box(DARK, [ex + r * 0.7, ey, s * ez], [2, 1.6, r * 1.6]); kit.next().ball([252, 222, 96], [ex, ey, s * ez], r); kit.ball(DARK, [ex + r * 0.74, ey, s * ez], [r * 0.34, r * 0.3, r * 0.8]); });
      kit.next().box(shade(skin, 0.6), [ex + r * 0.4, ey + r * 0.9, s * ez], [r * 1.2, 2, r * 2.1], [s * -0.3, 0, 0]);
    }
    if (roars(stance)) { kit.next().ball(MOUTH, [14, -5, 0], [3, 4.4, 5]); kit.next().spike([232, 206, 140], [15.4, -2, 0], [18, -8, 0], 2.6); }
  });
};

// ---------- in the air, and in the water ----------

/** She rides a wave that never breaks, and sings. */
const waveSinger: Build = (kit, stance, accent) => {
  const [skin, scale, hair]: [Rgb, Rgb, Rgb] = [[206, 168, 150], [58, 152, 142], [196, 84, 62]];
  const down = stance === 'down';
  const sings = roars(stance);
  if (!down) {
    // The wave: a swirl, white where it curls.
    const turn = at({ step1: 0.4, step2: 0.8, windup: 1.2, strike: 1.8, cast: 2.2 }, stance);
    const ring = (q: number) => Array.from({ length: 25 }, (_, n): V => { const t = (n / 24) * Math.PI * 2; const r = (8 + q * q * 20) * (1 + 0.09 * Math.sin(t * 4 + turn * 2)); const crest = q * q * (9 * Math.sin(t * 5 + turn) ** 2 + 6 * Math.max(0, -Math.cos(t))); return [Math.cos(t) * r - 6, 1 + q * 15 + crest, Math.sin(t) * r]; });
    for (let k = 0; k < 4; k++) kit.next().sheet(k % 2 ? shade(WATER, 1.2) : WATER, [ring(k / 4), ring((k + 1) / 4)]);
    kit.next().rod(FOAM, ring(1), 2.2); ring(0.94).forEach((p, n) => n % 5 === 1 && kit.next().ball(FOAM, p, 3.2));
    for (let n = 0; n < 8; n++) { const t = n * 2.4 + turn; kit.next().ball(FOAM, [Math.cos(t) * 28 - 6, 24 + (n % 3) * 5, Math.sin(t) * 28], 1.7 + (n % 2)); }
  }
  const whole = new THREE.Matrix4();
  if (down) whole.makeRotationZ(Math.PI / 2 - 0.05).setPosition(38, 10, 0);
  const lean = at({ step1: 0.12, step2: 0.1, windup: -0.18, strike: 0.26, cast: -0.1, hurt: -0.26, dodge: -0.26, kneel: 0.2 }, stance);
  kit.within(whole, () => {
    const hips: V = [0, down ? 34 : 37 + at({ kneel: -6, windup: 3, hurt: -3 }, stance), 0];
    const on = (p: V): V => add(new THREE.Vector3(...p).applyAxisAngle(new THREE.Vector3(0, 0, 1), -lean).toArray() as V, hips);
    const tail = down ? bend(9, hips, [0, 18, 0], [4, 4, 8], [-6, -16, 14]) : bend(9, hips, [6, 12, 0], [-34, 12, 4], [-40, 38, 6 + at({ step1: 6, step2: -6, strike: 9 }, stance)]);
    kit.next().pipe(scale, tail, 9.4, 3);
    tail.slice(1, 8).forEach((p, n) => { for (const s of BOTH) kit.next().ball(shade(scale, n % 2 ? 1.34 : 0.76), add(p, [3 - n * 0.3, 2, s * (6.4 - n * 0.5)]), [3, 2.4, 2]); });
    const end = tail.at(-1)!;
    for (const s of BOTH) kit.next().sheet(shade(scale, 1.24), [[end, add(end, [-3, 3, s * 2])], [add(end, [-8, 8, s * 14]), add(end, [-3, 15, s * 9])], [add(end, [-13, 12, s * 24]), add(end, [-10, 15, s * 23])]]);
    kit.next().limb(skin, on([0, 1, 0]), on([0, 26, 0]), 7.4, 8.6, 0.74);
    kit.ball(skin, on([0, 26, 0]), [6.4, 4.4, 9]);
    // A dress of scales to the throat, and shells round the neck.
    for (let r = 0; r < 4; r++) for (let n = 0; n < 10; n++) { const t = ((n + (r % 2) / 2) / 10) * Math.PI * 2; if (n % 3 === 0) kit.next(); kit.ball((r + n) % 2 ? shade(scale, 1.3) : scale, on([Math.cos(t) * 6.2, 2 + r * 6.4, Math.sin(t) * 8.4]), [2.8, 4.6, 3.2]); }
    kit.next(); for (let n = 0; n < 7; n++) { const q = n / 3 - 1; kit.ball(n % 2 ? accent : WHITE, on([7.4 - q * q * 2.4, 25 + q * q * 3, q * 7.6]), 1.8); }
    const [near, far] = at<[V, V]>({ windup: [[4, 40, 18], [6, 40, -18]], strike: [[27, 25, 7], [25, 30, -9]], cast: [[16, 40, 17], [18, 40, -16]], hurt: [[4, 14, 18], [14, 22, -13]], dodge: [[12, 22, 16], [16, 28, -12]], down: [[2, 12, 20], [6, 16, -20]] }, stance, [[14, 10, 15], [17, 27, -12]]);
    for (const [s, to] of [[1, near], [-1, far]] as const) {
      const [elbow, hand] = joint(on([0, 24, s * 9.4]), on(to), 13, 13, [-0.5, -1, s * 0.7]);
      kit.next().bone(skin, on([0, 24, s * 9.4]), elbow, 3.8, 3.2); kit.next().bone(skin, elbow, hand, 3.2, 2.6); kit.ball(skin, hand, 3);
      kit.next().sheet(shade(scale, 1.3), [[between(elbow, hand, 0.1), add(between(elbow, hand, 0.2), [-7, 3, s * 5])], [between(elbow, hand, 0.8), add(between(elbow, hand, 0.8), [-5, -4, s * 4])]]);
    }
    kit.next().limb(shade(skin, 0.88), on([0, 27, 0]), on([1, 33, 0]), 3.7, 3.3);
    kit.within(new THREE.Matrix4().makeTranslation(...on([2, 41.6, 0])).multiply(new THREE.Matrix4().makeRotationZ(sings ? 0.16 : 0)).multiply(new THREE.Matrix4().makeScale(0.94, 0.94, 0.94)), () => {
      kit.next().ball(skin, [0, 0, 0], [10, 11.6, 9.6]); kit.ball(skin, [3, -6, 0], [6.4, 5.4, 6]); kit.spike(skin, [9, -0.6, 0], [13, -2.6, 0], 2);
      eyesOf(kit, shut(stance), 8.8, 1, 4, [190, 244, 226], [30, 60, 70], shade(hair, 0.7));
      if (sings) kit.next().ball(MOUTH, [8.6, -6.6, 0], [2.4, 3.6, 3]); else kit.next().box([170, 60, 70], [9.6, -6.6, 0], [1.4, 1.6, 5]);
      kit.next().ball(hair, [-3, 4, 0], [10.6, 10.8, 10.8]);
      for (const [z, k] of [[-9, 0], [-5, 1], [0, 2], [5, 1], [9, 0]] as const) kit.next().pipe(k % 2 ? shade(hair, 1.2) : hair, [[-7, 6, z * 0.8], [-14 - k * 2, -6, z], [-12 - k * 2, -18, z * 1.3], [-18 - k * 3, -30, z * 1.4]], 5.4, 1.6);
      for (const s of BOTH) kit.next().sheet(shade(scale, 1.3), [[[-1, 3, s * 9.4], [-3, -4, s * 9.4]], [[-7, 10, s * 17], [-9, -6, s * 15]]]);
      kit.next(); round(5, (c, _s, k) => { const t = k * 1.256; kit.ball([246, 200, 120], [6.4 + c * 1, 10.6 + Math.cos(t) * 3.4, 6.8 + Math.sin(t) * 3.4], 2); });
    });
    if (stance === 'cast') glows(kit, () => { for (const [x, y, z] of [[40, 74, -8], [50, 84, 6], [36, 92, 12]] as const) { kit.next().ball([170, 240, 226], [x, y, z], [3, 2.2, 2.6]); kit.rod([170, 240, 226], [[x, y, z + 2.2], [x, y + 9, z + 2.2], [x - 1, y + 7, z + 6]], 0.8); } });
  });
};

const n2 = (t: number) => Math.round(t * 10) % 4 > 1;
/** What was a ship's company once, and is now one bank of mist. */
const greyCloud: Build = (kit, stance, accent) => {
  const [mist, deep]: [Rgb, Rgb] = [[196, 208, 214], [140, 156, 170]];
  const down = stance === 'down';
  const drift = at({ step1: 4, step2: -4, windup: -7, strike: 12, cast: 3, hurt: -9, dodge: -12 }, stance);
  const grow = at({ windup: 1.1, cast: 1.12, hurt: 0.88, kneel: 0.86 }, stance, 1);
  if (down) { for (let n = 0; n < 11; n++) { const t = n * 2.4; kit.next().ball(n % 2 ? mist : deep, [Math.cos(t) * (12 + n * 3), 4, Math.sin(t) * (8 + n * 2)], [13, 4 + (n % 3), 11]); } return void kit.next().limb([92, 70, 56], [-8, 8, 4], [14, 9, -6], 2.4, 2); }
  // A low bank on the ground, and out of it a column in bands that wind up into a hood.
  for (let n = 0; n < 11; n++) { const t = (n / 11) * Math.PI * 2 + 0.2; const r = 25 + (n % 3) * 6; kit.next().ball(n % 2 ? deep : shade(deep, 1.24), [Math.cos(t) * r - drift * 0.6, 5 + (n % 4), Math.sin(t) * r * 1.1], [10 + (n % 3) * 3, 5.4, 9 + (n % 2) * 4]); }
  const spin = drift * 0.12;
  const middle = (q: number): V => [drift * q + 5 * Math.sin(q * 5) * (1 - q) + q * q * 8, 4 + q * 74 * grow, Math.sin(q * 6 + spin) * 4];
  const ring = (q: number): V[] => { const r = (q < 0.3 ? 25 - q * 40 : q < 0.72 ? 13 + (q - 0.3) * 17 : 20 - (q - 0.72) * 52) * grow; const m = middle(q); return Array.from({ length: 21 }, (_, n): V => { const t = (n / 20) * Math.PI * 2; const w = r * (1 + 0.13 * Math.sin(t * 3 + q * 9 + spin)); return add(m, [Math.cos(t) * w * 0.86, Math.sin(t * 2 + q * 8) * 3, Math.sin(t) * w]); }); };
  for (let k = 0; k < 8; k++) kit.next().sheet(k % 2 ? mist : shade(mist, 0.86), [ring(k / 8), ring((k + 0.5) / 8), ring((k + 1) / 8)]);
  kit.next().pipe(mist, bend(6, middle(1), add(middle(1), [-4, 10, 0]), add(middle(1), [-20, 12, 5]), add(middle(1), [-25, 2, 8])), 7, 1.4);
  // The flag of the last ship it met.
  kit.next().sheet(accent, [ring(0.6), ring(0.68)].map((r) => r.map((p) => add(p, [(p[0] - middle(0.64)[0]) * 0.08, 0, p[2] * 0.08]))));
  kit.next().sheet(accent, [0, 1, 2, 3].map((k) => { const p = ring(0.66)[12]!; return [add(p, [-k * 8, -k * 2 + Math.sin(k * 2) * 2, 0]), add(p, [-k * 8, -k * 2 - 9 + k * 1.4 + Math.sin(k * 2) * 2, -1])]; }));
  // Wisps that let go of it.
  for (const [q, t, long] of [[0.2, 2, 22], [0.34, 4.4, 20], [0.55, 2.8, 18], [0.12, 5.4, 18], [0.45, 1.2, 15]] as const) { const from = ring(q)[Math.round((t / 6.283) * 20)]!; const out: V = [Math.cos(t), 0, Math.sin(t)]; kit.next().pipe(n2(t) ? mist : deep, bend(6, from, add(add(from, out, long * 0.5), [0, 4, 0]), add(add(from, out, long), [-4, 0, 0]), add(add(from, out, long * 0.9), [-9, 9, 0])), 4.4, 0.8); }
  // Two arms of it, reaching.
  for (const s of BOTH) { const from: V = add(middle(0.62), [3, 0, s * 17]); const to = add(from, at<V>({ windup: [-6, 28, s * 20], strike: [36, -6, s * -4], cast: [18, 28, s * 16], hurt: [-8, -10, s * 20] }, stance, [22, -10, s * 12])); kit.next().pipe(mist, bend(6, from, add(from, [4, 4, s * 12]), add(to, [-10, 6, s * 3]), to), 6.4, 3.4); for (const o of [-1, 0, 1]) kit.next().spike(mist, to, add(to, [12, -5, o * 7]), 2.6); }
  const face: V = add(middle(0.8), [15 * grow, 1, 0]);
  glows(kit, () => {
    for (const s of BOTH) { kit.next().ball([52, 62, 78], add(face, [-1, 3, s * 6.4]), [3, 5, 4.4]); if (!shut(stance)) kit.next().ball([150, 246, 232], add(face, [1.6, 3, s * 6.2]), [1.6, 2.6, 2.4]); }
    kit.next().ball([52, 62, 78], add(face, [0, -7, 0]), [3, roars(stance) ? 6 : 2.6, 5.4]);
  });
  // Its lantern hangs in the middle, and nobody holds it.
  const lamp: V = [22 + drift, 27, 13];
  kit.next().limb(accent, add(lamp, [0, 6, 0]), add(lamp, [0, 8, 0]), 4.4, 3); kit.next().limb([92, 98, 114], add(lamp, [0, -6, 0]), add(lamp, [0, -4, 0]), 4.4, 4.4);
  glows(kit, () => kit.next().limb([255, 220, 120], add(lamp, [0, -4, 0]), add(lamp, [0, 6, 0]), 3.4, 3.4));
};

/** Three humps out of the water, a long neck, and fins where a dragon has wings. */
const humpedSerpent: Build = (kit, stance, accent) => {
  const [skin, belly, fin]: [Rgb, Rgb, Rgb] = [[44, 118, 132], [206, 220, 176], [232, 132, 72]];
  const down = stance === 'down';
  const sway = at({ step1: 5, step2: -5 }, stance);
  const spines = (points: V[], r: number) => points.forEach((p, n) => n % 2 && kit.next().spike(fin, add(p, [0, r * 0.7, 0]), add(p, [-4, r + 8, 0]), 3.4, 0.4));
  const head = (p: V, tilt: number) => kit.within(new THREE.Matrix4().makeTranslation(...p).multiply(new THREE.Matrix4().makeRotationZ(tilt)), () => {
    const open = roars(stance);
    kit.next().ball(skin, [0, 0, 0], [13, 10.4, 11]); kit.limb(skin, [4, -1, 0], [25, -5, 0], 9, 5.4, 0.86); kit.ball(skin, [25, -4.4, 0], [5, 4.4, 6]);
    for (const s of BOTH) kit.next().ball(DARK, [28.6, -2, s * 2.8], 1.3);
    if (open) kit.next().limb(MOUTH, [6, -8, 0], [20, -12, 0], 5.4, 3.4);
    kit.next().limb(belly, [2, -8, 0], [21, open ? -19 : -10.4, 0], 6, 3.6);
    glows(kit, () => { for (const s of BOTH) for (const x of [13, 18, 23]) kit.spike(TOOTH, [x, -7.4, s * 4.4], [x + 0.6, -13, s * 4.4], 1.4); });
    for (const s of BOTH) {
      kit.next().sheet(fin, [[[-3, 7, s * 8], [-4, 0, s * 9], [-3, -7, s * 8]], [[-13, 15, s * 18], [-17, 1, s * 21], [-13, -12, s * 17]]]);
      for (const y of [11, 0.6, -10]) kit.next().limb(shade(fin, 0.72), [-3, y * 0.6, s * 8.4], [-14.6, y * 1.2, s * 18.6], 1.2, 0.7);
      kit.next().pipe(shade(fin, 1.2), [[1, 8, s * 5], [-4, 17, s * 8], [-13, 22, s * 9]], 2.6, 0.9);
      kit.next().pipe(belly, [[23, -6, s * 5], [27, -13, s * 9], [22, -20, s * 11]], 1.4, 0.6);
    }
    kit.next().spike(fin, [0, 8, 0], [-10, 21, 0], 5, 0.4);
    beastEyes(kit, shut(stance), [9, 5, 7.6], 3, [255, 224, 90], shade(skin, 0.5));
    if (stance === 'cast') glows(kit, () => { for (let n = 0; n < 5; n++) kit.next().ball(n % 2 ? FOAM : [140, 206, 232], [30 + n * 7, -11 - n * 1.4, Math.sin(n * 2) * 3], 3 + n * 1.1); });
  });
  if (down) {
    const body = bend(18, [-70, 7, 14], [-34, 8, -44], [2, 8, 48], [36, 9, 0]);
    kit.next().pipe(skin, body, 3, 11); spines(body, 8); kit.next().pipe(belly, body.slice(6).map((p) => add(p, [0, -4, 4])), 4, 8);
    return head([50, 11, -2], -0.1);
  }
  // Its middle over the middle of the square.
  kit.within(new THREE.Matrix4().makeTranslation(15, 0, 0), () => {
    // The water round each place where it goes in.
    const foam = (x: number, r: number, z = 0) => { kit.next().limb(WATER, [x, 0, z], [x, 2, z], r + 4, r + 2); kit.next().rod(FOAM, Array.from({ length: 15 }, (_, n): V => { const t = (n / 14) * Math.PI * 2; return [x + Math.cos(t) * (r + 1.4), 2.6, z + Math.sin(t) * (r + 1.4)]; }), 1.9); };
    for (const [x, high, r, wide, z] of [[-29, 30, 9.4, 15, sway * 0.5], [-56, 20, 6.8, 9.6, -sway * 0.6]] as const) {
      const arch = Array.from({ length: 11 }, (_, n): V => { const t = (n / 10) * Math.PI; return [x + Math.cos(t) * wide, r * 0.8 + Math.sin(t) * (high - r * 0.8), z]; });
      kit.next().pipe(skin, arch, r, r); kit.next().pipe(belly, arch.slice(1, -1).map((p) => add(p, [0, -r * 0.42, 0])), r * 0.72, r * 0.72); spines(arch.slice(2, 9), r);
      for (const o of BOTH) foam(x + o * wide, r, z);
    }
    const [hx, hy] = at<[number, number]>({ step1: [30, 78], step2: [24, 80], windup: [10, 88], strike: [54, 46], cast: [22, 84], hurt: [8, 70], dodge: [-2, 66], kneel: [32, 50], use: [40, 44] }, stance, [27, 79]);
    const neck = bend(11, [0, 9, sway * 0.3], [-6, 40, sway], [hx - 34, hy - 6, 0], [hx - 6, hy - 1, 0]);
    kit.next().pipe(skin, neck, 11.6, 8); kit.next().pipe(belly, neck.map((p) => add(p, [3.8, -1.6, 0])), 8.4, 5.6); spines(neck, 9);
    for (const s of BOTH) kit.next().sheet(fin, [[add(neck[3]!, [0, 3, s * 9]), add(neck[2]!, [0, 0, s * 9])], [add(neck[3]!, [-9, 9 + at({ windup: 9, cast: 9, strike: -6 }, stance), s * 27]), add(neck[2]!, [-9, -4, s * 25])]]);
    // Somebody's life ring stayed on.
    const ring = between(neck[4]!, neck[5]!, 0.5); const way = add(neck[5]!, neck[4]!, -1); const turned = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...way).normalize());
    for (let n = 0; n < 8; n++) kit.next().rod(n % 2 ? WHITE : accent, [0, 1, 2].map((q): V => { const t = ((n + q / 2) / 8) * Math.PI * 2; return add(ring, new THREE.Vector3(Math.cos(t) * 11.4, 0, Math.sin(t) * 11.4).applyQuaternion(turned).toArray() as V); }), 2.7);
    foam(0, 12.6, sway * 0.3);
    head([hx, hy, 0], at({ strike: -0.24, windup: 0.14, cast: 0.1, use: -0.5, hurt: 0.24 }, stance));
  });
};

const hammockGhost = spirit([146, 190, 196], false, {
  neck(kit, on) { kit.next().limb([84, 122, 140], on([1, 4, 0]), on([1.4, 8, 0]), 9.4, 7); for (const s of BOTH) kit.next().sheet([84, 122, 140], [[on([-6, 5, s * 5]), on([4, 5, s * 10])], [on([-13, -9, s * 6]), on([-6, -9, s * 14])]]); kit.next().spike([84, 122, 140], on([8, 4, 0]), on([11, -10, 0]), 4.4); },
  head(kit) {
    kit.next().limb([232, 242, 240], [-1, 6, 0], [-1, 9.4, 0], 13.4, 13.4); kit.next().ball([244, 250, 248], [-1.4, 11, 0], [12, 4.6, 12]); kit.next().limb([84, 122, 140], [-1, 6.4, 0], [-1, 8, 0], 13.8, 13.8);
    for (const s of BOTH) kit.next().sheet([84, 122, 140], [[[-13, 7, s * 1.4], [-13, 4, s * 3]], [[-23, 2, s * 3.4], [-22, -4, s * 6]]]);
  },
});

// ---------- on two legs ----------

const FUR: Rgb = [116, 80, 54];
/** It has your purse. */
const capuchin: Monster = {
  skin: FUR, leg: 21, trunk: 23, arm: 16, limb: 4.4, shoulders: 9.6, waist: 8.6, stoop: 0.36, head: 1.12, fists: [92, 66, 48],
  face(kit, hurt, open) {
    const pale: Rgb = [232, 200, 164];
    kit.next().ball(FUR, [-1, 1, 0], [11, 11.4, 11]);
    for (const s of BOTH) { kit.next().ball(pale, [-1, 0, s * 11.4], [2.6, 5, 3.6]); kit.next().ball(pale, [6.4, 2, s * 3.8], [4.4, 5, 4.4]); }
    kit.next().ball(pale, [7.4, -5, 0], [5.6, 4.6, 6.4]);
    kit.next().ball(DARK, [12.4, -2.4, 0], [1, 1.2, 2]);
    maw(kit, 11.6, -6.6, 4, open); fangs(kit, 13, -5.4, true, [-2.4, 2.4], open ? 3.6 : 1.8, 1);
    eyesOf(kit, hurt, 9.6, 2, 3.8, [250, 244, 224], [40, 30, 34], shade(FUR, 0.6));
    kerchief(kit, [204, 62, 54]);
  },
  dress(b) {
    const { kit, on, trunk, pose } = b;
    vest(b, b.accent, 9, 9.8, 0.24, 0.92);
    kit.next().ball(shade(FUR, 1.34), on([6.6, trunk * 0.16, 0]), [3.4, 5.4, 5.4]);
    const root = on([-7, 1, 0]); const s = at({ step1: 6, step2: -6, strike: 9 }, pose);
    kit.next().pipe(FUR, bend(11, root, add(root, [-26, -10, s]), add(root, [-38, 16, s]), add(root, [-24, 32, s * 0.5])), 2.8, 2); kit.pipe(FUR, bend(6, add(root, [-24, 32, s * 0.5]), add(root, [-17, 38, 0]), add(root, [-12, 31, 0]), add(root, [-19, 28, 0])), 2, 1.4);
  },
  over({ kit }, [, left]) { const p = left!.end; kit.next().ball([142, 96, 56], add(p, [3, -6, 0]), [5.6, 6, 5.6]); kit.next().limb([176, 126, 78], add(p, [2, -1.4, 0]), add(p, [1.4, 3, 0]), 2.4, 3.8); glows(kit, () => { for (const [x, y, z] of [[2, 4.6, 0], [0, 4, 2], [4, 3.6, -1.6]] as const) kit.next().ball(GOLD, add(p, [x, y, z]), [2, 0.9, 2]); }); },
};
const cutlassBones: Monster = {
  ...MONSTERS.skeleton, weapon: 'cutlass',
  face(kit, hurt) { buildHead(kit, calm('#e8dfc8', { head: 'skull' }), hurt); if (!hurt) glows(kit, () => kit.ball([120, 230, 200], [10.8, 0.4, -4.1], 1.5)); kit.next().ball(DARK, [10.4, 0.8, 4.4], [1.8, 3.8, 3.8]); kerchief(kit, [186, 52, 48], 11.2); glows(kit, () => kit.next().ball(GOLD, [11.8, -7, 1.6], [1, 1.4, 1.2])); },
  dress(b) {
    const { kit, on, trunk } = b;
    // A striped shirt, open on the ribs.
    for (let k = 0; k < 7; k++) kit.next().sheet(k % 2 ? [70, 98, 134] : [226, 220, 204], [k, k + 1].map((n) => Array.from({ length: 13 }, (_, m): V => { const t = 0.62 + (m / 12) * (Math.PI * 2 - 1.24); return on([Math.cos(t) * 10.6, trunk * (0.98 - n * 0.125) - (k === 6 && n === 7 && m % 2 ? 4 : 0), Math.sin(t) * 13]); })));
    kit.next().limb(b.accent, on([0, -1, 0]), on([0, 4.4, 0]), 9.4, 9.4, 0.86); kit.next().spike(b.accent, on([3, 1, 8]), on([4, -17, 11]), 3.6, 0.5);
  },
};
const SOAKED: Rgb = [126, 158, 160];
const soaked: Monster = {
  ...MONSTERS['shambling-zombie'], skin: SOAKED, feet: 'boots', legs: [72, 94, 124],
  face(kit, hurt, open) {
    kit.ball(SOAKED, [0, 0, 0], [11, 12, 11]); kit.ball(shade(SOAKED, 1.08), [3.6, -6.6, 0], [8, 6.4, 8.4]);
    maw(kit, 11, -7.4, 4, true); if (open) kit.next().limb(WATER, [11, -8, 0], [17, -17, 0], 2.4, 1.2);
    glows(kit, () => { for (const s of BOTH) { kit.next().ball(shade(SOAKED, 0.5), [8.8, 1.6, s * 4.4], [2.6, 3.6, 3.6]); if (hurt) kit.box(DARK, [11.4, 1.6, s * 4.4], [0.8, 1.2, 4.4]); else kit.ball([232, 250, 240], [10.2, 1.6, s * 4.3], 2.4); } });
    kit.next().ball([54, 70, 68], [-3, 4.6, 0], [10, 9.6, 10.6]);
    for (const [x, z, long] of [[7, 7, 14], [8.6, -5, 11], [2, 11, 19], [2, -11, 20], [-8, 8, 24], [-9, -4, 26]] as const) weed(kit, [x, 9 - Math.abs(z) * 0.3, z], long, Math.sign(z));
    kit.next(); for (const k of [0, 1, 2, 3, 4]) kit.spike([238, 140, 80], [-2, 14, 0], [-2 + Math.cos(k * 1.256) * 7, 15, Math.sin(k * 1.256) * 7], 2.4, 0.6);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    vest(b, [206, 214, 204], 10, 13, 0, 0.94); striped(b, [78, 104, 136], 10.8, 14);
    belted(b, 11.4);
    weed(kit, on([9, trunk * 0.92, 5]), 18, 1); weed(kit, on([8, trunk * 0.94, -6]), 14, -1); weed(kit, on([10, 2, -4]), 15, -1, shade(WEED, 1.2));
    barnacle(kit, on([10, trunk * 0.4, 6]), [1, 0, 0.3]); kit.next().rod(b.accent, [on([9.6, trunk * 0.98, -7]), on([11.4, trunk * 0.82, 0]), on([9.6, trunk * 0.98, 7])], 2);
    // The water that comes along.
    if (b.pose !== 'down') { kit.next().limb(WATER, [0, 0, 0], [0, 1, 0], 21, 19, 1); kit.next().rod(FOAM, Array.from({ length: 17 }, (_, n): V => { const t = (n / 16) * Math.PI * 2; return [Math.cos(t) * 20, 1.2, Math.sin(t) * 20]; }), 1); }
  },
};
const HULL: Rgb = [122, 128, 116];
const crusted: Monster = {
  ...MONSTERS['fanged-skull'], skin: HULL,
  face(kit, hurt, open) {
    kit.ball(HULL, [0, 1, 0], [10.4, 11.4, 9.8]); kit.ball(HULL, [4.6, -6, 0], [7.4, 5.6, 7]);
    maw(kit, 9.6, -7, 5, true); fangs(kit, 12.2, -4, true, [-4, -1.4, 1.4, 4], 4.4); fangs(kit, 11.8, open ? -12 : -10, false, [-2.8, 0, 2.8], 3.4);
    glows(kit, () => { for (const s of BOTH) { kit.next().ball([36, 44, 48], [8.6, 2, s * 4.4], [2.6, 3.6, 3.4]); if (hurt) kit.box(DARK, [11.2, 2, s * 4.4], [0.8, 1.2, 4]); else kit.ball([150, 246, 190], [10.4, 2, s * 4.3], 1.9); } });
    for (const [x, y, z, r] of [[-2, 12, 0, 4.4], [4, 10, 5, 3.4], [3, 11, -5, 3.8], [-8, 8, 5, 4], [-8, 8, -5, 3.4], [-1, 6, 9, 3.2], [-2, 5, -9.4, 3.6]] as const) barnacle(kit, [x, y, z], add([0, 0, 0], [x / 12, y / 12, z / 12]), r);
  },
  dress(b) {
    MONSTERS['fanged-skull'].dress(b);
    const { kit, on, trunk } = b;
    // Its back is the bottom of a ship.
    for (const [y, z, r] of [[1, 0, 5], [0.9, 7, 4.4], [0.9, -7, 4], [0.66, 3, 4.6], [0.66, -4, 4.2], [0.42, 6, 3.6], [0.4, 0, 4.2], [0.4, -6, 3.6], [0.16, 2, 3.4]] as const) barnacle(kit, on([-6.4, trunk * y, z]), [-0.8, 0.5, z * 0.05], r);
    kit.next().rod([196, 168, 116], [on([7, trunk * 0.94, -8]), on([9.4, trunk * 0.6, 0]), on([7, trunk * 0.2, 8])], 1.8); kit.next().ball(b.accent, on([9.4, trunk * 0.6, 0]), [2.6, 3.4, 3.4]);
    weed(kit, on([8, trunk * 0.2, 4]), 13, 1);
  },
  over({ kit }, arms) { for (const { from, elbow } of arms) { barnacle(kit, add(from, [0, 3, 0]), [0, 1, 0], 3.8); barnacle(kit, add(elbow, [-2, 1.4, 0]), [-0.7, 0.7, 0], 3); } },
};
const GREMLIN: Rgb = [86, 146, 152];
/** Ears like fins, and always hungry. */
const gremlinFace = (kit: Kit, hurt: boolean, open: boolean) => {
  kit.ball(GREMLIN, [0, 0, 0], [11.4, 11, 11.8]); kit.ball(GREMLIN, [3.4, -6, 0], [8, 6, 8.4]);
  for (const s of BOTH) { kit.next().sheet(shade(GREMLIN, 1.3), [[[0, 6, s * 9], [-1, 0, s * 10], [0, -5, s * 9]], [[-8, 19, s * 25], [-7, 5, s * 24], [-5, -9, s * 19]]]); for (const y of [6, 0.4, -4.6]) kit.next().limb(shade(GREMLIN, 0.7), [0, y, s * 9.4], [-7.6 + Math.abs(y) * 0.1, y * 2.6 + 3, s * 24], 1.2, 0.7); }
  kit.next().ball(MOUTH, [9.4, -7, 0], [3.4, open ? 5 : 2.8, 7]); fangs(kit, 12, -4.6, true, [-5, -2.6, 0, 2.6, 5], 3.2); fangs(kit, 11.6, open ? -11.4 : -9.4, false, [-3.8, -1.2, 1.2, 3.8], 2.8);
  eyesOf(kit, hurt, 10, 2.4, 5, [255, 236, 110], [40, 30, 34], shade(GREMLIN, 0.5));
};
const forkImp: Monster = {
  ...MONSTERS['goblin-head'], skin: GREMLIN, weapon: 'tableFork', face: gremlinFace,
  dress(b) {
    const { kit, on, trunk } = b;
    // A sack for a shirt, and a biscuit in the belt.
    vest(b, [186, 156, 108], 9.4, 11.4, -0.1, 0.94); kit.next().sheet([186, 156, 108], [[2, 1], [-9, 1.16]].map(([y, w]) => Array.from({ length: 15 }, (_, n): V => { const t = (n / 14) * Math.PI * 2; return [b.hips[0] + Math.cos(t) * 9.6 * w!, b.hips[1] + y! + (y! < 0 && n % 2 ? 4 : 0), Math.sin(t) * 11 * w!]; })));
    kit.next().rod([150, 118, 76], [on([-8, 4, -8]), on([9, 3, -7]), on([11.6, 3, 0]), on([9, 3, 7]), on([-8, 4, 8])], 1.8);
    kit.next().limb([226, 178, 110], on([10.6, 1, 5]), on([12.4, 1, 5.4]), 4.4, 4.4); kit.next().box(b.accent, on([10.6, trunk * 0.62, -3]), [1.6, 6, 6]);
  },
};
const ladleImp: Monster = {
  ...MONSTERS.goblin, skin: GREMLIN, weapon: 'ladle', waist: 13,
  face(kit, hurt, open) { gremlinFace(kit, hurt, open); kit.next().limb(WHITE, [-1, 7, 0], [-1, 13, 0], 10.6, 10.6); kit.next(); round(7, (c, s) => kit.ball(WHITE, [-1 + c * 6.4, 17, s * 6.4], [6, 5.4, 6])); kit.ball(WHITE, [-1, 20, 0], [7, 5, 7]); kit.next().rod([60, 80, 84], [[13, -3, 6], [13.4, -4.6, 1.4], [13.4, -4.6, -1.4], [13, -3, -6]], 1.1); },
  dress(b) {
    const { kit, on, trunk, hips, pose } = b;
    vest(b, b.accent, 13, 12); kit.next().ball(b.accent, on([3, trunk * 0.3, 0]), [12.4, 9, 13]);
    const low = pose === 'down' ? hips[1] - 14 : Math.max(4, hips[1] - 15);
    kit.next().sheet(WHITE, [[trunk * 0.86, 0.5, 12], [trunk * 0.46, 0.8, 16.6], [2, 0.9, 16.8]].map(([y, w, x]) => [-1, -0.5, 0, 0.5, 1].map((z): V => on([x! - z * z * 3.4, y!, z * 13 * w!]))).concat([[-1, -0.5, 0, 0.5, 1].map((z): V => [hips[0] + 16 - z * z * 3, low, z * 13])]));
    for (const [y, z] of [[0.6, 4], [0.3, -5], [0.1, 3]] as const) kit.next().ball([186, 116, 60], on([16.6, trunk * y, z]), [1.2, 2.4, 2.6]);
  },
};
const SHARK: Rgb = [112, 134, 152];
const greyFin: Monster = {
  skin: SHARK, leg: 32, trunk: 34, arm: 15.5, limb: 7, shoulders: 18.4, waist: 13, stoop: 0.16, head: 0.96, weapon: 'anchor', feet: 'boots', legs: [84, 66, 58],
  face(kit, hurt, open) {
    const pale: Rgb = [226, 232, 234];
    kit.ball(SHARK, [-2, 0, 0], [13, 12, 11.6]); kit.limb(SHARK, [0, 2, 0], [22, 4, 0], 11, 3.4); kit.ball(SHARK, [21, 4, 0], [4.4, 3, 3.6]);
    if (open) kit.next().ball(MOUTH, [9, -5.6, 0], [8, 5, 7]);
    kit.next().limb(pale, [-2, -7, 0], [13, open ? -13 : -7.4, 0], 9, 4.4, 0.9);
    glows(kit, () => { for (const s of BOTH) for (let n = 0; n < 5; n++) { const [x, z] = [14.6 - n * 2.6, s * (1.4 + n * 1.6)]; kit.spike(TOOTH, [x, -2.6, z], [x, -7.4, z], 1.7); if (open) kit.spike(TOOTH, [x - 1, -10.4, z], [x - 1, -6.4, z], 1.4); } });
    kit.next().spike(shade(SHARK, 0.86), [-6, 7, 0], [-15, 29, 0], 9, 0.34);
    for (const s of BOTH) { kit.next(); for (const x of [-3, -6, -9]) kit.box(shade(SHARK, 0.5), [x, -3, s * 10.8], [1.2, 6.4, 1.6]); }
    eyesOf(kit, hurt, 8.4, 4.6, 7.4, [250, 214, 80], [30, 26, 34], shade(SHARK, 0.5)); kit.next().rod([198, 206, 210], [[6, 10, 6.4], [11, 5, 9.8], [9, -1, 10]], 0.9);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    kit.next().ball([226, 232, 234], on([7, trunk * 0.5, 0]), [7.4, trunk * 0.4, 11]);
    // An open waistcoat over it.
    kit.next().sheet(b.accent, [0.98, 0.6, 0.1].map((y, i) => Array.from({ length: 15 }, (_, n): V => { const t = 0.66 + (n / 14) * (Math.PI * 2 - 1.32); const r = [17.6, 17.4, 14.6][i]!; return on([Math.cos(t) * r * 0.86, trunk * y, Math.sin(t) * r * 1.1]); })));
    kit.next().spike(shade(SHARK, 0.86), on([-9, trunk * 0.86, 0]), on([-25, trunk * 0.98, 0]), 9, 0.3); belted(b, 14.4);
  },
};
const ISLAND: Rgb = [168, 116, 80];
/** Flowers in the hair and round the neck, and the nearest tree in both hands. */
const flowerGiant: Monster = {
  ...MONSTERS.ogre, skin: ISLAND, weapon: 'palmTree',
  face(kit, hurt, open) {
    const hair: Rgb = [44, 34, 36];
    kit.ball(ISLAND, [0, 0, 0], [11.4, 11, 11.4]); kit.ball(ISLAND, [3.4, -7.4, 0], [10.6, 7.6, 11.4]); kit.next().ball(shade(ISLAND, 1.14), [12, -2.6, 0], [4, 3.4, 4.6]);
    maw(kit, 12.6, -9, 6, open); fangs(kit, 14.6, -10.4, false, [-4], 3.4, 1.6);
    eyesOf(kit, hurt, 10, 3, 4.2, [250, 244, 224], [40, 30, 34], hair);
    kit.next().ball(hair, [-3.4, 5, 0], [11, 9.6, 12.4]); for (const s of BOTH) kit.next().pipe(hair, [[-4, 2, s * 10], [-6, -8, s * 13], [-4, -19, s * 13]], 4.6, 2.4);
    round(9, (c, s, k) => { const p: V = [c * 11.6 - 0.8, 9, s * 12]; if (k % 2) kit.next().spike([84, 146, 72], p, add(p, [c * 5, 3, s * 5]), 3, 0.5); else { kit.next().ball([244, 196, 74], add(p, [c * 1.6, 0.6, s * 1.6]), 1.6); round(5, (a, d) => kit.ball([238, 108, 128], add(p, [c - s * a * 2.6, d * 2.6, s + c * a * 2.6]), 1.9)); } });
  },
  dress(b) {
    const { kit, on, trunk, hips, pose } = b;
    kit.next().ball(ISLAND, on([6, trunk * 0.32, 0]), [16, 15.4, 18.4]);
    kit.next(); for (let n = 0; n < 11; n++) { const t = (n / 10 - 0.5) * 3; const p = on([Math.cos(t) * 19 + 1, trunk * (1 - Math.cos(t) * 0.36), Math.sin(t) * 16]); kit.ball(n % 2 ? WHITE : b.accent, p, 3.4); }
    // A skirt of leaves.
    const low = pose === 'down' ? hips[1] - 16 : Math.max(4, hips[1] - 17);
    for (let n = 0; n < 18; n++) { const t = (n / 18) * Math.PI * 2; const p: V = [hips[0] + Math.cos(t) * 16, hips[1] + 5, Math.sin(t) * 19.4]; kit.next().spike(n % 2 ? [104, 154, 74] : [140, 160, 80], p, [hips[0] + Math.cos(t) * 21, low + (n % 3) * 2, Math.sin(t) * 24], 4.6, 0.6); }
    kit.next().limb([150, 108, 66], on([0, 0, 0]), on([0, 5, 0]), 20, 19.6, 0.82);
    // Marks of ink on one shoulder.
    for (const y of [0.9, 0.8, 0.7]) kit.next().rod([60, 72, 92], [on([15, trunk * y, 8]), on([12, trunk * y, 14]), on([5, trunk * y, 19])], 1);
  },
};
const weedy: Monster = {
  ...MONSTERS.troll, skin: [74, 116, 84],
  face(kit, hurt, open) {
    const c: Rgb = [74, 116, 84];
    kit.ball(c, [0, 0, 0], [11, 11.4, 10.6]); kit.ball(c, [4, -8, 0], [10, 7, 10]);
    kit.next().ball(MOUTH, [11.4, -9.4, 0], [3.4, open ? 5 : 2.4, 7.6]); fangs(kit, 14, open ? -12.6 : -10.6, false, [-5, 0, 5], 4.6, 1.6);
    for (const s of BOTH) { kit.next().ball(shade(c, 1.2), [6, 6, s * 6], [5.4, 5.4, 5]); glows(kit, () => { if (hurt) kit.next().box(DARK, [11, 6, s * 6.4], [1.4, 1.6, 6]); else { kit.next().ball([250, 236, 150], [9, 6.4, s * 6.4], 3.8); kit.ball(DARK, [12.2, 6.4, s * 6.4], 1.6); } }); kit.next().sheet(shade(c, 0.8), [[[-2, 2, s * 9.6], [-3, -5, s * 9.6]], [[-11, 8, s * 18], [-12, -8, s * 16]]]); }
    for (const [x, z, long] of [[8, 3, 7], [8, -3, 8], [3, 10, 21], [3, -10, 20], [-6, 10, 27], [-6, -10, 28], [-10, 4, 30], [-10, -4, 27], [0, 11, 14]] as const) weed(kit, [x, 11 - Math.abs(z) * 0.3, z], long, Math.sign(z), z % 4 ? WEED : [106, 146, 66]);
    kit.next().ball([106, 146, 66], [-2, 9, 0], [9.6, 5.4, 9]); kit.next().spike([238, 140, 80], [-2, 13, 0], [3, 20, 4], 2.4, 0.6);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    for (let k = 0; k < 3; k++) for (let n = 0; n < 9; n++) { const t = ((n + k / 2) / 9) * Math.PI * 2; const r = [15, 14, 12][k]!; const p = on([Math.cos(t) * r * 0.82, trunk * [0.96, 0.6, 0.2][k]!, Math.sin(t) * r * 1.12]); weed(kit, p, 15 + (n % 3) * 4, Math.sin(t) > 0 ? 1 : -1, (n + k) % 3 ? WEED : [106, 146, 66]); }
    kit.next().rod([196, 168, 116], [on([13, trunk * 0.92, -10]), on([15, trunk * 0.6, 0]), on([12, trunk * 0.24, 11])], 2); kit.next().ball(b.accent, on([16, trunk * 0.6, 0]), [4, 5, 5]); barnacle(kit, on([4, trunk * 0.98, 15]), [0, 1, 0.3], 4);
  },
  over({ kit }, arms) { arms.forEach(({ from, elbow, end }, i) => { for (const [p, n] of [[from, 0], [between(from, elbow, 0.6), 1], [elbow, 2], [between(elbow, end, 0.5), 3]] as const) weed(kit, add(p, [0, -2, i ? -3 : 3]), 13 + n * 2, i ? -1 : 1, n % 2 ? [106, 146, 66] : WEED); }); },
};
const NARWHAL: Rgb = [146, 164, 178];
const hornedHelm: Monster = {
  skin: NARWHAL, leg: 32, trunk: 34, arm: 16, limb: 7.4, shoulders: 19, waist: 14, stoop: 0.18, head: 0.94, feet: 'boots', legs: [92, 104, 120], boots: [70, 78, 92], sleeves: [120, 132, 146], fists: [92, 104, 120],
  face(kit, hurt, open) {
    kit.ball(NARWHAL, [0, 0, 0], [13.4, 12.6, 12.4]); kit.ball(NARWHAL, [8, 0.6, 0], [9.4, 9.4, 10]);
    kit.next().ball([230, 236, 238], [5, -7, 0], [10, 5.6, 9.4]); maw(kit, 14.4, -5.4, 5, open);
    for (const [x, y, z] of [[2, 11, 4], [-4, 11, -4], [8, 8, -5], [-9, 6, 6], [6, 6.6, 7.6], [-6, 4, -10.6]] as const) kit.next().ball(shade(NARWHAL, 0.62), [x, y, z], [2.4, 1.6, 2.4]);
    eyesOf(kit, hurt, 12.4, 3, 7.6, [250, 244, 224], [40, 50, 70], shade(NARWHAL, 0.5));
    // Its horn, with a groove that winds up it.
    const [a, b]: [V, V] = [[14, 7, 0], [44, 24, 0]];
    kit.next().spike([246, 238, 214], a, b, 4);
    kit.next().rod([196, 176, 134], Array.from({ length: 25 }, (_, n): V => { const q = n / 27; const t = q * 26; const r = 4.1 * (1 - q); return add(between(a, b, q), [-Math.cos(t) * r * 0.5, Math.cos(t) * r * 0.86, Math.sin(t) * r]); }), 0.7);
    // A helmet, open for the horn.
    kit.next().ball(STEEL, [-4.4, 4, 0], [13, 12, 13]); kit.next().limb(GOLD, [2, 13, -9], [2, 13, 9], 1.6, 1.6); kit.next().spike([198, 60, 52], [-4, 14, 0], [-20, 22, 0], 5, 0.4);
  },
  dress(b) {
    const { kit, on, trunk } = b;
    const steel: Rgb = [150, 162, 176];
    kit.as('metal', () => vest(b, steel, 14.6, 19.6, 0.06, 0.94)); kit.as('metal', () => kit.next().ball(shade(steel, 1.2), on([7, trunk * 0.66, 0]), [10, trunk * 0.26, 15]));
    kit.next().sheet(b.accent, [[0.86, 16.6], [0.44, 17.4], [0.02, 14.6], [-0.4, 14]].map(([y, x]) => [-6, 0, 6].map((z): V => on([x! + (z ? 0 : 1.2), trunk * y!, z]))));
    kit.next().pipe(GOLD, [on([18.8, trunk * 0.5, 0]), on([18.8, trunk * 0.72, 0])], 1.1, 1.1); kit.pipe(GOLD, [on([18.4, trunk * 0.56, -4]), on([18.8, trunk * 0.5, 0]), on([18.4, trunk * 0.56, 4])], 1.1, 1.1);
    belted(b, 16);
  },
  over({ kit }, arms) { arms.forEach(({ from, elbow }, i) => kit.as('metal', () => { kit.next().ball([176, 188, 200], add(from, [0, 2, i ? -1.6 : 1.6]), [9.4, 7.4, 8.6]); kit.next().ball([176, 188, 200], elbow, 6.6); })); },
};

export const SEA = {
  'ringed-rat': beast(ringed), 'cliff-bat': wild(batOf([88, 96, 112], [58, 62, 84])), capuchin: upright(capuchin), 'leaf-legs': wild(spiderOf([70, 118, 66], [236, 206, 84], true)), 'wide-claws': smaller(wideCrab), 'eight-arms': armed([196, 96, 82], [246, 206, 184], false),
  'long-jaws': crawling, 'cutlass-bones': upright(cutlassBones), soaked: upright(soaked), crusted: upright(crusted), 'hammock-ghost': wild(hammockGhost), 'grey-cloud': greyCloud, 'fork-imp': upright(forkImp), 'ladle-imp': upright(ladleImp),
  'grey-fin': upright(greyFin), 'wave-singer': waveSinger, 'flower-giant': upright(flowerGiant), weedy: upright(weedy), 'horned-helm': upright(hornedHelm), 'humped-serpent': smaller(humpedSerpent), 'many-arms': armed([136, 66, 104], [232, 176, 196], true),
} satisfies Record<string, Build>;
export type SeaName = keyof typeof SEA;
