/**
 * A white hind with antlers like the branches of a tree in winter, a few last lights at their ends, hooves of gold, and
 * scars all over her that have closed and shine: what is done to her heals on her at once, and in gold. She is afraid of
 * nobody: she has no blow, she only stands higher, or bows her antlers.
 */
import * as THREE from 'three';
import { ear, loft } from './beast.js';
import { add, bend, between, unit, type Kit, type V } from './kit.js';
import { at, type Stance } from './person.js';
import { chance } from '../glow.js';

type Built = (kit: Kit, stance: Stance) => void;

type Rgb = [number, number, number];
const BOTH = [1, -1] as const;
const [BARK, GOLD, BRIGHT, HOOF, NOSE, EYE]: [Rgb, Rgb, Rgb, Rgb, Rgb, Rgb] = [[146, 126, 108], [255, 190, 70], [255, 230, 150], [226, 172, 74], [150, 124, 126], [38, 26, 26]];
/** A round piece of her along a line that lies in the plane of her back: where, how deep and how wide. */
type Line = (readonly [p: V, deep: number, wide: number])[];

/** One branch, and what grows out of it: each thinner, and more upward. */
function branch(kit: Kit, from: V, way: V, long: number, r: number, left: number, seed: number) {
  const bent = (k: number, by: number) => (chance(seed, 100 + k) - 0.5) * by;
  const mid = add(add(from, way, long * 0.5), [bent(1, 0.26) * long, bent(2, 0.16) * long, bent(3, 0.26) * long]);
  const end = add(add(from, way, long), [bent(4, 0.3) * long, 0, bent(5, 0.3) * long]);
  kit.next().pipe(BARK, [from, mid, end], r, Math.max(0.42, r * 0.58));
  if (!left) {
    if (seed % 4 === 1 && !kit.coarse) kit.next().as('glow', () => kit.ball(BRIGHT, end, 1.05));
    return;
  }
  const grow = (p: V, side: number, k: number, share: number) => branch(kit, p, unit([way[0] + bent(6 + k, 0.8), way[1] + 0.26, way[2] + side * 0.7 + bent(8 + k, 0.4)]), long * share, Math.max(0.55, r * 0.6), left - 1, seed * 3 + k);
  grow(end, 0.6, 1, 0.74); grow(end, -0.7, 2, 0.66); grow(mid, seed % 2 ? 0.9 : -0.9, 3, 0.62);
}

function antlers(kit: Kit) {
  for (const s of BOTH) kit.next().as('wood', () => {
    // Back and out, and then up, as a bough that grew toward the light.
    const beam = bend(9, [-3, 5.5, s * 2.6], [-15, 13, s * 7], [-17, 21, s * 25], [-4, 38, s * 25]);
    kit.pipe(BARK, beam, 2.1, 1.05);
    branch(kit, beam[9]!, unit([0.4, 0.9, s * -0.1]), 7, 0.95, 1, s > 0 ? 4 : 7);
    branch(kit, beam[7]!, unit([-0.5, 0.75, s * 0.6]), 9, 0.95, 1, s > 0 ? 9 : 6);
    branch(kit, beam[5]!, unit([0.72, 0.8, s * 0.05]), 10.5, 1.05, s > 0 ? 2 : 1, s > 0 ? 5 : 12);
    branch(kit, beam[4]!, unit([-0.7, 0.35, s * 0.75]), 8, 0.95, 1, s > 0 ? 10 : 15);
    branch(kit, beam[1]!, unit([0.86, 0.66, s * 0.35]), 8.5, 0.95, 1, s > 0 ? 3 : 8);
  });
}

/** Looking along x, its middle at (0, 0, 0). */
function head(kit: Kit, fur: Rgb, shut: boolean, sighs: boolean) {
  kit.as('skin', () => {
    // Long and narrow, with a soft hollow from the brow to the nose.
    loft(kit, fur, [[[-4.4, 1.4, 0], 5.8, 4.9], [[1.6, 1, 0], 6.5, 5.5], [[7.6, -1.6, 0], 4.9, 4.1], [[13.6, -4.4, 0], 3.5, 3], [[18, -6.3, 0], 3, 2.9]], 10);
    ear(kit, fur, [-4.6, 5, 4.2], [-9.5, 8.6, 18], 4.6, [214, 178, 170]);
  });
  kit.next().as('hide', () => kit.ball(NOSE, [20, -6.2, 0], [1.9, 1.9, 2.3]));
  kit.small(() => {
    for (const s of BOTH) {
      if (sighs) kit.next().rod([170, 140, 140], [[19.4, -9, s * 0.4], [16.6, -9, s * 2.6]], 0.45);
      const eye: V = [4.8, 2, s * 5];
      if (shut) { kit.next().rod(EYE, [-1, 0, 1].map((q): V => add(eye, [q * 2.6, -0.6 + q * q * 0.8, s * (0.35 - q * 0.3)])), 0.5); continue; }
      // Large, dark and long: they look at whoever it is, and wait.
      kit.next().as('eye', () => kit.ball(EYE, eye, [2.9, 2.3, 1.2]));
      kit.next().as('glow', () => kit.ball(BRIGHT, add(eye, [1, 0.8, s * 1]), [0.8, 0.7, 0.4]));
      kit.next().rod(EYE, [add(eye, [-3.2, -0.6, 0]), add(eye, [-1.4, 1.9, s * 0.4]), add(eye, [1.6, 2, s * 0.2]), add(eye, [3.6, -0.6, -s * 0.5])], 0.36);
    }
  });
  // One scar went over her brow, between the eyes, and down the cheek.
  if (!kit.coarse) kit.as('glow', () => { kit.next().pipe(GOLD, [[0.6, 7.4, -2.2], [3.4, 7, 0], [5.8, 5.2, 2.4], [8, 2.4, 3.5], [10.4, -1.6, 3.6], [12, -4.6, 3.3]], 0.35, 0.7); kit.pipe(GOLD, [[5.8, 5.2, 2.4], [8.6, 4.4, 0.6], [11.6, 1.2, -0.4]], 0.55, 0.2); });
  antlers(kit);
}

/** How she stands: the middle of her body is so much higher or farther back, up on her hind legs by `up`; where her head is from the withers, and how far it is bent down. */
interface Stands { low?: number; up?: number; x?: number; head: V; nod: number; turn?: number; hind?: [number, number]; fore?: [number, number]; lifts?: [number, number] }
const IDLE: Stands = { head: [21, 35, 0], nod: 0.06, hind: [4, -5], fore: [0, 2], lifts: [0.5, 0] };
const STANDS: Partial<Record<Stance, Stands>> = {
  step1: { head: [23, 33, 0], nod: 0.1, hind: [9, -9], fore: [-8, 9], lifts: [0, 0.55] }, step2: { head: [22, 34, 0], nod: 0.08, hind: [-9, 9], fore: [9, -8], lifts: [0.55, 0] },
  windup: { up: 0.26, head: [15, 38, 0], nod: -0.1, hind: [5, -3], fore: [6, 2], lifts: [1.2, 0.95] }, strike: { x: 4, head: [36, 12, 0], nod: 0.72, hind: [-8, -2], fore: [8, 0], lifts: [0, 0] },
  cast: { head: [17, 38, 0], nod: -0.3, hind: [3, -3], fore: [1, 1] }, hurt: { low: 7, x: -5, head: [20, 15, 0], nod: 0.55, turn: 0.4, hind: [9, 1], fore: [9, -4], lifts: [0.3, 0] },
  dodge: { low: 9, x: -8, head: [17, 25, 0], nod: 0.12, turn: -0.3, hind: [12, 6], fore: [13, 8] }, use: { head: [36, -9, 0], nod: 0.95, hind: [2, -4], fore: [8, -2] },
  kneel: { low: 50, head: [17, 34, 0], nod: 0.16, turn: 0.2 }, down: { head: [32, 14, 0], nod: 0.1, hind: [6, -4], fore: [3, -7], lifts: [0.3, 0.1] },
};

/** On the outside of a piece: at station `u` of its line (1.5: half way from the second to the third), `t` round it from the top, at the side `s`. */
function onSkin(line: Line, u: number, t: number, s: number): V {
  const i = Math.max(0, Math.min(line.length - 2, Math.floor(u)));
  const [a, b, k] = [line[i]!, line[i + 1]!, u - i];
  const way = unit(add(line[Math.min(line.length - 1, i + 2)]![0], line[Math.max(0, i - 1)]![0], -1));
  const [deep, wide] = [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  return add(between(a[0], b[0], k), [-way[1] * Math.cos(t) * deep, way[0] * Math.cos(t) * deep, s * Math.sin(t) * wide]);
}
/** Healed: thin where it begins and where it ends, and never straight. */
function scar(kit: Kit, line: Line, s: number, r: number, points: [u: number, t: number][], seed: number) {
  const way = new THREE.CatmullRomCurve3(points.map(([u, t]) => new THREE.Vector3(u, t, 0))).getPoints(points.length * 3);
  const spots = way.map(({ x, y }, i) => onSkin(line, x + (chance(i, seed) - 0.5) * 0.09, y + (chance(i, seed + 1) - 0.5) * 0.07, s));
  const wide = (i: number) => r * (0.3 + 0.8 * Math.sin((0.08 + (i / (spots.length - 1)) * 0.86) * Math.PI));
  kit.next(); spots.forEach((p, i) => { kit.ball(GOLD, p, wide(i)); if (i) kit.limb(GOLD, spots[i - 1]!, p, wide(i - 1), wide(i)); });
}

const FUR: Rgb = [240, 240, 234];
export const paleHind = (fur = FUR): Built => (kit, stance) => {
  const { low = 0, up = 0, x: off = 0, head: far, nod, turn = 0, hind: back = [0, 0], fore = [0, 0], lifts = [0, 0] } = STANDS[stance] ?? IDLE;
  const [down, lies] = [stance === 'down', stance === 'kneel'];
  // On its side, the legs away from it; and smaller where the antlers would go out of the photo.
  const size = at({ windup: 0.75, cast: 0.8, down: 0.74 }, stance, 0.823);
  const whole = new THREE.Matrix4().makeScale(size, size, size);
  if (down) whole.multiply(new THREE.Matrix4().makeTranslation(-10, 10.5, -57)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2 - 0.1));
  else whole.multiply(new THREE.Matrix4().makeTranslation(-34 + off, 0, 0)).multiply(new THREE.Matrix4().makeRotationZ(up)).multiply(new THREE.Matrix4().makeTranslation(34, 0, 0));
  const lifted = (y: number) => y - low;
  kit.within(whole, () => {
    const withers: V = [17, lifted(74), 0];
    const skull = add(withers, far);
    // From the rump over the loin and the breast up to the nape: one line, and one skin with the legs.
    const trunk: Line = [[[-37, lifted(68), 0], 5.6, 5.4], [[-31, lifted(68.5), 0], 10.6, 8.6], [[-19, lifted(70), 0], 9.4, 7.8], [[-6, lifted(68.4), 0], 9.8, 8.6], [[8, lifted(67.4), 0], 12.6, 9.4], [[17, lifted(67.6), 0], 13.2, 8.4], [[24.5, lifted(68.4), 0], 9.4, 6.6]];
    const base: V = [18, lifted(70), 0];
    const curve = bend(6, base, add(base, [15, 7, 0]), add(skull, [-15, -17, 0]), add(skull, [-4.4, -1.6, 0]));
    const neck: Line = curve.map((p, i) => [p, [11.4, 8.9, 7, 5.9, 5.3, 5, 4.9][i]!, [7.4, 6.2, 5.2, 4.6, 4.3, 4.2, 4.2][i]!]);
    const thighs: Line[] = [];
    kit.next().as('skin', () => {
      loft(kit, fur, trunk, 11);
      loft(kit, fur, neck, 10);
      loft(kit, fur, [[[-37, lifted(73), 0], 2.4, 2.6], [[-42, lifted(71), 0], 2.6, 2.8], [[-45, lifted(65), 0], 1.6, 1.8], [[-46, lifted(60), 0], 0.3, 0.3]], 7);
      for (const [n, s] of BOTH.entries()) {
        const swing = (p: V, by: number, high: number): V => add(p, [by * (1 - p[1] / high), 0, 0]);
        const leg = (points: V[], shape: [number, number][]) => { const line: Line = points.map((p, i) => [p, ...shape[i]!] as const); loft(kit, fur, line, 9); return line; };
        const hip: V = [-29, lifted(66), s * 4.6];
        const hindleg: V[] = lies ? [hip, [-17, 15, s * 10.5], [-9, 9, s * 12.5], [-24, 5.4, s * 14], [-35, 4, s * 14.5], [-24, 2.6, s * 15.5], [-15, 2.4, s * 16]]
          : [hip, [-27.5, 56, s * 7], [-24, 46, s * 7], [-31, 36, s * 6.8], [-37, 27.5, s * 6.4], [-34, 15, s * 6.4], [-32.4, 6.4, s * 6.6]].map((p, i) => (i ? swing(p as V, back[n]!, 66) : (p as V))).map((p, i) => (i ? add(p, [0, -low * Math.max(0, (p[1] - 6) / 60), 0]) : p));
        thighs.push(leg(hindleg, [[10.6, 4.6], [9.2, 4.9], [5.8, 3.9], [3.7, 2.8], [2.6, 2.2], [1.75, 1.7], [2.2, 2]]));
        const shoulder: V = [15, lifted(66), s * 4.8];
        // A foreleg that is lifted bends at the knee, and the hoof hangs.
        const lift = lifts[n]!;
        const foreleg: V[] = lies ? [shoulder, [17, 13, s * 8], [27, 8.6, s * 8.6], [38, 5.4, s * 7.4], [28, 3, s * 6.4], [19, 2.4, s * 6]]
          : [shoulder, [13, 52, s * 6.6], [15 + lift * 4, 41 + lift * 2, s * 6.4], [16.4 + lift * 12, 29.5 + lift * 9, s * 6], [16 + lift * 4, 16 + lift * 14, s * 6], [16.4 - lift * 5, 6.4 + lift * 16, s * 6.2]].map((p, i) => (i ? swing(p as V, fore[n]!, 66) : (p as V))).map((p, i) => (i ? add(p, [0, -low * Math.max(0, (p[1] - 6) / 60), 0]) : p));
        leg(foreleg, [[8.6, 4.2], [6, 4], [3.5, 2.9], [2.7, 2.4], [1.7, 1.65], [2.1, 1.95]]);
        for (const line of [hindleg, foreleg]) {
          const [ankle, end] = line.slice(-2) as [V, V];
          const way = unit(add(end, ankle, -1));
          const toe = lies || down || line === foreleg && lift ? add(end, unit(add(way, [0.35, 0, 0])), 5) : ([end[0] + 2, 1.2, end[2]] as V);
          kit.as('metal', () => kit.limb(HOOF, add(end, way, 1.2), toe, 2, 3));
        }
      }
    });
    if (!kit.coarse) kit.as('glow', () => {
      // Each side has its own: a long one with what splits off it, one on the haunch, one up the neck.
      scar(kit, trunk, 1, 0.95, [[5.3, 0.5], [4.6, 0.8], [4.3, 1.1], [3.6, 1.3], [3.3, 1.65], [2.6, 1.9], [2.4, 2.3]], 1); scar(kit, trunk, 1, 0.6, [[4.3, 1.1], [4.5, 1.5], [4.2, 1.85], [4.5, 2.2]], 3); scar(kit, trunk, 1, 0.55, [[3.6, 1.3], [3, 1.15], [2.6, 0.8]], 5);
      scar(kit, neck, 1, 0.75, [[1.1, 1.7], [1.8, 1.35], [2.3, 1.55], [3, 1.1], [3.8, 1.25]], 7); scar(kit, neck, 1, 0.45, [[2.3, 1.55], [2.6, 2], [3.1, 2.2]], 9);
      scar(kit, trunk, -1, 0.95, [[2, 0.45], [2.6, 0.8], [2.5, 1.15], [3.3, 1.4], [3.5, 1.75], [4.3, 2]], 11); scar(kit, trunk, -1, 0.6, [[2.6, 0.8], [3.3, 0.9], [3.8, 0.7]], 13); scar(kit, trunk, -1, 0.55, [[3.3, 1.4], [4, 1.3], [4.5, 1.5], [5.1, 1.3]], 15);
      scar(kit, neck, -1, 0.75, [[0.9, 1.2], [1.6, 1.6], [2.2, 1.3], [2.9, 1.6]], 17);
      thighs.forEach((line, n) => { scar(kit, line, n ? -1 : 1, 0.75, n ? [[0.3, 1.1], [0.8, 1.6], [1.3, 1.35], [1.9, 1.7]] : [[0.2, 1.9], [0.7, 1.5], [1.1, 1.8], [1.7, 1.5], [2.3, 1.7]], 19 + n * 2); scar(kit, line, n ? -1 : 1, 0.45, [[0.8, 1.6], [0.95, 2.1], [1.3, 2.3]], 23 + n); });
    });
    kit.next().within(new THREE.Matrix4().makeTranslation(...skull).multiply(new THREE.Matrix4().makeRotationY(-turn)).multiply(new THREE.Matrix4().makeRotationZ(-nod)), () => head(kit, fur, stance === 'hurt' || down || lies, stance === 'cast' || stance === 'hurt'));
  });
};

