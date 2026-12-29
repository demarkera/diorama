/** Creatures with a body like nobody else's: wings, eight legs, coils, or only a cloth in the air. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { blend, DARK, shade } from '../people.js';
import { beastEyes, beastTeeth, loft, lock } from './beast.js';
import { BOTH, eyesOf } from './head.js';
import { add, bend, between, joint, type Kit, type V } from './kit.js';
import { at, type Stance } from './person.js';

export type Wild = (kit: Kit, stance: Stance, accent: Rgb, hide?: DragonHide) => void;
const TOOTH: Rgb = [248, 243, 226];
const MOUTH: Rgb = [104, 22, 32];
const HORN: Rgb = [232, 220, 190];
export const roars = (s: Stance) => s === 'windup' || s === 'strike' || s === 'cast';
export const shut = (s: Stance) => s === 'hurt' || s === 'down';
/** Wings: 1 is raised, -1 is beaten down. */
export const BEAT: Partial<Record<Stance, number>> = { idle: 0.45, step1: 1, step2: -0.7, windup: 1, strike: 0.5, cast: 0.85, hurt: -0.8, down: -0.1, dodge: 0.9, kneel: -0.5, use: 0.3 };

/** A skin between bones, on both sides: from the shoulder over the wrist to the tip. `back`: how far the wing sweeps back. */
export function skinWings(kit: Kit, c: Rgb, web: Rgb, from: V, span: number, deep: number, up: number, back: number, r: number) {
  for (const s of BOTH) {
    const p = (q: number, y: number, x = 0): V => [from[0] - back * q + x, from[1] + y, s * (from[2] + span * q)];
    const wrist = p(0.42, 4 + up * span * 0.4, 5);
    const tip = p(1, -4 + up * span * 0.42);
    const ends = [p(0.86, -deep * 0.62 + up * span * 0.22, -deep * 0.3), p(0.6, -deep * 0.85 + up * span * 0.12, -deep * 0.42), p(0.32, -deep * 0.8 + up * span * 0.04, -deep * 0.36)];
    const root: V = [from[0] - deep * 0.3, from[1] - deep * 0.62, s * from[2]];
    // The rim, and below it the scallops between the fingers.
    const rim = [from.map((v, i) => (i === 2 ? s * v : v)) as V, between([from[0], from[1], s * from[2]], wrist, 0.5), wrist, between(wrist, tip, 0.35), between(wrist, tip, 0.7), tip];
    const hem = [root, between(root, ends[2]!, 0.6), ends[2]!, between(ends[1]!, wrist, 0.12), between(ends[0]!, wrist, 0.1), tip];
    kit.next().sheet(web, [rim, rim.map((q, i) => between(q, hem[i]!, 0.5)), hem]);
    kit.next().pipe(c, [rim[0]!, wrist], r * 1.1, r);
    kit.pipe(c, [wrist, tip], r, r * 0.5);
    for (const e of ends) kit.pipe(c, [wrist, e], r * 0.72, r * 0.35);
    kit.next().spike(HORN, wrist, add(wrist, [3, r * 3.2, 0]), r * 0.8);
  }
}

export const batOf = (fur: Rgb, web: Rgb): Wild => (kit, stance) => {
  const down = stance === 'down';
  const y = down ? 9 : at({ idle: 50, step1: 54, step2: 46, windup: 58, strike: 42, cast: 52, hurt: 47, dodge: 60, kneel: 30, use: 46 }, stance);
  const x = at({ windup: -6, strike: 9, hurt: -5, dodge: -8 }, stance);
  const whole = new THREE.Matrix4().makeTranslation(x, y, 0).multiply(new THREE.Matrix4().makeRotationZ(down ? 1.35 : at({ idle: -0.15, strike: -0.6, windup: 0.3, hurt: 0.35 }, stance)));
  kit.within(whole, () => {
    skinWings(kit, fur, web, [-1, 5, 6], down ? 48 : 58, 27, down ? 0 : at(BEAT, stance), 6, 2);
    kit.next().as('fur', () => loft(kit, fur, [[[-1, -13, 0], 4.6, 5.4], [[0, -5, 0], 8.2, 8.4], [[1, 4, 0], 10, 10.5], [[2, 12, 0], 7.4, 7.8]], 9));
    kit.next().ball(shade(fur, 1.3), [4, -2, 0], [7, 9, 7]);
    for (const s of BOTH) { kit.next().limb(shade(fur, 0.6), [-1, -12, s * 4], [0, -18, s * 5], 1.8, 1.4); for (const n of [-1, 1]) kit.spike(HORN, [0, -18, s * 5 + n], [3, -22, s * 5 + n * 2], 0.9); }
    kit.next().ball(fur, [4, 15, 0], [10, 9.4, 11]);
    kit.next().ball(shade(fur, 1.35), [11, 12.4, 0], [4.6, 4, 5]);
    kit.ball(DARK, [15, 13.6, 0], [1.4, 1.4, 2]);
    if (roars(stance)) kit.next().ball(MOUTH, [12.6, 8.6, 0], [3, 3, 3.6]);
    kit.next();
    beastTeeth(kit, 14, 10, 2, 4.4);
    for (const s of BOTH) { kit.next().spike(fur, [2, 20, s * 6], [-1, 39, s * 12], 6, 0.6); kit.spike([196, 128, 132], [4, 21, s * 6.4], [1.4, 35, s * 11], 3.6, 0.5); }
    beastEyes(kit, shut(stance), [11.4, 17.4, 5], 2.1, [255, 80, 60]);
  });
};

/** `hairy`: on its legs too, in rings of the other color. */
export const spiderOf = (hide: Rgb, mark: Rgb, hairy = false): Wild => (kit, stance) => {
  const down = stance === 'down';
  const y = at({ idle: 32, step1: 33, step2: 31, windup: 38, strike: 30, cast: 38, hurt: 24, down: 15, dodge: 26, kneel: 18, use: 28 }, stance);
  const x = at({ windup: -9, strike: 12, hurt: -7, dodge: -10 }, stance);
  const rear = stance === 'windup' || stance === 'cast';
  // Dead ones lie on their backs, the legs drawn in.
  for (const s of BOTH) for (const [n, [a, long]] of ([[0.62, 46], [0.2, 40], [-0.28, 40], [-0.78, 50]] as [number, number][]).entries()) {
    const from: V = [x + 4 + a * 8, y + (down ? 3 : 0), s * 9];
    const step = at({ step1: 6, step2: -6 }, stance) * (n % 2 ? 1 : -1) * s;
    const way = [Math.sin(a * 1.45), Math.cos(a * 1.45)] as const;
    let foot: V = down ? [x + 4 + a * 12, y + 30, s * 7] : [x + 4 + way[0] * long + step, 1.5, s * (9 + way[1] * long)];
    if (n === 0 && rear) foot = [x + 46, y + 40, s * 16];
    if (n === 0 && stance === 'strike') foot = [x + 50, y + 4, s * 10];
    const [knee, end] = joint(from, foot, down ? 21 : 32, down ? 21 : 38, down ? [way[0], 0, s * way[1]] : n === 0 && rear ? [1, 0.1, s * 0.3] : [0, 1, 0]);
    // Swollen in the middle of each part, thin at the joints, and a sharp end.
    kit.next();
    loft(kit, hide, [[from, 2.6, 2.6], [between(from, knee, 0.55), 3.5, 3.5], [knee, 2.4, 2.4]], 6);
    kit.next();
    loft(kit, shade(hide, 0.82), [[knee, 2.3, 2.3], [between(knee, end, 0.35), 2.7, 2.7], [between(knee, end, 0.72), 1.5, 1.5], [end, 0.4, 0.4]], 6);
    kit.ball(shade(mark, 0.85), knee, 2.8);
    if (hairy) { kit.limb(mark, between(knee, end, 0.42), between(knee, end, 0.58), 2.5, 2.3); for (const q of [0.25, 0.55, 0.85]) for (const o of BOTH) kit.next().spike(shade(hide, 1.3), between(from, knee, q), add(between(from, knee, q), [o * 5, 5.4, s * 2]), 1.3); }
  }
  const rise = y + (down ? 1 : 9);
  kit.next();
  loft(kit, hide, [[[x - 46, rise - 1, 0], 7, 7.4], [[x - 34, rise + 0.4, 0], 18.4, 19.6], [[x - 18, rise, 0], 17.6, 18], [[x - 6, rise - 4, 0], 8, 8.4], [[x, y, 0], 5, 5.4]], 10);
  const top = down ? -1 : 1;
  for (const [px, r] of [[-32, 5], [-20, 4]] as const) kit.next().ball(mark, [x + px, y + (down ? 1 : 9) + top * 17.4, 0], [r, 2.6, r]);
  kit.next();
  for (let n = 0; n < 9; n++) { const t = n * 2.4; kit.spike(shade(hide, 1.35), [x - 26 + Math.cos(t) * 17, y + 9 * top + top * 12, Math.sin(t) * 12], [x - 28 + Math.cos(t) * 22, y + 9 * top + top * 19, Math.sin(t) * 17], 1.6); }
  kit.next().ball(shade(hide, 1.12), [x + 6, y, 0], [15, 10.4, 13]);
  const h: V = [x + 21, y + at({ strike: -2, windup: 4 }, stance), 0];
  kit.next().ball(shade(hide, 1.05), h, [9.4, 8.6, 9.4]);
  for (const s of BOTH) {
    kit.next().limb([54, 36, 42], add(h, [6, -4, s * 3.6]), add(h, [10, -9, s * 4]), 2.8, 2);
    kit.spike([240, 232, 206], add(h, [10, -8.6, s * 4]), add(h, [roars(stance) ? 14 : 10, -17, s * (roars(stance) ? 5 : 2.6)]), 1.6);
  }
  kit.next();
  for (const [ex, ey, ez, r] of [[7.6, 2.4, 2.4, 2], [6, 3, 6.2, 1.6], [6.4, 5.8, 2, 1.3], [4.6, 6, 5, 1.2]] as const) for (const s of BOTH) {
    kit.kept(() => {
      if (shut(stance)) return kit.box(DARK, add(h, [ex + 1, ey, s * ez]), [1, 0.8, r * 1.8]);
      kit.ball([255, 90, 60], add(h, [ex, ey, s * ez]), r);
      kit.ball([255, 230, 200], add(h, [ex + r * 0.8, ey + r * 0.4, s * ez]), r * 0.35);
    });
  }
};

/** With a hood behind the head, with a rattle at the end of the tail, or with neither. */
export const snakeOf = (skin: Rgb, belly: Rgb, tail: 'plain' | 'rattle' | 'bare' = 'plain'): Wild => (kit, stance) => {
  const rattle = (from: V, to: V) => { for (let n = 0; n < 5; n++) kit.next().ball(n % 2 ? [232, 214, 170] : [196, 168, 118], between(from, to, n / 4), 3.8 - n * 0.42); };
  const sway = at({ step1: 6, step2: -6 }, stance);
  const spots = (points: V[], r: number) => points.forEach((p, i) => i % 2 && kit.next().ball(shade(skin, 0.5), add(p, [0, r * 0.62, 0]), [r * 0.66, r * 0.5, r * 0.66]));
  if (stance === 'down') {
    const body = bend(16, [-62, 5, 10], [-24, 5, -40], [6, 5, 46], [44, 6, -4]);
    kit.next().as('scale', () => loft(kit, skin, body.map((p, i) => [p, 2.4 + i * 0.29, 2.4 + i * 0.29]), 8));
    spots(body, 6);
    kit.next().ball(skin, [56, 5, -8], [13, 5, 9]);
    kit.next().limb([214, 50, 60], [67, 3, -10], [76, 2, -13], 0.9, 0.6);
    beastEyes(kit, true, [61, 9, 4], 1.8, DARK);
    if (tail === 'rattle') rattle([-62, 5, 10], [-74, 5, 16]);
    return;
  }
  // Two coils with the tail out behind, and the neck up out of them.
  for (const [y, r, thick] of [[7, 27, 8], [20, 20, 7.6]] as const) {
    const ring = Array.from({ length: 17 }, (_, n): V => { const t = (n / 16) * Math.PI * 2; return [-8 + Math.cos(t) * r, y + Math.sin(t) * 1.5, Math.sin(t) * r]; });
    kit.next().as('scale', () => loft(kit, shade(skin, y > 10 ? 1 : 0.88), ring.map((p) => [p, thick, thick]), 8));
    spots(ring, thick);
  }
  const taper = (points: V[], a: number, b: number) => kit.next().as('scale', () => loft(kit, shade(skin, 0.85), points.map((p, i) => [p, a + ((b - a) * i) / (points.length - 1), a + ((b - a) * i) / (points.length - 1)]), 8));
  if (tail !== 'rattle') taper(bend(7, [-26, 7, 14], [-44, 6, 22], [-46, 5, sway], [-62, 4, 6 + sway]), 6, 1);
  // Up beside the coils, to be heard.
  else { taper(bend(7, [-22, 8, 18], [-50, 6, 24], [-46, 20, 20], [-40 + sway * 0.5, 42, 18 + sway]), 6, 2.6); rattle([-40 + sway * 0.5, 45, 18 + sway], [-36 + sway, 62, 18 + sway * 1.6]); }
  const [hx, hy] = at<[number, number]>({ idle: [20, 66], step1: [24, 64], step2: [17, 67], windup: [-2, 76], strike: [58, 40], cast: [12, 78], hurt: [0, 52], dodge: [-14, 58], kneel: [22, 40], use: [34, 30] }, stance, [20, 66]);
  const neck = bend(9, [-8, 22, 0], [-34, 40, 0], [hx - 34, hy - 10, 0], [hx - 4, hy - 2, 0]);
  kit.next().as('scale', () => loft(kit, skin, neck.map((p, i) => [p, 8.4 - i * 0.2, 8.4 - i * 0.2]), 9));
  kit.next().as('scale', () => loft(kit, belly, neck.slice(2).map((p, i) => [add(p, [3.4, -1.6, 0]), 5.6 - i * 0.14, 5.6 - i * 0.14]), 7));
  if (tail === 'plain') {
    // The hood.
    const [a, b] = [neck.at(-3)!, neck.at(-1)!];
    kit.next().ball(shade(skin, 0.88), add(between(a, b, 0.6), [-1, 0, 0]), [5, 13, 15]);
    kit.next().ball(belly, add(between(a, b, 0.6), [2.4, -0.6, 0]), [4, 10.4, 10.6]);
    kit.next();
    for (const n of [-6, -1, 4]) kit.box(shade(belly, 0.7), add(between(a, b, 0.6), [5.8 - Math.abs(n) * 0.12, n - 1, 0]), [1.4, 1.3, 13]);
  } else { spots(neck, 7); for (const s of BOTH) kit.next().ball(skin, [hx - 3, hy + 0.6, s * 6.4], [7.4, 5.4, 5]); }
  const open = roars(stance);
  // A flat wedge of a head, wide at the jaws.
  kit.next().as('scale', () => loft(kit, skin, [[[hx - 6, hy + 0.6, 0], 5.6, 6.4], [[hx + 1, hy + 1.4, 0], 6.4, 9.4], [[hx + 9, hy + 0.2, 0], 4.8, 6.4], [[hx + 16.6, hy - 1.2, 0], 3.2, 3.8]], 9));
  if (open) {
    kit.next().ball(MOUTH, [hx + 8, hy - 6, 0], [8, 4, 5]);
    kit.next().limb(belly, [hx, hy - 6, 0], [hx + 12, hy - 13, 0], 5, 3);
    kit.next();
    beastTeeth(kit, hx + 15, hy - 3, 2.4, 8, 1.2);
  } else kit.next().limb(belly, [hx, hy - 3.4, 0], [hx + 14, hy - 4, 0], 5.6, 3.2);
  kit.next().limb([214, 50, 60], [hx + 17, hy - 3.6, 0], [hx + 24, hy - 4.4, 0], 0.9, 0.8);
  for (const s of BOTH) kit.limb([214, 50, 60], [hx + 24, hy - 4.4, 0], [hx + 28, hy - 4.8, s * 2.6], 0.8, 0.5);
  beastEyes(kit, shut(stance), [hx + 6.4, hy + 3.6, 6.2], 2, [255, 214, 60], shade(skin, 0.6));
};

/** Cloth that hangs in the air and ends in rags. `more`: what a pale one wears, at the neck and on the head. */
export const spirit = (robe: Rgb, dark: boolean, more?: { neck(kit: Kit, on: (p: V) => V): void; head(kit: Kit): void }): Wild => (kit, stance) => {
  if (stance === 'down') {
    // What is left of it: the empty cloth, and the hood.
    kit.next().sheet(robe, [0, 0.45, 0.8, 1].map((q) => Array.from({ length: 23 }, (_, n): V => { const t = (n / 22) * Math.PI * 2; const r = q * (n % 2 && q === 1 ? 0.84 : 1); return [Math.cos(t) * 46 * r - 4, 1 + (1 - q) * 9 + Math.sin(n * 1.9) * 2.4 * q, Math.sin(t) * 27 * r]; })));
    kit.next().ball(shade(robe, 0.8), [26, 7, 0], [13, 8, 11]);
    kit.next().ball(dark ? [16, 12, 20] : shade(robe, 0.45), [33, 8, 0], [7, 6.4, 7]);
    return;
  }
  const lean = at({ step1: 0.1, step2: 0.1, windup: -0.16, strike: 0.32, cast: -0.06, hurt: -0.26, dodge: -0.3, kneel: 0.3, use: 0.05 }, stance);
  const wave = at({ step1: 6, step2: -5, strike: -8, hurt: 6, windup: 4, dodge: 9 }, stance);
  const neck: V = [Math.sin(lean) * 44, 58 - at({ kneel: 14 }, stance), 0];
  const on = (p: V): V => add(neck, p);
  const bone: Rgb = dark ? [210, 206, 190] : shade(robe, 1.45);
  // Shoulders to rags, in folds.
  const rows = [0, 0.12, 0.4, 0.7, 0.88, 1].map((q, i) => Array.from({ length: 25 }, (_, n): V => {
    const t = (n / 24) * Math.PI * 2;
    const r = [5, 13, 11.5, 15, 19, 21][i]! * (1 + (n % 2 ? 0.08 : -0.08) * q);
    const low = q === 1 && n % 2 ? 14 : 0;
    return [neck[0] * (1 - q) + Math.cos(t) * r * 0.8 - wave * q * q, neck[1] + 4 + (6 - neck[1] - 4) * q + low, Math.sin(t) * r];
  }));
  kit.next().sheet(robe, rows);
  kit.next();
  for (const [n, y] of [[3, 0.3], [9, 0.36], [15, 0.32], [21, 0.28]] as const) kit.rod(shade(robe, 0.68), rows.slice(2, 5).map((r) => add(r[n]!, [0, y, 0])), 1.3);
  if (dark) {
    kit.next().limb([78, 66, 58], on([-Math.sin(lean) * 12, -22, 0]), on([-Math.sin(lean) * 10, -18, 0]), 12.8, 12.6, 0.84);
    for (let n = 0; n < (stance === 'kneel' ? 3 : 5); n++) kit.next().ball([150, 146, 150], on([11 - Math.sin(lean) * 14, -21 - n * 4.4, 4]), 2.2);
  }
  const [near, far] = at<[V, V]>({
    idle: [[14, -16, 14], [20, -8, -13]], step1: [[17, -14, 13], [22, -6, -12]], step2: [[12, -18, 14], [20, -10, -13]], windup: [[-4, 24, 17], [10, 20, -17]], strike: [[33, -4, 6], [30, 3, -9]],
    cast: [[12, 25, 18], [15, 26, -17]], hurt: [[-4, -10, 19], [16, 4, -14]], dodge: [[10, 6, 16], [18, 10, -12]], kneel: [[20, -16, 12], [22, -12, -12]], use: [[14, 2, 7], [18, -10, -13]],
  }, stance, [[14, -16, 14], [20, -8, -13]]);
  for (const [s, to] of [[1, near], [-1, far]] as const) {
    const [elbow, end] = joint(on([0, 0, s * 11]), on(to), 17, 17, [-0.5, -1, s * 0.6]);
    kit.next().bone(shade(robe, 1.06), on([0, 0, s * 11]), elbow, 4.6, 4.4);
    kit.next().limb(shade(robe, 1.06), elbow, add(end, add(end, elbow, -1), -0.1), 4.4, 8.4);
    kit.next().ball(bone, end, 3.2);
    const way = new THREE.Vector3(...add(end, elbow, -1)).normalize();
    for (const n of [-1, 0, 1]) kit.limb(bone, end, add(end, way.clone().addScaledVector(new THREE.Vector3(0, 0, 1), n * 0.4).normalize().toArray() as V, 11), 1.2, 0.5);
  }
  more?.neck(kit, on);
  kit.within(new THREE.Matrix4().makeTranslation(...on([3, 17, 0])).multiply(new THREE.Matrix4().makeRotationZ(at({ hurt: 0.35, cast: 0.25, strike: -0.12, windup: 0.1 }, stance))), () => {
    if (dark) {
      // A hood with nothing in it but eyes.
      kit.next().ball(robe, [-1.5, 1, 0], [13, 14.6, 12.4]);
      kit.spike(robe, [-5, 8, 0], [-14, 20, 0], 9);
      kit.limb(robe, [-2, -6, 0], [-3, -15, 0], 12, 13);
      kit.kept(() => {
        kit.next().ball([16, 12, 20], [5.4, -0.6, 0], [8, 11, 8.8]);
        kit.next();
        for (const s of BOTH) {
          if (shut(stance)) kit.box([255, 70, 60], [13, 1, s * 3.4], [0.8, 0.9, 4]);
          else kit.ball([255, 70, 60], [12.6, 1.4, s * 3.4], [1.4, 1.6, 2.2]);
        }
      });
    } else {
      const hair = shade(robe, 0.86);
      kit.next().ball(robe, [0, 0, 0], [10.4, 12, 10]);
      kit.ball(robe, [3, -7, 0], [6.6, 6, 6]);
      kit.next().ball(hair, [-3, 4, 0], [10.4, 10.6, 11]);
      for (const [z, y] of [[-9, 6], [-5, 9], [0, 10], [5, 9], [9, 6]] as const) kit.next().pipe(hair, [[-6, y, z], [-15 - wave * 0.4, y - 10, z * 1.3], [-17 - wave, y - 25, z * 1.4]], 4, 1);
      kit.next();
      for (const s of BOTH) {
        kit.kept(() => {
          if (shut(stance)) return kit.box(DARK, [9.8, 1, s * 4], [1, 1.2, 4.6]);
          kit.ball([28, 40, 58], [8.4, 1, s * 4], [2.6, 3.8, 3]);
          kit.ball([230, 255, 255], [10.8, 1.4, s * 4], 1);
        });
      }
      kit.ball([28, 40, 58], [8.8, -7.4, 0], [2, stance === 'idle' ? 2.6 : 4.6, 2.8]);
      more?.head(kit);
    }
  });
};

const harpy: Wild = (kit, stance) => {
  const skin: Rgb = [218, 170, 136];
  const wing: Rgb = [134, 92, 66];
  const down = stance === 'down';
  const whole = new THREE.Matrix4();
  if (down) whole.makeRotationZ(Math.PI / 2 - 0.05).setPosition(44, 12, 0);
  const lean = at({ step1: 0.12, step2: 0.12, windup: -0.15, strike: 0.2, hurt: -0.2, dodge: -0.25, kneel: 0.2 }, stance);
  const up = at(BEAT, stance);
  const low = at({ kneel: -8 }, stance);
  kit.within(whole.multiply(new THREE.Matrix4().makeTranslation(0, low, 0)), () => {
    const hips: V = [0, 34, 0];
    const on = (p: V): V => add(new THREE.Vector3(...p).applyAxisAngle(new THREE.Vector3(0, 0, 1), -lean).toArray() as V, hips);
    for (const s of BOTH) {
      // Arms that are wings: the long feathers first, the short ones over them.
      const from = on([-1, 27, s * 8]);
      const span = down ? 0.7 : 1;
      const elbow = add(from, [-3, 4 + up * 17, s * 21 * span]);
      const tip = add(from, [-10, -2 + up * 30, s * 50 * span]);
      const along = (q: number) => (q < 0.4 ? between(from, elbow, q / 0.4) : between(elbow, tip, (q - 0.4) / 0.6));
      for (let n = 0; n < 11; n++) {
        const q = n / 10;
        const p = along(q);
        const long = 23 + Math.sin(q * 2.6) * 11;
        if (n % 2 === 0) kit.next();
        kit.spike(n % 2 ? wing : shade(wing, 0.78), p, add(p, [-5 - q * 6, -long * (0.86 - Math.abs(up) * 0.12), s * (4 + q * 12)]), 4.8, 0.45);
      }
      kit.next().pipe(shade(wing, 1.22), [from, elbow, tip], 4.6, 2.6);
      // A bird's legs, talons ahead when it strikes.
      const foot: V = down ? [-3, 6, s * 9] : at<V>({ idle: [-2, 5, s * 7], step1: [-9, 8, s * 7], step2: [-12, 9, s * 7], strike: [27, 16 + s * 3, s * 6], windup: [-6, 8, s * 8], hurt: [8, 7, s * 8], dodge: [9, 9, s * 8], kneel: [3, 13, s * 8] }, stance, [-2, 5, s * 7]);
      const [knee, end] = joint(on([0, 0, s * 5]), foot, 17, 17, [1, 0, 0]);
      // Thick with feathers above, thin and scaled below.
      const hip = on([0, 1, s * 5]);
      kit.next().as('feather', () => loft(kit, shade(wing, 0.95), [[hip, 6.4, 6], [between(hip, knee, 0.5), 6.8, 6.2], [knee, 3.6, 3.6]], 7));
      for (const z of [-1, 1]) lock(kit, shade(wing, 0.82), add(between(hip, knee, 0.5), [-2, 0, z * 3.4]), add(knee, [-3, 2, z * 3.4]), add(knee, [-4, -5, z * 3]), 3.4);
      kit.next().as('scale', () => loft(kit, [214, 168, 70], [[knee, 2.4, 2.4], [between(knee, end, 0.5), 1.7, 1.7], [end, 2.4, 2.6]], 6));
      const ahead = stance === 'strike' ? [6, 1] : [3, -3.4];
      for (const [x, z] of [[1, -0.7], [1.2, 0], [1, 0.7], [-0.8, 0]] as const) kit.spike([60, 48, 44], end, add(end, [ahead[0]! * x + 4 * x, ahead[1]!, z * 6]), 1.5);
    }
    for (const z of [-5, -2, 2, 5]) kit.next().spike(shade(wing, 0.72), on([-5, 4, z * 0.8]), on([-25, -13, z * 2]), 4.4, 0.5);
    kit.next();
    loft(kit, skin, [[on([0, -1, 0]), 5.6, 7.4], [on([0, 9, 0]), 4.6, 6], [on([1.4, 20, 0]), 6.8, 8.4], [on([0, 27, 0]), 5.4, 9.2], [on([0, 31, 0]), 3.4, 4.4]], 9);
    kit.ball(shade(wing, 1.05), hips, [7, 6, 8.6]);
    // Down of feathers for a dress.
    for (let r = 0; r < 4; r++) for (let n = 0; n < 9; n++) { const t = ((n + (r % 2) / 2) / 9) * Math.PI * 2; if (n % 3 === 0) kit.next(); kit.ball((r + n) % 2 ? shade(wing, 1.3) : shade(wing, 1.05), on([Math.cos(t) * 6, 3 + r * 6, Math.sin(t) * 8]), [2.8, 4.6, 3.2]); }
    kit.next().limb(shade(skin, 0.86), on([0, 29, 0]), on([1, 35, 0]), 3.8, 3.4);
    kit.within(new THREE.Matrix4().makeTranslation(...on([2, 43, 0])).multiply(new THREE.Matrix4().makeScale(0.92, 0.92, 0.92)), () => {
      const hair: Rgb = [54, 44, 66];
      kit.next().ball(skin, [0, 0, 0], [10, 11.6, 9.6]);
      kit.ball(skin, [3, -6, 0], [6.4, 5.4, 6]);
      kit.spike(skin, [9, -0.6, 0], [13.6, -2.6, 0], 2);
      eyesOf(kit, shut(stance), 8.8, 1, 4, [255, 210, 70], [40, 30, 34], shade(hair, 0.8));
      if (roars(stance)) { kit.next().ball(MOUTH, [8.4, -6.6, 0], [2.4, 3.4, 3.4]); beastTeeth(kit, 10.4, -4.4, 1.8, 2.8); } else kit.next().box([150, 50, 56], [9.6, -6.6, 0], [1.4, 1.6, 5]);
      kit.next().ball(hair, [-3, 4, 0], [10.4, 10.8, 10.8]);
      for (const [x, y, z] of [[-14, 17, 0], [-10, 20, 5], [-9, 20, -5], [-20, 8, 4], [-20, 7, -5], [-21, -3, 0], [-18, -12, 6], [-18, -12, -6]] as const) kit.next().spike(hair, [x * 0.3, y * 0.3 + 2, z * 0.8], [x, y, z * 1.6], 5);
    });
  });
};

/** By the word in their name: their colour says what they breathe. */
const HIDES = { red: [178, 52, 42], blue: [58, 92, 168], green: [66, 124, 62], black: [58, 56, 68], white: [214, 222, 230], brass: [190, 142, 72], bronze: [146, 104, 58], copper: [184, 98, 62], gold: [214, 168, 62], silver: [166, 174, 186] } satisfies Record<string, Rgb>;
export type DragonHide = keyof typeof HIDES;
const dragon = (own?: Rgb): Wild => (kit, stance, _accent, named = 'red') => {
  const small = !!own;
  const hide = own ?? (HIDES[named] as Rgb);
  const belly: Rgb = blend(hide, [240, 200, 120], 0.6);
  const down = stance === 'down';
  const y = down ? 14 : at({ idle: 35, step1: 36, step2: 34, windup: 39, strike: 33, cast: 36, hurt: 30, dodge: 30, kneel: 21, use: 31 }, stance);
  const x = -11 + at({ windup: -3, strike: 4, hurt: -4, dodge: -5 }, stance);
  const step = at({ step1: 7, step2: -7 }, stance);
  const [hx, hy] = at<[number, number]>({ idle: [44, 74], step1: [46, 72], step2: [43, 75], windup: [28, 82], strike: [54, 50], cast: [46, 74], hurt: [30, 62], down: [54, 9], dodge: [24, 60], kneel: [46, 46], use: [50, 24] }, stance, [44, 74]);
  const scales = (build: () => void) => kit.as('scale', build);
  // The tail, with a blade at its end.
  const tail = bend(9, [x - 14, y - 3, 0], [x - 34, y - 18, step], [x - 46, down ? 5 : 6, 8 + step], [x - 62, down ? 5 : 20, 4 + step * 1.6]);
  const thin = [10.4, 9, 7.6, 6.4, 5.2, 4.4, 3.6, 3, 2.4, 1.8];
  kit.next();
  scales(() => loft(kit, hide, tail.map((p, i) => [p, thin[i]!, thin[i]!]), 8));
  const end = tail.at(-1)!;
  for (const s of BOTH) kit.next().spike(shade(hide, 0.5), add(end, [3, 0, 0]), add(end, [-8, 5, s * 8]), 3.4, 0.6);
  skinWings(kit, hide, shade(hide, 0.58), [x + 8, y + 13, 7], small ? 60 : 62, 34, down ? -0.12 : at(BEAT, stance) * 0.75 + 0.25, 24, 2.7);
  // Legs: like a beast's, with claws; the right one out when it strikes.
  for (const s of BOTH) for (const [px, hind] of [[x - 11, true], [x + 21, false]] as const) {
    if (small && !hind) continue;
    const from: V = [px, y - 2, s * 12];
    let foot: V = [px + (hind ? -1 : 2) + (hind === s > 0 ? -step : step), 3, s * 16];
    if (down) foot = [px + 14, 4, s * 30];
    else if (!hind && stance === 'windup') foot = [px + 17, y + 4, s * 15];
    else if (!hind && s > 0 && stance === 'strike') foot = [px + 27, y - 6, s * 9];
    const half = Math.max(16, Math.hypot(from[0] - foot[0], from[1] - foot[1], from[2] - foot[2]) * 0.55);
    const [knee, tip] = joint(from, foot, half, half, [hind ? 1 : -1, down ? 1 : 0.1, s * 0.3]);
    const c = shade(hide, s > 0 ? 1 : 0.92);
    kit.next();
    scales(() => loft(kit, c, [
      [add(from, [hind ? -1 : 0, 2, -s * 2]), hind ? 9 : 7, hind ? 6.4 : 5.2],
      [between(from, knee, 0.4), hind ? 10 : 7.4, hind ? 7 : 5.6],
      [knee, 5.2, 4.8],
      [between(knee, tip, 0.3), 4.8, 4.4],
      [between(knee, tip, 0.8), 3, 3],
      [tip, 3.6, 3.8],
    ], 7));
    loft(kit, shade(c, 0.9), [[add(tip, [-1, 0, 0]), 3, 3.8], [add(tip, [3.6, -0.8, 0]), 2.8, 4.8], [add(tip, [7.4, -1.2, 0]), 1.8, 4.4]], 7);
    for (const z of [-1, 0, 1]) kit.spike(HORN, add(tip, [8, -0.8, z * 2.8]), add(tip, [13, -2.4, z * 3.8]), 1.5);
  }
  // Hips, a deep chest and the belly's plates under them.
  kit.next();
  kit.ball(hide, [x - 8, y, 0], [13, 12, 11]);
  scales(() => loft(kit, hide, [
    [[x - 20, y - 0.6, 0], 9.4, 9.6],
    [[x - 8, y, 0], 15, 13.6],
    [[x + 7, y + 0.4, 0], 14.6, 13],
    [[x + 20, y + 2.4, 0], 17.4, 15.2],
    [[x + 30, y + 4, 0], 12.4, 11.4],
  ], 10));
  kit.next();
  for (let n = 0; n < 7; n++) {
    const q = n / 6;
    kit.ball(n % 2 ? belly : shade(belly, 0.9), [x - 11 + n * 6.6, y - 9 - Math.sin(q * Math.PI) * 1 + q * q * 4.6, 0], [5, 7.4, 9.4 + q * 1.4]);
  }
  const neck = bend(9, [x + 26, y + 5, 0], [x + 50, y + 4, 0], [hx - 28, hy - 12, 0], [hx - 4, hy - 1, 0]);
  kit.next();
  scales(() => loft(kit, hide, neck.map((p, i) => [p, 11.2 - i * 0.48, 10 - i * 0.36]), 9));
  kit.next();
  loft(kit, belly, neck.map((p, i) => [add(p, [3 - i * 0.12, -3.6, 0]), 7.4 - i * 0.3, 7.2 - i * 0.28]), 7);
  kit.next();
  for (let n = 0; n < 7; n++) kit.spike(shade(hide, 0.46), [x - 18 + n * 7, y + 12 + Math.sin(n / 2) * 3, 0], [x - 23 + n * 7, y + 25 + Math.sin(n / 2) * 3, 0], 3.6);
  for (const n of [2, 4, 6, 8]) kit.spike(shade(hide, 0.46), add(neck[n]!, [-3, 4, 0]), add(neck[n]!, [-9, 13, 0]), 2.8);
  const open = roars(stance);
  kit.within(new THREE.Matrix4().makeTranslation(hx, hy, 0).multiply(new THREE.Matrix4().makeRotationZ(at({ windup: 0.2, strike: -0.15, cast: -0.05, hurt: -0.25, use: -0.5 }, stance))), () => {
    // A long skull with a heavy brow, and a jaw of its own.
    kit.next();
    scales(() => loft(kit, hide, [[[-5, 1, 0], 9, 8.8], [[3, 1.4, 0], 9.4, 9.4], [[11, -0.6, 0], 6.4, 6.4], [[19, -2.4, 0], 4.6, 4.8], [[25.4, -2.2, 0], 4.4, 5.4]], 9));
    for (const s of BOTH) scales(() => loft(kit, shade(hide, 0.82), [[[2, 7.4, s * 7], 1.8, 1.8], [[9, 7.2, s * 7], 2.4, 2.2], [[14, 3, s * 5.4], 1, 1]], 6));
    if (open) kit.next().ball(MOUTH, [13, -7.4, 0], [10, 4.6, 4.4]);
    kit.next();
    scales(() => loft(kit, shade(hide, 0.76), [[[-1, -5, 0], 4.8, 7.4], [[9, open ? -11.4 : -7.4, 0], 3.4, 5], [[21.6, open ? -15.4 : -7.8, 0], 2.2, 3.4]], 7));
    kit.next();
    for (const tx of [24, 18, 13]) beastTeeth(kit, tx, -5, 3.8, open ? 5 : 3.4, 1.2);
    for (const s of BOTH) {
      kit.ball(DARK, [28, -0.6, s * 2.6], 1.1);
      kit.next().pipe(HORN, [[-4, 6, s * 5], [-14, 12, s * 8], [-25, 12, s * 9]], 3, 1);
      kit.next().spike(shade(HORN, 0.75), [-5, -1, s * 8], [-17, -3, s * 14], 2.4);
      kit.next().spike(HORN, [0, -9, s * 5], [-5, -16, s * 7], 1.8);
    }
    if (stance === 'cast' && !small && /red|gold|brass/.test(named)) {
      for (const [fx, r, c] of [[28, 5, [240, 120, 40]], [35, 7, [240, 120, 40]], [31, 3.6, [255, 226, 110]], [38, 4.6, [255, 226, 110]]] as [number, number, Rgb][]) kit.next().ball(c, [fx, -8.4, c[1] > 200 ? 0 : 1.4], [r, r, r]);
    }
    beastEyes(kit, shut(stance), [8, 4.6, 6.6], 2.2, [255, 224, 80], shade(hide, 0.46));
  });
};

/** `own`: of a color of its own, whatever its token has. */
export const impOf = (own?: Rgb): Wild => (kit, stance, accent) => {
  const skin = own ?? blend(accent, [190, 44, 40], 0.5);
  const down = stance === 'down';
  const y = down ? 10 : at({ idle: 40, step1: 44, step2: 37, windup: 46, strike: 38, cast: 42, hurt: 38, dodge: 47, kneel: 26, use: 40 }, stance);
  const whole = new THREE.Matrix4().makeTranslation(at({ windup: -6, strike: 8, hurt: -6, dodge: -8 }, stance), y, 0).multiply(new THREE.Matrix4().makeRotationZ(down ? 1.4 : -at({ idle: 0.04, step1: 0.14, step2: 0.14, windup: -0.25, strike: 0.4, hurt: -0.3 }, stance)));
  kit.within(whole, () => {
    skinWings(kit, shade(skin, 0.8), shade(skin, 0.48), [-6, 9, 4], down ? 38 : 46, 30, down ? 0 : at(BEAT, stance), 10, 1.9);
    const sting = stance === 'strike' ? bend(7, [-7, -10, 0], [-32, -20, 0], [-6, -36, 0], [32, -16, 0]) : bend(7, [-7, -10, 0], [-30, -12, 0], [-30, -30, 4], [-14, -30, 8]);
    kit.next().pipe(skin, sting, 2.6, 1.6);
    kit.next().spike(DARK, add(sting.at(-1)!, [-1, 0, 0]), add(sting.at(-1)!, [10, 1, 1]), 3.2);
    // Narrow at the waist, with a round belly and small broad shoulders.
    kit.next();
    loft(kit, skin, [[[-1, -11, 0], 6, 7.4], [[0.6, -4, 0], 7.6, 8], [[0, 5, 0], 8, 9.6], [[-1, 12, 0], 6, 9.4], [[0, 16, 0], 3.6, 4.6]], 9);
    kit.ball(skin, [-1, 2, 0], [8, 12, 8.4]);
    kit.next().ball(shade(skin, 1.2), [4.4, -3.6, 0], [5.6, 8, 6.6]);
    for (const s of BOTH) {
      const [knee, foot] = joint([0, -10, s * 5], [at({ step1: -6, step2: -8, strike: -10, hurt: 7 }, stance, 1), -28, s * 7], 11, 11, [1, 0, 0]);
      kit.next();
      loft(kit, skin, [[[0, -8, s * 5], 4.8, 4.6], [between([0, -10, s * 5], knee, 0.4), 5, 4.6], [knee, 2.8, 2.8], [between(knee, foot, 0.3), 3, 2.8], [foot, 1.9, 2]], 7);
      for (const [at, r] of [[[0, -10, s * 5], 4.4], [knee, 2.8]] as [V, number][]) kit.ball(skin, at, r);
      kit.ball(shade(skin, 0.86), add(foot, [2.4, -0.6, 0]), [4.4, 1.9, 2.8]);
      const to = at<V>({ idle: [13, 1, 13], windup: [-6, 25, 13], strike: s > 0 ? [27, 6, 5] : [20, 12, -9], cast: [12, 27, 14], hurt: [8, 12, 13], use: s > 0 ? [13, 14, 5] : [12, 0, 12] }, stance, [13, 1, 13]);
      const [elbow, hand] = joint([1, 9, s * 9], [to[0], to[1], Math.abs(to[2]) * s], 13, 13, [-0.4, -1, s * 0.8]);
      kit.next();
      loft(kit, skin, [[[1, 10, s * 8.4], 3.8, 3.8], [between([1, 9, s * 9], elbow, 0.4), 3.4, 3.2], [elbow, 2.3, 2.3], [between(elbow, hand, 0.35), 3, 2.9], [hand, 2.1, 2.3]], 7);
      for (const [at, r] of [[[1, 9, s * 9], 3.4], [elbow, 2.3], [hand, 2.3]] as [V, number][]) kit.ball(skin, at, r);
      const way = new THREE.Vector3(...add(hand, elbow, -1)).normalize();
      for (const n of [-1, 0, 1]) kit.spike([240, 230, 200], hand, add(hand, way.clone().addScaledVector(new THREE.Vector3(0, 0, 1), n * 0.5).normalize().toArray() as V, 8), 1.3);
    }
    kit.within(new THREE.Matrix4().makeTranslation(4, 24, 0), () => {
      kit.next().ball(skin, [0, 0, 0], [11, 10.6, 11.4]);
      kit.ball(skin, [4, -5.4, 0], [7, 5, 7]);
      for (const s of BOTH) {
        kit.next().spike([60, 40, 40], [0, 7, s * 6], [-3, 25, s * 11], 3.6);
        kit.next().spike(skin, [-1, 0, s * 9], [-8, 7, s * 24], 3.8, 0.6);
      }
      kit.next().ball([70, 14, 18], [9.4, -5.4, 0], [2.4, roars(stance) ? 3.4 : 1.7, 5]);
      kit.next();
      for (const z of [-3, 0, 3]) kit.spike(TOOTH, [11.2, -4, z], [11.6, -7.4, z], 1.1);
      eyesOf(kit, shut(stance), 9, 1.8, 4.4, [255, 224, 80], DARK, shade(skin, 0.5));
    });
  });
};

/** Low on four legs, wide, with eyes on top. `warts`: a toad has them, a frog is smooth and wet. */
export const hopperOf = (skin: Rgb, belly: Rgb, eye: Rgb, warts?: Rgb): Wild => (kit, stance) => {
  const down = stance === 'down';
  const up = at({ idle: 0, step1: 9, step2: 2, windup: -5, strike: 6, cast: 3, hurt: -4, dodge: 14, kneel: -4 }, stance);
  const lean = at({ step1: 0.22, windup: -0.12, strike: 0.16, cast: 0.3, hurt: -0.18, dodge: 0.3 }, stance);
  const x = at({ windup: -9, strike: 9, hurt: -7, dodge: -12 }, stance);
  /** The hind legs push it off the ground. */
  const reach = at({ step1: 15, strike: 9, dodge: 12 }, stance);
  // Dead ones lie on their backs.
  const whole = new THREE.Matrix4().makeTranslation(x, down ? 46 : 0, 0).multiply(new THREE.Matrix4().makeRotationX(down ? Math.PI : 0)).multiply(new THREE.Matrix4().makeScale(2.1, 2.1, 2.1));
  kit.within(whole, () => {
    const lift = (y: number, px: number) => y + (up + Math.sin(lean) * px * 2) / 2.1;
    const p = (px: number, y: number, z: number): V => [px, lift(y, px), z];
    kit.next().ball(skin, p(-2, 10, 0), [13, 8.4, 11]);
    kit.ball(skin, p(7, 14, 0), [9.4, 7, 10]);
    kit.next().ball(belly, p(7, 8, 0), [8.4, 5.4, 8]);
    // It blows up its throat before it does something.
    if (stance === 'cast' || stance === 'windup') kit.next().ball(shade(belly, 1.08), p(12, 7, 0), [6, 5.4, 7]);
    for (const s of BOTH) {
      kit.next().ball(shade(skin, 0.88), p(-8, 8, s * 11), [10, 6.4, 5]);
      kit.next();
      loft(kit, shade(skin, 0.86), [[p(-12, 7, s * 12), 3, 3], [between(p(-12, 7, s * 12), [-6 - reach, 2, s * 14], 0.5), 2.6, 2.6], [[-6 - reach, 2, s * 14], 1.6, 1.6]], 6);
      for (const z of [-2.6, 0, 2.6]) loft(kit, shade(skin, 0.8), [[[-4 - reach, 1.8, s * 13.4], 1.4, 1.4], [[6 - reach + (z ? 0 : 2), 0.9, s * 13.4 + z], 1.2, 1.2]], 5);
      const palm: V = [12 + (stance === 'step2' ? 3 * s : 0), 1.6, s * 10];
      kit.next();
      loft(kit, shade(skin, 0.92), [[p(9, 10, s * 8), 3, 3], [between(p(9, 9, s * 8), palm, 0.55), 1.9, 1.9], [palm, 1.6, 1.8]], 6);
      for (const z of [-2.4, 0, 2.4]) kit.ball(shade(skin, 0.92), add(palm, [2.6 - Math.abs(z) * 0.4, -0.6, z]), [2, 1, 1.1]);
      kit.next().ball(skin, p(9, 21, s * 5.6), 4);
      kit.kept(() => {
        if (shut(stance)) return kit.box(DARK, p(12.4, 21.4, s * 6.4), [1, 0.9, 3.6]);
        kit.next().ball(eye, p(11.6, 21.6, s * 6.4), 2.4);
        kit.ball(DARK, p(13.4, 21.6, s * 6.8), [0.9, 1.4, 1.4]);
      });
    }
    kit.next().rod(shade(skin, 0.5), [p(13, 12.6, -7.4), p(16.4, 13, 0), p(13, 12.6, 7.4)], 0.7);
    if (warts) for (const [a, b, c, r] of [[-4, 18, 2, 1], [-9, 16, -5, 1.2], [1, 18.5, -5, 0.8], [-2, 17, 8, 1], [-11, 14, 4, 0.9], [4, 20, 4, 0.7], [-7, 17.5, -1, 0.8], [-6, 13, -9, 0.8], [-12, 12, -3, 0.8], [8, 20.5, -1, 0.6], [-9, 12, 14, 0.7], [-9, 12, -14, 0.7]] as const) kit.next().ball(warts, p(a, b, c), r);
    else for (const [a, b, c] of [[-6, 17, 3], [-4, 17.6, -4], [2, 19, 1]] as const) kit.next().ball(shade(skin, 0.62), p(a, b, c), [2.6, 0.8, 2]);
    // The tongue.
    if (stance === 'strike') kit.kept(() => { kit.next().limb([206, 84, 96], p(16, 13, 0), p(36, 12, 0), 1.2, 1.5); kit.ball([206, 84, 96], p(37, 12, 0), 2.6); });
  });
};

export const WILD = {
  toad: hopperOf([84, 90, 46], [146, 122, 82], [170, 142, 62], [74, 62, 36]), frog: hopperOf([98, 150, 58], [214, 220, 154], [244, 214, 80]),
  bat: batOf([98, 78, 104], [70, 46, 66]), spider: spiderOf([84, 62, 70], [206, 62, 50]), cobra: snakeOf([92, 140, 74], [222, 208, 140]), harpy, imp: impOf(),
  ghost: spirit([150, 190, 206], false),
  wraith: spirit([56, 50, 72], true),
  dragon: dragon(),
  wyvern: dragon([92, 112, 78]),
} satisfies Record<string, Wild>;
export type WildName = keyof typeof WILD;
