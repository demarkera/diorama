/**
 * Seven slim necks that rise out of the water in a ring, and no body. No head has eyes: in its jaws each holds one round,
 * warm lamp. All seven bow over the middle and look at what is there, not at who comes near.
 * With a `light` of its own the lamps burn in that color, and the jaws stand wide open round them.
 */
import * as THREE from 'three';
import { loft } from './beast.js';
import { add, bend, type Kit, type V } from './kit.js';
import { at, type Stance } from './person.js';
import { chance } from '../glow.js';
import { cutAtWater, rings } from './inWater.js';

type Built = (kit: Kit, stance: Stance) => void;

type Rgb = [number, number, number];
const BOTH = [1, -1] as const;
const mixed = (a: Rgb, b: Rgb, k: number): Rgb => a.map((v, i) => Math.round(v + (b[i]! - v) * k)) as Rgb;
const dark = (c: Rgb, by: number): Rgb => c.map((v) => Math.min(255, Math.round(v * by))) as Rgb;
/** A lamp from its edge to its middle; and one that is out. */
type Lamp = readonly [edge: Rgb, round: Rgb, core: Rgb];
const WARM: Lamp = [[255, 164, 58], [255, 212, 118], [255, 248, 220]];
const OUT: Lamp = [[74, 80, 84], [98, 106, 110], [128, 136, 140]];
const NEEDLE: Rgb = [226, 226, 208];

const HEADS = 7;
/** How high each neck stands; the first looks along x. No two are as high as each other. */
const HIGH = [68, 112, 80, 104, 62, 120, 90];
interface Neck { root: V; path: V[]; head: V; looks: V; open: number }

function neckOf(n: number, stance: Stance, wild: boolean): Neck {
  const turn = (n / HEADS) * Math.PI * 2 + 0.18 + at({ step1: 0.1, step2: -0.1 }, stance) * (n % 2 ? 1 : -1);
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const on = (r: number, y: number): V => [c * r, y, s * r];
  const root = on(17, -6);
  const high = HIGH[n]! + at({ step1: 4, step2: -4 }, stance) * (n % 2 ? 1 : -1);
  const bows = wild ? 0.95 : 0.24;
  if (stance === 'down') {
    // All of them have fallen outward, in one turn, as weed lies when the water has gone.
    const lies = (r: number, by: number): V => { const a = turn + by; return [Math.cos(a) * r, 4, Math.sin(a) * r]; };
    const [head, before] = [lies(53 + (n % 3) * 4, 0.3), lies(45, 0.05)];
    return { root: lies(12, 0), path: bend(14, lies(12, -0.9), lies(33, -0.75), lies(42, -0.15), head), head: add(head, [0, 5, 0]), looks: add(head, add(head, before, -1)), open: 0.1 };
  }
  // The three in front are those that bite; the others go on looking into the middle.
  const front = n === 0 || n === 1 || n === HEADS - 1;
  const side = n === 0 ? 0 : n === 1 ? 1 : -1;
  if (front && stance === 'strike') { const head: V = [70 - Math.abs(side) * 8, 30 + Math.abs(side) * 24, side * 33 + 5]; return { root, path: bend(14, root, on(30, 84), add(head, [-40, 40, 0]), add(head, [-8, 3, 0])), head, looks: add(head, [20, -5, 0]), open: 0.95 }; }
  if (front && stance === 'windup') { const head: V = [6 - Math.abs(side) * 4, high * 0.86 + 12, side * 34]; return { root, path: bend(14, root, on(52, 34), [-26, high * 0.9, side * 30], add(head, [-8, 1, 0])), head, looks: add(head, [20, -9, 0]), open: 0.75 }; }
  const height = at({ cast: 0.9, hurt: 0.78, dodge: 0.6, kneel: 0.2, use: 0.84 }, stance, 0.86) * high;
  const far = at({ cast: 38, hurt: 54, kneel: 29, dodge: 34 }, stance, 27);
  const head = on(far, stance === 'kneel' ? 15 + (n % 3) * 3 : height);
  const looks: V = stance === 'cast' ? add(head, on(6, 20)) : stance === 'hurt' ? add(head, on(16, -9)) : [0, 2, 0];
  const way = new THREE.Vector3(...add(looks, head, -1)).normalize();
  const nape = add(head, way.toArray() as V, -8);
  const path = stance === 'kneel' ? bend(14, root, on(50, 26), on(66, 34), nape)
    : stance === 'cast' ? bend(14, root, on(50, 30), on(16, height * 0.6), nape)
      : bend(14, root, on(stance === 'hurt' ? 30 : 58, height * 0.3), on(stance === 'hurt' ? 24 : 64, height * 1.36), nape);
  return { root, path, head, looks, open: at({ cast: 0.8, hurt: 0.5, kneel: 0.02 }, stance, bows) };
}

/** Its lamp at (0, 0, 0), looking along x; two slim jaws hold it from above and from below. */
function head(kit: Kit, skin: Rgb, lamp: Lamp, open: number) {
  // Glass that gives light has no shadow: what is lighter comes out before the rest, toward where it looks.
  kit.as(lamp === OUT ? 'paint' : 'glow', () => {
    kit.next().ball(lamp[0], [0, 0, 0], 9.2);
    kit.ball(lamp[1], [2.2, 0, 0], 7.9);
    kit.ball(lamp[2], [5, 0, 0], 5.6);
  });
  const jaw = (up: 1 | -1) => kit.within(new THREE.Matrix4().makeTranslation(-9, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(up * open * 0.62)), () => {
    const [far, wide] = up > 0 ? [1, 1] : [0.86, 0.84];
    kit.next().as('scale', () => loft(kit, up > 0 ? skin : mixed(skin, [206, 222, 214], 0.4), [[[-3, 0, 0], 4, 4.4 * wide], [[2.6, up * 7.4, 0], 2.8, 5.6 * wide], [[10, up * 11, 0], 2, 5 * wide], [[18 * far, up * 8.6, 0], 1.6, 3.6 * wide], [[23.4 * far, up * 3.6, 0], 0.7, 1.1]], 9));
    kit.small(() => {
      for (const s of BOTH) for (const [x, y, long] of [[21.6, 5.4, 6], [18.4, 7.6, 7], [14.6, 9.2, 5]] as const) kit.next().spike(NEEDLE, [x * far, up * y, s * 1.9 * wide], [(x + 0.6) * far, up * (y - long), s * 2.4 * wide], 0.75);
    });
  });
  jaw(1); jaw(-1);
  // Two long feelers from the corners of its mouth, and a low crest that lies back.
  kit.small(() => {
    for (const s of BOTH) kit.next().pipe(mixed(skin, [230, 200, 150], 0.35), bend(6, [-10, -2, s * 4], [-6, -9, s * 11], [-13, -17, s * 12], [-8, -24, s * 9]), 0.9, 0.3);
    // Without a light: the ridge of the brow, which goes back over the neck and stands up when the jaws do.
    kit.next().spike(dark(skin, 0.7), [-7, 5.4, 0], [-20 + open * 4, 6 + open * 12, 0], 3, 0.34);
  });
}

const SKIN: Rgb = [63, 127, 144];
/** `light`: the color of its lamps when it is angry. */
export const lampHydra = (light: Rgb | null = null, skin = SKIN): Built => (kit, stance) => {
  const down = stance === 'down';
  const calm = stance === 'kneel';
  const burns = light && !calm ? ([mixed(light, [60, 0, 0], 0.28), light, mixed(light, [255, 246, 220], 0.62)] as const) : WARM;
  const lamp = down ? OUT : stance === 'hurt' ? ([dark(burns[0], 0.66), dark(burns[1], 0.72), burns[1]] as const) : burns;
  const belly = mixed(skin, [214, 226, 214], 0.6);
  const necks = Array.from({ length: HEADS }, (_, n) => neckOf(n, stance, !!light && !calm));
  necks.forEach(({ path, head: p, looks }, n) => {
    const own = mixed(skin, n % 2 ? [24, 56, 84] : [120, 176, 170], 0.05 + chance(n, 81) * 0.16);
    const thick = (i: number) => { const q = i / (path.length - 1); return 5.2 - q * 2.2 + (q > 0.9 ? 0.5 : 0); };
    kit.as('scale', () => {
      kit.next(); loft(kit, own, path.map((q, i) => [q, thick(i), thick(i)] as const), 9);
      // Its belly is toward the middle of the ring, and under the head on the side where the lamp looks.
      const inward = (i: number) => { const t = new THREE.Vector3(...add(path[Math.min(path.length - 1, i + 1)]!, path[Math.max(0, i - 1)]!, -1)).normalize(); const q = path[i]!; const w = down ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(-q[0], 0, -q[2]).normalize().lerp(new THREE.Vector3(...add(looks, p, -1)).normalize(), (i / (path.length - 1)) ** 2); return w.addScaledVector(t, -w.dot(t)).normalize().toArray() as V; };
      loft(kit, belly, path.map((q, i) => [add(q, inward(i), thick(i) * 0.42), thick(i) * 0.7, thick(i) * 0.7] as const), 8);
    });
    // Small lights along both sides of the neck, as on a fish that lives where it is dark.
    if (!kit.coarse && !down) kit.as('glow', () => kit.small(() => {
      for (let i = 2; i < path.length - 2; i += 2) {
        const t = new THREE.Vector3(...add(path[i + 1]!, path[i - 1]!, -1)).normalize();
        const side = new THREE.Vector3(...add(looks, p, -1)).cross(t).normalize();
        for (const s of BOTH) kit.next().ball(mixed(lamp[0], lamp[1], i / path.length), add(path[i]!, side.toArray() as V, s * thick(i) * 0.96), 0.7 + (i % 4) * 0.3);
      }
    }));
    // The head, its top away from the ground.
    const x = new THREE.Vector3(...add(looks, p, -1)).normalize();
    const z = x.clone().cross(new THREE.Vector3(Math.abs(x.y) > 0.98 ? 1 : 0, 1, 0)).normalize();
    // Of those that bow, the back of the head is outside.
    const y = z.clone().cross(x);
    kit.within(new THREE.Matrix4().makeBasis(x, y, z).setPosition(...p), () => head(kit, own, lamp, necks[n]!.open));
  });
  if (down) return;
  cutAtWater(kit);
  necks.forEach(({ root }, n) => rings(kit, root, 6, 1 + (n % 2), 91 + n));
};

