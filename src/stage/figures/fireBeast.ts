/**
 * A beast of fire: a lion's body of black coal with a fire in it, two wings of soot, and three heads: flame in the middle,
 * slag at the right, coal at the left. A head that falls leaves a stump that burns, and its fire goes into those that stay:
 * with two heads the slag is gone, with one only the flame is left, and all of it burns.
 */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { shade } from '../people.js';
import { BEAST_SHAPES, buildBeast, type BeastShape } from './beast.js';
import { BOTH } from './head.js';
import { add, bend, unit, type Kit, type V } from './kit.js';
import { at, type Stance } from './person.js';
import { BEAT, roars, shut, skinWings } from './wild.js';

const [COAL, SOOT, SLAG, SLAG_LIGHT, TOOTH]: [Rgb, Rgb, Rgb, Rgb, Rgb] = [[50, 44, 48], [30, 26, 30], [124, 118, 114], [158, 150, 142], [226, 214, 196]];
const [DEEP, HOT, GOLD, PALE]: [Rgb, Rgb, Rgb, Rgb] = [[206, 66, 18], [255, 132, 30], [255, 196, 70], [255, 240, 176]];

/** What gives light by itself: no paint changes it, and a shadow has no fire in it. */
const burns = (kit: Kit, build: () => void) => { if (!kit.coarse) kit.kept(() => kit.as('glow', build)); };
/** One flame from `p` along `way`: bent at its end, red outside, and lighter before it. */
function flame(kit: Kit, p: V, way: V, r: number, turn = 1) {
  const long = Math.hypot(...way);
  const tongue = (c: Rgb, k: number, off: number, out: number, wide: number) => {
    const points = bend(4, p, add(p, way, 0.4 * k), add(add(p, way, 0.72 * k), [off, 0, off]), add(add(p, way, k), [-off * 0.7, long * 0.06, -off * 0.6])).map((q) => add(q, [out, 0, 0]));
    const at = (i: number) => Math.max(0.25, wide * (1 - (i / 4) ** 1.4));
    kit.next().ball(c, points[0]!, wide);
    for (let i = 1; i < points.length; i++) kit.limb(c, points[i - 1]!, points[i]!, at(i - 1), at(i));
  };
  // There are up to forty of them: they need not be as round as a body.
  burns(kit, () => kit.small(() => {
    tongue(DEEP, 1, turn * long * 0.14, 0, r);
    tongue(HOT, 0.74, turn * long * 0.1, r * 0.42, r * 0.78);
    tongue(GOLD, 0.48, turn * long * 0.06, r * 0.8, r * 0.55);
  }));
}
/** The same crack each time, over a round part: from `a` to `b`, crooked. */
function crack(kit: Kit, a: V, b: V, r: number, seed: number) {
  const way = add(b, a, -1);
  burns(kit, () => kit.next().rod(seed % 3 ? HOT : GOLD, Array.from({ length: 6 }, (_, i) => add(add(a, way, i / 5), [Math.sin(seed + i * 2.3) * 2.2, Math.cos(seed * 1.7 + i * 2.9) * 2, 0])), r));
}

interface Mouth { open: boolean; shut: boolean }
/** Jaws like those of a big cat that was hewn, not born: all edges. `of`: the stone, `eye`, and what is seen in the mouth. */
function jaws(kit: Kit, of: Rgb, under: Rgb, eye: Rgb, { open, shut: closed }: Mouth, edge = 1) {
  const drop = open ? 0.62 : 0.1;
  kit.next().ball(of, [-2, 0, 0], [12, 11, 11]);
  kit.next().box(of, [10, 0.5, 0], [18, 9.5, 13], [0, 0, -0.16]);
  kit.next().box(shade(of, 1.05), [19, 1.4, 0], [7, 7, 9.6], [0, 0, -0.1]);
  kit.next().box(shade(of, 0.8), [6.5, 7.4, 0], [15, 3.6, 16 * edge], [0, 0, -0.34]);
  const jaw = new THREE.Matrix4().makeTranslation(1, -5, 0).multiply(new THREE.Matrix4().makeRotationZ(-drop));
  kit.within(jaw, () => {
    kit.next().box(under, [9, -2.4, 0], [21, 5, 11]);
    for (const s of BOTH) for (const x of [12, 17.4]) kit.next().spike(TOOTH, [x, 0, s * 4.2], [x + 0.6, x > 15 ? 7 : 4.6, s * 4], 1.5);
  });
  for (const s of BOTH) for (const [x, long] of [[20.4, 8], [15, 5], [10, 4.4]] as const) kit.next().spike(TOOTH, [x, -3.4, s * 4.6], [x + 0.4, -3.4 - long, s * 4.6], 1.7);
  if (open) burns(kit, () => { kit.next().ball(HOT, [6, -6, 0], [9, 3.6, 5]); kit.next().ball(PALE, [10, -6.6, 0], [4.6, 2, 3]); });
  for (const s of BOTH) {
    if (closed) kit.next().box(SOOT, [10.6, 4, s * 7], [6, 1.4, 2]);
    else burns(kit, () => { kit.next().ball(eye, [11, 3.8, s * 6.8], [3.2, 2.1, 2]); kit.ball(PALE, [12.8, 4, s * 7.6], [1.3, 1.2, 1.2]); });
  }
}

/** Of slag: grey and dull, in lumps, as what is left when the metal has gone. Two broken horns. */
function slagHead(kit: Kit, m: Mouth) {
  jaws(kit, SLAG, shade(SLAG, 0.72), GOLD, m, 1.1);
  for (const [x, y, z, r] of [[-8, 7, 5, 6], [-9, 6, -6, 6.6], [-4, 11, 0, 5.6], [-12, -2, 9, 6], [-12, -3, -9, 6.4], [2, 9, 6, 3.4], [15, 5.6, 3, 2.6], [-14, 6, 0, 7]] as const) kit.next().ball(x % 3 ? SLAG : SLAG_LIGHT, [x, y, z], [r, r * 0.82, r]);
  for (const s of BOTH) { kit.next().limb(shade(SLAG, 0.62), [-5, 9, s * 7], [-13, 18, s * 12], 4.4, 3.2); kit.next().ball(DEEP, [-13, 18, s * 12], 2.6); }
}
/** Of coal: black, and split by its own heat. Long horns that lie back. */
function coalHead(kit: Kit, m: Mouth) {
  jaws(kit, COAL, SOOT, HOT, m);
  for (const s of BOTH) {
    kit.next().pipe(SOOT, [[-3, 8, s * 6], [-12, 16, s * 10], [-23, 18, s * 12], [-32, 14, s * 11]], 3.8, 0.8);
    kit.next().spike(COAL, [-4, -2, s * 9], [-17, -3, s * 17], 4.4, 0.6);
    crack(kit, [2, 3, s * 10.6], [-8, -6, s * 9.4], 0.8, 3 + s);
    crack(kit, [17, 1, s * 6.4], [6, -3, s * 6.6], 0.7, 7 + s);
  }
}
/** Of flame: a skull of embers with a mane of fire. `more`: how much of the others' fire has gone into it. */
function flameHead(kit: Kit, m: Mouth, more: number) {
  const drop = m.open ? 0.62 : 0.12;
  burns(kit, () => {
    kit.next().ball(DEEP, [-1, 0, 0], [12, 11, 11]);
    // A long skull that narrows, its cheeks lighter, and a ridge of small fires down its nose.
    kit.next().limb(HOT, [2, 1.4, 0], [21, -1.6, 0], 8.6, 4.6); kit.ball(HOT, [21, -1.6, 0], 4.6);
    for (const s of BOTH) kit.next().ball(GOLD, [9, -2.6, s * 5.4], [6, 3.4, 3]);
    kit.next().within(new THREE.Matrix4().makeTranslation(1, -5, 0).multiply(new THREE.Matrix4().makeRotationZ(-drop)), () => { kit.limb(DEEP, [2, -2, 0], [19, -2.6, 0], 6, 3.4); kit.ball(DEEP, [19, -2.6, 0], 3.4); for (const s of BOTH) kit.next().spike(PALE, [16, -1, s * 2.6], [16.6, 5, s * 2.8], 1.3); });
    for (const s of BOTH) for (const [x, long] of [[21, 9], [15, 6], [10, 5]] as const) kit.next().spike(PALE, [x, -3.4, s * (6.6 - x * 0.16)], [x + 0.4, -3.4 - long, s * (6.4 - x * 0.16)], 1.7);
    if (m.open) kit.next().ball(PALE, [9, -6.4, 0], [8, 3.2, 4]);
    for (let i = 0; i < 4; i++) kit.next().spike(i % 2 ? GOLD : HOT, [18 - i * 4.4, 2.6 + i * 1.6, 0], [9 - i * 5, 9 + i * 3.4, 0], 2.6 + i * 0.4);
  });
  // Eyes like slits in a stove, with soot over them.
  for (const s of BOTH) kit.next().box(SOOT, [10.4, 5.6, s * 6.2], m.shut ? [8, 1.6, 3] : [9, 2.8, 3.4], [0, s * -0.3, -0.42]);
  if (!m.shut) burns(kit, () => { for (const s of BOTH) kit.next().ball(PALE, [11.6, 3.7, s * 6.9], [3, 1.5, 1.7]); });
  // A beard of fire.
  for (const s of BOTH) flame(kit, [4, -8, s * 5], [-9, -7 - more * 2, s * 5], 3.4, s);
  const [n, long] = [9 + more * 3, 19 + more * 7];
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.5) / n) * Math.PI * 2;
    const [up, out] = [Math.cos(a), Math.sin(a)];
    flame(kit, [-5, up * 8, out * 8], [-long * 0.62, up * long * 0.72 + long * 0.42, out * long * 0.62], 5 + more * 0.6, k % 2 ? 1 : -1);
  }
  flame(kit, [-1, 8, 0], [-long * 0.42, long * 1.25, 0], 6.2 + more, 1);
}
/** Where a head was: the neck ends, and it burns. */
function stump(kit: Kit, from: V, to: V, r: number) {
  const end = add(from, add(to, from, -1), 0.4);
  kit.next().bone(COAL, from, end, r, r * 0.86);
  // The edge of the break, and what comes out of it.
  const way = unit(add(to, from, -1));
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const p = add(end, [Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.78, Math.cos(a) * r * 0.6]); kit.next().spike(SLAG, p, add(p, way, 5 + (i % 3) * 2.6), 2.8); }
  burns(kit, () => kit.next().ball(HOT, add(end, way, r * 0.34), r * 0.62));
  for (const [y, z, long] of [[3, 0, 20], [-2, 3, 14], [-1, -4, 15]] as const) flame(kit, add(end, [0, y, z]), [way[0] * 6 - 5, long, way[2] * 9 + z], r * 0.42, z > 0 ? 1 : -1);
}

export const fireChimera = (heads: 1 | 2 | 3) => (kit: Kit, stance: Stance) => {
  const more = 3 - heads;
  const down = stance === 'down';
  const mouth: Mouth = { open: roars(stance), shut: shut(stance) };
  const put = (p: V, turn: number, size: number, build: () => void) => kit.within(new THREE.Matrix4().makeTranslation(...p).multiply(new THREE.Matrix4().makeRotationY(turn)).multiply(new THREE.Matrix4().makeRotationZ(at({ windup: 0.2, strike: -0.2, cast: 0.3, hurt: -0.3 }, stance))).multiply(new THREE.Matrix4().makeScale(size, size, size)), build);
  const shape: BeastShape = {
    ...(BEAST_SHAPES.lion as BeastShape), fur: COAL, long: 48, back: 60, rump: 16, chest: 21, legs: 6.8, paw: DEEP, neck: [27, 23], thick: 10.5,
    head: (k) => { if (!down) k.within(new THREE.Matrix4().makeScale(0.95 + more * 0.06, 0.95 + more * 0.06, 0.95 + more * 0.06), () => flameHead(k, mouth, more)); else flameHead(k, mouth, 0); },
    // A tail of slag, one lump after the other, and the last one is still hot.
    tail(k, _f, p, sway, rise) {
      const points = bend(8, add(p, [6, 0, 0]), add(p, [-18, 6, sway]), add(p, [-20, -18 + rise, sway * 2]), add(p, down ? [-24, 2, 8] : stance === 'windup' ? [-14, 34, 9] : [-38, 6 + rise, sway * 2 + 6]));
      points.forEach((q, i) => k.next().ball(i % 2 ? SLAG : COAL, q, 6 - i * 0.42));
      flame(k, points.at(-1)!, [-6, 15 + more * 5, 0], 4.4 + more, 1);
    },
    coat(k, _f, top, thick) {
      skinWings(k, SOOT, [92, 34, 26], add(top(0.62), [-3, -5, 8]), down ? 36 : 47, 31, down ? 0.1 : at(BEAT, stance), 15, 2.6);
      // Plates of slag over the back.
      for (let n = 0; n < 7; n++) { const q = n / 6; for (const s of BOTH) k.next().ball(n % 2 ? SLAG : shade(SLAG, 0.74), add(top(q), [0, -2.4, s * thick(q) * 0.36]), [6.4, 2.8, 5.6]); }
      // The fire inside is seen through it: crooked cracks, each with a branch.
      const cracks = 5 + more * 2;
      for (const s of BOTH) for (let n = 0; n < cracks; n++) {
        const on = (q: number, t: number): V => { const r = thick(q); return add(top(q), [0, -r + Math.cos(t) * r * 1.01, s * Math.sin(t) * r * 0.82]); };
        const q = (i: number) => -0.08 + (n / (cracks - 1)) * 1.1 + Math.sin(n * 5.1 + i * 2.6 + s) * 0.07;
        const line = [0.7, 0.98, 1.2, 1.5, 1.74, 2.05].map((t, i) => on(q(i), t + Math.sin(n * 3.3 + s) * 0.16));
        const wide = 0.75 + more * 0.16;
        burns(k, () => {
          for (let i = 1; i < line.length; i++) k.next().limb(n % 3 ? HOT : GOLD, line[i - 1]!, line[i]!, wide * (1.5 - Math.abs(i - 3) * 0.3), wide * (1.5 - Math.abs(i - 2) * 0.3));
          k.next().limb(DEEP, line[2]!, on(q(2) + 0.13, 1.42), wide, 0.3);
        });
      }
      for (let n = 0; n <= 3 + more * 2; n++) flame(k, add(top(n / (3 + more * 2)), [0, -3, 0]), [-9, 9 + more * 7 + (n % 2) * 5, 0], 3.6 + more * 0.9, n % 2 ? 1 : -1);
      // Its other two heads.
      const [slag, coal]: [V, V] = down ? [add(top(1), [21, -10, 20]), add(top(1), [22, -6, -18])] : [add(top(1), [11, 4 + at({ strike: -6 }, stance), 31]), add(top(1), [12, 15 + at({ strike: -4 }, stance), -29])];
      const [right, left]: [V, V] = [add(top(0.93), [0, -10, 9]), add(top(0.93), [0, -10, -9])];
      if (heads === 3) { k.next().pipe(SLAG, bend(4, right, add(right, [8, 6, 5]), add(slag, [-12, -4, -3]), add(slag, [-5, 0, 0])), 10, 8.4); put(slag, -0.5, 0.88, () => slagHead(k, mouth)); }
      else stump(k, right, slag, 9.4);
      if (heads > 1) {
        k.next().pipe(COAL, bend(4, left, add(left, [8, 7, -5]), add(coal, [-12, -4, 3]), add(coal, [-5, 0, 0])), 9.4, 7.8);
        put(coal, 0.46, 0.86 + more * 0.06, () => coalHead(k, mouth));
        if (more) for (let n = 0; n < 5; n++) flame(k, add(coal, [-7, 3 - n * 2.4, (n - 2) * 3.4]), [-13, 17 - n, (n - 2) * 4], 4.4, n % 2 ? 1 : -1);
      } else stump(k, left, coal, 9);
    },
  };
  // On its side the wings and the fires need more room than a photo has, and on its hind legs the largest mane.
  const fits = down ? 0.94 : heads === 1 ? 0.98 : 1;
  kit.within(new THREE.Matrix4().makeScale(fits, fits, fits), () => buildBeast(kit, shape, stance));
};
