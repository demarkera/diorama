/** A hand in the simple style of the bodies: its back, four fingers of their own length, and a thumb. */
import type { Rgb } from '../looks.js';
import { add, cross, unit, type Kit, type V } from './kit.js';

const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** `v` without what goes along `a`. */
const beside = (v: V, a: V) => add(v, a, -dot(v, a));
const minus = (v: V): V => [-v[0], -v[1], -v[2]];
/** Round and bent; its joints a little wider than its bones, so that no edge of a bone comes out. */
function tube(kit: Kit, c: Rgb, points: V[], r1: number, r2: number) {
  const r = (i: number) => r1 + ((r2 - r1) * i) / (points.length - 1);
  points.forEach((q, i) => { kit.ball(c, q, r(i) * 1.03); if (i) kit.limb(c, points[i - 1]!, q, r(i - 1), r(i)); });
}
/** From the little finger to the first: its place across the hand, how far its knuckle is before the others, how long and how thick it is. */
const FINGERS = [
  { u: -2.95, knuckle: -0.75, long: 0.7, r: 0.86 },
  { u: -1.15, knuckle: 0.05, long: 0.92, r: 1.06 },
  { u: 0.95, knuckle: 0.35, long: 1.06, r: 1.16 },
  { u: 3.05, knuckle: 0.05, long: 0.94, r: 1.12 },
] as const;

/**
 * `at`: where what it holds goes through. `fore`: the way the forearm points. `along`: the way what is held points, the
 * thumb on that side; null for a hand that hangs or is held out. `side`: 1 for the right hand. Its back looks away from the body.
 * `least`: more room between hand and grip, for a gun.
 */
export function drawHand(kit: Kit, c: Rgb, at: V, fore: V, along: V | null, side: 1 | -1, s: number, skin: boolean, spread = false, least = 0) {
  const f0 = unit(fore);
  const draw = (build: () => void) => kit.next().small(() => (skin ? kit.as('hand', build) : build()));
  if (along) {
    let a = unit(along);
    // The fingers go on where the forearm points; the back is then where a right or a left hand has it.
    let f = beside(f0, a);
    if (Math.hypot(...f) < 0.25) f = beside([0.4, -1, 0], a);
    f = unit(f);
    let b = cross(f, a);
    if (side < 0) b = minus(b);
    // A hilt lies across the palm from corner to corner: the wrist bends less than the blade.
    const t = Math.max(-0.2, Math.min(0.4, Math.asin(Math.max(-1, Math.min(1, dot(a, f0)))) * 0.6));
    [a, f] = [unit(add(add([0, 0, 0], a, Math.cos(t)), f, -Math.sin(t))), unit(add(add([0, 0, 0], f, Math.cos(t)), a, Math.sin(t)))];
    // A small hand still goes round a shaft that is as thick for everybody.
    const g = Math.max(least, 0.45 + 0.55 * s);
    const p = (u: number, on: number, out: number): V => add(add(add(at, a, u * s), f, on * (on > 0 ? g : s)), b, out * g);
    draw(() => {
      const wrist = add(p(0, -2.6, 1.5), f0, -3.4 * s);
      tube(kit, c, [wrist, p(0.1, -2.9, 1.3)], 2.5 * s, 2.7 * s);
      for (const { u, knuckle, r } of FINGERS) tube(kit, c, [p(u * 0.6, -3.2, 1.5), p(u, 0.5 + knuckle, 2.5)], 1.75 * s, (r + 0.3) * s);
      kit.ball(c, p(1.2, -2.2, -0.4), [2.5 * s, 2.5 * s, 2.5 * s]);
      // The back is one piece, without a gap from the wrist to the knuckles.
      for (const [on, half, out, r] of [[-2.2, 1.5, 1.4, 2.1], [-0.9, 2.1, 1.7, 1.75], [0.4, 2.6, 1.9, 1.45]] as const) tube(kit, c, [p(-half, on, out), p(half, on, out)], r * s, r * s);
      for (const { u, knuckle, long, r } of FINGERS) {
        const k = 0.5 + knuckle;
        // Over the grip, round it, and back under it, where only the other side sees the ends.
        tube(kit, c, [p(u, k, 2.5), p(u * 0.97, k + 2.5 * long, 1.7), p(u * 0.94, k + 3 * long, 0.2)], (r + 0.24) * s, r * s);
        tube(kit, c, [p(u * 0.94, k + 3 * long, 0.2), p(u * 0.92, k + 2.3 * long, -1.9), p(u * 0.92, k + 0.6 * long, -2.7), p(u * 0.92, k - 0.9 * long, -2.4)], r * s, r * 0.84 * s);
      }
      // The thumb goes the other way round, and lies on the first finger.
      tube(kit, c, [p(2, -3, 0.2), p(3.9, -1.7, -1.3), p(4.1, 0.5, -2.9), p(3.4, 2.3, -3.5)], 1.6 * s, 1.08 * s);
    });
    return;
  }
  // Open: its back away from the body, the thumb before.
  let t = beside([1, 0, 0], f0);
  if (Math.hypot(...t) < 0.3) t = beside([0, 1, 0], f0);
  t = unit(t);
  let inside = cross(f0, t);
  if (inside[2] * side > 0) inside = minus(inside);
  const p = (on: number, thumb: number, inwards: number): V => add(add(add(at, f0, on * s), t, thumb * s), inside, inwards * s);
  draw(() => {
    tube(kit, c, [p(-4.4, 0, 0), p(-2, 0, 0)], 2.4 * s, 2.3 * s);
    for (const { u, knuckle, r } of FINGERS) tube(kit, c, [p(-2, u * 0.55, 0), p(1.5 + knuckle, u * 0.82, 0)], 1.7 * s, (r + 0.26) * s);
    kit.ball(c, p(-0.6, 1.3, 0.7), [2 * s, 2 * s, 2 * s]);
    for (const [on, half] of [[-1, 1.2], [0.7, 1.9]] as const) tube(kit, c, [p(on, -half, 0), p(on, half, 0)], 1.6 * s, 1.6 * s);
    const [open, curl] = spread ? [1.45, 0.7] : [0.9, 2.7];
    for (const { u, knuckle, long, r } of FINGERS) {
      const k = 1.5 + knuckle;
      const reach = (q: number, w: number, i: number) => p(k + q * long, u * (0.82 + (open - 0.82) * w), curl * i);
      tube(kit, c, [p(k, u * 0.82, 0), reach(2, 0.4, 0.1), reach(4, 0.75, 0.42), reach(5.5, 1, 1)], (r + 0.16) * s, r * 0.8 * s);
    }
    tube(kit, c, [p(-1.8, 1.7, 0.5), p(0.2, 3.7, 1.2), p(2.1, spread ? 5.3 : 4.1, 1.7), p(3.5, spread ? 6.1 : 4, 2)], 1.55 * s, 1.02 * s);
  });
}
