/** Arms that move as real ones do, and where the hands go in each pose. */
import type { Hold, Holds, Pose } from './person.js';
import { add, cross, unit, type V } from './kit.js';

const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const beside = (v: V, a: V) => add(v, a, -dot(v, a));
const len = (v: V) => Math.hypot(...v);
const deg = (x: number) => (x * 180) / Math.PI;
const over = (x: number, most: number) => Math.max(0, x - most) ** 2;
const arc = (x: number) => Math.acos(Math.max(-1, Math.min(1, x)));

export interface ArmAt {
  from: V; to: V; reach: number; side: 1 | -1;
  /** Where the elbow likes to be. */
  pole: V;
  /** The way to the thumb of a closed hand; null for an open one. */
  thumb: V | null;
  /** Into the trunk's own turn and lean, its middle at 0. */
  own(v: V): V;
  /** Half of the trunk, to the front and to the side; `top`: the shoulders. */
  deep: number; broad: number; top: number;
  hips: V;
}
/** How far this arm is from what a body can do: 0 is easy. In degrees, squared. */
export function strain(u: V, l: V, thumb: V | null, side: 1 | -1) {
  const back = deg(Math.atan2(-u[0], Math.hypot(u[1], u[2])));
  const across = deg(Math.asin(Math.max(-1, Math.min(1, -side * u[2]))));
  const high = deg(Math.asin(Math.max(-1, Math.min(1, u[1]))));
  let [turn, wrist] = [0, 90];
  if (thumb) {
    const [up, t] = [beside([-u[0], -u[1], -u[2]], l), beside(thumb, l)];
    if (len(up) > 0.12 && len(t) > 0.12) turn = deg(arc(dot(unit(up), unit(t))));
    wrist = deg(arc(dot(l, thumb)));
  }
  return { back, across, high, turn, wrist };
}
/** An arm as it was built: its strain, how far its elbow is bent, and how far the hand is from where it should be. */
export interface ArmUsed extends ReturnType<typeof strain> { side: 1 | -1; bend: number; miss: number }
/** The elbow goes round the line from shoulder to hand: the place that is easiest for shoulder, wrist and chest. */
export function armTo({ from: at, to, reach, side, pole, thumb, own, deep, broad, top, hips }: ArmAt): { from: V; elbow: V; hold: V; used: ArmUsed } {
  // The shoulder comes along a little when a hand reaches far.
  const far = len(add(to, at, -1));
  const from = far > reach * 1.9 ? add(at, unit(add(to, at, -1)), Math.min(reach * 0.24, far - reach * 1.9)) : at;
  const way = unit(add(to, from, -1));
  const long = Math.min(len(add(to, from, -1)), reach * 1.985);
  const hold = add(from, way, long);
  const out = Math.sqrt(Math.max(0, reach * reach - (long * long) / 4));
  let one = beside(Math.abs(way[1]) < 0.9 ? [0, -1, 0] : [-1, 0, 0], way); one = unit(one);
  const two = cross(way, one);
  const wish = unit(pole);
  let [best, least] = [from, Infinity];
  for (let n = 0; n < 48; n++) {
    const t = (n / 48) * Math.PI * 2;
    const off = add(add([0, 0, 0], one, Math.cos(t)), two, Math.sin(t));
    const elbow = add(add(from, way, long / 2), off, out);
    const [u, l] = [own(unit(add(elbow, from, -1))), own(unit(add(hold, elbow, -1)))];
    const s = strain(u, l, thumb && own(thumb), side);
    let cost = over(s.back, 30) * 2 + over(s.across, 22) + over(s.high, 18) * 0.4 + over(s.turn, 60) * 1.6 + over(50 - s.wrist, 0) * 4 + over(s.wrist, 118) * 2 + (1 - dot(off, wish)) * 500;
    if (s.back > 8 && s.across > 4) cost += 4000;
    // Not through the chest.
    for (const q of [elbow, add(elbow, add(hold, elbow, -1), 0.4), add(from, add(elbow, from, -1), 0.7)]) {
      const p = own(add(q, hips, -1));
      const inside = 1 - Math.hypot(p[0] / deep, p[2] / broad);
      if (p[1] < top && inside > 0) cost += inside * 5000;
    }
    if (cost < least) [best, least] = [elbow, cost];
  }
  const [u, l] = [unit(add(best, from, -1)), unit(add(hold, best, -1))];
  return { from, elbow: best, hold, used: { ...strain(own(u), own(l), thumb && own(thumb), side), side, bend: deg(arc(dot(u, l))), miss: len(add(to, hold, -1)) } };
}

/** The free left hand. */
const FREE: Record<Pose, V> = {
  idle: [4, -1, -15.5], step1: [10, 3, -14.5], step2: [-5, 1, -15], windup: [16, 15, -12], strike: [-4, 6, -17], cast: [18, 32, -11],
  hurt: [10, 15, -19], down: [4, 10, -22], shoot: [12, 13, -13], dodge: [12, 18, -13], kneel: [12, 5, -11], use: [5, 0, -15],
};
type Set = Partial<Record<Pose, Omit<Hold, 'left'> & { left?: V }>>;
/** A low guard, the blade before them; the blow starts beside the ear with the elbow forward, and ends with a long arm at the height of the chest. */
const ONE: Set = {
  idle: { right: [11, 5, 15], d: [0.72, 0.68, 0.12] },
  step1: { right: [3, 4, 15.5], d: [0.7, 0.68, 0.14] },
  step2: { right: [14, 7, 13.5], d: [0.7, 0.7, 0] },
  windup: { right: [3, 40, 15], d: [-0.68, 0.73, 0.08], elbow: [0.8, -0.2, 0.8] },
  strike: { right: [31, 21, 5], d: [0.9, 0.42, -0.1] },
  cast: { right: [10, 7, 15], d: [0.45, 0.88, 0.1] },
  hurt: { right: [7, 11, 18], d: [0.1, 0.96, 0.26] },
  down: { right: [4, 7, 20], d: [0.3, 0.9, 0.35] },
  dodge: { right: [7, 14, 16], d: [0.3, 0.95, -0.1] },
  kneel: { right: [14, 10, 13], d: [0.45, 0.88, 0.05] },
  use: { right: [15, 28, 5], d: [0, 1, 0], elbow: [0.1, -0.5, 1] },
};
/** On the right shoulder, both hands before the chest; from there over the head and down. */
const TWO: Set = {
  idle: { right: [14, 11, 6], d: [-0.52, 0.76, 0.4], both: -8 },
  step1: { right: [13, 12, 6], d: [-0.54, 0.75, 0.4], both: -8 },
  step2: { right: [14, 11, 5], d: [-0.52, 0.76, 0.4], both: -8 },
  windup: { right: [12, 26, 8], d: [-0.72, 0.68, 0.16], both: -7, elbow: [0.2, -0.5, 1] },
  strike: { right: [23, 14, -1], d: [0.92, 0.38, 0.04], both: -8 },
  cast: { right: [10, 8, 14], d: [0.25, 0.96, 0.08] },
  hurt: { right: [8, 11, 15], d: [0.02, 0.97, 0.25] },
  down: { right: [4, 8, 19], d: [0.25, 0.92, 0.35] },
  dodge: { right: [17, 14, 2], d: [0.12, 0.82, 0.55], both: -8 },
  kneel: { right: [14, 13, 9], d: [0.12, 0.98, 0.12] },
  use: { right: [9, 9, 15], left: [14, 30, -4], d: [-0.05, 1, 0.16] },
};
/** Walked with, the fist upright at the chest. */
const STAFF: Set = {
  idle: { right: [9, 14, 17], d: [0.05, 1, 0.03] },
  step1: { right: [5, 14, 17.5], d: [-0.1, 1, 0.03] },
  step2: { right: [12, 15, 16], d: [0.12, 1, 0] },
  windup: { right: [9, 29, 11], d: [-0.6, 0.78, 0.15], both: -11, elbow: [0.2, -0.5, 1] },
  strike: { right: [24, 15, 3], d: [0.92, 0.36, -0.08], both: -11 },
  cast: { right: [15, 22, 12], d: [0.2, 0.97, 0.03] },
  hurt: { right: [9, 14, 16], d: [-0.18, 0.97, 0.12] },
  down: { right: [4, 8, 20], d: [0.2, 0.93, 0.35] },
  dodge: { right: [13, 13, 13], d: [-0.05, 0.94, -0.34], both: 12 },
  kneel: { right: [15, 21, 12], d: [0, 1, 0] },
  use: { right: [11, 13, 15], left: [14, 30, -4], d: [0.05, 1, 0.03] },
};
/** Drawn back at the ribs, and pushed out low. */
const THRUST: Set = {
  ...STAFF,
  windup: { right: [-3, 11, 16], d: [0.97, 0.2, -0.12], both: 18 },
  strike: { right: [24, 11, 8], d: [0.98, 0.18, -0.08], both: 14 },
};
/** Behind the ear, with the elbow up: the face stays free. */
const THROW: Set = { ...ONE, windup: { right: [3, 38, 15], d: [-0.78, 0.62, 0.08], elbow: [0.8, -0.2, 0.8] }, strike: { right: [36, 24, 4], d: [0.93, 0.35, -0.1] } };
/** A shaft lies over the shoulder, its point ahead. */
const HURL: Set = { ...STAFF, windup: { right: [-3, 39, 18], d: [0.88, 0.46, 0.1], elbow: [0.6, 0, 0.8] }, strike: THROW.strike!, dodge: { right: [9, 14, 16], d: [-0.05, 0.98, -0.2] }, use: ONE.use! };
/** The bow arm straight at the height of the shoulder, the string hand at the jaw, its elbow behind it and high. */
const ARCHER: Set = {
  idle: { right: [4, -1, 15.5], left: [12, 3, -14], d: [0.45, 0.9, 0] },
  step1: { right: [-5, 1, 15], left: [14, 5, -13], d: [0.45, 0.9, 0] },
  step2: { right: [11, 4, 14], left: [8, 3, -15], d: [0.45, 0.9, 0] },
  windup: { right: [6, 28.5, 4], left: [33, 27.5, -4], d: [0.03, 1, 0], elbow: [-1, 0.3, 0.6] },
  shoot: { right: [1, 29, 10], left: [33, 27.5, -4], d: [0.03, 1, 0], elbow: [-1, -0.25, 0.7] },
  hurt: { right: [9, 13, 18], left: [11, 8, -16], d: [0.5, 0.85, 0.1] },
  down: { right: [4, 9, 21], left: [6, 9, -20], d: [0.15, 0.95, -0.3] },
};
const RIFLE: Set = {
  windup: { right: [14, 23, 7], d: [1, 0, -0.1], edge: [0, 1, 0], both: 11 },
  shoot: { right: [12, 24, 7], d: [1, 0.12, -0.1], edge: [0, 1, 0], both: 11 },
  hurt: { right: [6, 9, 15], d: [0.7, 0.45, 0.4], edge: [0, 1, 0] },
  down: { right: [4, 8, 19], d: [0.4, 0.78, 0.45], edge: [1, 0, 0] },
};
const PISTOL: Set = { ...ONE, idle: { right: [11, 5, 15], d: [0.9, 0.26, 0.1], edge: [0, 1, 0] }, step1: { right: [4, 6, 15], d: [0.9, 0.2, 0.15], edge: [0, 1, 0] }, step2: { right: [14, 7, 13], d: [0.9, 0.25, 0], edge: [0, 1, 0] },
  windup: { right: [27, 25, 8], d: [1, 0, -0.08], edge: [0, 1, 0] }, shoot: { right: [25, 27, 9], d: [0.96, 0.28, -0.08], edge: [0, 1, 0] }, kneel: { right: [17, 13, 11], d: [0.95, 0.2, -0.1], edge: [0, 1, 0] } };
const BARE: Set = { ...ONE, idle: { right: [4, -1, 15.5], d: [1, 0, 0] }, step1: { right: [-5, 1, 15], d: [1, 0, 0] }, step2: { right: [10, 3, 14.5], d: [1, 0, 0] } };
export const REAL = { ONE, TWO, STAFF, THRUST, THROW, HURL, ARCHER, RIFLE, PISTOL, BARE, CANE: { ...ONE, idle: { right: [13, 6.5, 15], d: [0.12, -1, 0.05], edge: [1, 0, 0] }, step1: { right: [8, 6.5, 15.5], d: [-0.4, -1, 0.05], edge: [1, 0, 0] }, step2: { right: [16, 7, 13], d: [0.25, -1, 0], edge: [1, 0, 0] } } as Set, NONE: {} as Set };
/** The left hand with a shield, and with cards, a book or a glass. */
export const SHIELD_AT: Partial<Record<Pose, V>> = { cast: [10, 11, -16], hurt: [13, 14, -16], strike: [3, 12, -19], shoot: [3, 9, -19], down: [6, 10, -19] };
export const THING_AT: Partial<Record<Pose, V>> = { cast: [20, 21, -10], idle: [15, 10, -10], step1: [15, 10, -11], step2: [12, 10, -12], windup: [14, 13, -13], strike: [9, 10, -15], hurt: [12, 14, -17], kneel: [15, 11, -10], use: [12, 9, -13] };
/** What `old` says, with the arms of `kind` where it has them. */
export const poseOf = (kind: keyof typeof REAL, old: Holds, pose: Pose): Hold => {
  const was = old[pose] ?? old.idle;
  const now = REAL[kind][pose];
  // A left hand with something to do keeps its place: the bow, a flask beside a long gun.
  const busy = kind === 'ARCHER' || (pose === 'use' && kind === 'RIFLE');
  return { ...was, left: busy ? was.left : FREE[pose], ...(now && { both: undefined, elbow: undefined }), ...now } as Hold;
};
/** How far the chest turns, the right shoulder back: it goes with the blow, not against it. */
export const TURN = { blow: { windup: 0.5, strike: -0.5 }, both: { idle: 0.22, step1: 0.24, step2: 0.12, windup: 0.3, strike: 0.08, dodge: 0.1 } } as const;
