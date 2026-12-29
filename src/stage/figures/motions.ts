/** Attacks that move. A few poses each; what is between them is worked out. */
import { isBow, isShot, type Weapon } from '../people.js';
import type { Hold, Pose, Stance } from './person.js';
import type { V } from './kit.js';

/**
 * A moment of an attack: 1 on the way back, 2 drawn back, 3 on the way there, 4 the blow, 5 through it, 6 on the way
 * home. `does`: a blow is as the weapon has it (a sword is swung, a bow is drawn); with a `fist` a bow or a gun only comes along.
 */
export interface Act { does: 'blow' | 'throw' | 'spell' | 'fist'; step: 1 | 2 | 3 | 4 | 5 | 6 }
/** The pose of who has no such moments: an animal, or a picture of somebody's own. */
export const stanceOfAct = ({ does, step }: Act): Stance => (does === 'spell' ? 'cast' : step < 3 ? 'windup' : 'strike');

/** When in its shot what is thrown, shot or cast leaves the hand; it gets there when a blow would land (LANDS). */
export const LEAVES = { shot: 0.22, spell: 0.3 } as const;
/** Where in the shot each moment ends: the fourth begins as the blade gets there, or as the arrow or the light leaves. */
const ENDS = {
  blade: [0.05, 0.34, 0.39, 0.5, 0.62, 0.7],
  shot: [0.05, 0.12, LEAVES.shot, 0.4, 0.55, 0.7],
  throw: [0.05, 0.17, LEAVES.shot, 0.36, 0.55, 0.7],
  fist: [0.05, 0.34, 0.39, 0.5, 0.62, 0.7],
  /** Something else than what they hold is thrown: a rock, a grenade. The arm of a fist, when a throw leaves the hand. */
  toss: [0.05, 0.17, LEAVES.shot, 0.36, 0.55, 0.7],
  spell: [0.05, 0.22, LEAVES.spell, 0.5, 0.62, 0.7],
} as const;
const DOES = { blade: 'blow', shot: 'blow', throw: 'throw', fist: 'fist', toss: 'fist', spell: 'spell' } as const;
/** What the arms do in it. */
export const doesOf = (how: keyof typeof ENDS): Act['does'] => DOES[how];
/** The moment of an attack at this part of its shot; null once it is over. */
export function actAt(how: keyof typeof ENDS, part: number): Act | null {
  const step = ENDS[how].findIndex((end) => part < end) + 1;
  return step ? { does: DOES[how], step: step as Act['step'] } : null;
}
export const STEPS = [1, 2, 3, 4, 5, 6] as const;

/** One moment: a pose, and what is other than in it. `twist`: the right shoulder back. `gone`: what was held is in the air. */
export interface Key { pose: Pose; hold?: Partial<Hold>; /** With a shield, so with one hand. */ one?: Partial<Hold>; /** What is held is as at rest. */ rests?: true; lean?: number; twist?: number; gone?: true }
export interface Moment { a: Key; b: Key; k: number }

const ready: Key = { pose: 'idle' };
/** The first is how they stand. */
const blow = (back: Key, half: Key, hit: Key, after: Key): Moment[] => [
  { a: ready, b: ready, k: 0 }, { a: ready, b: back, k: 0.55 }, { a: back, b: back, k: 0 }, { a: half, b: half, k: 0 }, { a: hit, b: hit, k: 0 }, { a: after, b: after, k: 0 }, { a: after, b: ready, k: 0.6 },
];
const MOTIONS = {
  swing: blow({ pose: 'windup' }, { pose: 'strike', hold: { right: [24, 36, 11], d: [0.32, 0.94, 0.02] }, lean: 0.12, twist: 0.05 }, { pose: 'strike' }, { pose: 'strike', hold: { right: [23, 13, -1], d: [0.84, 0.05, -0.54] }, lean: 0.36, twist: -0.7 }),
  both: blow({ pose: 'windup' }, { pose: 'strike', hold: { right: [20, 29, 5], d: [0.42, 0.9, 0.1], both: -8 }, lean: 0.1, twist: 0.2 }, { pose: 'strike' }, { pose: 'strike', hold: { right: [21, 7, -3], d: [0.86, -0.2, -0.46], both: -8 }, lean: 0.42, twist: -0.12 }).map((m, i): Moment => (i === 6 ? { a: { pose: 'idle', hold: { right: [18, 15, 0], d: [0.1, 0.97, 0.22], both: -8 }, lean: 0.12, twist: 0.2 }, b: ready, k: 0 } : m)),
  stab: blow({ pose: 'windup', hold: { right: [-4, 11, 16], d: [0.94, 0.32, -0.12], elbow: undefined }, lean: 0.02, twist: 0.6 }, { pose: 'strike', hold: { right: [16, 15, 12], d: [0.92, 0.38, -0.1] }, lean: 0.16, twist: 0 }, { pose: 'strike', hold: { right: [32, 21, 4], d: [0.93, 0.36, -0.1] }, lean: 0.26, twist: -0.8 }, { pose: 'strike', hold: { right: [28, 19, 5], d: [0.92, 0.4, -0.1] }, lean: 0.24, twist: -0.65 }),
  thrust: blow({ pose: 'windup' }, { pose: 'strike', hold: { right: [13, 12, 12], d: [0.98, 0.2, -0.09], both: 15 }, lean: 0.12, twist: 0.1 }, { pose: 'strike', one: { right: [29.5, 19, 6], d: [0.97, 0.2, -0.06] } }, { pose: 'strike', hold: { right: [21, 11, 9], d: [0.98, 0.2, -0.08], both: 14 }, one: { right: [28, 17, 8], d: [0.98, 0.18, -0.06] }, lean: 0.3, twist: -0.35 }).map((m, i): Moment => (i === 1 ? { ...m, k: 0.75 } : m)),
  bow: [{ a: ready, b: ready, k: 0 }, { a: { pose: 'idle', hold: { left: [27, 23, -6], right: [18, 20, 0], d: [0.2, 0.98, 0] }, lean: 0, twist: 0.75 }, b: ready, k: 0 }, { a: { pose: 'windup', hold: { right: [19, 27.5, 0] } }, b: ready, k: 0 }, { a: { pose: 'windup' }, b: ready, k: 0 }, { a: { pose: 'shoot' }, b: ready, k: 0 }, { a: { pose: 'shoot', hold: { right: [-4, 28, 10] } }, b: ready, k: 0 }, { a: { pose: 'shoot' }, b: ready, k: 0.6 }],
  shoot: blow({ pose: 'windup' }, { pose: 'windup' }, { pose: 'shoot', hold: { right: [9, 25.5, 7], d: [0.97, 0.24, -0.1], both: 11 }, lean: -0.12 }, { pose: 'shoot' }),
  pistol: blow({ pose: 'windup' }, { pose: 'windup' }, { pose: 'shoot', hold: { right: [22, 29.5, 9], d: [0.9, 0.42, -0.08] }, lean: -0.1 }, { pose: 'shoot' }),
  /** To the mouth, and away from it. */
  blow: blow({ pose: 'windup' }, { pose: 'windup' }, { pose: 'shoot' }, { pose: 'shoot' }),
  throw: blow({ pose: 'windup' }, { pose: 'windup', hold: { right: [11, 42, 15] }, lean: 0.08, twist: 0 }, { pose: 'strike', gone: true }, { pose: 'strike', hold: { right: [30, 11, 0] }, lean: 0.4, twist: -0.7, gone: true }),
  /** The free left hand gathers, pushes and lets go; what the right one holds stays low. */
  spell: blow({ pose: 'cast', rests: true, hold: { left: [7, 20, -13] }, lean: -0.16, twist: -0.35 }, { pose: 'cast', rests: true, hold: { left: [20, 28, -8] }, lean: 0, twist: 0.1 }, { pose: 'cast', rests: true, hold: { left: [34, 30, -4] }, lean: 0.16, twist: 0.7 }, { pose: 'cast', rests: true, hold: { left: [32, 25, -5] }, lean: 0.12, twist: 0.55 }),
  /** With a bow in the left hand the right one does it. */
  free: blow({ pose: 'cast', rests: true, hold: { right: [6, 19, 14] }, lean: -0.14, twist: 0.4 }, { pose: 'cast', rests: true, hold: { right: [20, 27, 9] }, lean: 0, twist: 0 }, { pose: 'cast', rests: true, hold: { right: [36, 29, 4] }, lean: 0.16, twist: -0.6 }, { pose: 'cast', rests: true, hold: { right: [32, 24, 6] }, lean: 0.12, twist: -0.5 }),
  /** A staff, or whatever is beside a shield, is raised and pushed at them. */
  wield: blow({ pose: 'cast', hold: { right: [5, 20, 16], d: [-0.3, 0.95, 0.08] }, lean: -0.14, twist: 0.4 }, { pose: 'cast', hold: { right: [18, 25, 11], d: [0.1, 0.99, 0.02] }, lean: 0, twist: 0 }, { pose: 'cast', hold: { right: [33, 25, 6], d: [0.6, 0.8, -0.04] }, lean: 0.18, twist: -0.5 }, { pose: 'cast', hold: { right: [29, 20, 8], d: [0.68, 0.73, -0.04] }, lean: 0.14, twist: -0.4 }),
} satisfies Record<string, Moment[]>;
/** Short or light: pushed, not swung. */
const STABS = new Set<Weapon>(['dagger', 'rapier', 'switchblade', 'guttingKnife', 'tableFork', 'laserKnife', 'needleBlade', 'screwdriver', 'pocketKnife', 'letterOpener', 'kitchenKnife', 'swordCane', 'bigScissors', 'bowieKnife', 'throwingKnives', 'silverKnives', 'dart', 'none', 'powerFist', 'clawGlove', 'hookHand', 'umbrella']);
/** Thrown, also by who just strikes with them. */
export const THROWN = new Set<Weapon>(['throwingKnives', 'silverKnives']);
/** `kind`: how it is held (reach.ts). */
export function motionOf({ does, step }: Act, weapon: Weapon, kind: string, shield: boolean): Moment {
  const name: keyof typeof MOTIONS = does === 'spell' ? (isBow(weapon) ? 'free' : kind === 'STAFF' || (shield && !isShot(weapon) && weapon !== 'none') ? 'wield' : 'spell') : does === 'fist' && isShot(weapon) ? 'stab'
    : isBow(weapon) ? 'bow' : kind === 'RIFLE' ? 'shoot' : kind === 'PISTOL' ? 'pistol' : isShot(weapon) ? 'blow'
      : kind === 'THROW' || kind === 'HURL' ? 'throw' : kind === 'THRUST' ? 'thrust' : kind === 'TWO' || kind === 'STAFF' ? 'both' : STABS.has(weapon) ? 'stab' : 'swing';
  return MOTIONS[name][step]!;
}

/** Those of a monster, from the poses it has: from one to another, and how far. `low`: the blow goes on down. */
export interface Step { a: Pose; b: Pose; k: number; low?: true; gone?: true }
const HIT: Step[] = [{ a: 'idle', b: 'windup', k: 0.55 }, { a: 'windup', b: 'windup', k: 0 }, { a: 'windup', b: 'strike', k: 0.5 }, { a: 'strike', b: 'strike', k: 0 }, { a: 'strike', b: 'strike', k: 0, low: true }, { a: 'strike', b: 'idle', k: 0.6 }];
const SHOT: Step[] = [{ a: 'idle', b: 'windup', k: 0.5 }, { a: 'windup', b: 'windup', k: 0 }, { a: 'windup', b: 'windup', k: 0 }, { a: 'shoot', b: 'shoot', k: 0 }, { a: 'shoot', b: 'shoot', k: 0 }, { a: 'shoot', b: 'idle', k: 0.6 }];
const SPELL: Step[] = [{ a: 'idle', b: 'cast', k: 0.4 }, { a: 'idle', b: 'cast', k: 0.8 }, { a: 'cast', b: 'cast', k: 0 }, { a: 'cast', b: 'cast', k: 0 }, { a: 'cast', b: 'cast', k: 0 }, { a: 'cast', b: 'idle', k: 0.6 }];
export function stepOf({ does, step }: Act, weapon: Weapon): Step {
  const all = does === 'spell' ? SPELL : does === 'blow' && isShot(weapon) ? SHOT : HIT;
  return { ...all[step - 1]!, ...(does === 'throw' && (step === 4 || step === 5) && { gone: true as const }) };
}

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mixV = (a: V, b: V, k: number): V => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
/** Round, not through the middle. */
export function turnV(a: V, b: V, k: number): V {
  const [la, lb] = [Math.hypot(...a), Math.hypot(...b)];
  const t = Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / la / lb)));
  if (t < 0.01) return a;
  const [p, q] = [Math.sin((1 - k) * t) / Math.sin(t) / la, Math.sin(k * t) / Math.sin(t) / lb];
  return [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
}
export function mixHold(a: Hold, b: Hold, k: number): Hold {
  const near = k < 0.5 ? a : b;
  return { ...near, right: mixV(a.right, b.right, k), left: mixV(a.left, b.left, k), d: turnV(a.d, b.d, k), ...(a.both !== undefined && b.both !== undefined && { both: mix(a.both, b.both, k) }) };
}
