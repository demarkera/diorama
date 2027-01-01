/**
 * A dragon with no color: a hole in the picture in the shape of one, with two pale eyes that are seen from before too. `covers`:
 * it hides its head under its wings, as from a light. `open`: the wings stay open, and its rim is white and broken. What makes a
 * hole of the photo is in painted.ts.
 */
import * as THREE from 'three';
import { add, type Kit, type V } from './kit.js';
import { at, type Stance } from './person.js';
import { WILD } from './wild.js';

type Built = (kit: Kit, stance: Stance) => void;

type Rgb = [number, number, number];
const BOTH = [1, -1] as const;
/** `shadowed` leaves what is as loud as this. */
const [EYE, DARK]: [Rgb, Rgb] = [[255, 196, 40], [40, 38, 48]];
type State = 'plain' | 'covers' | 'open';

export const nightDragon = (state: State = 'plain'): Built => (kit, given) => {
  // Its wings are highest as it calls: so it stands from then on. Who covers its head has it low, as if it were hurt.
  const calm = given === 'idle' || given === 'step1' || given === 'step2';
  const stance: Stance = state === 'open' && given === 'idle' ? 'cast' : state === 'covers' && calm ? 'hurt' : given;
  const eyes: { p: V; m: Kit['at'] }[] = [];
  const as = kit.as;
  // Where its eyes are, whatever the head does: those are shut, and the pale ones are a little before them.
  kit.as = (made, build) => {
    if (made !== 'eye') return as.call(kit, made, build);
    const { ball } = kit;
    let first = true;
    kit.ball = (_, p, r) => { if (first) eyes.push({ p, m: kit.at }); first = false; ball.call(kit, DARK, p, r); };
    try { as.call(kit, made, build); } finally { kit.ball = ball; }
  };
  // Lying it is a little too long for its photo. What has one pose for more than one moment leans a little, or nobody would see it move.
  const size = given === 'down' ? 0.92 : 1;
  const lean = stance === given ? 0 : at({ idle: state === 'open' ? -0.03 : 0, step1: 0.05, step2: -0.04 }, given);
  const whole = new THREE.Matrix4().makeScale(size, size, size).multiply(new THREE.Matrix4().makeRotationZ(-lean));
  try { kit.within(whole, () => WILD.dragon(kit, stance, [16, 16, 20], 'black')); } finally { kit.as = as; }
  // Seen from before there is only a brow: they look out over it.
  if (!kit.coarse) for (const { p, m } of eyes) { const was = kit.at; kit.at = m; kit.as('eye', () => kit.next().ball(EYE, [p[0] + 3, p[1] + 1.3, p[2] * 1.12], [2, 1.9, 1.7])); kit.at = was; }
  if (state !== 'covers' || !calm) return;
  // Both wings come forward over the head, like hands.
  const [head, back]: [V, V] = [[31 + lean * 60, 60 - lean * 40, 0], [-6, 44, 0]];
  for (const s of BOTH) {
    const [root, wrist, tip]: [V, V, V] = [add(back, [0, 0, s * 12]), add(head, [-10, 27, s * 15]), add(head, [34, -14, s * 5])];
    kit.next().pipe(DARK, [root, add(back, [14, 30, s * 19]), wrist], 3.2, 2.4); kit.next().pipe(DARK, [wrist, add(head, [16, 17, s * 12]), tip], 2.4, 1.2);
    kit.next().sheet(DARK, [[root, add(back, [14, 30, s * 19]), wrist, add(head, [16, 17, s * 12]), tip], [add(root, [8, -8, s * 6]), add(back, [20, 14, s * 22]), add(head, [-2, 6, s * 21]), add(head, [16, -4, s * 17]), add(tip, [-3, -5, s * 3])], [add(root, [12, -20, s * 6]), add(back, [24, -2, s * 20]), add(head, [-2, -14, s * 18]), add(head, [12, -22, s * 14]), add(tip, [-8, -14, s * 3])]]);
    for (const [a, b] of [[wrist, add(head, [12, -22, s * 14])], [wrist, add(back, [24, -2, s * 20])]] as const) kit.next().rod([70, 68, 80], [a, b], 1);
  }
  kit.next().sheet(DARK, [-1, 0, 1].map((s) => [add(head, [-10, 27 + (s ? 0 : 3), s * 15]), add(head, [16, 17 + (s ? 0 : 3), s * 12]), add(head, [34, -14, s * 5])]));
};