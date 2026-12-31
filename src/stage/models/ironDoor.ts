/**
 * A door of riveted iron with a knocker that could be a nose, twice from the same parts: the thing that stands in a passage
 * (`talking-door`, states `shut` and `open`), and the body of somebody who is tired of being a door (`iron-door` of figures/moreBodies.ts). It tears itself off
 * its hinges, opens in the middle, and has nails for teeth.
 */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { add, bend, joint, type Kit, type V } from '../figures/kit.js';
import { at, type Stance } from '../figures/person.js';
import { paintedSkin, Parts } from './parts.js';
import type { Builder } from './model.js';

const BOTH = [1, -1] as const;
const [IRON, BAND, RIVET, RUST, BLACK, NAIL, THROAT, TONGUE]: [Rgb, Rgb, Rgb, Rgb, Rgb, Rgb, Rgb, Rgb] = [[78, 82, 94], [52, 54, 64], [134, 138, 150], [104, 74, 58], [18, 14, 18], [176, 172, 166], [70, 20, 26], [160, 54, 68]];
const dark = (c: Rgb, by: number): Rgb => c.map((v) => Math.min(255, Math.round(v * by))) as Rgb;

/** What both are drawn with: x to the front, y up, z to its right hand; 52 are a square. */
interface Draw { box(c: Rgb, at: V, size: V, turn?: V): void; ball(c: Rgb, at: V, r: number | V): void; /** On what was drawn last, without a line round it. */ spot(c: Rgb, at: V, r: V): void; bar(c: Rgb, points: V[], r: number): void }

/** Half of its width, how thick it is, where it parts, and how high it is. */
const [HALF, THICK, LIP, TOP] = [21, 7, 42, 104];
const rivets = (d: Draw, y: number, x = THICK / 2 + 1.4, many = 4) => { for (let n = 0; n < many; n++) d.ball(RIVET, [x, y, ((n + 0.5) / many - 0.5) * HALF * 1.86], 1.7); };

/** Flat spots: how far to the side, how high, how wide. */
const rust = (d: Draw, spots: [z: number, y: number, r: number][]) => { for (const [z, y, r] of spots) d.spot(RUST, [THICK / 2, y, z], [0.5, r * 1.3, r]); };

/** Below the parting, its foot at 0. */
function lower(d: Draw) {
  for (const z of BOTH) d.box(z > 0 ? IRON : dark(IRON, 0.93), [0, LIP / 2, z * HALF * 0.5], [THICK, LIP, HALF - 0.4]);
  // Where the wet came up.
  rust(d, [[-14, 13, 4], [-9, 14, 3.4], [-13, 19, 2.6], [-5, 13, 2.2], [-14.4, 25, 1.5]]);
  d.box(BAND, [0, 7, 0], [THICK + 2.6, 9, HALF * 2 + 1.4]); d.box(BAND, [0, LIP - 5, 0], [THICK + 2.6, 7, HALF * 2 + 1.4]);
  rivets(d, 7); rivets(d, LIP - 5);
}
/** Above it, its own foot at 0. `eyes`: the shutters of its two spy-holes are open. */
function upper(d: Draw, eyes: boolean) {
  const high = TOP - LIP;
  for (const z of BOTH) d.box(z > 0 ? dark(IRON, 0.95) : IRON, [0, high / 2, z * HALF * 0.5], [THICK, high, HALF - 0.4]);
  rust(d, [[13, 10, 2.8], [15, 15, 2], [13.6, 20, 1.3]]);
  d.box(BAND, [0, 5, 0], [THICK + 2.6, 7, HALF * 2 + 1.4]); d.box(BAND, [0, high - 5, 0], [THICK + 2.6, 9, HALF * 2 + 1.4]);
  rivets(d, 5); rivets(d, high - 5);
  // The spy-holes, one a little higher than the other.
  for (const z of BOTH) {
    const y = 40 + (z > 0 ? 0 : 1.4);
    d.box(BAND, [THICK / 2 + 0.6, y, z * 10.4], [2, 8.4, 13]);
    if (eyes) d.box(BLACK, [THICK / 2 + 1.4, y, z * 10.4], [1.2, 5.4, 10]);
    else d.box(dark(IRON, 1.12), [THICK / 2 + 1.7, y - 0.4, z * 10.4], [1.2, 5.6, 10.4]);
    // Their upper edges lean to each other: with the shutters open that is a look.
    d.box(dark(BAND, 0.86), [THICK / 2 + 2, y + 4.8, z * 10.4], [2.4, 2.2, 13.6], [eyes ? z * -0.2 : 0, 0, 0]);
  }
  // The knocker: a boss, two rivets for nostrils, and the ring that hangs from it.
  d.box(BAND, [THICK / 2 + 0.6, 25, 0], [1.6, 19, 9]);
  d.ball(dark(RIVET, 0.86), [THICK / 2 + 3.4, 26, 0], [4.4, 5.4, 4]);
  d.bar(dark(RIVET, 0.72), Array.from({ length: 11 }, (_, i): V => { const a = 0.5 + (i / 10) * (Math.PI * 2 - 1); return [THICK / 2 + 5 + (1 - Math.cos(a)) * 0.5, 17.4 + Math.cos(a) * 6.6, Math.sin(a) * 6.2]; }), 1.15);
}

const onKit = (kit: Kit): Draw => ({
  box: (c, p, size, turn) => kit.next().box(c, p, size, turn), ball: (c, p, r) => kit.next().ball(c, p, r), spot: (c, p, r) => kit.ball(c, p, r), bar: (c, points, r) => kit.next().pipe(c, points, r, r),
});
const moved = (p: V, turn: V = [0, 0, 0]) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), new THREE.Vector3(1, 1, 1));

/** How wide it opens in its middle. */
const GAPE = { idle: 11, step1: 9, step2: 14, windup: 29, strike: 5, cast: 27, hurt: 17, down: 9 };
export const ironDoorBody = (kit: Kit, stance: Stance): void => {
  const down = stance === 'down';
  const gape = at(GAPE, stance, 11);
  // It walks as one moves a wardrobe: from one corner to the other.
  const whole = down ? moved([50, 6, 0], [0, 0, Math.PI / 2 - 0.03]) : moved([at({ strike: 15, windup: -7, hurt: -5 }, stance), at({ step1: 1.6, step2: 1.6 }, stance), 0], [at({ step1: 0.08, step2: -0.08 }, stance), 0, at({ strike: -0.3, windup: 0.13, hurt: 0.17, cast: 0.05 }, stance)]);
  kit.within(whole, () => {
    const d = onKit(kit);
    kit.as('metal', () => lower(d));
    const back = at({ windup: 0.26, cast: 0.2, idle: 0.07, step2: 0.1, hurt: 0.16 }, stance, 0.03);
    // Behind the two halves there is more than a door has: a throat, and iron bands that hold the halves to it.
    kit.next().box(THROAT, [-6.6, LIP + gape / 2, 0], [8, gape + 13, HALF * 1.78]);
    kit.next().box(BLACK, [-2.4, LIP + gape / 2, 0], [1.4, gape + 4, HALF * 1.5]);
    kit.as('metal', () => { for (const z of BOTH) kit.next().pipe(BAND, bend(6, [-4, LIP - 12, z * (HALF + 0.6)], [-13, LIP - 2, z * (HALF + 3)], [-13, LIP + gape + 4, z * (HALF + 3)], [-4 - back * 14, LIP + gape + 13, z * (HALF + 0.6)]), 2.2, 2.2); });
    const nails = (up: boolean, y: number) => {
      for (let n = 0; n < 8; n++) {
        const z = (n / 7 - 0.5) * HALF * 1.78;
        const long = 9.4 + ((n * 5 + (up ? 2 : 0)) % 4) * 1.7;
        const lean = ((n * 7) % 3 - 1) * 1.2;
        const from: V = [n % 2 ? 1.6 : -0.6, y, z + (up ? 0 : 2.4) * (n < 7 ? 1 : 0)];
        kit.as('metal', () => { kit.next().spike(n % 3 === 1 ? dark(NAIL, 0.74) : NAIL, from, add(from, [1.4, up ? long : -long, lean]), 1.9); });
      }
    };
    nails(true, LIP);
    kit.within(moved([0, LIP + gape, 0], [0, 0, back]), () => {
      kit.as('metal', () => upper(d, !down));
      nails(false, 0.6);
      if (down) return;
      // What looks out of the spy-holes.
      for (const z of BOTH) kit.as('glow', () => { kit.next().ball([250, 206, 90], [THICK / 2 + 1.6, 39.6 + (z > 0 ? 0 : 1.4), z * 9.4], [1.3, 2.1, 2.7]); });
      for (const z of BOTH) kit.next().ball(BLACK, [THICK / 2 + 2.7, 39.6 + (z > 0 ? 0 : 1.4), z * 9], [0.7, 1.9, 0.8]);
    });
    if (gape > 20) kit.next().pipe(TONGUE, bend(6, [-3, LIP + 2, 2], [5, LIP + 7, 3], [15, LIP + 5, 1], [18, LIP - 9, -1]), 4.6, 2.2);
    // Its hinges: long straps, with a joint in each and an end that was forged into three curls.
    for (const s of BOTH) {
      const from: V = [-1, LIP - 9, s * (HALF + 2)];
      const to = at<V>({ windup: [6, 92, s * 38], strike: [40, 48, s * 15], cast: [22, 78, s * 40], hurt: [-6, 52, s * 42], step1: [12, 16 + s * 4, s * 37], step2: [12, 16 - s * 4, s * 37], down: [-1, 58, s * 46] }, stance, [13, 15, s * 36]);
      const [elbow, hand] = joint(from, to, 26, 26, [-0.4, 0.2, s]);
      kit.as('metal', () => {
        for (const [a, b] of [[from, elbow], [elbow, hand]] as const) { kit.next().limb(BAND, a, b, 4.2, 3.4, 0.5, s * 0.6); for (const q of [0.3, 0.7]) kit.next().ball(RIVET, add(add(a, add(b, a, -1), q), [2, 0, s * 0.8]), 1.4); }
        for (const p of [from, elbow]) { kit.next().limb(dark(IRON, 1.1), add(p, [0, -5.4, 0]), add(p, [0, 5.4, 0]), 3.8, 3.8); kit.next().ball(RIVET, add(p, [0, 6.4, 0]), 2.4); }
        const way = new THREE.Vector3(...add(hand, elbow, -1)).normalize();
        const side = new THREE.Vector3(0, 0, 1).addScaledVector(way, -way.z).normalize();
        const over = way.clone().cross(side);
        for (const n of [-1, 0, 1]) {
          const p = (on: number, out: number, up: number): V => new THREE.Vector3(...hand).addScaledVector(way, on).addScaledVector(side, out).addScaledVector(over, up).toArray() as V;
          kit.next().pipe(BAND, [p(-1, n * 1.4, 0), p(6, n * 5, 0), p(12, n * 6.4, 1.6), p(14.4, n * 5.6, 5), p(12.4, n * 4.8, 7.4), p(9.8, n * 4.6, 6)], 1.9, 1);
        }
      });
    }
  });
};

/** One square wide, 2.3 high; it faces south. */
export const talkingDoor: Builder = (p) => {
  const object = new THREE.Group();
  const skin = paintedSkin();
  const shapes: THREE.BufferGeometry[] = [];
  // A model stands in the light of its place, a photo has its own: here the same iron has to be paler.
  const hex = (c: Rgb) => `#${dark(c, 1.75).map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  const mesh = (build: (d: Draw, parts: Parts) => void, to: THREE.Object3D) => {
    const parts = new Parts();
    const d: Draw = {
      box: (c, q, [w, h, deep], turn) => void parts.put(new THREE.BoxGeometry(w, h, deep), hex(c), q, { ...(turn && { turn }), grain: 'iron', foot: 0.12, line: h < 3 || w < 1 ? 0 : 0.012 }),
      ball: (c, q, r) => void (typeof r === 'number' ? parts.ball(hex(c), r, q, 0, { line: 0 }) : parts.within(q, [0, 0, 0], () => void parts.ball(hex(c), 1, [0, 0, 0], 0, { grain: 'iron', line: 0.012 }), r)),
      spot: (c, q, r) => void parts.within(q, [0, 0, 0], () => void parts.put(new THREE.CircleGeometry(1, 7).rotateY(Math.PI / 2).translate(1, 0, 0), hex(c), [0, 0, 0], { line: 0, foot: 0 }), r),
      // Every second point is enough for the ring.
      bar: (c, points, r) => { const some = points.filter((_, i) => i % 2 === 0); some.slice(1).forEach((b, i) => parts.bar(hex(c), some[i]!, b, r, r, 4, { grain: 'iron', line: 0.008 })); },
    };
    parts.within([0, 0, 0], [0, -Math.PI / 2, 0], () => build(d, parts), 1 / 52);
    const shape = parts.geometry();
    shapes.push(shape);
    const made = new THREE.Mesh(shape, skin.material);
    to.add(made);
  };
  const stone: Rgb = p.color?.startsWith('#') ? ([1, 3, 5].map((i) => parseInt(p.color!.slice(i, i + 2), 16)) as Rgb) : [84, 84, 90];
  mesh((d) => {
    for (const z of BOTH) d.box(z > 0 ? stone : dark(stone, 0.92), [-1, 55, z * 24], [16, 110, 5]);
    d.box(dark(stone, 1.06), [-1, 113, 0], [17, 10, 54]); d.box(dark(stone, 0.8), [-1, 0.8, 0], [16, 1.6, 46]);
    // Hooks for hinges, that hold nothing.
    for (const y of [20, 88]) d.box(BAND, [4, y, 21.4], [4, 7, 2]);
  }, object);
  // It turns round the edge at its right hand.
  const leaf = new THREE.Group();
  leaf.position.set(-HALF / 52, 0.03, 0);
  object.add(leaf);
  const held = new THREE.Group();
  held.position.x = HALF / 52;
  leaf.add(held);
  mesh((d, parts) => { lower(d); parts.within([0, LIP, 0], [0, 0, 0], () => upper(d, false)); }, held);
  let [now, to, last] = [0, 0, -1];
  let first = true;
  const show = () => { const k = now * now * (3 - 2 * now); leaf.rotation.y = k * 1.72; };
  return {
    object,
    state(is) { to = is === 'open' ? 1 : 0; if (first) { now = to; show(); } first = false; },
    frame(second) {
      const by = last < 0 ? 0 : Math.min(0.1, second - last);
      last = second;
      if (now === to) return;
      now = to > now ? Math.min(to, now + by / 1.4) : Math.max(to, now - by / 1.4);
      show();
    },
    dispose() { shapes.forEach((s) => s.dispose()); skin.dispose(); },
  };
};
