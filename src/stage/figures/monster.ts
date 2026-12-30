/** Monsters on two legs that are no people: a body by its measures, and a head and clothes of its own. */
import * as THREE from 'three';
import type { Look, Rgb } from '../looks.js';
import { BONE, DARK, GOLD, isBow, isCrossbow, isGlove, isShot, shade, STEEL, type Weapon } from '../people.js';
import { BELOW, heldInPhoto, holdWeapon, offTheGround, quiver } from './arms.js';
import { BOTH, buildHead, eyesOf } from './head.js';
import { add, bend, between, joint, type Kit, type V } from './kit.js';
import { grained, loft } from './beast.js';
import { drawHand } from './hands.js';
import { mix, mixHold, mixV, stepOf } from './motions.js';
import type { Stuff } from './photo.js';
import { at, FEET, flask, HEAVY, HOLDS, POLE, type Holds, type Pose, type Stance } from './person.js';

const LEATHER: Rgb = [108, 74, 46];
const TOOTH: Rgb = [246, 240, 222];
/** Inside a mouth, and between its lips. */
const SHUT: Rgb = [44, 14, 18];

/** Where the painters of a body find it. */
export interface Body {
  kit: Kit;
  /** A place on the trunk, so high over the hips: it leans and turns with it. */
  on(p: V): V;
  hips: V;
  trunk: number;
  accent: Rgb;
  pose: Pose;
}

export interface Monster {
  skin: Rgb;
  leg: number; trunk: number;
  /** Upper arm, and forearm. */
  arm: number;
  /** How thick a limb is, and half the width of shoulders and waist. */
  limb: number; shoulders: number; waist: number;
  /** How far it bends forward, as an angle. */
  stoop: number;
  head: number;
  /** How high its middle is when it is dead, for a head or a back that is thicker than the body. */
  lies?: number;
  face(kit: Kit, hurt: boolean, roars: boolean): void;
  dress?(b: Body): void;
  weapon?: Weapon;
  claws?: true;
  feet?: 'claws' | 'hooves' | 'boots' | 'plates';
  /** Of another color than the rest, and so many times as thick. */
  arms?: Rgb; fists?: Rgb; legs?: Rgb; boots?: Rgb; armsWide?: number;
  /** What goes over it all, when the arms are there; the right one first. */
  over?(b: Body, arms: { from: V; elbow: V; end: V }[]): void;
  /** Bones, with air between them. */
  bones?: true;
  /** Only from the hips up: the rest is another body, and whoever builds that says where this one is. */
  rides?: true;
  sleeves?: Rgb;
  /** What its skin is; without, its color says it. */
  made?: Stuff;
}

/** Nothing in them, but nails: they come with both hands. */
const CLAWS: Holds = {
  idle: { right: [12, 5, 16], left: [13, 7, -15], d: [1, 0, 0] },
  step1: { right: [-3, 4, 16], left: [18, 9, -14], d: [1, 0, 0] },
  step2: { right: [18, 9, 14], left: [-3, 4, -16], d: [1, 0, 0] },
  windup: { right: [2, 44, 17], left: [10, 40, -18], d: [1, 0, 0] },
  strike: { right: [25, 14, 5], left: [20, 26, -9], d: [1, 0, 0] },
  cast: { right: [12, 42, 16], left: [14, 42, -16], d: [1, 0, 0] },
  hurt: { right: [2, 16, 19], left: [6, 22, -17], d: [1, 0, 0] },
  down: { right: [-4, 14, 22], left: [4, 18, -23], d: [1, 0, 0] },
  dodge: { right: [8, 20, 17], left: [14, 26, -13], d: [1, 0, 0] },
  kneel: { right: [16, 5, 13], left: [16, 8, -12], d: [1, 0, 0] },
  use: { right: [13, 29, 7], left: [10, 6, -14], d: [0, 1, 0] },
};

export function buildMonster(kit: Kit, m: Monster, stance: Stance, accent: Rgb, held?: Weapon, colors: Pick<Look, 'blade' | 'grip'> = {}) {
  const { skin, limb } = m;
  const given = held ?? m.weapon ?? 'none';
  // Claws and fists have their two poses; whoever holds something has all moments of an attack.
  const act = given === 'none' ? null : kit.moment();
  // A bow or a gun is put away to strike.
  const weapon = act?.does === 'fist' && isShot(given) ? 'none' : given;
  const shoots = isShot(weapon);
  const step = act && stepOf(act, weapon);
  const pose: Pose = step ? (step.k < 0.5 ? step.a : step.b) : stance === 'strike' && shoots ? 'shoot' : stance;
  const now = (of: (p: Pose) => number) => (step ? mix(of(step.a), of(step.b), step.k) : of(pose));
  const aims = (p: Pose) => shoots && (p === 'windup' || p === 'shoot');
  // As high as everyone in a photo; who bends is as much lower as they would be.
  const size = m.rides ? 1 : 94 / (m.leg + m.trunk + 28 * m.head);
  const whole = new THREE.Matrix4();
  if (pose === 'down' && !m.rides) whole.makeRotationZ(Math.PI / 2 - 0.05).setPosition(42, (m.lies ?? Math.max(m.waist, m.shoulders * 0.75)) * size, 0);
  whole.multiply(new THREE.Matrix4().makeScale(size, size, size));
  const roars = pose === 'windup' || pose === 'strike' || pose === 'cast';

  const flesh = (build: () => void) => (m.made ? grained(m.made === 'fur' ? 2.4 : 1, () => kit.as(m.made!, build)) : build());
  kit.within(whole, () => {
    const lean = (pose === 'down' ? 0 : m.stoop) + now((pose) => at({ idle: 0.03, step1: 0.1, step2: 0.1, windup: aims(pose) ? 0 : -0.16, strike: step?.low ? 0.36 : 0.26, cast: -0.12, hurt: -0.35, down: -0.08, shoot: -0.04, dodge: -0.24, kneel: 0.16, use: -0.04 }, pose));
    const twist = -now((pose) => at({ idle: isBow(weapon) ? 0.25 : -0.12, step1: 0.2, step2: -0.2, windup: isBow(weapon) ? 1.05 : aims(pose) ? 0.5 : -0.6, shoot: isBow(weapon) ? 1.05 : 0.5, strike: 0.5, cast: 0.1, dodge: 0.5, use: 0.15 }, pose));
    const [k, wide] = [m.leg / 30, m.waist / 9];
    // Who bends forward has the hips behind, or they would fall on their nose.
    const hips: V = [now((pose) => at({ strike: 4, hurt: -4, dodge: -5 }, pose)) - Math.sin(m.stoop) * m.trunk * 0.45, m.leg + now((pose) => at({ step1: -1, strike: -3, dodge: -4, kneel: -13 }, pose)) * k, 0];
    const on = (p: V): V => add(new THREE.Vector3(...p).applyAxisAngle(new THREE.Vector3(0, 1, 0), twist).applyAxisAngle(new THREE.Vector3(0, 0, 1), -lean).toArray() as V, hips);
    const body: Body = { kit, on, hips, trunk: m.trunk, accent, pose };

    // ---- legs ----
    const bare = m.legs ?? (m.sleeves && m.feet === 'boots' ? m.sleeves : skin);
    if (!m.rides) for (const [i, side] of [[0, 1], [1, -1]] as const) {
      const hip = add(hips, [0, 0, side * m.waist * 0.55]);
      const foot = step ? mixV(FEET[step.a][i]!, FEET[step.b][i]!, step.k) : FEET[pose][i]!;
      const half = m.leg / 2 - 0.4;
      const [knee, end] = joint(hip, [hips[0] * 0.3 + foot[0] * k, foot[1], foot[2] * Math.max(0.9, wide)], half, half, [1, 0, side * 0.35]);
      if (m.bones) {
        kit.next().bone(bare, hip, knee, 2, 1.9);
        kit.next().bone(shade(bare, 0.92), knee, end, 1.9, 1.7);
        for (const p of [knee, end]) kit.ball(skin, p, 3);
      } else {
        // Thigh, knee, calf and ankle in one.
        const thigh = () => {
          kit.next();
          loft(kit, bare, [[add(hip, [0, 1.6, 0]), limb * 1.3, limb * 1.24], [between(hip, knee, 0.34), limb * 1.42, limb * 1.28], [between(hip, knee, 0.82), limb * 0.98, limb * 0.92], [knee, limb * 0.94, limb * 0.9], [add(between(knee, end, 0.28), [-limb * 0.22, 0, 0]), limb * 1.08, limb * 0.98], [between(knee, end, 0.68), limb * 0.74, limb * 0.72], [end, limb * 0.66, limb * 0.68]], 7);
        };
        if (bare === skin) flesh(thigh);
        else thigh();
        // The joints, inside it: paint counts them by how much they cover (body.ts).
        kit.small(() => { for (const [at, r] of [[knee, 0.9], [between(hip, knee, 0.34), 1.2]] as const) kit.ball(bare, at, limb * r); });
      }
      kit.next();
      if (m.feet === 'hooves') kit.limb([58, 44, 40], add(end, [1, -3, 0]), add(end, [0.5, 5, 0]), limb * 1.2, limb * 0.75);
      else if (m.feet === 'plates') {
        kit.box(shade(bare, 0.6), add(end, [2.4, -0.6, 0]), [limb * 3.4, 4.4, limb * 2.2]);
        kit.next().ball(shade(bare, 0.6), knee, limb * 1.05);
      } else if (m.feet === 'boots') {
        kit.limb(m.boots ?? [92, 66, 46], add(end, [0, 8, 0]), add(end, [0, -1, 0]), limb * 0.95, limb * 0.8);
        kit.ball(m.boots ? shade(m.boots, 0.7) : [62, 43, 32], add(end, [3, -1, 0]), [limb * 1.5, 2.8, limb * 0.85]);
      } else if (m.bones) {
        kit.ball(shade(bare, 0.88), add(end, [3.2, -1.2, 0]), [7, 1.8, 2.8]);
        if (m.feet === 'claws') kit.kept(() => { for (const z of [-1, 0, 1]) kit.spike(TOOTH, add(end, [8.4, -1.4, z * limb * 0.6]), add(end, [13.8, -2.8, z * limb * 0.8]), 1.5); });
      } else {
        // A broad foot with its toes.
        const sole = () => {
          loft(kit, shade(bare, 0.9), [[add(end, [-limb * 0.3, -0.4, 0]), limb * 0.62, limb * 0.72], [add(end, [limb * 0.9, -1.4, 0]), limb * 0.5, limb * 0.94], [add(end, [limb * 1.7, -1.9, 0]), limb * 0.36, limb * 0.98]], 7);
          kit.small(() => { for (const z of [-1, 0, 1]) kit.next().ball(shade(bare, 0.9), add(end, [limb * (2 - Math.abs(z) * 0.22), -2, z * limb * 0.64]), [limb * 0.6, limb * 0.4, limb * 0.36]); });
        };
        if (bare === skin) flesh(sole);
        else sole();
        if (m.feet === 'claws') kit.kept(() => { for (const z of [-1, 0, 1]) kit.spike(TOOTH, add(end, [limb * (2.4 - Math.abs(z) * 0.22), -1.9, z * limb * 0.64]), add(end, [limb * (2.6 - Math.abs(z) * 0.22) + 3.4, -3, z * limb * 0.7]), 1.3); });
      }
    }

    // ---- trunk ----
    if (m.bones) {
      kit.next().pipe(skin, [on([-2, 0, 0]), on([-3, m.trunk * 0.5, 0]), on([-2, m.trunk, 0])], 2.4, 2);
      for (let n = 0; n < 4; n++) {
        const [y, r] = [m.trunk * (0.92 - n * 0.15), m.shoulders - n * 1.1];
        kit.next().rod(shade(skin, 1 - n * 0.04), Array.from({ length: 13 }, (_, q): V => { const t = (q / 12) * Math.PI * 2; return on([Math.cos(t) * r * 0.68 + 0.5, y - Math.cos(t) * 2, Math.sin(t) * r]); }), 1.4);
      }
      kit.next().ball(shade(skin, 0.92), on([0, 1, 0]), [5, 4.4, m.waist]);
      kit.next().rod(skin, [on([1, m.trunk * 0.97, m.shoulders]), on([2, m.trunk * 0.99, 0]), on([1, m.trunk * 0.97, -m.shoulders])], 1.7);
    } else {
      // Belly, ribs and the broad of the shoulders in one, turned and bent as they stand.
      const bent = new THREE.Matrix4().makeTranslation(...hips).multiply(new THREE.Matrix4().makeRotationZ(-lean)).multiply(new THREE.Matrix4().makeRotationY(twist));
      const [w, b] = [m.waist, m.shoulders];
      kit.next().within(bent, () => flesh(() => loft(kit, skin, [
        [[-0.3, -1, 0], w * 0.7, w * 0.96],
        [[0, m.trunk * 0.26, 0], w * 0.68, w * 0.92],
        [[0.8, m.trunk * 0.58, 0], (w + b) * 0.36, (w + b) * 0.49],
        [[0.4, m.trunk * 0.8, 0], b * 0.68, b * 0.99],
        [[-1.2, m.trunk * 0.93, 0], b * 0.5, b * 0.86],
        [[-1, m.trunk * 1.01, 0], b * 0.3, b * 0.44],
      ], 9)));
      // Inside them, what paint counts them by, as the parts of before covered it (body.ts).
      kit.small(() => {
        kit.ball(skin, hips, [w * 0.66, 5.5, w * 0.9]);
        if (m.rides) return;
        kit.ball(skin, on([0, m.trunk * 0.8, 0]), [b * 0.52, m.trunk * 0.15, b * 0.9]);
        kit.limb(skin, on([0, 0, 0]), on([0, m.trunk * 0.8, 0]), w * 0.6, b * 0.56, 0.74, twist);
      });
    }
    m.dress?.(body);

    // ---- the head looks ahead, however they bend ----
    const neck = on([0, m.trunk, 0]);
    const ahead = Math.sin(m.stoop) * 6;
    if (m.bones) kit.next().limb(shade(skin, 0.86), add(neck, [-1, -2, 0]), add(neck, [1.5 + ahead, 5, 0]), 2.2, 2);
    else { kit.next(); flesh(() => loft(kit, shade(skin, 0.9), [[add(neck, [-2, -4, 0]), limb * 1.3, limb * 1.7], [add(neck, [-0.4, 0, 0]), limb * 1.12, limb * 1.2], [add(neck, [1.5 + ahead, 6, 0]), limb, limb]], 7)); }
    const nod = at({ hurt: 0.35, windup: 0.12, strike: -0.08, cast: 0.3, down: 0.12, dodge: 0.1, kneel: -0.15, use: 0.18 }, pose);
    const headAt = new THREE.Matrix4().makeTranslation(neck[0] + 2 + ahead, neck[1] + 1 + 11 * m.head, 0)
      .multiply(new THREE.Matrix4().makeRotationZ(nod)).multiply(new THREE.Matrix4().makeScale(m.head, m.head, m.head));
    kit.next().within(headAt, () => flesh(() => m.face(kit, pose === 'hurt' || pose === 'down', roars)));

    // ---- arms ----
    const holds = weapon === 'none' ? CLAWS : HOLDS[weapon];
    const holdAt = (p: Pose) => holds[p] ?? holds.idle;
    const mixed = step ? mixHold(holdAt(step.a), holdAt(step.b), step.k) : holdAt(pose);
    const reach = m.arm / 12.6;
    const hand = (p: V): V => add(on([0, m.trunk * 0.5, 0]), [p[0] * reach, (p[1] - 13.5) * Math.max(reach, m.trunk / 27), p[2] * (m.shoulders / 12.5)]);
    const edgeOf = (d: V): V => mixed.edge ?? (isBow(weapon) ? [1, 0, 0] : [d[1] > 0.5 ? 1 : 0.2, d[1] > 0.5 ? 0 : -1, 0]);
    const hold = { ...mixed };
    if (step?.low && !shoots) {
      hold.right = add(mixed.right, [-1, -9, -5]);
      hold.d = offTheGround(weapon, hand(hold.right), add(mixed.d, [0, -0.35, -0.4]), edgeOf);
    }
    /** The way the right forearm points: a glove is on it. */
    let fore: V = [0, -1, 0];
    const its: { from: V; elbow: V; end: V }[] = [];
    const arm = (side: 1 | -1, to: V, pole: V): V => {
      const from = on([0, m.trunk * 0.88, side * m.shoulders]);
      const limb = m.limb * (m.armsWide ?? 1);
      const [elbow, end] = joint(from, to, m.arm, m.arm, pole);
      if (side > 0) fore = add(end, elbow, -1);
      its.push({ from, elbow, end });
      const c = m.sleeves ?? m.arms ?? skin;
      const thick = () => {
        if (m.bones) {
          kit.next().bone(c, from, elbow, 1.9, 1.8);
          kit.next().bone(shade(c, 0.95), elbow, end, 1.8, 1.6);
          for (const p of [from, elbow]) kit.ball(skin, p, 2.9);
          return;
        }
        // Shoulder, upper arm, elbow, forearm and wrist in one.
        kit.next();
        loft(kit, c, [[add(from, [0, limb * 0.4, -side * limb * 0.2]), limb * 1.2, limb * 1.2], [between(from, elbow, 0.22), limb * 1.3, limb * 1.28], [between(from, elbow, 0.6), limb * 1.02, limb], [elbow, limb * 0.8, limb * 0.8], [between(elbow, end, 0.3), limb * 1.04, limb * 1.02], [between(elbow, end, 0.82), limb * 0.66, limb * 0.66], [end, limb * 0.62, limb * 0.64]], 7);
      };
      if (m.sleeves) {
        thick();
        kit.limb(shade(c, 0.94), elbow, add(end, add(end, elbow, -1), -0.12), limb * 0.95, limb * 1.7);
        flesh(() => kit.bone(skin, between(elbow, end, 0.6), end, limb * 0.7, limb * 0.62));
      } else if (c === skin) flesh(thick);
      else thick();
      if (!m.bones && !(m.rides && c !== skin)) kit.small(() => kit.ball(c, elbow, limb * 0.76));
      // A hand closes round what it holds; fists of stone or steel, bones and paws with nails stay what they are.
      const along = side > 0 ? (isBow(weapon) || weapon === 'none' || isGlove(weapon) || step?.gone ? null : hold.d) : isBow(weapon) || hold.both !== undefined ? hold.d : null;
      if (m.bones || m.fists || m.claws || kit.coarse) kit.next().ball(m.bones ? shade(BONE, 0.95) : m.fists ?? m.arms ?? skin, end, m.bones ? 3 : limb * 1.02);
      else drawHand(kit, m.arms ?? skin, end, add(end, elbow, -1), along, side, Math.min(1.55, limb * 0.22), true, pose === 'cast');
      if (m.claws) {
        const way = new THREE.Vector3(...add(end, elbow, -1)).normalize();
        for (const n of [-1, 0, 1]) {
          const to = way.clone().addScaledVector(new THREE.Vector3(0, 0, 1), n * 0.55).normalize().toArray() as V;
          kit.kept(() => kit.spike([240, 232, 210], add(end, to, limb * 0.7), add(end, to, limb + 8), 1.9));
        }
      }
      return end;
    };
    const way = hold.d;
    const long = Math.hypot(...way);
    const right = arm(1, hand(hold.right), hold.elbow ?? [-0.5, -1, 0.7]);
    const left = arm(-1, hold.both !== undefined ? add(right, way, hold.both / long) : hand(hold.left), isBow(weapon) ? [0, -1, -0.4] : [-0.4, -1, -0.7]);
    const edge = edgeOf(way);
    if (step?.gone) {
      // It is in the air.
    } else if (weapon === 'none') {
      if (pose === 'use') flask(kit, right);
    } else if (isBow(weapon)) {
      holdWeapon(kit, weapon, { hand: left, d: way, edge, ...(pose === 'windup' ? { string: right } : {}) }, colors);
      quiver(kit, on([-m.shoulders * 0.8, m.trunk * 0.35, 6]), on([-m.shoulders * 0.86, m.trunk * 1.02, -5]));
      if (pose === 'use') flask(kit, right);
    } else if (pose === 'use' && holds !== HEAVY && holds !== POLE && !isCrossbow(weapon)) flask(kit, right);
    else {
      const deep = pose === 'down' ? 0 : (BELOW[weapon] ?? 0) * (way[1] / long) - right[1];
      if (isGlove(weapon)) holdWeapon(kit, weapon, { hand: right, d: fore, edge: Math.abs(fore[1]) > Math.hypot(fore[0], fore[2]) ? [1, 0, 0] : [0, 1, 0] }, colors);
      else holdWeapon(kit, weapon, { hand: deep > 0 ? add(right, way, deep / way[1]) : act && !shoots ? heldInPhoto(kit, weapon, right, way, edgeOf) : right, d: way, edge, ...(pose === 'windup' ? { string: right } : {}) }, colors);
      if (pose === 'use') flask(kit, left);
    }
    m.over?.(body, its);
  });
}

// ---------- what they wear ----------

/** A belt, and a rag from it before and behind; `long` of it. */
export function loincloth({ kit, on, hips, pose }: Body, c: Rgb, r: number, long: number, belt: Rgb = [70, 46, 30]) {
  const low = pose === 'down' ? hips[1] - long : Math.max(3, hips[1] - long);
  const sway = at({ step1: 3, step2: -3, strike: -4, hurt: 3 }, pose);
  for (const s of BOTH) kit.next().sheet(shade(c, s > 0 ? 1 : 0.8), [[0, 0.9], [0.5, 1], [1, 0.7]].map(([q, w]) => [-1, -0.5, 0, 0.5, 1].map((z): V => [hips[0] + s * (r * 0.82 + q! * 2) * Math.sqrt(1 - z * z * 0.5) - sway * q!, hips[1] + 3 + (low - hips[1] - 3) * q! * (1 - Math.abs(z % 1) * 0.3), z * r * w!])));
  kit.next().limb(belt, on([0, 0, 0]), on([0, 5, 0]), r * 1.06, r * 1.04, 0.82);
}
/** Over the trunk, a little wider than it. */
export function vest({ kit, on, trunk }: Body, c: Rgb, waist: number, shoulders: number, from = 0, to = 0.9) {
  const r = (q: number) => waist + (shoulders - waist) * q + 1.1;
  kit.next().limb(c, on([0, trunk * from, 0]), on([0, trunk * to, 0]), r(from), r(to), 0.78);
}
/** Over one shoulder to the other hip. */
export function strap({ kit, on, trunk }: Body, r: number, wide = 2, c: Rgb = [74, 50, 34]) {
  for (const s of BOTH) kit.next().rod(c, Array.from({ length: 9 }, (_, n): V => { const t = (n / 8) * Math.PI; return on([s * Math.sin(t) * r * 0.86, trunk * (0.98 - (n / 8) * 0.8), r * (0.7 - (n / 8) * 1.45)]); }), wide);
}
/** To the ground, in rags. */
export function gown({ kit, hips, pose }: Body, c: Rgb, r: number, low: number) {
  const [a, b] = FEET[pose];
  const spread = Math.abs(a[0] - b[0]) * 0.35;
  const end = pose === 'down' ? hips[1] * 0.25 : low;
  kit.next().sheet(c, [0, 0.4, 0.75, 1].map((q) => Array.from({ length: 19 }, (_, n): V => {
    const t = (n / 18) * Math.PI * 2;
    const rag = q === 1 && n % 2 ? 7 : 0;
    return [hips[0] * (1 - q * 0.5) + Math.cos(t) * (r * 0.8 + (r * 0.55 + spread) * q), hips[1] + 5 + (end - hips[1] - 5) * q + rag, Math.sin(t) * (r + r * 0.45 * q)];
  })));
}

// ---------- heads: the middle at (0, 0, 0), about 25 high, looking along x ----------

const ears = (kit: Kit, c: Rgb, inner: Rgb | null, back: number, up: number, out: number, r = 4.4) => {
  for (const s of BOTH) {
    const to: V = [-1 - back, up, s * out];
    const root: V = [-0.6, -0.4, s * 8.4];
    const q = (k: number, x = 0): V => add(between(root, to, k), [x, 0, 0]);
    kit.next();
    loft(kit, c, [[root, r * 0.62, r * 0.7], [q(0.34), r * 0.42, r * 0.92], [q(0.7), r * 0.26, r * 0.56], [to, r * 0.07, r * 0.09]], 6);
    if (inner) loft(kit, inner, [[q(0.14, r * 0.42), r * 0.13, r * 0.4], [q(0.4, r * 0.4), r * 0.13, r * 0.56], [q(0.74, r * 0.24), r * 0.08, r * 0.24]], 6);
  }
};
/** A brow that goes over both eyes, heavy in the middle. */
const brow = (kit: Kit, c: Rgb, x: number, y: number, wide: number, deep: number) => {
  kit.next();
  loft(kit, c, [[[x - 3.4, y - 1.4, -wide], deep * 0.5, deep * 0.5], [[x, y, -wide * 0.55], deep, deep], [[x + 0.6, y - 0.9, 0], deep * 0.86, deep * 0.86], [[x, y, wide * 0.55], deep, deep], [[x - 3.4, y - 1.4, wide], deep * 0.5, deep * 0.5]], 6);
};
export const fangs = (kit: Kit, x: number, y: number, down: boolean, zs: number[], long = 4, r = 1.3) => {
  kit.kept(() => kit.as('hide', () => { for (const z of zs) kit.spike(TOOTH, [x, y, z], [x + 0.4, y + (down ? -long : long), z], r); }));
};
/** Shut, a dark line; when it roars, a dark hollow in the face with teeth above and below. `x`: just behind the skin of the face. */
export const maw = (kit: Kit, x: number, y: number, wide: number, open: boolean) => {
  kit.next();
  // Round the face: the corners further back than the middle.
  const lip = (at: number): V => [x + 2.6 - at * at * 2.2, y, at * wide * 0.92];
  if (!open) return kit.rod(SHUT, [-1, -0.6, -0.2, 0.2, 0.6, 1].map(lip), 0.62);
  kit.ball(SHUT, [x + 0.6, y - 0.6, 0], [2.2, 3.6, wide * 0.84]);
  kit.kept(() => kit.as('hide', () => {
    for (const k of [-0.56, -0.2, 0.2, 0.56]) {
      const [px, , z] = lip(k);
      kit.spike(TOOTH, [px - 0.1, y + 2.4, z], [px + 0.1, y + 0.4, z], 0.8);
      if (Math.abs(k) > 0.3) kit.spike(TOOTH, [px - 0.3, y - 3.4, z], [px - 0.1, y - 1.6, z], 0.75);
    }
  }));
};

const goblinFace = (skin: Rgb) => (kit: Kit, hurt: boolean, roars: boolean) => {
  // A broad skull over a face that runs to a sharp chin.
  loft(kit, skin, [[[-6, 2.4, 0], 8.6, 9.6], [[0, 1.4, 0], 10.6, 11.8], [[5, 0, 0], 8.6, 9.4]]);
  loft(kit, skin, [[[0, -5, 0], 6.4, 8.4], [[6, -7.4, 0], 4.4, 5.8], [[10.4, -10, 0], 2, 2.2]]);
  for (const s of BOTH) kit.ball(skin, [6.4, -2.6, s * 6], [4.2, 3.4, 3.8]);
  ears(kit, skin, [206, 120, 104], 9, 9, 29, 5.6);
  // A long nose with a hook.
  kit.next();
  loft(kit, shade(skin, 1.12), [[[8, 2.4, 0], 2.2, 2], [[14.6, -0.4, 0], 2.6, 2.8], [[18.6, -3, 0], 1.7, 1.8], [[19.6, -5.6, 0], 0.5, 0.5]], 6);
  brow(kit, shade(skin, 0.86), 9, 4.6, 8.4, 1.7);
  maw(kit, 8.6, -6.6, 5, roars);
  fangs(kit, 10.8, -5.6, true, [-3.4, 3.4], 3.6);
  fangs(kit, 11, -8.6, false, [-1.6, 1.6], 2.2, 1);
  eyesOf(kit, hurt, 9.6, 1.6, 4.6, [255, 220, 70], [40, 30, 34], shade(skin, 0.5));
};

const orcFace = (skin: Rgb) => (kit: Kit, hurt: boolean, roars: boolean) => {
  // A low skull, high cheeks and a jaw that juts out further than the nose.
  loft(kit, skin, [[[-6, 1.6, 0], 9, 9], [[0, 2, 0], 10.4, 10.8], [[5.6, 0.6, 0], 8, 9.4]]);
  loft(kit, skin, [[[-3, -4.4, 0], 6.6, 9.6], [[5, -8, 0], 5.4, 9.4], [[11.4, -9.6, 0], 3.4, 6.4]]);
  for (const s of BOTH) kit.ball(skin, [6.2, -2.4, s * 6.6], [4.4, 3.8, 3.8]);
  ears(kit, skin, shade(skin, 0.7), 7, 4, 17.6, 4.2);
  kit.next();
  loft(kit, shade(skin, 0.88), [[[9.6, 1.6, 0], 1.6, 1.8], [[11.6, -1.8, 0], 2.6, 3.8]], 6);
  for (const s of BOTH) kit.kept(() => kit.ball(DARK, [13.4, -2.6, s * 1.6], [0.8, 0.7, 0.9]));
  brow(kit, shade(skin, 0.82), 8.8, 5.4, 8.6, 2.3);
  maw(kit, 11, -6.4, 5.6, roars);
  fangs(kit, 13.4, -9, false, [-5, 5], 8, 1.9);
  fangs(kit, 13, -5, true, [-2.2, 2.2], 2.4, 1);
  eyesOf(kit, hurt, 9.6, 2.4, 4.4, [250, 210, 90], [40, 30, 34], shade(skin, 0.55));
};

const GOBLIN: Rgb = [112, 156, 62];
const SHAMAN: Rgb = [126, 162, 74];
const ORC: Rgb = [104, 134, 84];
const OGRE: Rgb = [196, 152, 104];
const TROLL: Rgb = [92, 128, 122];
const BULL: Rgb = [122, 80, 54];
const ROT: Rgb = [138, 156, 112];
const PALE: Rgb = [186, 188, 172];
const HAG: Rgb = [130, 150, 104];

export const MONSTERS = {
  skeleton: {
    skin: BONE, bones: true, leg: 34, trunk: 28, arm: 13.5, limb: 4, shoulders: 12, waist: 7, stoop: 0.06, head: 0.98, weapon: 'sword',
    face(kit, hurt) {
      buildHead(kit, { build: 'average', head: 'skull', wears: 'nothing', hair: 'bald', beard: 'none', glasses: false, outfit: 'leather', skin: '#e8dfc8', hairColor: '#000000', cloth: '#000000' }, hurt);
      if (!hurt) for (const s of BOTH) kit.ball([120, 220, 255], [10.8, 0.4, s * 4.1], 1.5);
    },
    dress(b) {
      loincloth(b, shade(b.accent, 0.6), 8, 17, LEATHER);
      // What is left of the armour: one shoulder.
      b.kit.next().ball([116, 104, 96], b.on([0, b.trunk, 13]), [7, 5.4, 6]);
      b.kit.limb(shade(STEEL, 0.7), b.on([0, b.trunk - 3.4, 13.6]), b.on([0, b.trunk - 1.8, 13.4]), 7, 7);
    },
  },
  'shambling-zombie': {
    skin: ROT, leg: 33, trunk: 29, arm: 13.5, limb: 5, shoulders: 13, waist: 10, stoop: 0.2, head: 1,
    face(kit, hurt, roars) {
      kit.ball(ROT, [0, 0, 0], [10.8, 12.2, 10.4]);
      kit.ball(ROT, [3.6, -7.6, 0], [7, 5.6, 6.6]);
      maw(kit, 9.4, -7, 4.2, true);
      if (roars) kit.ball(SHUT, [9, -9, 0], [2.2, 3.2, 3.6]);
      fangs(kit, 11, -4.6, true, [-2.6, 1.8], 2.8);
      kit.next();
      for (const s of BOTH) {
        kit.ball(shade(ROT, 0.55), [8.6, 1.6, s * 4.4], [2.6, 3.4, 3.4]);
        kit.kept(() => {
          if (hurt) return kit.box(DARK, [11.2, 1.6, s * 4.4], [0.8, 1.2, 4.4]);
          kit.ball([238, 236, 200], [9.8, 1.6, s * 4.3], 2.2);
          kit.ball(DARK, [11.6, 1.6, s * 4.2], 0.9);
        });
      }
      kit.next().ball([64, 56, 46], [-3, 4.4, -1], [9.6, 9.4, 10.2]);
      for (const [x, z] of [[-9, 7], [-10, 0], [-9, -7], [-4, 10], [-3, -10]] as const) kit.spike([64, 56, 46], [x, 5, z], [x - 3, -8, z * 1.15], 3.6);
      // The skull is open there.
      kit.next().ball([176, 92, 84], [3.6, 9.4, 4.4], [4.6, 3, 4.2]);
      kit.ball([226, 200, 180], [3.4, 10.8, 3.6], [2.2, 1.8, 2]);
      for (const s of BOTH) kit.next().ball(ROT, [-0.5, -1, s * 10.2], [2.4, 3.2, 1.6]);
    },
    dress(b) {
      const rag: Rgb = [92, 88, 104];
      vest(b, rag, 10, 13, 0.1, 0.9);
      loincloth(b, [84, 66, 48], 10.4, 16, [74, 58, 42]);
      // A wound with the ribs in it.
      b.kit.next().ball([128, 44, 44], b.on([8.4, b.trunk * 0.5, 3]), [2.6, 6, 5.4]);
      for (const y of [0.38, 0.5, 0.62]) b.kit.rod([214, 206, 180], [b.on([10, b.trunk * y, -1]), b.on([11, b.trunk * y, 3]), b.on([9.6, b.trunk * y, 7])], 0.9);
      for (const [y, s] of [[0.75, -1], [0.3, -1]] as const) b.kit.next().ball(shade(ROT, 0.8), b.on([8.6, b.trunk * y, s * 5]), [1.8, 4, 3]);
    },
  },
  'fanged-skull': {
    skin: PALE, leg: 30, trunk: 28, arm: 17, limb: 3.9, shoulders: 11, waist: 6.4, stoop: 0.55, head: 1, claws: true, feet: 'claws',
    face(kit, hurt, roars) {
      kit.ball(PALE, [0, 1, 0], [10.4, 11.4, 9.4]);
      kit.ball(PALE, [4.6, -6, 0], [7.4, 5.6, 6.6]);
      ears(kit, PALE, shade(PALE, 0.6), 9, 12, 19, 4);
      maw(kit, 9.4, roars ? -8 : -6.6, 5, true);
      fangs(kit, 12, -4, true, [-4, -1.4, 1.4, 4], 4.4);
      fangs(kit, 11.6, roars ? -12 : -10, false, [-2.8, 0, 2.8], 3.4);
      if (roars) kit.next().limb([206, 70, 86], [9, -9, 0], [17, -12, 0], 2, 1.4);
      kit.next();
      for (const s of BOTH) {
        kit.kept(() => {
          kit.ball([70, 40, 52], [8.4, 2, s * 4.4], [2.6, 3.6, 3.4]);
          if (hurt) kit.box(DARK, [11, 2, s * 4.4], [0.8, 1.2, 4]);
          else kit.ball([255, 70, 50], [10.2, 2, s * 4.3], 1.9);
          kit.ball(DARK, [11.8, -1.6, s * 1.6], 0.9);
        });
      }
    },
    dress(b) {
      // Every rib, and the spine through the skin.
      for (let n = 0; n < 4; n++) b.kit.next().rod(shade(PALE, 0.68), [-1, -0.5, 0, 0.5, 1].map((z) => b.on([9.2 - z * z * 4 - n * 0.7, b.trunk * (0.76 - n * 0.13) - z * z * 2, z * (9.4 - n)])), 0.8);
      for (let n = 0; n < 6; n++) b.kit.next().ball(shade(PALE, 1.1), b.on([-7.6 + n * 0.3, b.trunk * (0.95 - n * 0.16), 0]), 1.9);
      loincloth(b, [94, 70, 60], 7, 15);
    },
  },
  'goblin-head': {
    skin: GOBLIN, leg: 25, trunk: 25, arm: 12.5, limb: 4.6, shoulders: 11, waist: 9, stoop: 0.14, head: 1.3, weapon: 'dagger', feet: 'claws',
    face: goblinFace(GOBLIN),
    dress(b) {
      vest(b, LEATHER, 9, 11);
      loincloth(b, shade(LEATHER, 0.86), 9.4, 12, [64, 42, 28]);
      b.kit.box(GOLD, b.on([8.4, 2.6, 0]), [1.6, 4, 4.4]);
      b.kit.next().limb(b.accent, b.on([0, b.trunk * 0.84, 0]), b.on([0, b.trunk * 1.02, 0]), 11.6, 7, 0.84);
    },
  },
  goblin: {
    skin: SHAMAN, leg: 22, trunk: 25, arm: 12.5, limb: 4.4, shoulders: 11, waist: 10, stoop: 0.22, head: 1.2, weapon: 'crook', feet: 'claws',
    face(kit, hurt, roars) {
      goblinFace(SHAMAN)(kit, hurt, roars);
      kit.next().limb(LEATHER, [0, 5.4, 0], [0, 9, 0], 11.4, 9.8);
      const feathers: [Rgb, number][] = [[[208, 74, 58], -9], [[240, 232, 214], -4.6], [[70, 140, 170], 0], [[240, 232, 214], 4.6], [[208, 74, 58], 9]];
      for (const [c, z] of feathers) kit.next().spike(c, [-6, 6, z * 0.8], [-13, 25 - Math.abs(z) * 0.7, z * 1.7], 3, 0.5);
      // A small skull before the brow, and white paint on the cheeks.
      kit.next().ball(BONE, [11, 8, 0], [2.6, 3.6, 3.4]);
      for (const s of BOTH) { kit.ball(DARK, [13.2, 8.2, s * 1.4], 0.9); kit.next().box([236, 236, 236], [9.4, -3.6, s * 6.4], [2, 1.8, 3.6]); }
    },
    dress(b) {
      const robe: Rgb = [122, 84, 62];
      vest(b, robe, 10, 11);
      gown(b, robe, 10, 7);
      b.kit.next().limb(b.accent, b.on([0, 0, 0]), b.on([0, 4, 0]), 11, 11, 0.82);
      for (let n = 0; n < 9; n++) { const t = (n / 8 - 0.5) * 2.2; b.kit.next().ball(n % 2 ? BONE : [208, 74, 58], b.on([Math.cos(t) * 10.6, b.trunk * (0.86 - Math.cos(t) * 0.24), Math.sin(t) * 9.6]), 2.1); }
    },
  },
  'orc-head': {
    skin: ORC, leg: 33, trunk: 32, arm: 14.5, limb: 6.2, shoulders: 17, waist: 11, stoop: 0.12, head: 0.94, weapon: 'greataxe', feet: 'boots',
    face(kit, hurt, roars) {
      orcFace(ORC)(kit, hurt, roars);
      const hair: Rgb = [40, 34, 38];
      kit.next();
      for (const [x, y] of [[7, 10], [2, 12], [-4, 11.6], [-9, 8], [-11, 2]] as const) kit.spike(hair, [x, y - 4, 0], [x - 5, y + 7, 0], 4);
      kit.next().pipe(hair, [[-10, 2, 0], [-15, -4, 0], [-15, -14, 0]], 3.4, 2);
      kit.next().limb([176, 48, 42], [-14.6, -7, 0], [-15, -10, 0], 3.4, 3.4);
    },
    dress(b) {
      strap(b, 14);
      loincloth(b, LEATHER, 11.6, 16, [60, 40, 28]);
      b.kit.next().sheet(b.accent, [[4, 10.6], [-6, 12], [-17, 12]].map(([y, x]) => [-4, 0, 4].map((z): V => [b.hips[0] + x!, Math.max(4, b.hips[1] + y!), z])));
      b.kit.box(GOLD, b.on([10.2, 2.6, 0]), [1.6, 4.6, 5.4]);
      b.kit.next().ball([88, 78, 72], b.on([0, b.trunk * 0.98, 16]), [9, 6.6, 8]);
      for (const x of [-5, 0, 5]) b.kit.spike(BONE, b.on([x, b.trunk * 1.12, 17]), b.on([x * 1.3, b.trunk * 1.42, 21]), 2.2);
    },
  },
  ogre: {
    made: 'hide', skin: OGRE, leg: 27, trunk: 38, arm: 18, limb: 8, shoulders: 21, waist: 19, stoop: 0.14, head: 0.82, weapon: 'club',
    face(kit, hurt, roars) {
      kit.as('hide', () => {
        // A small skull on a jaw like a shovel.
        loft(kit, OGRE, [[[-6, 1, 0], 9.4, 9.6], [[0, 1.6, 0], 10.4, 11.2], [[6, 0, 0], 8, 10]]);
        loft(kit, OGRE, [[[-2, -5, 0], 7.6, 11.4], [[6, -9, 0], 6.4, 11.6], [[12.6, -10.6, 0], 4, 8]]);
        for (const s of BOTH) kit.ball(OGRE, [6.6, -3.6, s * 7], [5, 4.4, 4.4]);
        ears(kit, OGRE, shade(OGRE, 0.72), 5, 4, 16.4, 4.4);
        kit.next().ball(shade(OGRE, 1.08), [12, -2.6, 0], [3.8, 3.4, 4.8]);
        for (const s of BOTH) kit.kept(() => kit.ball(DARK, [15.2, -3.6, s * 2], 0.9));
        brow(kit, shade(OGRE, 0.84), 9, 5.6, 9, 2.4);
      });
      maw(kit, 13, -8.6, 7, roars);
      fangs(kit, 15.4, -11, false, [-5, 4.6], 4.8, 1.8);
      fangs(kit, 15, -7.4, true, [0.6], 3.4, 1.5);
      eyesOf(kit, hurt, 10, 3, 4.2, [250, 244, 224], [40, 30, 34], shade(OGRE, 0.58));
      kit.next().pipe([70, 48, 32], [[-3, 9, 0], [-5, 16, 0], [-9, 20, 0]], 4.4, 1.6);
      kit.next().ball([70, 48, 32], [-4, 5, 0], [8.4, 7.4, 9.6]);
    },
    dress(b) {
      b.kit.next().ball(OGRE, b.on([6, b.trunk * 0.32, 0]), [16.6, 16, 18.4]);
      b.kit.ball(shade(OGRE, 0.6), b.on([22.4, b.trunk * 0.26, 0]), 1.3);
      strap(b, 21.4, 3.6, [116, 82, 56]);
      loincloth(b, [116, 82, 56], 19, 17, [60, 40, 28]);
      b.kit.next().sheet(b.accent, [[2, 21], [-6, 20], [-13, 19]].map(([y, x]) => [-5, 0, 5].map((z): V => [b.hips[0] + x!, b.hips[1] + y!, z])));
    },
  },
  troll: {
    made: 'hide', skin: TROLL, leg: 31, trunk: 34, arm: 21, limb: 6, shoulders: 17, waist: 11, stoop: 0.52, head: 0.86, claws: true, feet: 'claws',
    face(kit, hurt, roars) {
      kit.as('hide', () => {
        loft(kit, TROLL, [[[-7, 1, 0], 8.4, 8.6], [[0, 1.4, 0], 10, 10.2], [[5.6, 0, 0], 8.4, 8.6]]);
        loft(kit, TROLL, [[[0, -5, 0], 7, 9], [[6, -9.4, 0], 5, 8], [[12, -12, 0], 3, 5]]);
        for (const s of BOTH) kit.ball(TROLL, [6, -3, s * 6], [4.2, 4, 3.6]);
        ears(kit, TROLL, shade(TROLL, 0.7), 12, 7, 22, 4.8);
        // The long nose hangs over its mouth.
        kit.next();
        loft(kit, shade(TROLL, 1.18), [[[8, 3, 0], 2.4, 2.4], [[15, 0.4, 0], 3, 3.2], [[19.6, -4, 0], 3.2, 3.4], [[19.4, -9.6, 0], 2, 2.2]], 7);
        kit.ball(shade(TROLL, 0.8), [17.6, -1.4, 2.4], 1.1);
        brow(kit, shade(TROLL, 0.8), 8.4, 6, 8, 2.2);
      });
      maw(kit, 11.4, -9, 6, roars);
      fangs(kit, 13.6, roars ? -13 : -11, false, [-4.6, 4.6], 5.4, 1.6);
      fangs(kit, 13, -7, true, [1.4], 3.2);
      eyesOf(kit, hurt, 9, 3, 4.2, [255, 170, 50], [40, 30, 34], shade(TROLL, 0.5));
      kit.next();
      for (const [x, y, z] of [[3, 20, 0], [-5, 22, 3], [-12, 17, -2], [-17, 9, 2], [-3, 18, 8], [-4, 18, -8], [-12, 10, 9], [-13, 9, -9]] as const) kit.spike([62, 84, 62], [x * 0.35, 6, z * 0.6], [x, y, z], 4);
    },
    dress(b) {
      // Warts and moss on the back.
      for (const [y, z, r] of [[0.92, 8, 4], [0.7, 3, 3], [0.8, -7, 3.6], [0.5, -3, 3], [0.55, 8, 2.6]] as const) b.kit.next().ball(shade(TROLL, 0.62), b.on([-9.6, b.trunk * y, z]), [r * 0.8, r, r]);
      b.kit.next().ball([84, 110, 66], b.on([-4, b.trunk * 0.98, 0]), [8, 4, 15]);
      b.kit.next().ball(shade(TROLL, 1.18), b.on([6, b.trunk * 0.42, 0]), [5, 9, 7.4]);
      loincloth(b, [86, 68, 48], 11.4, 16);
    },
  },
  minotaur: {
    made: 'fur', skin: BULL, leg: 35, trunk: 35, arm: 15.5, limb: 6.8, shoulders: 20, waist: 11, stoop: 0.18, head: 0.86, weapon: 'greataxe', feet: 'hooves',
    face(kit, hurt, roars) {
      const horn: Rgb = [246, 236, 208];
      kit.as('fur', () => {
        // A bull: a wide brow, a long face that ends square, and a deep jaw.
        loft(kit, BULL, [[[-5, 2, 0], 9.6, 9.4], [[2, 1.6, 0], 10.4, 10.6], [[9, -2, 0], 7.4, 7.8], [[16, -7, 0], 6, 6.6]]);
        loft(kit, BULL, [[[-1, -5, 0], 6.4, 8], [[8, -9, 0], 4.4, 5.6], [[15, -11.4, 0], 3, 4.6]]);
      });
      kit.next();
      loft(kit, shade(BULL, 1.25), [[[15.4, -7, 0], 5.6, 6.6], [[19.4, -9.2, 0], 5, 6.4]], 7);
      for (const s of BOTH) kit.ball(DARK, [23, -8, s * 3], [1.2, 1.8, 1.4]);
      kit.as('fur', () => brow(kit, shade(BULL, 0.78), 8.4, 7, 8.6, 2.2));
      if (roars) maw(kit, 17, -13.4, 4.4, false);
      kit.next().rod(GOLD, Array.from({ length: 9 }, (_, n): V => { const t = (n / 8) * Math.PI * 2; return [23.4, -11.4 + Math.cos(t) * 3.4, Math.sin(t) * 3.4]; }), 1);
      for (const s of BOTH) {
        kit.next().as('hide', () => loft(kit, horn, [[[-1, 8, s * 6], 4, 4], [[-1.4, 9.6, s * 14], 3.5, 3.5], [[1, 14, s * 20], 2.8, 2.8], [[4.4, 20.6, s * 21], 1.7, 1.7], [[7, 27, s * 19], 0.3, 0.3]], 7));
        kit.next().spike(shade(BULL, 0.7), [-3, 3, s * 8], [-7, 0, s * 19], 3.6, 0.6);
      }
      kit.next();
      for (const [x, y, z] of [[8, 12, 0], [3, 16, 3], [2, 16, -3], [-6, 13, 0], [-11, 6, 3], [-12, 5, -3], [-12, -5, 0]] as const) kit.spike([62, 40, 30], [x * 0.5, y * 0.45, z], [x, y, z], 4.6);
      eyesOf(kit, hurt, 9, 4, 5, [255, 80, 50], [40, 30, 34], shade(BULL, 0.45));
    },
    dress(b) {
      const sway = b.pose === 'strike' ? 8 : 0;
      b.kit.next().pipe(shade(BULL, 0.7), bend(6, add(b.hips, [-7, 2, 0]), add(b.hips, [-20, 4 + sway, 0]), add(b.hips, [-20, -14, 4]), add(b.hips, [-15, -20, 6])), 2.4, 1.6);
      b.kit.ball([62, 40, 30], add(b.hips, [-15, -22, 6]), [3.4, 5, 3.4]);
      for (const s of BOTH) b.kit.next().ball(shade(BULL, 1.14), b.on([10.4, b.trunk * 0.72, s * 7.4]), [5, 6.4, 8]);
      strap(b, 17);
      loincloth(b, LEATHER, 11.6, 16, [60, 40, 28]);
      b.kit.next().sheet(b.accent, [[4, 10.6], [-6, 12], [-18, 12]].map(([y, x]) => [-4.4, 0, 4.4].map((z): V => [b.hips[0] + x!, Math.max(4, b.hips[1] + y!), z])));
      b.kit.ball(GOLD, b.on([10, 2.6, 0]), [2, 3.6, 3.8]);
      b.kit.next().ball(STEEL, b.on([0, b.trunk * 0.98, 19]), [9, 7, 8]);
      b.kit.spike(shade(STEEL, 1.2), b.on([0, b.trunk * 1.14, 20]), b.on([0, b.trunk * 1.5, 23]), 3);
    },
  },
  'witch-face': {
    skin: HAG, leg: 29, trunk: 27, arm: 16, limb: 4, shoulders: 11, waist: 9, stoop: 0.5, head: 1.02, claws: true, sleeves: [62, 74, 58],
    face(kit, hurt, roars) {
      const hair: Rgb = [176, 184, 160];
      kit.ball(HAG, [0, 0, 0], [10.2, 11.8, 9.8]);
      kit.spike(HAG, [3, -5, 0], [11, -16, 0], 6.4);
      kit.next().pipe(shade(HAG, 1.18), [[8, 1.6, 0], [15, -0.6, 0], [18, -6, 0]], 3, 1.5);
      kit.ball([110, 74, 64], [14.6, 1.4, 1.6], 1.4);
      maw(kit, 9, -7.4, 4, roars);
      fangs(kit, 11, -5.8, true, [-2.4, 1.6], 3);
      eyesOf(kit, hurt, 8.8, 2, 4, [240, 236, 120], [40, 30, 34], shade(HAG, 0.5));
      kit.next().ball(hair, [-3, 4, 0], [10.4, 10.4, 11]);
      // Many thin strands in one mass, each of its own length and wave, that part at the face.
      kit.next().as('hair', () => kit.small(() => {
        for (let n = 0; n < 34; n++) {
          // Round the back of the head, from one side of the face to the other.
          const t = 0.95 + (n / 33) * (Math.PI * 2 - 1.9);
          const [cos, sin, far] = [Math.cos(t), Math.sin(t), 20 + ((n * 7) % 11) * 1.5 + (Math.cos(t) < 0 ? 6 : 0)];
          const at = (q: number, out: number): V => [cos * out - 2, 9 - far * q, sin * out];
          const wave = (n % 2 ? 1 : -1) * 1.4;
          loft(kit, shade(hair, [1, 0.78, 1.14, 0.9, 0.68][n % 5]!), [[[cos * 4 - 3, 14.4, sin * 4], 0.8, 0.9], [at(0.25, 11.8), 0.8, 1], [at(0.62, 12.4 + wave), 0.6, 0.8], [at(1, 12 - wave), 0.1, 0.1]], 4);
        }
      }));
      kit.next().ball([96, 136, 66], [-2, 13, -3], [5, 2.6, 4.4]);
      kit.ball([200, 120, 160], [3, 13, 3], 2.6);
    },
    dress(b) {
      const rag: Rgb = [70, 84, 62];
      vest(b, rag, 9, 11);
      gown(b, rag, 9.4, 4);
      b.kit.next().limb([98, 76, 50], b.on([0, 0, 0]), b.on([0, 3, 0]), 10.4, 10.2, 0.84);
      b.kit.next().ball([96, 136, 66], b.on([-2, b.trunk * 0.94, 0]), [8.6, 4, 12]);
      b.kit.next().ball(BONE, b.on([9, 0, 4]), 2.8);
    },
  },
} satisfies Record<string, Monster>;
export type MonsterName = keyof typeof MONSTERS;
