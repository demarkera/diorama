/** Somebody on two legs, from their look, in every pose of the scene: what is here is a person, or nearly one. */
import * as THREE from 'three';
import { shapeOf, type Look, type Rgb } from '../looks.js';
import { blend, GOLD, isBow, isCrossbow, isGlove, isShot, rgbOf, shade, STEEL, type Emblem, type Weapon } from '../people.js';
import { goesCapeless, isCityWear, isNightWear, isSeaWear, isSpaceWear, isTaleWear, isWestWear } from '../../core/recapLooks.js';
import { BELOW, holdRiotShield, holdShield, holdStoveLid, heldInPhoto, holdWeapon, nailOn, offTheGround, quiver } from './arms.js';
import { extraOf, type ExtraName } from './extras.js';
import { starAt } from './spaceWear.js';
import { buildHead, type Gear } from './head.js';
import { add, between, joint, unit, type Kit, type V } from './kit.js';
import { armTo, poseOf, SHIELD_AT, THING_AT, TURN, type REAL } from './reach.js';
import { drawHand } from './hands.js';
import { mix, mixHold, mixV, motionOf, THROWN, type Key } from './motions.js';

export const STANCES = ['idle', 'step1', 'step2', 'windup', 'strike', 'cast', 'hurt', 'down', 'dodge', 'kneel', 'use'] as const;
export type Stance = (typeof STANCES)[number];
/** The blow of a bow or a crossbow is a pose of its own. */
export type Pose = Stance | 'shoot';

export interface Somebody {
  look: Look;
  /** The token's colour: cape and trim. */
  accent: Rgb;
  weapon: Weapon;
  shield: boolean;
  /** Without a word, a cross. */
  emblem?: Emblem;
  /** Without a word, who wears the clothes of a city or of the Wild West has none. */
  cape?: boolean;
  gear?: Gear;
  /** Gear and new limbs of a city of tomorrow (extras.ts), and what they wear in the Wild West (westWear.ts). */
  extras?: readonly ExtraName[];
}

/** Where the hands go, from the hips, for a body of a human's size; `d`: which way the weapon points. */
export interface Hold { right: V; left: V; d: V; edge?: V; both?: number; elbow?: V }
export type Holds = Partial<Record<Pose, Hold>> & { idle: Hold };

const FREE: Record<Pose, V> = {
  idle: [2, 1, -15], step1: [9, 5, -14], step2: [-9, 3, -14], windup: [14, 16, -14], strike: [-10, 8, -16], cast: [17, 33, -12],
  hurt: [2, 12, -21], down: [2, 14, -24], shoot: [12, 14, -13], dodge: [10, 20, -14], kneel: [12, 6, -11], use: [8, 4, -14],
};

const ONE_HAND: Holds = {
  idle: { right: [9, 5, 15], left: FREE.idle, d: [0.8, 0.6, 0.15] },
  step1: { right: [-3, 4, 15], left: FREE.step1, d: [0.8, 0.55, 0.2] },
  step2: { right: [13, 7, 13], left: FREE.step2, d: [0.75, 0.65, 0] },
  windup: { right: [-9, 38, 13], left: FREE.windup, d: [-0.7, 0.68, -0.15] },
  strike: { right: [24, 18, 3], left: FREE.strike, d: [1, -0.12, -0.12] },
  cast: { right: [10, 8, 15], left: FREE.cast, d: [0.5, 0.85, 0.1] },
  hurt: { right: [-6, 10, 19], left: FREE.hurt, d: [-0.4, 0.9, 0.2] },
  down: { right: [-4, 12, 20], left: FREE.down, d: [0.25, 0.95, 0.35] },
  dodge: { right: [2, 12, 18], left: FREE.dodge, d: [0.35, 0.95, 0.15] },
  kneel: { right: [14, 10, 13], left: FREE.kneel, d: [0.35, 0.95, 0.05] },
  use: { right: [13, 29, 7], left: FREE.use, d: [0, 1, 0] },
};
/** Held with both hands: `both` is where the other one grips, along the shaft. */
export const HEAVY: Holds = {
  // Over the right shoulder: before the body, such a blade hides the face.
  idle: { right: [12, 9, 9], left: FREE.idle, d: [-0.42, 0.85, 0.32], both: -12 },
  step1: { right: [11, 10, 9], left: FREE.step1, d: [-0.45, 0.84, 0.32], both: -12 },
  step2: { right: [13, 9, 9], left: FREE.step2, d: [-0.4, 0.86, 0.32], both: -12 },
  windup: { right: [-3, 37, 10], left: FREE.windup, d: [-0.62, 0.72, 0.1], both: -12 },
  strike: { right: [21, 17, 4], left: FREE.strike, d: [0.97, -0.2, -0.1], both: -13 },
  cast: { right: [9, 8, 14], left: FREE.cast, d: [0.3, 0.95, 0.05] },
  hurt: { right: [-2, 10, 17], left: FREE.hurt, d: [-0.25, 0.95, 0.2] },
  down: { right: [-4, 12, 18], left: FREE.down, d: [0.2, 0.95, 0.35] },
  dodge: { right: [12, 14, 9], left: FREE.dodge, d: [0.2, 0.7, -0.7], both: 14 },
  kneel: { right: [13, 28, 12], left: FREE.kneel, d: [0.05, 1, 0.12] },
  use: { right: [8, 10, 17], left: [14, 30, -4], d: [-0.12, 1, 0.22] },
};
/** Walked with. */
export const POLE: Holds = {
  idle: { right: [12, 14, 13], left: FREE.idle, d: [0.05, 1, 0.03] },
  step1: { right: [7, 14, 14], left: FREE.step1, d: [-0.12, 1, 0.03] },
  step2: { right: [16, 15, 12], left: FREE.step2, d: [0.12, 1, 0] },
  windup: { right: [-3, 36, 10], left: FREE.windup, d: [-0.6, 0.75, 0.1], both: -13 },
  strike: { right: [21, 17, 4], left: FREE.strike, d: [0.97, -0.2, -0.1], both: -13 },
  cast: { right: [14, 24, 12], left: FREE.cast, d: [0.22, 0.97, 0.03] },
  hurt: { right: [2, 14, 18], left: FREE.hurt, d: [-0.3, 0.95, 0.12] },
  down: { right: [-4, 12, 20], left: FREE.down, d: [0.15, 0.95, 0.35] },
  dodge: { right: [6, 16, 15], left: FREE.dodge, d: [-0.12, 0.98, -0.2], both: 14 },
  kneel: { right: [14, 29, 12], left: FREE.kneel, d: [0, 1, 0] },
  use: { right: [10, 14, 15], left: [14, 30, -4], d: [0.05, 1, 0.03] },
};
const SPEAR: Holds = {
  ...POLE,
  windup: { right: [-9, 20, 14], left: FREE.windup, d: [0.98, 0.12, -0.14], both: 22 },
  strike: { right: [19, 20, 6], left: FREE.strike, d: [1, -0.02, -0.08] },
};
const BOW: Holds = {
  idle: { right: [0, 1, 15], left: [10, 3, -14], d: [0.45, 0.9, 0] },
  step1: { right: [-9, 3, 14], left: [13, 5, -13], d: [0.45, 0.9, 0] },
  step2: { right: [10, 5, 13], left: [5, 3, -15], d: [0.45, 0.9, 0] },
  windup: { right: [2, 25, 2], left: [25, 24, -4], d: [0, 1, 0], elbow: [-1, 0.25, 0.7] },
  shoot: { right: [-6, 26, 6], left: [25, 24, -4], d: [0, 1, 0], elbow: [-1, 0.25, 0.7] },
  cast: { right: [17, 32, 12], left: [9, 4, -14], d: [0.45, 0.9, 0] },
  hurt: { right: [-6, 10, 19], left: [8, 8, -17], d: [0.5, 0.85, 0.1] },
  down: { right: [-4, 12, 22], left: [4, 12, -20], d: [0.15, 0.95, -0.3] },
  dodge: { right: [6, 18, 13], left: [12, 10, -15], d: [0.3, 0.95, 0] },
  kneel: { right: [12, 8, 12], left: [15, 17, -12], d: [0.6, 0.8, 0] },
  use: { right: [13, 29, 7], left: [10, 3, -14], d: [0.45, 0.9, 0] },
};
const CROSSBOW: Holds = {
  idle: { right: [6, 5, 12], left: FREE.idle, d: [0.8, -0.35, -0.5], edge: [0, 1, 0], both: 15 },
  step1: { right: [4, 6, 12], left: FREE.step1, d: [0.8, -0.35, -0.5], edge: [0, 1, 0], both: 15 },
  step2: { right: [8, 6, 12], left: FREE.step2, d: [0.8, -0.35, -0.5], edge: [0, 1, 0], both: 15 },
  windup: { right: [10, 23, 7], left: FREE.windup, d: [1, 0, -0.1], edge: [0, 1, 0], both: 13 },
  shoot: { right: [7, 24, 7], left: FREE.shoot, d: [1, 0.12, -0.1], edge: [0, 1, 0], both: 13 },
  cast: { right: [8, 5, 13], left: FREE.cast, d: [0.75, -0.6, 0.1], edge: [0, 1, 0] },
  hurt: { right: [0, 8, 17], left: FREE.hurt, d: [0.6, 0.5, 0.4], edge: [0, 1, 0] },
  down: { right: [-4, 12, 20], left: FREE.down, d: [0.3, 0.8, 0.5], edge: [1, 0, 0] },
  dodge: { right: [6, 12, 12], left: FREE.dodge, d: [0.7, 0.5, -0.5], edge: [0, 1, 0], both: 13 },
  kneel: { right: [10, 12, 9], left: FREE.kneel, d: [0.95, 0.2, -0.1], edge: [0, 1, 0], both: 13 },
  use: { right: [8, 5, 13], left: [14, 30, -4], d: [0.75, -0.6, 0.1], edge: [0, 1, 0] },
};
/** Thrown from over the shoulder, with one hand. */
/** Too long to be pointed down. */
const LONG_GUN: Holds = { ...CROSSBOW, cast: { ...CROSSBOW.cast!, d: [0.95, -0.1, 0.1] }, use: { ...CROSSBOW.use!, d: [0.95, -0.1, 0.1] } };
const JAVELIN: Holds = {
  ...POLE,
  windup: { right: [-9, 37, 18], left: FREE.windup, d: [0.95, 0.22, 0.1] },
  strike: { right: [24, 22, 4], left: FREE.strike, d: [0.98, -0.18, -0.1] },
  dodge: { right: [2, 14, 17], left: FREE.dodge, d: [-0.12, 0.98, -0.2] },
  use: ONE_HAND.use,
};
/** Shot with one hand, the arm straight. */
const HANDBOW: Holds = {
  ...ONE_HAND,
  idle: { right: [9, 5, 15], left: FREE.idle, d: [0.9, 0.3, 0.1], edge: [0, 1, 0] },
  step1: { right: [-1, 6, 15], left: FREE.step1, d: [0.9, 0.2, 0.15], edge: [0, 1, 0] },
  step2: { right: [13, 7, 13], left: FREE.step2, d: [0.9, 0.25, 0], edge: [0, 1, 0] },
  windup: { right: [23, 25, 8], left: FREE.windup, d: [1, 0, -0.08], edge: [0, 1, 0] },
  shoot: { right: [21, 27, 9], left: FREE.shoot, d: [0.96, 0.28, -0.08], edge: [0, 1, 0] },
  kneel: { right: [16, 14, 11], left: FREE.kneel, d: [0.95, 0.2, -0.1], edge: [0, 1, 0] },
};
/** At the mouth to blow, both hands on it; by the side when not. */
const BLOWGUN: Holds = {
  ...ONE_HAND,
  windup: { right: [19, 36, 2], left: FREE.windup, d: [1, 0.03, 0], edge: [0, 1, 0], both: 11 },
  shoot: { right: [18, 37, 2], left: FREE.shoot, d: [1, 0.1, 0], edge: [0, 1, 0], both: 11 },
};
/** Leaned on, its handle in the hand; swung as any other. */
const CANE: Holds = {
  ...ONE_HAND,
  idle: { right: [12, 6, 15], left: FREE.idle, d: [0.12, -1, 0.05], edge: [1, 0, 0] },
  step1: { right: [6, 6, 15], left: FREE.step1, d: [-0.46, -1, 0.05], edge: [1, 0, 0] },
  step2: { right: [16, 8, 13], left: FREE.step2, d: [0.25, -1, 0], edge: [1, 0, 0] },
  kneel: { right: [11, 14, 14], left: FREE.kneel, d: [0.7, -0.42, 0.3], edge: [0, 1, 0] },
};
const EMPTY: Holds = {
  ...ONE_HAND,
  idle: { right: [4, 2, 15], left: FREE.idle, d: [1, 0, 0] },
  step1: { right: [-9, 3, 14], left: FREE.step1, d: [1, 0, 0] },
  step2: { right: [9, 5, 14], left: FREE.step2, d: [1, 0, 0] },
};
/** How this weapon is held (reach.ts). */
const kindOf = (w: Weapon): keyof typeof REAL => {
  const h = HOLDS[w];
  if (isGlove(w) || w === 'none') return 'BARE';
  if (h === JAVELIN) return 'THROW';
  if (h === BOW) return 'ARCHER';
  if (h === CROSSBOW || h === LONG_GUN) return 'RIFLE';
  if (h === HANDBOW) return 'PISTOL';
  if (h === SPEAR) return 'THRUST';
  if (h.windup === HEAVY.windup) return 'TWO';
  if (h.windup === POLE.windup) return 'STAFF';
  return h === ONE_HAND ? 'ONE' : h === CANE ? 'CANE' : 'NONE';
};
export const HOLDS: Record<Weapon, Holds> = {
  axe: ONE_HAND, sword: ONE_HAND, rapier: ONE_HAND, mace: ONE_HAND, dagger: ONE_HAND, sickle: ONE_HAND, club: ONE_HAND,
  greataxe: HEAVY, greatsword: HEAVY, halberd: HEAVY, staff: POLE, crook: POLE, skullStaff: POLE, spear: SPEAR, bow: BOW, longbow: BOW, crossbow: CROSSBOW, heavyCrossbow: CROSSBOW, none: EMPTY,
  handaxe: ONE_HAND, throwingAxe: ONE_HAND, shortsword: ONE_HAND, flail: ONE_HAND, throwingKnives: ONE_HAND, sling: ONE_HAND, bolas: ONE_HAND, javelin: JAVELIN, handCrossbow: HANDBOW,
  greatclub: HEAVY, maul: { ...HEAVY, strike: { ...HEAVY.strike!, d: [0.98, -0.12, -0.1] } }, glaive: HEAVY, pike: SPEAR, lance: SPEAR, trident: SPEAR, quarterstaff: POLE, blowgun: BLOWGUN,
  lightHammer: ONE_HAND, warhammer: ONE_HAND, morningstar: ONE_HAND, warPick: ONE_HAND, scimitar: ONE_HAND, dart: ONE_HAND, whip: ONE_HAND, net: ONE_HAND,
  chainsaw: HEAVY, plasmaBlade: HEAVY, arcGlaive: HEAVY, shockSpear: SPEAR, powerFist: EMPTY,
  switchblade: ONE_HAND, baton: ONE_HAND, machete: ONE_HAND, katana: ONE_HAND, fireAxe: ONE_HAND, steelPipe: ONE_HAND, monowire: ONE_HAND, shockHammer: ONE_HAND, throwingStars: ONE_HAND,
  silencedPistol: HANDBOW, magnum: HANDBOW, smg: HANDBOW, snareGun: HANDBOW, assaultRifle: CROSSBOW, railCarbine: CROSSBOW, shotgun: CROSSBOW, sniperRifle: LONG_GUN, railgun: LONG_GUN,
  bowieKnife: ONE_HAND, saber: ONE_HAND, woodAxe: ONE_HAND, brandingIron: ONE_HAND, pickaxe: ONE_HAND, lasso: ONE_HAND, pitchfork: SPEAR, cane: CANE, twoManSaw: HEAVY, scythe: HEAVY, shovel: HEAVY, treeTrunk: HEAVY,
  belayingPin: ONE_HAND, hookHand: ONE_HAND, guttingKnife: ONE_HAND, cutlass: ONE_HAND, fryingPan: ONE_HAND, ballAndChain: ONE_HAND, cannonball: ONE_HAND, tableFork: ONE_HAND, ladle: ONE_HAND, boatHook: SPEAR, oar: POLE, shipBell: { ...POLE, strike: { ...POLE.strike!, right: [20, 26, 4], d: [0.94, 0.34, -0.1] } }, anchor: HEAVY, frozenSwordfish: HEAVY, palmTree: HEAVY, harpoon: JAVELIN,
  laserKnife: ONE_HAND, wrench: ONE_HAND, hullCutter: ONE_HAND, clawGlove: EMPTY, laserSword: ONE_HAND, laserAxe: ONE_HAND, energySpear: SPEAR, gravityStaff: POLE, magnetMace: ONE_HAND, asteroidDrill: HEAVY, giantLaserSword: HEAVY, dockingHook: HEAVY, needleBlade: ONE_HAND, cometFlail: ONE_HAND, throwingDiscs: ONE_HAND, tangleOrbs: ONE_HAND, screwdriver: ONE_HAND,
  dartGun: HANDBOW, pocketLaser: HANDBOW, rayGun: HANDBOW, laserRifle: CROSSBOW, plasmaRifle: CROSSBOW, scatterGun: CROSSBOW, longLaser: LONG_GUN, plasmaCannon: LONG_GUN,
  pocketKnife: ONE_HAND, rollingPin: ONE_HAND, caneCutter: ONE_HAND, fishingSpear: SPEAR, walkingStick: SPEAR, giantPestle: HEAVY, canoePaddle: HEAVY, greasyPole: SPEAR, umbrella: ONE_HAND, coconutRope: ONE_HAND, spinningTops: ONE_HAND, firecracker: ONE_HAND, horseshoe: ONE_HAND, spareBone: ONE_HAND, bottleRocket: HANDBOW, rocketTube: HANDBOW,
  letterOpener: ONE_HAND, candlestick: ONE_HAND, cleaver: ONE_HAND, kitchenKnife: ONE_HAND, firePoker: ONE_HAND, museumSword: HEAVY, whalingLance: HEAVY, swordCane: ONE_HAND, crowbar: ONE_HAND, silverKnives: ONE_HAND, curtainRope: ONE_HAND, bigScissors: ONE_HAND, curtainPole: POLE, watchHook: SPEAR,
  revolver: HANDBOW, sawedOff: HANDBOW, armyRifle: CROSSBOW, elephantGun: LONG_GUN, harpoonGun: LONG_GUN,
  flintlock: HANDBOW, braceOfPistols: HANDBOW, giantSlingshot: HANDBOW, blunderbuss: CROSSBOW, musket: LONG_GUN,
  slingshot: HANDBOW, derringer: HANDBOW, repeater: CROSSBOW, carbine: CROSSBOW, longRifle: LONG_GUN, buffaloRifle: LONG_GUN,
};
const SHIELD: Record<Pose, V> = {
  idle: [11, 11, -13], step1: [13, 11, -12], step2: [9, 11, -14], windup: [15, 16, -11], strike: [4, 12, -16], cast: [15, 33, -13],
  hurt: [8, 13, -16], down: [6, 14, -19], shoot: [11, 11, -13], dodge: [17, 20, -5], kneel: [15, 13, -7], use: [9, 11, -14],
};

/** A gun that hangs in the left hand. */
const LOW: V = [0.94, -0.34, 0];
/** Feet from the hips, left and right of them, a step's height above the ground. */
export const FEET: Record<Pose, [right: V, left: V]> = {
  idle: [[-4, 3, 7], [4, 3, -6]], step1: [[11, 4, 5], [-12, 6, -5]], step2: [[-11, 6, 5], [11, 4, -5]], windup: [[-10, 3, 8], [9, 3, -6]],
  strike: [[-15, 4, 7], [17, 3, -5]], cast: [[-6, 3, 7], [7, 3, -6]], hurt: [[-10, 3, 7], [6, 4, -7]], down: [[-7, 3, 8], [6, 5, -8]],
  shoot: [[-10, 3, 8], [9, 3, -6]], dodge: [[-9, 3, 9], [13, 3, -8]], kneel: [[-13, 4, 6], [11, 3, -6]], use: [[-4, 3, 7], [4, 3, -6]],
};

/** What this pose has, or none of it. */
export const at: { (p: Partial<Record<Pose, number>>, pose: Pose, other?: number): number; <T>(p: Partial<Record<Pose, T>>, pose: Pose, other: T): T } = (p: Partial<Record<Pose, unknown>>, pose: Pose, other: unknown = 0) => (p[pose] ?? other) as never;

/** What somebody who only stands there has in place of a weapon, in the body's own size. */
export interface Trade {
  hold?: Hold;
  /** No straps over the chest: those are for who travels. */
  plain?: true;
  /** `on`: a place on the trunk, so far before it, over the hips and to the right. */
  carry?(kit: Kit, hands: { right: V; left: V; on(p: V): V }): void;
  /** Round the middle of the head. */
  hat?(kit: Kit): void;
}

export function buildPerson(kit: Kit, { look, accent, weapon, shield, emblem = 'cross', cape = !goesCapeless(look.outfit), gear, extras = [] }: Somebody, stance: Stance, trade: Trade = {}) {
  const more = extras.map(extraOf);
  const [city, west, sea] = [isCityWear(look.outfit), isWestWear(look.outfit), isSeaWear(look.outfit)];
  const shape = shapeOf(look);
  const { wide, body, head, thick } = shape;
  const { outfit } = look;
  const [skin, cloth] = [rgbOf(look.skin), rgbOf(look.cloth)];
  const metal = outfit === 'plate' ? blend(cloth, STEEL, 0.4) : blend(cloth, STEEL, 0.6);
  const armoured = outfit === 'plate' || outfit === 'mail';
  const robe = outfit === 'robe';
  const aimsAt = (p: Pose) => shoots && (p === 'windup' || p === 'shoot');
  /** Who holds something of their trade stands as that needs, with the arms as they are. */
  const real = !trade.hold;
  const act = real ? kit.moment() : null;
  // A bow or a gun only comes along; anything else is swung as it is.
  const fist = act?.does === 'fist' && isShot(weapon);
  const shoots = isShot(weapon) && !fist;
  const usual = real ? kindOf(weapon) : 'NONE';
  // What is leaned on is turned over to strike with.
  const throws = act && !shoots && act.does !== 'spell' && (act.does === 'throw' || THROWN.has(weapon));
  const kind = throws ? ((BELOW[weapon] ?? 0) > 20 ? 'HURL' : 'THROW') : fist || (act && usual === 'CANE') ? 'ONE' : usual;
  /** Between two poses of an attack, or just one. */
  const motion = act && motionOf(act, weapon, kind, shield);
  const near = motion && (motion.k < 0.5 ? motion.a : motion.b);
  const pose: Pose = near ? near.pose : stance === 'strike' && shoots ? 'shoot' : stance;
  const now = (of: (p: Pose, key: Key) => number) => (motion ? mix(of(motion.a.pose, motion.a), of(motion.b.pose, motion.b), motion.k) : of(pose, { pose }));
  const feet = (motion ? [0, 1].map((i) => mixV(FEET[motion.a.pose][i]!, FEET[motion.b.pose][i]!, motion.k)) : FEET[pose]) as [V, V];

  // A human is 94 high, hair and all; the other builds are as high in the picture, and the scene makes them short or tall.
  const size = 94 / ((30 + 27) * body + 29 * head + 1);
  const [leg, trunk, shoulder] = [30 * body, 27 * body, 12.5 * wide];
  const { arms, muscle } = shape;
  const whole = new THREE.Matrix4();
  // Lying: on the back, the head away, a little turned so that the face is seen.
  if (pose === 'down') whole.makeRotationZ(Math.PI / 2 - 0.05).setPosition(42, 11 * thick, 0);
  whole.multiply(new THREE.Matrix4().makeScale(size, size, size));

  kit.within(whole, () => {
    const lean = now((pose, key) => key.lean ?? at({ idle: 0.03, step1: 0.1, step2: 0.1, windup: aimsAt(pose) ? 0 : -0.14, strike: 0.36, cast: -0.06, hurt: -0.35, down: -0.1, shoot: -0.04, dodge: -0.24, kneel: 0.16, use: -0.04 }, pose));
    const turns: Partial<Record<Pose, number>> = !real || shoots ? {} : kind === 'TWO' && !shield ? TURN.both : TURN.blow;
    const twist = -now((pose, key) => key.twist ?? turns[pose] ?? (real && pose === 'idle' && !isBow(weapon) ? 0.14 : undefined) ?? at({ idle: isBow(weapon) ? 0.25 : -0.2, step1: 0.2, step2: -0.2, windup: isBow(weapon) ? 1.05 : aimsAt(pose) ? 0.5 : -0.75, shoot: isBow(weapon) ? 1.05 : 0.5, strike: 0.7, cast: 0.3, dodge: 0.55, use: 0.15 }, pose));
    /** Back from the trunk's turn and lean. */
    const own = (v: V) => new THREE.Vector3(...v).applyAxisAngle(new THREE.Vector3(0, 0, 1), lean).applyAxisAngle(new THREE.Vector3(0, 1, 0), -twist).toArray() as V;
    const hips: V = [now((pose) => at({ strike: 5, hurt: -4, dodge: -5 }, pose)), leg + now((pose) => at({ step1: -1, strike: -4, dodge: -5, kneel: -13 * body }, pose)), 0];
    /** A place on the trunk, `up` above the hips: it leans and turns with it. */
    const on = (p: V, turned = true): V => {
      const q = new THREE.Vector3(...p);
      if (turned) q.applyAxisAngle(new THREE.Vector3(0, 1, 0), twist);
      return add(q.applyAxisAngle(new THREE.Vector3(0, 0, 1), -lean).toArray() as V, hips);
    };

    // ---- legs ----
    const trousers = outfit === 'plate' ? shade(metal, 0.84) : outfit === 'fur' ? ([104, 72, 46] as Rgb) : outfit === 'suit' ? shade(cloth, 0.84) : city ? blend(cloth, [40, 42, 52], 0.78) : west ? blend(cloth, [74, 70, 72], 0.66) : outfit === 'sailor' ? blend(cloth, [84, 82, 86], 0.7) : outfit === 'frock' ? blend(cloth, [214, 200, 172], 0.8) : outfit === 'spacesuit' ? shade(cloth, 0.94) : outfit === 'flightsuit' ? blend(cloth, [70, 76, 96], 0.74) : outfit === 'gown' ? cloth : outfit === 'overcoat' ? blend(cloth, [58, 56, 66], 0.76) : outfit === 'cowhide' ? shade(cloth, 0.8) : outfit === 'checkered' ? blend(cloth, [74, 98, 146], 0.8) : shade(cloth, 0.62);
    for (const [i, side] of [[0, 1], [1, -1]] as const) {
      const hip = add(hips, [0, 0, side * 5.2 * thick]);
      const foot = feet[i]!;
      const half = leg / 2 - 0.4;
      const [knee, end] = joint(hip, [hips[0] * 0.3 + foot[0] * body, foot[1], foot[2] * thick], half, half, [1, 0, side * 0.25]);
      kit.next();
      kit.bone(trousers, hip, knee, 6 * thick, 4.7 * thick);
      kit.bone(shade(trousers, 0.92), knee, end, 4.7 * thick, 3.7 * thick);
      if (outfit === 'plate') kit.next().ball(shade(metal, 1.15), add(knee, [1.6, 0, 0]), 4.7 * thick);
      if (outfit === 'vest') kit.next().ball([60, 64, 74], add(knee, [1.8, 0, 0]), [4.6 * thick, 5.4 * thick, 4.8 * thick]);
      kit.next().limb(city ? [52, 52, 60] : [92, 66, 46], add(end, [0, outfit === 'suit' ? 2 : 7, 0]), add(end, [0, -1, 0]), (outfit === 'suit' ? 4 : 4.6) * thick, 4.3 * thick);
      kit.ball(city ? [40, 40, 47] : [78, 54, 38], add(end, [3, -1, 0]), [7.4 * thick, 2.6, 4.3 * thick]);
      // To the knee, with a cuff.
      if (outfit === 'frock') { kit.next().bone([70, 52, 44], between(knee, end, 0.24), end, 5.2 * thick, 4.5 * thick); kit.limb([104, 76, 56], between(knee, end, 0.2), between(knee, end, 0.34), 5.9 * thick, 5.6 * thick); }
      if (outfit === 'spacesuit') {
        // Air in it: rings where it bends, and boots that weigh something.
        for (const [a, b, q] of [[hip, knee, 0.56], [knee, end, 0.3]] as const) kit.next().limb(accent, between(a, b, q), between(a, b, q + 0.12), 6.3 * thick, 6.3 * thick);
        kit.next().ball(shade(cloth, 0.7), add(knee, [1.2, 0, 0]), 5.6 * thick);
        kit.next().limb([104, 110, 126], add(end, [0, 8, 0]), add(end, [0, -1, 0]), 6 * thick, 6 * thick); kit.ball([78, 84, 100], add(end, [2.6, -1, 0]), [8.6 * thick, 3.2, 5.8 * thick]);
      }
      if (outfit === 'uniform') { kit.next().bone([228, 230, 236], between(knee, end, 0.16), end, 5.4 * thick, 4.7 * thick); kit.limb(accent, between(knee, end, 0.1), between(knee, end, 0.24), 6.2 * thick, 6 * thick); kit.next().rod(accent, [add(hip, [0, 0, side * 6.2 * thick]), add(knee, [0, 0, side * 5 * thick])], 1.1); kit.next().ball([228, 230, 236], add(end, [3, -1, 0]), [7.6 * thick, 2.7, 4.5 * thick]); }
      if (outfit === 'flightsuit') kit.next().limb([58, 46, 44], add(end, [0, 11 * body, 0]), add(end, [0, 8.4 * body, 0]), 5.4 * thick, 5 * thick);
      if (outfit === 'cowhide') { kit.next().bone(shade(cloth, 0.96), between(knee, end, 0.05), end, 5.8 * thick, 5 * thick); kit.next().rod(shade(cloth, 1.6), [between(hip, knee, 0.3), knee, between(knee, end, 0.8)].map((p) => add(p, [0, 0, side * 5.8 * thick])), 0.9); }
      if (outfit === 'checkered') { kit.next().limb([232, 222, 198], between(knee, end, 0.5), between(knee, end, 0.62), 5.4 * thick, 5.2 * thick); if (side > 0) kit.next().box([248, 204, 70], add(knee, [4.6 * thick, 1, 0]), [2, 6, 6], [0, 0, 0.2]); }
      if (west) kit.next().spike(GOLD, add(end, [-3, 2, 0]), add(end, [-9 * thick, 3, 0]), 1.9, 0.5);
    }

    // ---- trunk ----
    const shirt = west || sea || outfit === 'cowhide' ? blend(cloth, [232, 222, 200], 0.82) : blend(cloth, [214, 216, 222], 0.5);
    const chest = armoured ? metal : outfit === 'vest' || outfit === 'duster' || outfit === 'waistcoat' || outfit === 'cowhide' || sea ? shirt : cloth;
    const tube = (c: Rgb, y1: number, y2: number, r1: number, r2: number) => kit.limb(c, on([0, y1, 0]), on([0, y2, 0]), r1, r2, 0.7, twist);
    kit.next();
    tube(chest, 0, trunk * 0.3, shoulder * 0.78, shoulder * 0.76);
    tube(chest, trunk * 0.28, trunk * 0.84, shoulder * 0.76, shoulder * 0.98);
    kit.ball(chest, on([0, trunk * 0.84, 0]), [shoulder * 0.68, trunk * 0.17, shoulder * 0.96]);
    kit.ball(robe || outfit === 'gown' ? cloth : trousers, hips, [6.8 * thick, 5, 8.8 * thick]);
    if (outfit === 'plate') kit.next().ball(shade(metal, 1.2), on([shoulder * 0.26, trunk * 0.68, 0]), [shoulder * 0.54, trunk * 0.22, shoulder * 0.74]);

    // A skirt: to the floor for a robe, over the thighs for mail and fur.
    if (robe || outfit === 'mail' || outfit === 'fur') {
      const [r, l] = feet;
      const low = robe ? (pose === 'down' ? leg * 0.18 : 3) : hips[1] - 11 * body;
      const round = robe ? 13 * thick : 11 * thick;
      const ring = (y: number, k: number, wideX: number, wideZ: number): V[] => Array.from({ length: 15 }, (_, n) => {
        const t = (n / 14) * Math.PI * 2;
        const pleat = 1 + (n % 2 ? 0.05 : -0.05) * k;
        return [hips[0] * (1 - k * 0.6) + Math.cos(t) * wideX * pleat + ((r[0] + l[0]) / 2) * k * 0.6, y, Math.sin(t) * wideZ * pleat];
      });
      const spread = Math.abs(r[0] - l[0]) * 0.42;
      const top = hips[1] + 4;
      const lower = (k: number) => top + (low - top) * k;
      const rows = [0, 0.35, 0.7, 1].map((k) => ring(lower(k), k, 7.2 * thick + (round - 7.2 * thick + (robe ? spread : spread * 0.4)) * k, 9.4 * thick + (round * 1.05 - 9.4 * thick) * k));
      const c = outfit === 'mail' ? shade(metal, 0.9) : outfit === 'fur' ? ([128, 94, 60] as Rgb) : cloth;
      kit.next().sheet(c, rows);
      if (robe) kit.next().sheet(accent, [ring(lower(0.93), 0.95, round + spread + 0.4, round * 1.05 + 0.6), ring(low, 1, round + spread + 0.9, round * 1.05 + 1)]);
    }
    const strip = (c: Rgb, points: [number, number][], half: number) => kit.next().sheet(c, points.map(([y, x]) => [-half, 0, half].map((z) => on([x - (z ? 0.9 : 0) + (y < 0 ? 3.8 : armoured && y < 8 ? Math.max(4.2, shoulder * 0.56 + 4.4 - x) : 1.3), y, z]))));
    if (outfit === 'plate') strip(accent, [[trunk * 0.84, shoulder * 0.7], [trunk * 0.5, shoulder * 0.78], [6, 9 * thick], [-10, 10 * thick]], 4 * thick);
    if (outfit === 'mail') {
      strip(accent, [[trunk * 0.9, shoulder * 0.66], [trunk * 0.5, shoulder * 0.76], [5, 9 * thick], [-12, 11.4 * thick]], 6 * thick);
      if (emblem === 'nail') nailOn(kit, on([shoulder * 0.78 + 1.6, trunk * 0.58, 0]), unit(add(on([0, trunk, 0]), on([0, 0, 0]), -1)));
      if (emblem === 'cross') {
        kit.next();
        kit.box([240, 228, 190], on([shoulder * 0.78 + 0.6, trunk * 0.58, 0]), [1.4, 13, 3], [0, twist, -lean]);
        kit.box([240, 228, 190], on([shoulder * 0.78 + 0.7, trunk * 0.66, 0]), [1.4, 3, 9], [0, twist, -lean]);
      }
    }
    if (robe) strip(accent, [[trunk * 0.9, shoulder * 0.66], [trunk * 0.5, shoulder * 0.72], [5, 8.4 * thick], [-4, 9.4 * thick]], 2.6 * thick);
    if (outfit === 'leather') {
      kit.next().limb(accent, on([0, trunk * 0.88, 0]), on([0, trunk * 1.02, 0]), shoulder * 0.8, 6 * thick, 0.86, twist);
      if (!trade.plain) kit.next().rod([88, 58, 38], Array.from({ length: 9 }, (_, k): V => { const t = (k / 8) * Math.PI; return on([Math.sin(t) * shoulder * 0.74, trunk * (0.92 - (k / 8) * 0.74), shoulder * (0.66 - (k / 8) * 1.3)]); }), 1.9);
      if (!cape && !trade.plain) kit.rod([88, 58, 38], Array.from({ length: 9 }, (_, k): V => { const t = (k / 8) * Math.PI; return on([-Math.sin(t) * shoulder * 0.74, trunk * (0.92 - (k / 8) * 0.74), shoulder * (0.66 - (k / 8) * 1.3)]); }), 1.9);
    }
    if (outfit === 'jacket') {
      kit.next().limb(shade(cloth, 0.78), on([0, trunk * 0.92, 0]), on([0.6, trunk * 1.14, 0]), 8.8 * thick, 7.6 * thick, 0.9, twist);
      kit.next().limb(accent, on([0, trunk * 0.06, 0]), on([0, trunk * 0.18, 0]), shoulder * 0.84, shoulder * 0.83, 0.74, twist);
      strip([206, 210, 216], [[trunk * 0.96, shoulder * 0.68], [trunk * 0.5, shoulder * 0.74], [trunk * 0.2, shoulder * 0.66]], 0.9);
    }
    if (outfit === 'vest') {
      kit.next().limb(cloth, on([0, trunk * 0.16, 0]), on([0, trunk * 0.92, 0]), shoulder * 0.9, shoulder * 1.02, 0.86, twist);
      for (const s of [-1, 1]) kit.next().limb(cloth, on([-shoulder * 0.5, trunk * 0.98, s * shoulder * 0.56]), on([shoulder * 0.5, trunk * 0.98, s * shoulder * 0.56]), 3.4 * thick, 3.4 * thick);
      for (const z of [-0.56, 0, 0.56]) kit.next().box(shade(cloth, 0.66), on([shoulder * 0.86, trunk * 0.4, z * shoulder]), [3.6, trunk * 0.22, shoulder * 0.42], [0, twist, -lean]);
      kit.next().box(shade(cloth, 1.18), on([shoulder * 0.88, trunk * 0.72, 0]), [2, trunk * 0.2, shoulder * 1.1], [0, twist, -lean]);
    }
    if (outfit === 'suit') {
      const v = (c: Rgb, off: number, wide: number, low: number) => kit.next().sheet(c, [[on([shoulder * 0.62 + off, trunk * 0.99, -wide]), on([shoulder * 0.62 + off, trunk * 0.99, wide])], [on([shoulder * 0.78 + off, trunk * low, -0.4]), on([shoulder * 0.78 + off, trunk * low, 0.4])]]);
      v([236, 236, 240], 0.9, 5.2 * thick, 0.4);
      v(accent, 1.9, 1.8 * thick, 0.36);
      for (const s of [-1, 1]) kit.next().sheet(shade(cloth, 1.2), [[on([shoulder * 0.5, trunk * 1.02, s * 6.4 * thick]), on([shoulder * 0.7, trunk * 0.94, s * 9 * thick])], [on([shoulder * 0.84, trunk * 0.36, 0]), on([shoulder * 0.84, trunk * 0.42, s * 3.4 * thick])]]);
    }
    if (outfit === 'coat') {
      // Open before, to the shin.
      const [r, l] = feet;
      const low = pose === 'down' ? leg * 0.3 : leg * 0.34;
      const spread = Math.abs(r[0] - l[0]) * 0.36;
      const rows = (grow: number) => [0, 0.35, 0.7, 1].map((k) => Array.from({ length: 13 }, (_, n): V => {
        const t = 0.5 + (n / 12) * (Math.PI * 2 - 1);
        return [hips[0] * (1 - k * 0.6) + Math.cos(t) * (7.4 * thick + grow + (4.4 * thick + spread) * k) - k * 2, hips[1] + 5 + (low - hips[1] - 5) * k, Math.sin(t) * (9.6 * thick + grow + 4.4 * thick * k) * (1 + (n % 2 ? 0.03 : -0.03) * k)];
      }));
      kit.next().sheet(cloth, rows(0.8));
      kit.next().sheet(accent, rows(-0.6));
      kit.next().sheet(shade(accent, 0.94), [-1, -0.6, -0.2, 0.2, 0.6, 1].map((q): V[] => { const t = Math.PI + q * 2.2; return [on([Math.cos(t) * 7.4 * thick, trunk * 0.94, Math.sin(t) * 8.4 * thick]), on([Math.cos(t) * 9.4 * thick, trunk * 1.2, Math.sin(t) * 10.4 * thick])]; }));
      strip(shade(cloth, 0.66), [[trunk * 0.94, shoulder * 0.67], [trunk * 0.5, shoulder * 0.76], [2, 8.2 * thick]], 1.1 * thick);
    }
    /** Knotted at the throat, a corner of it before the chest. */
    const neckerchief = () => { kit.next().limb(accent, on([0.6, trunk * 0.93, 0]), on([1.2, trunk * 1.1, 0]), 7.8 * thick, 6.4 * thick); kit.next().sheet(accent, [[on([shoulder * 0.66, trunk * 0.98, -4.6 * thick]), on([shoulder * 0.66, trunk * 0.98, 4.6 * thick])], [on([shoulder * 0.8, trunk * 0.72, -0.5]), on([shoulder * 0.8, trunk * 0.72, 0.5])]]); };
    if (outfit === 'duster') {
      // Open before, to the ankles, with a short cape of its own over the shoulders.
      const [r, l] = feet;
      const low = leg * (pose === 'down' ? 0.24 : 0.2);
      const spread = Math.abs(r[0] - l[0]) * 0.4;
      const rows = (grow: number) => [0, 0.35, 0.7, 1].map((k) => Array.from({ length: 13 }, (_, n): V => {
        const t = 0.62 + (n / 12) * (Math.PI * 2 - 1.24);
        return [hips[0] * (1 - k * 0.6) + Math.cos(t) * (7.6 * thick + grow + (5.4 * thick + spread) * k) - k * 3, hips[1] + 6 + (low - hips[1] - 6) * k, Math.sin(t) * (9.8 * thick + grow + 5.2 * thick * k) * (1 + (n % 2 ? 0.04 : -0.04) * k)];
      }));
      kit.next().sheet(cloth, rows(0.8));
      kit.next().sheet(shade(cloth, 0.6), rows(-0.6));
      const wrap = (y1: number, y2: number, r1: number, r2: number, open: number, c: Rgb) => kit.next().sheet(c, [[y1, r1], [y2, r2]].map(([y, q]) => Array.from({ length: 13 }, (_, n): V => { const t = open + (n / 12) * (Math.PI * 2 - open * 2); return on([Math.cos(t) * q! * 0.78, y!, Math.sin(t) * q!]); })));
      wrap(0, trunk * 0.96, shoulder * 0.86, shoulder * 1.04, 0.5, cloth);
      wrap(trunk * 0.5, trunk * 1.04, shoulder * 1.34, shoulder * 0.62, 0.66, shade(cloth, 1.14));
      neckerchief();
    }
    if (outfit === 'waistcoat') {
      kit.next().sheet(cloth, [[-0.03, 0.86], [0.3, 0.84], [0.62, 0.93], [0.93, 0.88]].map(([y, q], row) => Array.from({ length: 15 }, (_, n): V => { const open = [0.06, 0.06, 0.24, 0.6][row]!; const t = open + (n / 14) * (Math.PI * 2 - open * 2); return on([Math.cos(t) * shoulder * q! * 0.8, trunk * y!, Math.sin(t) * shoulder * q!]); })));
      kit.next();
      for (const y of [0.06, 0.22, 0.38]) kit.ball(GOLD, on([shoulder * 0.7, trunk * y, 1.2]), 1.2);
      kit.next().rod(GOLD, [on([shoulder * 0.7, trunk * 0.3, 1]), on([shoulder * 0.7, trunk * 0.16, 4 * thick]), on([shoulder * 0.62, trunk * 0.28, 6.4 * thick])], 0.6);
      neckerchief();
    }
    if (outfit === 'sailor') {
      // Stripes, a collar that is open, and a sash with its end at the side.
      for (const y of [0.24, 0.4, 0.56, 0.72, 0.87]) kit.next().limb(cloth, on([0, trunk * y, 0]), on([0, trunk * (y + 0.075), 0]), shoulder * (0.7 + y * 0.35), shoulder * (0.73 + y * 0.34), 0.74, twist);
      kit.next().sheet(shade(shirt, 1.1), [-1, -0.6, -0.2, 0.2, 0.6, 1].map((q): V[] => { const t = Math.PI + q * 2.5; return [on([Math.cos(t) * 6.4 * thick, trunk * 1.08, Math.sin(t) * 6.6 * thick]), on([Math.cos(t) * 10.4 * thick, trunk * (0.98 - Math.abs(q) * 0.1), Math.sin(t) * 11 * thick])]; }));
      kit.next().limb(accent, on([0, trunk * 0.04, 0]), on([0, trunk * 0.2, 0]), shoulder * 0.86, shoulder * 0.84, 0.76, twist);
      kit.next().sheet(accent, [[2, 0.62], [-7, 0.7], [-16, 0.78]].map(([y, x], i) => [0, 1].map((k): V => on([shoulder * x!, y! - k * i * 1.4, shoulder * 0.44 + k * 5.4 * thick]))));
    }
    if (outfit === 'frock') {
      // Open before, to the knee and wide there; gold on every edge.
      const [r, l] = feet;
      const low = leg * (pose === 'down' ? 0.4 : 0.44);
      const spread = Math.abs(r[0] - l[0]) * 0.36;
      const rows = (grow: number) => [0, 0.35, 0.7, 1].map((k) => Array.from({ length: 15 }, (_, n): V => { const t = 0.6 + (n / 14) * (Math.PI * 2 - 1.2); return [hips[0] * (1 - k * 0.5) + Math.cos(t) * (7.6 * thick + grow + (6.4 * thick + spread) * k) - k * 2.4, hips[1] + 6 + (low - hips[1] - 6) * k, Math.sin(t) * (9.8 * thick + grow + 5.6 * thick * k) * (1 + (n % 2 ? 0.05 : -0.05) * k)]; }));
      const skirt = rows(0.9);
      kit.next().sheet(cloth, skirt);
      kit.next().sheet(shade(accent, 0.86), rows(-0.6));
      const side = (y: number, q: number, open: number) => Array.from({ length: 15 }, (_, n): V => { const t = open + (n / 14) * (Math.PI * 2 - open * 2); return on([Math.cos(t) * shoulder * q * 0.8, trunk * y, Math.sin(t) * shoulder * q]); });
      const upper = [side(0, 0.88, 0.5), side(0.3, 0.88, 0.52), side(0.62, 0.98, 0.6), side(0.95, 0.98, 0.8)];
      kit.next().sheet(cloth, upper);
      kit.next();
      for (const n of [0, 14]) { kit.rod(accent, [...upper.map((row) => row[n]!).reverse(), ...skirt.slice(1).map((row) => row[n]!)], 1.5); for (const row of upper) kit.ball(GOLD, add(row[n === 0 ? 1 : 13]!, [1, 0, 0]), 1.3); }
      kit.next().rod(GOLD, skirt.at(-1)!, 0.8);
      // Linen at the throat, and a wide belt over it all.
      for (const [y, q] of [[1, 5.4], [0.86, 4.6], [0.72, 3.4]] as const) kit.next().ball([240, 236, 224], on([shoulder * (0.86 - y * 0.18), trunk * y, 0]), [2.4, trunk * 0.09, q * thick]);
      kit.next().limb(shade(cloth, 1.16), on([-0.4, trunk * 0.96, 0]), on([-1, trunk * 1.12, 0]), 9.6 * thick, 9 * thick, 0.9);
      kit.next().limb([74, 50, 36], on([0, trunk * 0.06, 0]), on([0, trunk * 0.2, 0]), shoulder * 0.93, shoulder * 0.92, 0.8, twist); kit.next().box(GOLD, on([shoulder * 0.76, trunk * 0.13, 0]), [1.8, 5.4, 6.4], [0, twist, -lean]);
    }
    if (outfit === 'spacesuit') {
      // Padded all round, a ring for the helmet, and three buttons that do everything.
      const pad = shade(cloth, 1.12);
      for (const y of [0.14, 0.36, 0.58, 0.78]) kit.next().limb(pad, on([0, trunk * y, 0]), on([0, trunk * (y + 0.17), 0]), shoulder * (0.84 + y * 0.24), shoulder * (0.86 + y * 0.24), 0.8, twist);
      kit.next().limb(STEEL, on([0.4, trunk * 0.98, 0]), on([0.8, trunk * 1.1, 0]), 9.4 * thick, 9 * thick, 0.94, twist);
      kit.next().limb(accent, on([0, trunk * 0.02, 0]), on([0, trunk * 0.14, 0]), shoulder * 0.94, shoulder * 0.92, 0.8, twist);
      kit.next().box([112, 118, 134], on([shoulder * 0.86, trunk * 0.62, 0]), [4, trunk * 0.24, shoulder * 0.9], [0, twist, -lean]);
      kit.kept(() => { for (const [k, c] of ([[255, 92, 80], [255, 210, 90], [120, 236, 140]] as Rgb[]).entries()) kit.next().ball(c, on([shoulder * 0.86 + 2.4, trunk * 0.62, (k - 1) * shoulder * 0.26]), 1.5); });
      kit.next().box(shade(cloth, 0.8), on([-shoulder * 0.8, trunk * 0.62, 0]), [7, trunk * 0.6, shoulder * 1.2], [0, twist, -lean]);
    }
    if (outfit === 'flightsuit') {
      // Of leather, buttoned over to one side, wool at the collar.
      const wool: Rgb = [226, 212, 184];
      kit.next().limb(shade(cloth, 0.7), on([0, trunk * 0.02, 0]), on([0, trunk * 0.17, 0]), shoulder * 0.86, shoulder * 0.84, 0.76, twist);
      kit.next().sheet(shade(cloth, 1.16), [[0.96, 0.62, -0.62], [0.6, 0.8, -0.2], [0.18, 0.74, 0.16]].map(([y, x, z]) => [0, 0.5, 1].map((k): V => on([shoulder * (x! + 0.02 - k * k * 0.1) + 1, trunk * y!, shoulder * (z! + k * 0.62)]))));
      for (const k of [0.3, 0.5, 0.7]) kit.next().ball(GOLD, on([shoulder * 0.8, trunk * k, shoulder * (0.24 - k * 0.68)]), 1.3);
      for (let k = 0; k < 11; k++) { const q = (k / 10) * 2 - 1; const t = Math.PI + q * 2.7; kit.next().ball(shade(wool, k % 2 ? 0.9 : 1), on([Math.cos(t) * 8.6 * thick, trunk * (1.06 - Math.max(0, Math.cos(t)) * 0.13), Math.sin(t) * 9 * thick]), 3.7 * thick); }
      kit.next().ball(accent, on([shoulder * 0.74, trunk * 0.72, shoulder * 0.52]), [1.8, 3.6, 3.6]); starAt(kit, [244, 236, 214], on([shoulder * 0.74 + 1.6, trunk * 0.72, shoulder * 0.52]), 2.8, 1);
    }
    if (outfit === 'uniform') {
      // A tunic with a yoke that stands out over the shoulders, a high collar, and a star.
      const ringed = (y: number, q: number, x = 0.78): V[] => Array.from({ length: 21 }, (_, n): V => { const t = (n / 20) * Math.PI * 2; return on([Math.cos(t) * shoulder * q * x, trunk * y - Math.max(0, Math.cos(t)) * (q > 1 ? 5.4 : 0), Math.sin(t) * shoulder * q]); });
      kit.next().sheet(cloth, [ringed(-0.24, 1.04, 0.86), ringed(0, 0.86), ringed(0.16, 0.8)]);
      kit.next().sheet(accent, [ringed(1.1, 0.5), ringed(1.04, 0.94), ringed(0.9, 1.34)]); kit.next().rod([238, 226, 180], ringed(0.9, 1.35), 1);
      kit.next().limb([238, 226, 180], on([0.4, trunk * 1.02, 0]), on([0.9, trunk * 1.17, 0]), 7.4 * thick, 7 * thick, 0.92, twist);
      kit.next().limb([52, 50, 62], on([0, trunk * 0.03, 0]), on([0, trunk * 0.17, 0]), shoulder * 0.86, shoulder * 0.84, 0.8, twist); kit.next().limb(GOLD, on([shoulder * 0.64, trunk * 0.1, 0]), on([shoulder * 0.76, trunk * 0.1, 0]), 4.4, 4);
      starAt(kit, [250, 214, 96], on([shoulder * 0.8, trunk * 0.5, 0]), 6.4 * thick, 1.6);
    }
    if (outfit === 'cowhide') {
      // Open before, with laces over it, seams that show, and a fringe.
      const lap = (y: number, q: number, open: number, drop = 0): V[] => Array.from({ length: 19 }, (_, n): V => { const t = open + (n / 18) * (Math.PI * 2 - open * 2); return on([Math.cos(t) * shoulder * q * 0.8, trunk * y - (n % 2 ? drop : 0), Math.sin(t) * shoulder * q]); });
      kit.next().sheet(cloth, [lap(1, 0.8, 0.5), lap(0.9, 0.98, 0.44), lap(0.5, 0.98, 0.36), lap(0.02, 0.94, 0.4), lap(-0.12, 0.98, 0.44, 4)]);
      kit.next().sheet(shade(cloth, 1.18), [lap(1.02, 0.8, 0.52), lap(0.9, 1.02, 0.46), lap(0.68, 1.03, 0.4, 3)]);
      for (const y of [0.22, 0.42, 0.62]) kit.next().rod([238, 214, 160], [on([shoulder * 0.84, trunk * y, shoulder * 0.34]), on([shoulder * 0.92, trunk * (y + 0.05), 0]), on([shoulder * 0.84, trunk * y, -shoulder * 0.34])], 1);
      for (const s of [1, -1]) kit.next().rod(shade(cloth, 1.7), [0.04, 0.3, 0.6].map((y) => on([shoulder * 0.56, trunk * y, s * shoulder * 0.74])), 0.9);
      neckerchief();
    }
    if (outfit === 'checkered') {
      // Squares: bands round and bands up, and a patch that is there for the dance.
      const place = (y: number, t: number, out: number): V => on([Math.cos(t) * (shoulder * (0.7 + y * 0.32) * 0.8 + out), trunk * y, Math.sin(t) * (shoulder * (0.72 + y * 0.32) + out)]);
      const round = (y: number, out: number) => Array.from({ length: 19 }, (_, n) => place(y, (n / 18) * Math.PI * 2, out));
      kit.next().sheet(cloth, [0, 0.3, 0.6, 0.9].map((y) => round(y, 0.9)));
      for (const y of [0.12, 0.38, 0.64]) kit.next().sheet(shade(cloth, 1.5), [round(y, 1.5), round(y + 0.1, 1.5)]);
      for (let k = 0; k < 8; k++) { const t = 0.36 + (k / 8) * Math.PI * 2; kit.next().sheet(shade(accent, 0.9), [0.02, 0.45, 0.88].map((y) => [-0.1, 0.1].map((o) => place(y, t + o, 1.9)))); }
      for (const y of [0.2, 0.44, 0.68]) kit.next().ball([240, 232, 214], place(y, 0, 2.2), 1.2);
      kit.next().box([248, 204, 70], place(0.3, 0.76, 2), [2, 6.4, 6], [0, -0.6 + twist, 0.16]);
      neckerchief();
    }
    if (outfit === 'overcoat') {
      // To under the knee, shut over the chest with two rows of buttons, and a short cape of its own that keeps the rain off.
      const [r, l] = feet;
      const low = leg * (pose === 'down' ? 0.34 : 0.32);
      const spread = Math.abs(r[0] - l[0]) * 0.38;
      const rows = (grow: number) => [0, 0.35, 0.7, 1].map((k) => Array.from({ length: 15 }, (_, n): V => { const t = 0.26 + k * 0.24 + (n / 14) * (Math.PI * 2 - 0.52 - k * 0.48); return [hips[0] * (1 - k * 0.6) + Math.cos(t) * (7.8 * thick + grow + (4.8 * thick + spread) * k) - k * 1.6, hips[1] + 6 + (low - hips[1] - 6) * k, Math.sin(t) * (9.8 * thick + grow + 4 * thick * k) * (1 + (n % 2 ? 0.04 : -0.04) * k)]; }));
      kit.next().sheet(cloth, rows(0.9)); kit.next().sheet(shade(cloth, 0.6), rows(-0.5));
      const side = (y: number, q: number, open: number) => Array.from({ length: 15 }, (_, n): V => { const t = open + (n / 14) * (Math.PI * 2 - open * 2); return on([Math.cos(t) * shoulder * q * 0.82, trunk * y, Math.sin(t) * shoulder * q]); });
      kit.next().sheet(cloth, [side(0, 0.9, 0.1), side(0.3, 0.88, 0.06), side(0.62, 0.98, 0.16), side(0.95, 0.96, 0.62)]);
      kit.next().sheet(shade(cloth, 1.16), [side(1.06, 0.62, 0.74), side(0.92, 1.1, 0.7), side(0.6, 1.24, 0.66)]); kit.next().rod(shade(cloth, 0.72), side(0.6, 1.25, 0.66), 0.8);
      // Linen and a tie above, lapels, a belt, and gold on the chest.
      kit.next().sheet([238, 234, 224], [[1.02, 4.6], [0.84, 3.6], [0.66, 0.6]].map(([y, z]) => [-1, 0, 1].map((s): V => on([shoulder * (0.62 + (1 - y!) * 0.62) + 0.6, trunk * y!, s * z! * thick]))));
      kit.next().limb(accent, on([shoulder * 0.72, trunk * 0.95, 0]), on([shoulder * 0.9, trunk * 0.68, 0]), 1.6, 2.3);
      for (const s of [1, -1]) kit.next().sheet(shade(cloth, 1.3), [[1.02, 5.4, 9.4], [0.82, 4, 8.4], [0.6, 0.4, 2.4]].map(([y, a, b]) => [a!, b!].map((z): V => on([shoulder * (0.68 + (1 - y!) * 0.6) + 1.5 - z * 0.1, trunk * y!, s * z * thick]))));
      kit.next().limb(shade(cloth, 0.62), on([0, trunk * 0.1, 0]), on([0, trunk * 0.22, 0]), shoulder * 0.94, shoulder * 0.92, 0.84, twist);
      for (const y of [0.32, 0.48]) for (const s of [1, -1]) kit.next().ball(GOLD, on([shoulder * 0.76, trunk * y, s * 4 * thick]), 1.3);
      kit.next().box(GOLD, on([shoulder * 0.8, trunk * 0.16, 0]), [1.4, 4, 4.4], [0, twist, -lean]);
    }
    if (outfit === 'gown') {
      // A narrow waist, a skirt to the floor with its folds behind, and lace at the neck.
      const [r, l] = feet;
      const low = pose === 'down' ? leg * 0.18 : 2.4;
      const spread = Math.abs(r[0] - l[0]) * 0.4;
      const row = (k: number, g = 0) => Array.from({ length: 19 }, (_, n): V => { const t = (n / 18) * Math.PI * 2; const back = Math.max(0, -Math.cos(t)); const pleat = 1 + (n % 2 ? 0.055 : -0.055) * k; return [hips[0] * (1 - k * 0.6) + Math.cos(t) * (7.4 * thick + g + (8.6 * thick + spread) * k ** 0.6 + back * 5 * Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.6)) * pleat + ((r[0] + l[0]) / 2) * k * 0.6, hips[1] + 5 + (low - hips[1] - 5) * k, Math.sin(t) * (8.4 * thick + g + 7.4 * thick * k ** 0.8) * pleat]; });
      kit.next().sheet(cloth, [0, 0.12, 0.35, 0.7, 1].map((k) => row(k)));
      kit.next().sheet(shade(cloth, 1.26), [row(0.8, 0.7), row(0.87, 1.6)]); kit.next().sheet(shade(accent, 0.9), [row(0.92, 0.7), row(1, 1.5)]);
      // An apron of the same cloth, caught up behind.
      kit.next().sheet(shade(cloth, 1.18), [0, 0.18, 0.36].map((k) => row(k, 1).slice(0, 6).reverse().concat(row(k, 1).slice(13, 18).reverse()))); kit.next().ball(accent, add(hips, [-9.4 * thick, 3, 0]), [3, 4, 5]); for (const s of [1, -1]) kit.next().spike(accent, add(hips, [-9.4 * thick, 3, 0]), add(hips, [-13 * thick, -13, s * 4]), 2.8, 0.5);
      kit.next().limb(accent, on([0, trunk * 0.1, 0]), on([0, trunk * 0.24, 0]), shoulder * 0.74, shoulder * 0.72, 0.8, twist);
      for (const s of [1, -1]) kit.next().rod(shade(cloth, 0.7), [on([shoulder * 0.62, trunk * 0.26, s * 2.4]), on([shoulder * 0.72, trunk * 0.56, s * 5.4 * thick]), on([shoulder * 0.62, trunk * 0.9, s * 7 * thick])], 0.8);
      for (const y of [0.34, 0.48, 0.62, 0.76]) kit.next().ball([240, 236, 224], on([shoulder * 0.74, trunk * y, 0]), 1.1);
      kit.next().limb([242, 238, 228], on([0.6, trunk * 0.96, 0]), on([1, trunk * 1.14, 0]), 7 * thick, 6 * thick); for (let k = 0; k < 9; k++) { const t = -1.3 + (k / 8) * 2.6; kit.next().ball([242, 238, 228], on([Math.cos(t) * 7 * thick + 0.8, trunk * 0.95, Math.sin(t) * 7.4 * thick]), [2, 2.6, 2.2]); }
      kit.next().ball(accent, on([8 * thick, trunk * 1.0, 0]), [1.4, 2.4, 2]);
    }
    if (outfit === 'poncho') {
      // A square of cloth with a hole for the head: a corner before, one behind, and the arms under the others.
      const ring = (q: number): V[] => Array.from({ length: 21 }, (_, n) => { const t = (n / 20) * Math.PI * 2; const [c, s] = [Math.cos(t), Math.sin(t)]; const corner = Math.abs(c) ** 1.5; return on([c * (5 + q * 9.4) * thick, trunk * (1.08 - q * (0.32 + corner * 0.86) - (q > 0 ? 0.04 : 0)), s * (6 * thick + q * shoulder * 1.05)]); });
      kit.next().sheet(cloth, [ring(0), ring(0.4), ring(0.72)]);
      kit.next().sheet(accent, [ring(0.72), ring(0.86)]);
      kit.next().sheet(shade(cloth, 1.3), [ring(0.86), ring(0.92)]);
      kit.next().sheet(cloth, [ring(0.92), ring(1)]);
      kit.next().limb(shade(cloth, 0.8), on([0.4, trunk * 0.98, 0]), on([1, trunk * 1.1, 0]), 7.6 * thick, 6.6 * thick);
    }
    if (outfit === 'fur') for (let k = 0; k < 14; k++) {
      const t = (k / 14) * Math.PI * 2;
      if (k % 2 === 0) kit.next();
      const [x, z] = [Math.cos(t), Math.sin(t)];
      kit.spike(k % 2 ? [160, 122, 80] : [134, 98, 62], on([x * shoulder * 0.62, trunk * 1.02, z * shoulder * 0.86]), on([x * shoulder * 0.98, trunk * (0.6 - (k % 3) * 0.06), z * shoulder * 1.22]), 5.4 * thick);
    }
    kit.next();
    for (let k = 0; k < 16; k++) {
      const t = (k / 16) * Math.PI * 2;
      kit.box(k ? (city ? [46, 46, 54] : [84, 56, 37]) : city ? STEEL : GOLD, on([Math.cos(t) * Math.max(8.4 * thick, shoulder * 0.56 + 1.2), 4.6, Math.sin(t) * Math.max(10.6 * thick, shoulder * 0.8 + 1.2)]), [2.4, 4.2, Math.max(4.8 * thick, shoulder * 0.38)], [0, -t + twist, 0]);
    }

    if (cape) {
      const blow = now((pose) => at({ step1: 7, step2: 5, windup: 1, strike: 13, cast: 3, hurt: -4, dodge: 9, shoot: 2 }, pose));
      const low = pose === 'down' ? hips[1] - leg * 0.6 : 6;
      const [ROWS, ACROSS] = [8, [-1, -0.5, 0, 0.5, 1]];
      const tops = ACROSS.map((z) => on([-shoulder * 0.82 - (outfit === 'plate' ? 1 : 0), trunk * 0.98, z * shoulder * 0.8]));
      const wideAt = (q: number) => shoulder * (0.74 + 0.5 * q - 0.08 * q * q);
      // It hangs over what is behind them: a back that turns, a leg that stays behind. Who lies has it under them.
      const depths = pose === 'down' ? null : kit.behind(Array.from({ length: ROWS * 2 + 1 }, (_, n) => tops[2]![1] + ((low - tops[2]![1]) * n) / (ROWS * 2)), ACROSS.map((z) => z * shoulder), shoulder * 0.34);
      const last: number[] = [];
      const rows = Array.from({ length: ROWS + 1 }, (_, n) => ACROSS.map((z, k): V => {
        const [q, top] = [n / ROWS, tops[k]!];
        let x = top[0] - Math.min(1, q * 3) * (outfit === 'fur' ? 3 : 1.5) - q * (4 + blow) - (z % 1 ? 1.5 : 0) * q;
        if (depths) {
          x = Math.min(x, ...[2 * n - 1, 2 * n, 2 * n + 1].map((h) => (depths[h]?.[k] ?? Infinity) - (robe ? 3 : 2)));
          // Cloth falls straight from where it is held out.
          last[k] = Math.min(x, last[k] ?? Infinity);
          x = last[k]!;
        }
        return [x, top[1] + (low - top[1]) * q, z * wideAt(q)];
      }));
      kit.next().sheet(shade(accent, 0.82), rows);
      kit.next().rod(accent, [on([shoulder * 0.62, trunk * 0.92, shoulder * 0.5]), on([-shoulder * 0.55, trunk * 1.02, shoulder * 0.7]), on([-shoulder * 0.62, trunk * 1.02, -shoulder * 0.7]), on([shoulder * 0.62, trunk * 0.92, -shoulder * 0.5])], 1.7);
    }

    // ---- the head looks ahead, whatever the body does ----
    const neck = on([0, trunk, 0]);
    const wideNeck = Math.min(1.5, shape.neck);
    kit.next().limb(shade(skin, 0.86), neck, add(neck, [1.5, 7, 0]), 4.6 * wideNeck, 4.3 * wideNeck);
    if (muscle > 1) for (const s of [1, -1]) kit.next().bone(armoured ? shade(metal, 0.98) : chest, add(neck, [-1.4, 1.2 + muscle * 0.5, s * 3.4]), on([-0.8, trunk * 0.9, s * shoulder * 0.84]), 3.2 + muscle * 0.6, 3.6 * arms * 0.8);
    const nod = at({ hurt: 0.35, strike: -0.1, down: 0.12, dodge: 0.1, kneel: -0.12, use: 0.18 }, pose);
    const headAt = new THREE.Matrix4().makeTranslation(neck[0] + 2, neck[1] + 3 + 10.5 * head, 0)
      .multiply(new THREE.Matrix4().makeRotationZ(nod)).multiply(new THREE.Matrix4().makeScale(head, head, head));
    kit.next().within(headAt, () => {
      const hurt = pose === 'hurt' || pose === 'down';
      buildHead(kit, look, hurt, gear, more.some((m) => m.covers === 'all') ? 'all' : !!trade.hat || more.some((m) => m.covers), accent);
      trade.hat?.(kit);
      for (const m of more) m.head?.(kit, { hurt, accent, cloth, hair: rgbOf(look.hairColor) });
    });

    // ---- arms ----
    const holds = HOLDS[weapon];
    const holdAt = (key: Key) => {
      const hold = { ...poseOf(kind, holds, key.pose), ...key.hold, ...(shield && key.one) } as Hold;
      if (!key.rests) return hold;
      const { right, left, d, edge } = poseOf(kind, holds, 'idle');
      return { ...hold, d, edge, both: undefined, elbow: undefined, ...(isBow(weapon) ? { left } : { right: kind === 'TWO' ? add(right, [-2, 5, 4]) : right }) } as Hold;
    };
    // Beside a shield there is no hand left for a gun when the fist strikes.
    const gone = Boolean(near?.gone) || (fist && shield);
    const hold = trade.hold ?? (motion ? mixHold(holdAt(motion.a), holdAt(motion.b), motion.k) : poseOf(kind, holds, pose));
    const thickBody = thick;
    const bareLeft = more.some((m) => m.bare);
    const joints: { from: V; elbow: V; end: V }[] = [];
    const sleeve = outfit === 'vest' || outfit === 'waistcoat' || outfit === 'sailor' ? shirt : armoured ? shade(metal, 0.94) : outfit === 'fur' ? shade(cloth, 0.95) : shade(cloth, 1.04);
    const reach = (real ? 13.9 : 12.6) * (0.5 + body / 2) * (0.85 + thick * 0.15);
    const hand = (p: V): V => on([p[0] * (0.4 + thick * 0.6), p[1] * body, p[2] * wide], false);
    const edgeOf = (d: V): V => hold.edge ?? (motion && !isBow(weapon) ? [d[1], -d[0], 0] : undefined) ?? (isBow(weapon) ? [1, 0, 0] : [d[1] > 0.5 ? 1 : 0.2, d[1] > 0.5 ? 0 : -1, 0]);
    const way = fist ? (isBow(weapon) ? poseOf('ARCHER', holds, 'idle').d : LOW)
      // A long one that goes on down stops at the ground.
      : act && act.does !== 'spell' && act.step > 4 && motion && !isShot(weapon) && !isGlove(weapon) && weapon !== 'none' ? offTheGround(weapon, hand(hold.right), hold.d, edgeOf) : hold.d;
    const long = Math.hypot(...way);
    /** Which way what is in this hand points; null for an empty one. */
    let second = false;
    const holdsIn = (side: 1 | -1): V | null => {
      const drinks = pose === 'use' && !isBow(weapon) && HOLDS[weapon] !== HEAVY && HOLDS[weapon] !== POLE && (holds !== SPEAR || shield) && !isCrossbow(weapon);
      if (gone && side > 0) return null;
      if (side > 0) return fist ? [0, 1, 0] : isBow(weapon) ? (pose === 'windup' || pose === 'use' ? [0, 1, 0] : null) : drinks ? [0, 1, 0] : weapon === 'none' || isGlove(weapon) ? null : way;
      if (isBow(weapon) || second || (fist && !gone)) return way;
      if (shield || (pose === 'use' && !drinks)) return [0, 1, 0];
      return extras.some((e) => IN_HAND.has(e)) ? [0, 1, 0] : null;
    };
    const drinksRight = pose === 'use' && !isBow(weapon) && HOLDS[weapon] !== HEAVY && HOLDS[weapon] !== POLE && (holds !== SPEAR || shield) && !isCrossbow(weapon);
    /** The way to the thumb: along a hilt, up a gun's grip, and on top of a stick that is leaned on. */
    const thumbOf = (side: 1 | -1): V | null => {
      const d = holdsIn(side);
      if (!d) return null;
      const a = unit(d);
      if (side > 0 && !drinksRight && (kind === 'PISTOL' || kind === 'RIFLE') && Math.abs(a[1]) < 0.8) return unit(add(add([0, 1, 0], a, -a[1]), a, 0.4));
      // Spears are thrown with the thumb to the tail; under a barrel the thumb goes up along its side.
      if (side > 0 && kind === 'HURL' && pose === 'windup') return [-a[0], -a[1], -a[2]];
      if (side < 0 && second && kind === 'RIFLE') return unit(add(add([0, 1, 0], a, -a[1]), a, 1.1));
      return side > 0 && kind === 'CANE' && a[1] < -0.6 ? [-a[0], -a[1], -a[2]] : a;
    };
    /** The way the right forearm points: a glove is on it. */
    let fore: V = [0, -1, 0];
    const arm = (side: 1 | -1, to: V, pole: V): V => {
      const thick = arms;
      const root = on([0, trunk * 0.87, side * shoulder]);
      const solved = real ? armTo({ from: root, to, reach, side, pole, thumb: thumbOf(side), own, deep: 7.6 * thickBody, broad: shoulder * 0.8, top: trunk * 0.86, hips }) : null;
      const [elbow, hold] = solved ? [solved.elbow, solved.hold] : joint(root, to, reach, reach, pole);
      const from = solved?.from ?? root;
      if (solved) kit.arms.push(solved.used);
      if (side > 0) fore = add(hold, elbow, -1);
      joints.push({ from, elbow, end: hold });
      if (side < 0 && bareLeft) { kit.next().ball(skin, hold, 3.6 * thick); return hold; }
      const fingers = !isGlove(weapon);
      const large = 0.76 * Math.min(1.16, 0.5 + thick / 2);
      const wrist = fingers ? Math.min(3.6 * thick, 3.7 * large) : 3.6 * thick;
      // The sleeve ends at the wrist: to the middle of the hand it came out of its back.
      const end = fingers ? add(hold, unit(add(hold, elbow, -1)), -5.4 * large) : hold;
      kit.next().bone(sleeve, from, elbow, 5 * thick, 4.3 * thick);
      // What a strong arm has on it.
      if (muscle > 1) { kit.ball(sleeve, add(between(from, elbow, 0.5), pole, -0.9), [5.1 * thick, 5.6 * thick, 5.1 * thick]); kit.ball(sleeve, add(from, [0, -0.6, side * 0.8]), [5.5 * thick, 5.4 * thick, 5.3 * thick]); }
      kit.next();
      if (robe) kit.limb(sleeve, elbow, add(end, add(end, elbow, -1), -0.06), 4.2 * thick, 7 * thick);
      kit.bone(outfit === 'leather' ? [104, 70, 46] : sleeve, elbow, end, 4.3 * thick, wrist);
      if (outfit === 'fur') kit.next().ball([150, 112, 72], add(elbow, add(end, elbow, -1), 0.55), 5.2 * thick);
      if (outfit === 'plate') {
        kit.next().ball(shade(metal, 1.12), add(from, [0, 1.8, side * 1.4]), [7.4 * thick, 6 * thick, 6.8 * thick]);
        kit.limb(GOLD, add(from, [0, -2.4, side * 1.6]), add(from, [0, -1, side * 1.6]), 7.4 * thick, 7.4 * thick);
      }
      if (outfit === 'mail') kit.next().ball(shade(metal, 1.1), add(from, [0, 1, side]), [6.2 * thick, 5 * thick, 5.8 * thick]);
      if (outfit === 'jacket') kit.next().limb(accent, add(from, add(elbow, from, -1), 0.44), add(from, add(elbow, from, -1), 0.62), 5.2 * thick, 5 * thick);
      if (outfit === 'waistcoat') kit.next().limb(accent, add(from, add(elbow, from, -1), 0.66), add(from, add(elbow, from, -1), 0.8), 5 * thick, 4.8 * thick);
      if (outfit === 'sailor') for (const q of [0.24, 0.62]) kit.next().limb(cloth, between(from, elbow, q), between(from, elbow, q + 0.2), 5.4 * thick, 5.2 * thick);
      if (outfit === 'frock') { kit.next().limb(accent, between(elbow, end, 0.36), between(elbow, end, 0.78), 5.2 * thick, 6.4 * thick); kit.next().ball(GOLD, add(between(elbow, end, 0.6), [0, 0, side * 6 * thick]), 1.3); }
      if (outfit === 'spacesuit') { for (const [a, b, q] of [[from, elbow, 0.2], [from, elbow, 0.62], [elbow, end, 0.3]] as const) kit.next().limb(q === 0.62 ? accent : shade(cloth, 1.12), between(a, b, q), between(a, b, q + 0.2), 5.9 * thick, 5.8 * thick); kit.next().limb([104, 110, 126], between(elbow, end, 0.7), end, 5.2 * thick, 4.8 * thick); }
      if (outfit === 'flightsuit') { kit.next().limb(shade(cloth, 0.7), between(elbow, end, 0.66), between(elbow, end, 0.86), 4.8 * thick, 4.5 * thick); kit.next().limb(accent, between(from, elbow, 0.5), between(from, elbow, 0.66), 5.3 * thick, 5.2 * thick); }
      if (outfit === 'cowhide') { kit.next().limb(shade(cloth, 1.18), between(elbow, end, 0.46), between(elbow, end, 0.86), 5 * thick, 5.6 * thick); for (const q of [0.3, 0.6, 0.9]) { const p = between(from, elbow, q); kit.next().spike(shade(cloth, 1.2), add(p, [-2, -3, side * 2]), add(p, [-4, -11, side * 3]), 2.4 * thick, 0.5); } }
      if (outfit === 'overcoat') { kit.next().limb(shade(cloth, 1.2), between(elbow, end, 0.5), between(elbow, end, 0.86), 4.9 * thick, 5.6 * thick); kit.next().ball(GOLD, add(between(elbow, end, 0.68), [0, 0, side * 5.2 * thick]), 1.1); }
      if (outfit === 'gown') { kit.next().ball(shade(cloth, 1.1), add(from, [0, 1.4, side * 1.6]), [6.6 * thick, 6.4 * thick, 6 * thick]); kit.next().limb([242, 238, 228], between(elbow, end, 0.7), between(elbow, end, 0.92), 4.2 * thick, 5.6 * thick); }
      if (outfit === 'checkered') for (const q of [0.12, 0.44, 0.76]) kit.next().limb(shade(cloth, 1.5), between(from, elbow, q), between(from, elbow, q + 0.13), 5.5 * thick, 5.3 * thick);
      if (outfit === 'uniform') { kit.next().limb([228, 230, 236], between(elbow, end, 0.4), between(elbow, end, 0.92), 4.6 * thick, 7.2 * thick); kit.next().limb(accent, between(elbow, end, 0.84), between(elbow, end, 0.93), 7.2 * thick, 7.4 * thick); }
      if (outfit === 'vest') kit.next().ball(accent, add(from, [0, 1, side * 1.2]), [5.6 * thick, 4.8 * thick, 4.6 * thick]);
      const steel = fingers && (extras.includes('steelArms') || (side < 0 && (extras.includes('steelArm') || extras.includes('steelForearm'))));
      const glove: Rgb = steel ? [150, 160, 176] : outfit === 'plate' ? shade(metal, 0.86) : outfit === 'spacesuit' ? [92, 98, 114] : skin;
      if (fingers && !kit.coarse) drawHand(kit, glove, hold, add(hold, elbow, -1), thumbOf(side), side, large, glove === skin, pose === 'cast', HOLDS[weapon] === LONG_GUN || isCrossbow(weapon) ? 1.12 : 0);
      else kit.next().ball(glove, end, 4.5 * (0.5 + thick / 2));
      return hold;
    };
    const right = arm(1, hand(hold.right), hold.elbow ?? [-0.5, -1, 0.6]);
    const shaft = hold.both !== undefined && !shield ? add(right, way, hold.both / long) : undefined;
    // A second hand that does not get to the shaft hangs down: it closed on nothing.
    const short = shaft ? Math.hypot(...add(shaft, on([0, trunk * 0.87, -shoulder]), -1)) - reach * (real ? 2.2 : 2) : 0;
    const grip = short > 2.5 ? undefined : shaft;
    second = Boolean(grip);
    const left = arm(-1, grip ?? hand(shield ? (motion ? mixV(SHIELD_AT[motion.a.pose] ?? SHIELD[motion.a.pose], SHIELD_AT[motion.b.pose] ?? SHIELD[motion.b.pose], motion.k) : (real && SHIELD_AT[pose]) || SHIELD[pose]) : (real && kind !== 'ARCHER' && hold.both === undefined && extras.some((e) => IN_HAND.has(e)) && THING_AT[pose]) || (fist && !isBow(weapon) ? [9, 3, -15.5] : hold.left)), isBow(weapon) ? [0, -1, -0.4] : real && pose === 'use' && !shield ? [0.1, -0.5, -1] : [-0.4, -1, -0.6]);
    // A pistol's grip is below and behind its barrel.
    const held = kind === 'PISTOL' ? add(add(right, unit(way), 2.6), [0, 1, 0], 2.6)
      // A spear is held nearer to its point to push it, or it goes out of the picture.
      : kind === 'THRUST' && (pose === 'windup' || pose === 'strike') ? add(right, unit(way), pose === 'strike' && shield ? -17 : -10) : right;
    const edge = edgeOf(way);
    if (isBow(weapon)) {
      holdWeapon(kit, weapon, { hand: left, d: way, edge, ...(pose === 'windup' && shoots ? { string: right } : {}) }, look);
      quiver(kit, on([-shoulder * 0.8, trunk * 0.35, 6 * wide]), on([-shoulder * 0.86, trunk * 1.02, -5 * wide]));
      if (pose === 'use') flask(kit, right);
    } else if (pose === 'use' && HOLDS[weapon] !== HEAVY && HOLDS[weapon] !== POLE && (holds !== SPEAR || shield) && !isCrossbow(weapon)) {
      // The weapon is put away: the hand has the thing.
      flask(kit, right);
    } else {
      // A long shaft reaches no further down than the ground: a gnome holds it lower.
      const deep = pose === 'down' ? 0 : (BELOW[weapon] ?? 0) * (way[1] / long) - right[1];
      if (isGlove(weapon)) holdWeapon(kit, weapon, { hand: right, d: fore, edge: Math.abs(fore[1]) > Math.hypot(fore[0], fore[2]) ? [1, 0, 0] : [0, 1, 0] }, look);
      else if (fist && !gone) holdWeapon(kit, weapon, { hand: left, d: way, edge: [0, 0, 1] }, look);
      else if (!gone) holdWeapon(kit, weapon, { hand: deep > 0 ? add(right, way, deep / way[1]) : act && !shoots ? heldInPhoto(kit, weapon, held, way, edgeOf) : held, d: way, edge, ...(pose === 'windup' ? { string: right } : {}) }, look);
      if (pose === 'use') flask(kit, left);
    }
    trade.carry?.(kit, { right, left, on });
    const [a, b] = [joints[0]!, joints[1]!];
    for (const m of more) m.body?.({ kit, on, trunk, shoulder, thick, shoulders: [a.from, b.from], elbows: [a.elbow, b.elbow], hands: [a.end, b.end], accent, cloth, pose, ...(arms > thick && { thick: arms }) });
    if (shield) (more.find((m) => m.shield)?.shield ?? (city ? holdRiotShield : west ? holdStoveLid : isSpaceWear(look.outfit) ? extraOf('energyShield').shield! : isTaleWear(look.outfit) ? extraOf('washboard').shield! : isNightWear(look.outfit) ? extraOf('silverTray').shield! : holdShield))(kit, left, pose === 'dodge' ? [1, 0.1, -0.2] : [0.75, 0, -0.66], accent, emblem);
  });
}

/** What of their gear is in the left hand. */
const IN_HAND = new Set<ExtraName>(['laptop', 'cards', 'spyglass', 'songSheet', 'seersBall'] as ExtraName[]);
export function flask(kit: Kit, hand: V) {
  kit.kept(() => {
    kit.next().ball([206, 58, 70], add(hand, [1, 5, 0]), [4.4, 4.8, 4.4]);
    kit.next().limb([214, 226, 232], add(hand, [1, 8.6, 0]), add(hand, [1, 13, 0]), 1.8, 1.8);
    kit.limb([150, 108, 66], add(hand, [1, 13, 0]), add(hand, [1, 15, 0]), 2.1, 2.1);
  });
}
