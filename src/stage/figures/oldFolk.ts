/** Those of the old stories with arms: on two legs, on four, on eight, on a tail or on smoke. The beasts are in oldBeasts.ts. */
import * as THREE from 'three';
import type { Look, Rgb } from '../looks.js';
import { BONE, DARK, GOLD, shade, STEEL, type Weapon } from '../people.js';
import { BEAST_SHAPES, beastEyes, buildBeast, cord, lock, loft, type BeastShape } from './beast.js';
import { calm, round, scaled, upright, type Build } from './city.js';
import { longJaws, swell } from './farWorlds.js';
import { BOTH, buildHead, eyesOf } from './head.js';
import { add, bend, type Kit, type V } from './kit.js';
import { fire } from './legends.js';
import { buildMonster, fangs, loincloth, maw, strap, vest, type Body, type Monster } from './monster.js';
import { coated, lit, whirl } from './oldBeasts.js';
import { at, buildPerson, type Stance } from './person.js';
import { belted } from './west.js';
import { BEAT, skinWings, spiderOf } from './wild.js';

const [HORN, YELLOW, LEAF]: [Rgb, Rgb, Rgb] = [[226, 214, 184], [255, 214, 70], [92, 142, 64]];

// ---------- parts ----------

/** A long mouth full of teeth. */
const reptile = (c: Rgb, belly: Rgb, snout: number, over?: (kit: Kit) => void, eye: Rgb = YELLOW): Monster['face'] => (kit, hurt, roars) => {
  kit.ball(c, [0, 1, 0], [10.6, 9.6, 10]); longJaws(kit.next(), c, snout, 8.6, roars, belly);
  beastEyes(kit, hurt, [6, 5.6, 6.4], 2.4, eye, shade(c, 0.5)); over?.(kit);
};
/** From the hips to the ground and out behind; beside the legs of who lies. */
const tail = ({ kit, hips: [x, y], pose }: Body, c: Rgb, r: number, long = 1, over?: (points: V[]) => void) => {
  const sway = at({ step1: 8, step2: -8, strike: -5 }, pose);
  const points = pose === 'down' ? bend(8, [x - 1, y, 0], [x - 1, y - 14, 10], [x - 1, y - 30, 20], [x, y - 46, 24]) : bend(8, [x - 3, y + 1, 0], [x - 20 * long, y - 4, 0], [x - 24 * long, r * 0.7, sway], [x - 48 * long, 5, sway * 2 + 6]);
  swell(kit.next(), c, points, (q) => r * (1 - q * 0.8)); over?.(points);
};
const finOf = (kit: Kit, c: Rgb, from: V, to: V, back: V) => kit.next().sheet(c, [[from, to], [add(from, back, 0.5), add(to, back, 0.4)], [add(from, back), add(to, back, 0.8)]]);
const faceOf = (look: Look, over?: (kit: Kit) => void): Monster['face'] => (kit, hurt) => { buildHead(kit, look, hurt); over?.(kit); };
/** The upper half of somebody: the rest is what carries it. */
const half = (m: Omit<Monster, 'leg' | 'stoop' | 'rides'>): Monster => ({ ...m, leg: 0, stoop: 0, rides: true });
const from = (p: V, size: number, turn = 0) => new THREE.Matrix4().makeTranslation(...p).multiply(new THREE.Matrix4().makeRotationZ(turn)).multiply(new THREE.Matrix4().makeScale(size, size, size));

// ---------- scales ----------

const RUST: Rgb = [182, 92, 60];
const kobold: Monster = {
  made: 'scale',
  skin: RUST, leg: 24, trunk: 25, arm: 12, limb: 4.2, shoulders: 10, waist: 8.4, stoop: 0.24, head: 1.12, weapon: 'dagger', feet: 'claws',
  face: reptile(RUST, [226, 180, 128], 18, (kit) => { for (const s of BOTH) { kit.next().as('hide', () => kit.spike(HORN, [-3, 7, s * 5], [-14, 18, s * 8], 2.8)); kit.next().spike(shade(RUST, 0.8), [-4, 0, s * 9], [-13, 3, s * 17], 3.6, 0.5); } }),
  dress(b) { loincloth(b, shade(b.accent, 0.7), 8.8, 13); strap(b, 10, 1.6); tail(b, shade(RUST, 0.92), 4.6); for (let n = 0; n < 5; n++) b.kit.next().ball([226, 180, 128], b.on([6.6, b.trunk * (0.2 + n * 0.15), 0]), [2.4, 2.2, 5.6]); },
};
const MARSH: Rgb = [84, 138, 96];
const lizardfolk: Monster = {
  made: 'scale',
  skin: MARSH, leg: 32, trunk: 32, arm: 15, limb: 6, shoulders: 16.5, waist: 11, stoop: 0.18, head: 0.98, weapon: 'spear', feet: 'claws',
  face: reptile(MARSH, [198, 208, 150], 24, (kit) => { for (let n = 0; n < 6; n++) kit.next().spike([206, 98, 60], [4 - n * 3.6, 8 - n * 1.6, 0], [-2 - n * 5, 21 - n * 4.4, 0], 3, 0.5); }),
  dress(b) {
    loincloth(b, [138, 102, 62], 11.6, 17); tail(b, MARSH, 8, 1.1, (p) => p.slice(1, 6).forEach((v, i) => b.kit.next().spike([206, 98, 60], add(v, [0, 4 - i * 0.4, 0]), add(v, [-5, 12 - i, 0]), 2.2)));
    for (let n = 0; n < 6; n++) b.kit.next().ball([198, 208, 150], b.on([9, b.trunk * (0.12 + n * 0.14), 0]), [3, 2.7, 7.4 + n * 0.5]);
    // Teeth of what it ate, on a string.
    for (let n = 0; n < 7; n++) { const z = (n - 3) * 3.4; b.kit.next().spike(BONE, b.on([12.6 - Math.abs(n - 3) * 0.9, b.trunk * 0.92 - (9 - z * z * 0.08), z]), b.on([13.4 - Math.abs(n - 3) * 0.9, b.trunk * 0.92 - (15 - z * z * 0.08), z]), 1.5); }
    b.kit.next().ball(shade(b.accent, 0.8), b.on([0, b.trunk * 0.95, 16]), [8, 5, 7.4]);
  },
};
const DEEP: Rgb = [52, 116, 128];
const sahuagin: Monster = {
  made: 'scale',
  skin: DEEP, leg: 33, trunk: 31, arm: 15, limb: 5.4, shoulders: 15, waist: 10, stoop: 0.28, head: 1.02, weapon: 'trident', feet: 'claws',
  face(kit, hurt, roars) {
    kit.ball(DEEP, [0, 0, 0], [12, 11, 10]); maw(kit, 9, -5, 8, roars); fangs(kit, 12, -2.4, true, [-6, -3, 0, 3, 6], 4, 1.2); fangs(kit, 12, roars ? -9 : -7, false, [-4.4, -1.5, 1.5, 4.4], 4, 1.2);
    beastEyes(kit, hurt, [6.6, 4.4, 7], 3.2, [240, 244, 250]);
    for (const s of BOTH) finOf(kit, [206, 116, 84], [-2, 6, s * 9], [-4, -7, s * 9], [-8, 4, s * 13]);
    finOf(kit, [206, 116, 84], [5, 10, 0], [-10, 7, 0], [-9, 13, 0]);
  },
  dress(b) { loincloth(b, [70, 82, 60], 10.6, 15); tail(b, DEEP, 6.4, 0.9, (p) => finOf(b.kit, [206, 116, 84], add(p[4]!, [0, 2, 0]), p[7]!, [-3, 12, 0])); finOf(b.kit, [206, 116, 84], b.on([-7, b.trunk * 0.95, 0]), b.on([-6, b.trunk * 0.2, 0]), b.pose === 'down' ? [0, -6, 0] : [-12, 2, 0]); b.kit.next().ball([190, 214, 200], b.on([5, b.trunk * 0.45, 0]), [6, 12, 8]); },
  over(b, arms) { for (const { elbow, end } of arms) finOf(b.kit, [206, 116, 84], elbow, add(elbow, add(end, elbow, -1), 0.8), [-9, 3, 0]); },
};
const HIDE: Rgb = [132, 96, 66];
const tarrasque: Monster = {
  made: 'hide',
  skin: HIDE, leg: 28, trunk: 38, arm: 17, limb: 9, shoulders: 21, waist: 20, stoop: 0.5, head: 1.02, lies: 22, claws: true, feet: 'claws', armsWide: 0.8,
  face: reptile(HIDE, [206, 176, 130], 25, (kit) => { for (const s of BOTH) { kit.next().pipe(HORN, [[-2, 6, s * 7], [4, 15, s * 13], [18, 19, s * 13]], 4, 1); kit.next().spike(HORN, [-6, 0, s * 9], [-17, 5, s * 18], 3); } fangs(kit, 20, -2, true, [-5, 5], 7, 1.8); }, [255, 120, 50]),
  dress(b) {
    tail(b, shade(HIDE, 0.94), 14, 1.05, (p) => p.slice(1, 7).forEach((v, i) => b.kit.next().spike(HORN, add(v, [0, 7 - i, 0]), add(v, [-6, 19 - i * 1.6, 0]), 3)));
    b.kit.next().ball([206, 176, 130], b.on([7, b.trunk * 0.4, 0]), [15, 18, 15]);
    // The shell that no blade goes through.
    b.kit.next().ball([92, 70, 56], b.on([-9, b.trunk * 0.6, 0]), [16, 24, 21]);
    for (const [y, z] of [[1.05, 0], [0.86, 11], [0.86, -11], [0.6, 0], [0.42, 12], [0.42, -12], [0.18, 0]] as const) b.kit.next().spike(HORN, b.on([-19, b.trunk * y, z]), b.on([b.pose === 'down' ? -25 : -37, b.trunk * (y + 0.16), z * 1.3]), 4.4);
  },
};

// ---------- stone, bronze and fire ----------

const STONE: Rgb = [134, 138, 148];
const gargoyle: Monster = {
  made: 'stone',
  skin: STONE, leg: 30, trunk: 31, arm: 15.5, limb: 6, shoulders: 16, waist: 11, stoop: 0.34, head: 0.98, claws: true, feet: 'claws',
  face(kit, hurt, roars) {
    kit.ball(STONE, [0, 0, 0], [11, 11, 10.4]); kit.ball(STONE, [5, -6, 0], [9, 6.4, 8.4]); maw(kit, 11.4, -7, 5.4, roars); fangs(kit, 13.6, roars ? -9.6 : -8, false, [-4, 4], 5, 1.5);
    for (const s of BOTH) { kit.next().pipe(shade(STONE, 0.72), [[0, 8, s * 6], [-3, 17, s * 11], [4, 24, s * 13]], 3.4, 1); kit.next().spike(STONE, [-2, 2, s * 9], [-10, 9, s * 20], 4, 0.5); kit.next().box(shade(STONE, 0.6), [9.4, 5.4, s * 4.6], [3, 2, 5], [0, 0, -0.2]); }
    kit.as('eye', () => eyesOf(kit, hurt, 9.6, 2, 4.4, [255, 176, 70], [80, 30, 20], shade(STONE, 0.55)));
  },
  dress(b) {
    const down = b.pose === 'down'; const up = down ? 0 : at(BEAT, b.pose === 'shoot' ? 'strike' : b.pose, 0.45) * 0.6 + 0.4;
    b.kit.as('stone', () => skinWings(b.kit, shade(STONE, 0.8), shade(STONE, 0.6), b.on([-8, b.trunk * 0.86, 6]), 44, 28, up, down ? 0 : 14, 2.6));
    // Cracks, and what grows in them.
    for (const [y, z] of [[0.75, 6], [0.5, -5], [0.3, 4]] as const) b.kit.next().rod(shade(STONE, 0.55), [b.on([11, b.trunk * y, z]), b.on([11.4, b.trunk * (y - 0.08), z - 3]), b.on([10.6, b.trunk * (y - 0.16), z - 1])], 0.8);
    b.kit.as('leaf', () => b.kit.next().ball([104, 128, 82], b.on([2, b.trunk, 13]), [6, 3, 5])); loincloth(b, shade(STONE, 0.74), 11.6, 13, shade(STONE, 0.55));
  },
};
const ROCK: Rgb = [128, 104, 80];
const rock = (kit: Kit, c: Rgb, p: V, r: number, turn = 0.4) => kit.as('stone', () => kit.next().box(c, p, [r * 1.5, r * 1.3, r * 1.6], [turn, turn * 1.7, turn * 0.6]));
const earthElemental: Monster = {
  made: 'stone',
  skin: ROCK, leg: 24, trunk: 38, arm: 20, limb: 9.6, shoulders: 24, waist: 18, stoop: 0.24, head: 0.8, lies: 22, feet: 'plates', fists: shade(ROCK, 0.8), legs: shade(ROCK, 0.86),
  face(kit, hurt, roars) {
    rock(kit, ROCK, [0, -2, 0], 14, 0.12); rock(kit, shade(ROCK, 0.8), [-3, 8, 2], 9, 0.5); maw(kit, 10.6, -9, 6, roars);
    lit(kit, () => { for (const s of BOTH) if (hurt) kit.next().box(DARK, [11.4, 0, s * 5], [1.4, 1.4, 4.6]); else kit.next().ball([255, 190, 80], [10.8, 0, s * 5], 2.6); });
  },
  dress(b) {
    for (const [x, y, z, r, k] of [[8, 0.8, 9, 13, 1.12], [8, 0.7, -10, 14, 0.9], [9, 0.36, 2, 14, 1.04], [-9, 0.8, 8, 15, 0.84], [-10, 0.5, -7, 15, 0.94], [0, 1.02, 21, 13, 1.1], [0, 1, -21, 14, 0.86], [2, 0.1, 9, 11, 0.8], [2, 0.12, -10, 11, 0.96]] as const) rock(b.kit, shade(ROCK, k), b.on([b.pose === 'down' ? Math.max(x, -4) : x, b.trunk * y, z]), r, y + z);
    b.kit.as('leaf', () => { for (const [x, z] of [[4, 20], [-3, -19], [-8, 0]] as const) b.kit.next().ball([98, 138, 70], b.on([x * 0.6, b.trunk * 1.18, z]), [8, 3.4, 7]); });
  },
  over({ kit }, arms) { for (const { elbow, end } of arms) { rock(kit, shade(ROCK, 0.9), elbow, 10, 0.7); rock(kit, shade(ROCK, 0.76), end, 14, 0.3); } },
};
const EMBER: Rgb = [58, 40, 42];
const magmin: Monster = {
  made: 'stone',
  skin: EMBER, leg: 23, trunk: 27, arm: 14, limb: 5, shoulders: 13, waist: 12, stoop: 0.16, head: 1.2, claws: true, feet: 'claws', fists: [255, 146, 50],
  face(kit, hurt, roars) {
    kit.ball(EMBER, [0, 0, 0], [11.4, 10.6, 11]);
    lit(kit, () => { fire(kit, [-2, 8, 0], 8, 17); kit.next().ball([255, 200, 80], [9.4, -5, 0], [3, roars ? 3.8 : 1.4, 6]); for (const s of BOTH) if (hurt) kit.next().box([255, 146, 50], [10, 2, s * 4.6], [2, 1.2, 4.4]); else kit.next().ball([255, 240, 150], [9, 2, s * 4.6], 2.8); });
  },
  dress(b) { lit(b.kit, () => { for (const [y1, z1, y2, z2] of [[0.9, 5, 0.6, -2], [0.6, -2, 0.4, 5], [0.6, -2, 0.3, -7], [0.8, -8, 0.6, -2]] as const) for (const x of [10.4, -10]) b.kit.next().rod([255, 146, 50], [b.on([x, b.trunk * y1, z1]), b.on([x * 1.06, b.trunk * (y1 + y2) / 2, (z1 + z2) / 2 + 1]), b.on([x, b.trunk * y2, z2])], 1.3); }); },
};
const BRONZE: Rgb = [176, 112, 62];
const azer: Monster = {
  made: 'skin',
  skin: BRONZE, leg: 22, trunk: 29, arm: 14, limb: 6.4, shoulders: 18, waist: 14, stoop: 0.04, head: 1.16, weapon: 'warhammer', feet: 'boots', boots: [72, 62, 64], legs: [72, 62, 64],
  face(kit, hurt, roars) {
    kit.ball(BRONZE, [0, 0, 0], [10.8, 11.4, 10.8]); kit.next().ball(shade(BRONZE, 1.16), [11, -1, 0], [3.6, 3.4, 3.6]); kit.as('eye', () => eyesOf(kit, hurt, 9.6, 2.6, 4.4, [255, 240, 170], [120, 40, 20], shade(BRONZE, 0.5)));
    // Hair and beard are flames, and neither burns.
    lit(kit, () => { fire(kit, [-3, 7, 0], 9, 20); round(9, (_a, b, k) => { if (Math.abs(b) < 0.95) kit.next().spike(k % 2 ? [255, 146, 50] : [255, 220, 110], [8, -6, b * 7], [9 + (roars ? 5 : 0), -23 + Math.abs(b) * 8, b * 9], 3.8); }); });
  },
  dress(b) { vest(b, [104, 84, 80], 15, 18, 0, 0.72); belted(b, 16); for (const s of BOTH) b.kit.next().ball(shade(BRONZE, 1.2), b.on([0, b.trunk * 0.96, s * 18]), [8, 5.6, 7]); loincloth(b, b.accent, 14, 12); },
};
const RED: Rgb = [186, 62, 44];
const horned: Monster['face'] = (kit, hurt, roars) => {
  kit.ball(RED, [0, 0, 0], [10.6, 12, 10]); kit.ball(RED, [3.4, -7, 0], [8, 6, 7.6]); maw(kit, 10.4, -7, 5, roars); fangs(kit, 12, -8, false, [-3.8, 3.8], 4.4, 1.3); kit.as('eye', () => eyesOf(kit, hurt, 9.4, 2.4, 4.2, [255, 226, 110], [40, 20, 20], shade(RED, 0.5)));
  kit.as('hide', () => { for (const s of BOTH) kit.next().pipe([64, 44, 46], [[2, 9, s * 6], [3, 18, s * 12], [11, 25, s * 11]], 3.4, 1); });
  lit(kit, () => { fire(kit, [-5, 7, 0], 7, 17); kit.next().spike([255, 146, 50], [7, -11, 0], [9, -23, 0], 3.6); });
};
const efreeti: Monster = {
  made: 'skin',
  skin: RED, leg: 34, trunk: 33, arm: 15.5, limb: 6.4, shoulders: 19, waist: 11.4, stoop: 0.06, head: 0.94, weapon: 'scimitar', feet: 'claws', legs: [84, 44, 60],
  face: horned,
  dress(b) { loincloth(b, b.accent, 12, 24, GOLD); for (const s of BOTH) b.kit.next().ball(GOLD, b.on([0, b.trunk * 0.98, s * 17]), [7, 4.4, 6]); b.kit.next().ball(GOLD, b.on([13, b.trunk * 0.72, 0]), [2, 4.4, 4.4]); strap(b, 17.4, 2.2, GOLD); if (b.pose !== 'down') lit(b.kit, () => { for (const s of BOTH) fire(b.kit, b.on([-6, b.trunk * 0.96, s * 12]), 6, 17, 0.7); }); },
  over({ kit }, arms) { for (const { elbow, end } of arms) kit.next().limb(GOLD, add(elbow, add(end, elbow, -1), 0.45), add(elbow, add(end, elbow, -1), 0.8), 6.6, 6.6); },
};
const WOOD: Rgb = [128, 92, 58];
const shieldGuardian: Monster = {
  skin: [116, 122, 130], leg: 29, trunk: 36, arm: 17, limb: 8, shoulders: 22, waist: 15, stoop: 0, head: 0.8, lies: 20, feet: 'plates', arms: WOOD, legs: WOOD, fists: [92, 96, 104],
  face(kit, hurt) {
    kit.limb([116, 122, 130], [0, -9, 0], [0, 9, 0], 11, 10); kit.next().ball(shade(STEEL, 0.8), [0, 10, 0], [10.4, 6, 10.4]); kit.next().box(DARK, [9.8, 1, 0], [4, 5, 15]);
    lit(kit, () => { if (!hurt) for (const s of BOTH) kit.next().ball([120, 226, 255], [11.6, 1, s * 4], 2.2); });
  },
  dress(b) {
    vest(b, shade(STEEL, 0.7), 16, 21.6, 0.42, 0.92); b.kit.next().as('wood', () => b.kit.limb(WOOD, b.on([0, b.trunk * 0.1, 0]), b.on([0, b.trunk * 0.44, 0]), 14.6, 15.4, 0.84)); belted(b, 16.4);
    for (const s of BOTH) { b.kit.next().ball(shade(STEEL, 0.86), b.on([0, b.trunk * 0.95, s * 22]), [11, 9, 10]); for (const x of [-6, 6]) b.kit.next().ball(GOLD, b.on([x, b.trunk * 1.14, s * 22]), 1.7); }
    // The sign of whoever wears its amulet.
    lit(b.kit, () => { b.kit.next().ball([120, 226, 255], b.on([18, b.trunk * 0.68, 0]), [2, 5, 5]); }); b.kit.next().ball(b.accent, b.on([17, b.trunk * 0.68, 0]), [2, 7.6, 7.6]);
  },
  over({ kit }, arms) { const { elbow, end } = arms.at(-1)!; const m = add(elbow, add(end, elbow, -1), 0.6); kit.next().plate(shade(STEEL, 0.92), [[-19, 12], [0, 17], [19, 12], [15, -12], [0, -24], [-15, -12]], add(m, [3, 0, -9]), [0, 1, 0], [1, 0, 0], 3); kit.next().ball(GOLD, add(m, [3, 0, -11]), [5, 5, 3]); },
};
const CLAY: Rgb = [178, 176, 188];
const faceTaker: Monster = {
  made: 'cloth',
  skin: CLAY, leg: 36, trunk: 29, arm: 17.5, limb: 4, shoulders: 12, waist: 8, stoop: 0.12, head: 1.08, feet: 'claws',
  // No nose, no hair, no mouth to speak of: it has not chosen yet.
  face(kit, hurt, roars) { kit.ball(CLAY, [0, 1, 0], [10.6, 13, 10]); if (roars) maw(kit, 8.6, -7, 3, true); else kit.kept(() => kit.next().box(shade(CLAY, 0.5), [9.4, -7, 0], [1.4, 0.9, 5])); for (const s of BOTH) kit.kept(() => { if (hurt) return kit.next().box(DARK, [9, 2, s * 4.6], [1.6, 1.2, 5]); kit.next().ball([246, 248, 250], [7.6, 2, s * 4.8], [3.6, 3.4, 3.8]); kit.ball([120, 126, 140], [10.8, 2, s * 5], 1); }); },
  dress(b) { loincloth(b, shade(b.accent, 0.62), 8.4, 20, [60, 54, 62]); for (let n = 0; n < 3; n++) b.kit.next().rod(shade(CLAY, 0.82), [-1, 0, 1].map((z) => b.on([8.4 - Math.abs(z) * 2.4, b.trunk * (0.74 - n * 0.13), z * 7])), 0.7); },
};

// ---------- of the woods ----------

const FUR: Rgb = [116, 76, 48];
const satyr: Monster = {
  made: 'skin',
  skin: [208, 150, 110], leg: 34, trunk: 28, arm: 13.4, limb: 4.8, shoulders: 13.4, waist: 9, stoop: 0.05, head: 1, weapon: 'shortsword', feet: 'hooves', legs: FUR,
  face: faceOf(calm('#d0966e', { hair: 'short', hairColor: '#5a3420', beard: 'short' }), (kit) => { for (const s of BOTH) { kit.next().as('hide', () => kit.pipe([92, 74, 58], [[1, 9, s * 6], [-3, 17, s * 9], [-11, 19, s * 12], [-14, 12, s * 14]], 3.2, 1)); kit.next().spike([208, 150, 110], [-2, 1, s * 9], [-8, 5, s * 18], 3, 0.5); } }),
  dress(b) {
    b.kit.as('fur', () => {
      for (const s of BOTH) b.kit.next().ball(FUR, add(b.hips, [1, -4, s * 5]), [8.6, 10, 6.4]); b.kit.next().limb(FUR, b.on([0, -1, 0]), b.on([0, 5, 0]), 9.6, 9.4, 0.84); if (b.pose !== 'down') b.kit.next().spike(FUR, add(b.hips, [-6, 2, 0]), add(b.hips, [-17, 7, 0]), 4);
      // Shaggy locks over the hips.
      if (b.pose !== 'down') for (let n = 0; n < 12; n++) { const t = (n / 12) * Math.PI * 2; const root = add(b.hips, [Math.cos(t) * 8.6, 0, Math.sin(t) * 10.4]); lock(b.kit.next(), shade(FUR, n % 2 ? 1.14 : 0.94), root, add(root, [Math.cos(t) * 2.4, -6, Math.sin(t) * 2.4]), add(root, [Math.cos(t) * 1.4, -13 - (n % 3) * 2, Math.sin(t) * 1.4]), 3.6); }
    });
    strap(b, 13.6, 1.6); for (let n = 0; n < 5; n++) b.kit.next().rod([206, 170, 98], [b.on([9, 4, 8 - n * 2.4]), b.on([9, 14 - n * 1.6, 8 - n * 2.4])], 1.3); },
};
/** Somebody like us, but for what grows on them. */
const person = (look: Partial<Look> & { skin: string }, weapon: Weapon, over: (kit: Kit, stance: Stance, head: number) => void): Build => (kit, stance, accent, struck, held) => {
  buildPerson(kit, { look: { ...calm(look.skin), ...look, ...held }, accent, weapon: struck ?? weapon, shield: false, cape: false }, stance);
  if (stance !== 'down') over(kit, stance, at({ kneel: 66, strike: 74, dodge: 76 }, stance, 80));
};
const dryad = person({ build: 'slim', hair: 'long', hairColor: '#4f7f34', outfit: 'robe', cloth: '#6a5230', skin: '#a7b978' }, 'club', (kit, stance, y) => {
  const x = at({ strike: 9, hurt: -8, dodge: -9, windup: -5 }, stance);
  for (const s of BOTH) { kit.as('wood', () => { kit.next().pipe([98, 70, 44], [[x - 2, y + 7, s * 7], [x - 6, y + 19, s * 13], [x - 2, y + 30, s * 17]], 2, 0.9); kit.next().rod([98, 70, 44], [[x - 5, y + 16, s * 12], [x - 13, y + 24, s * 14]], 1); }); kit.as('leaf', () => { for (const p of [[x - 2, y + 31, s * 17], [x - 14, y + 25, s * 14], [x - 5, y + 21, s * 18]] as V[]) kit.next().ball(LEAF, p, [4, 2.4, 4.4]); }); }
  round(9, (a, b, k) => { const turn = at({ step1: 0.4, step2: 0.8, windup: 1.4, cast: 2.2, strike: 1.8 }, stance); const [c, s] = [Math.cos(turn), Math.sin(turn)]; kit.as('leaf', () => kit.next().ball(k % 3 ? LEAF : [226, 130, 160], [(a * c - b * s) * 22, 12 + ((k * 7) % 11) * 3.4, (a * s + b * c) * 22], [3, 1.4, 2.4])); });
});
const sprite = person({ build: 'small', hair: 'short', hairColor: '#e8c860', outfit: 'leather', cloth: '#5c8a4a', skin: '#e8c4a0' }, 'shortsword', (kit, stance) => {
  // Four wings like a dragonfly's.
  const up = at(BEAT, stance); const y = at({ kneel: 40 }, stance, 52);
  kit.as('slime', () => { for (const s of BOTH) for (const [k, long] of [[1, 44], [-0.5, 32]] as const) { const end: V = [-22, y + k * 14 + up * 16, s * long]; kit.next().sheet(k > 0 ? [186, 226, 240] : [214, 196, 240], [[[-6, y, s * 3], [-7, y - 3, s * 3]], [[-13, y + k * 14 + up * 7 + 9, s * long * 0.5], [-13, y + k * 14 + up * 7 - 10, s * long * 0.5]], [add(end, [0, 5, 0]), add(end, [0, -5, 0])]]); kit.next().rod([120, 168, 186], [[-6, y, s * 3], end], 0.8); } });
});

// ---------- half of them is somebody else ----------

/** On the front of a beast, where its neck would be. */
const onBeast = (shape: BeastShape, rider: Monster, neck: [number, number], size: number): Build => (kit, stance, accent, weapon, held) =>
  // What the hands do, the hooves need not do too. Whoever falls from so high lets go of the weapon.
  buildBeast(kit, { ...shape, neck, thick: 11, hangs: 0, head(k) { k.as('skin', () => k.within(from([-3, -6, 0], size), () => buildMonster(k, rider, stance, accent, stance === 'down' ? 'none' : weapon, held))); } }, stance === 'cast' || stance === 'use' ? 'idle' : stance);
const TAN: Rgb = [206, 146, 104];
const centaur = onBeast({ ...coated(BEAST_SHAPES.horse), fur: [128, 82, 54], back: 66, rump: 16, chest: 17,
  // The strong back of a horse, so that it stays mostly horse to who paints it.
  coat(kit, f, top, thick) { kit.next(); loft(kit, f, [0, 0.25, 0.5, 0.75, 1].map((q) => [add(top(q), [0, -thick(q) * 0.5, 0]), thick(q) * 0.52, thick(q) * 0.74])); } }, half({
  skin: TAN, trunk: 32, arm: 14.6, limb: 5.4, shoulders: 15.6, waist: 11, head: 0.98, weapon: 'pike',
  face: faceOf(calm('#ce9268', { hair: 'long', hairColor: '#3a261c', beard: 'short' })), dress(b) { strap(b, 15.8, 2.2); b.kit.next().limb(b.accent, b.on([0, 0, 0]), b.on([0, 5, 0]), 11.8, 11.6, 0.82); b.kit.next().ball([116, 78, 50], b.on([0, b.trunk * 0.97, 15]), [8, 5.6, 7]); },
}), [9, 19], 0.8);

const lamia = onBeast({ ...coated(BEAST_SHAPES.lion), back: 56, tail: cord(2, 24, undefined, [112, 66, 36]), coat() { /* No mane where she begins. */ } }, half({
  skin: [214, 164, 120], trunk: 31, arm: 14, limb: 4.4, shoulders: 12.4, waist: 9, head: 1, weapon: 'dagger',
  face: faceOf(calm('#d6a478', { hair: 'long', hairColor: '#2c1a1e' }), (kit) => { kit.next().rod(GOLD, [[6, 7.4, -9], [11, 8, 0], [6, 7.4, 9]], 1.6); kit.next().ball([90, 200, 180], [11.6, 8.4, 0], 2); }),
  dress(b) { vest(b, b.accent, 9.4, 12.6, 0.44, 0.84); b.kit.next().limb(GOLD, b.on([0, b.trunk * 0.98, 0]), b.on([0, b.trunk * 1.04, 0]), 8.4, 6.8, 0.8); belted(b, 10); },
}), [9, 17], 0.86);
const NIGHT: Rgb = [86, 78, 112];
const drow = half({
  skin: NIGHT, trunk: 31, arm: 14.4, limb: 4.6, shoulders: 13.4, waist: 9.4, head: 1, weapon: 'longbow',
  face: faceOf(calm('#564e70', { hair: 'long', hairColor: '#e6e6ee' }), (kit) => { for (const s of BOTH) kit.next().spike(NIGHT, [-1, 1, s * 9], [-8, 6, s * 20], 3, 0.5); lit(kit, () => { for (const s of BOTH) kit.next().ball([255, 80, 90], [10.8, 0.6, s * 4.1], 1.6); }); }),
  dress(b) { vest(b, [52, 46, 62], 9.8, 13.4); strap(b, 13.8, 1.8, shade(b.accent, 0.9)); for (const s of BOTH) b.kit.next().ball(shade(STEEL, 0.6), b.on([0, b.trunk * 0.96, s * 13.4]), [7, 5, 6]); },
});
const drider: Build = (kit, stance, accent, weapon, held) => {
  const down = stance === 'down';
  kit.as('hide', () => spiderOf([66, 58, 78], [150, 60, 160])(kit, stance, accent));
  // Fallen, it is on its face before the legs that are drawn in.
  const [x, y] = [at({ windup: -9, strike: 12, hurt: -7, dodge: -10 }, stance), at({ step1: 33, step2: 31, windup: 38, strike: 30, cast: 38, hurt: 24, dodge: 26, kneel: 18, use: 28 }, stance, 32)];
  kit.within(down ? from([20, 11, 0], 0.84, -Math.PI / 2 + 0.05) : from([x + 11, y + 5, 0], 0.84), () => buildMonster(kit, drow, stance, accent, weapon, held));
};
/** On something without legs, `high` over the ground; whoever lies has it before their feet. */
const onTail = (m: Monster, size: number, high: number, below: (kit: Kit, stance: Stance, hip: V, accent: Rgb) => void): Build => (kit, stance, accent, weapon, held) => {
  const down = stance === 'down';
  const hip: V = [at({ windup: -6, strike: 9, hurt: -7, dodge: -10 }, stance), down ? 11 : high + at({ step1: 1.5, step2: -1.5, windup: 3, hurt: -4, dodge: -7, kneel: -13 }, stance), 0];
  below(kit, stance, hip, accent);
  kit.within(from(hip, size, down ? Math.PI / 2 - 0.05 : 0), () => buildMonster(kit, m, stance, accent, weapon, held));
};
/** A fish from the hips down, the end of it raised. */
const fishTail = (c: Rgb, fin: Rgb, r: number, ridge = false) => (kit: Kit, stance: Stance, [x, y]: V) => {
  const sway = at({ step1: 11, step2: -11, strike: -6, cast: 5 }, stance);
  const points = stance === 'down' ? bend(10, [x, y, 0], [x + 24, 11, 9], [x + 44, 8, -9], [x + 64, 6, 5]) : bend(11, [x, y, 0], [x + 9, y * 0.2, 0], [x - 14, -5, sway * 0.4], [x - 44, 13, sway]);
  kit.as('scale', () => swell(kit.next(), c, points, (q) => r * (1 - q * 0.7)));
  points.slice(1, -1).forEach((p, i) => { for (const s of BOTH) kit.as('scale', () => kit.next().ball(shade(c, i % 2 ? 1.24 : 0.82), add(p, [i > 4 ? 0 : r * 0.4, i > 4 ? r * 0.4 : 0, s * r * (0.72 - i * 0.05)]), r * 0.36)); if (ridge && i % 2) kit.next().spike(fin, p, add(p, [-13, 7, 0]), 3.4); });
  const end = points.at(-1)!;
  for (const s of BOTH) kit.next().sheet(fin, stance === 'down' ? [[end, end], [add(end, [9, 1, s * 4]), add(end, [6, 1, s * 13])], [add(end, [19, 0, s * 7]), add(end, [14, 0, s * 22])]] : [[end, end], [add(end, [-9, 10, s * 3]), add(end, [-4, 9, s * 13])], [add(end, [-17, 21, s * 5]), add(end, [-10, 19, s * 23])]]);
};
const merfolk = onTail(half({
  skin: [214, 168, 134], trunk: 30, arm: 13.6, limb: 4.6, shoulders: 13, waist: 9, head: 1, weapon: 'trident',
  face: faceOf(calm('#d6a886', { hair: 'long', hairColor: '#2f8a86' }), (kit) => { for (const s of BOTH) finOf(kit, [110, 206, 190], [-1, 4, s * 9], [-1, -4, s * 9], [-6, 3, s * 9]); round(5, (_a, b, k) => kit.next().spike([250, 226, 190], [6, 9, b * 7], [5, 16 + (k === 0 ? 5 : 0), b * 9], 2)); }),
  dress(b) { for (const s of BOTH) b.kit.next().ball(b.accent, b.on([8.4, b.trunk * 0.72, s * 5]), [3.6, 5, 5]); b.kit.next().limb([84, 176, 164], b.on([0, -2, 0]), b.on([0, 5, 0]), 10, 9.4, 0.84); },
}), 1, 38, fishTail([64, 152, 146], [126, 214, 196], 10));
const BRINE: Rgb = [96, 132, 104];
const merrow = onTail(half({
  made: 'hide',
  skin: BRINE, trunk: 34, arm: 16.4, limb: 7, shoulders: 19, waist: 14, head: 0.94, weapon: 'harpoon', claws: true,
  face(kit, hurt, roars) { kit.ball(BRINE, [0, 0, 0], [11.4, 11, 11]); kit.ball(BRINE, [4, -7, 0], [10, 7.4, 10]); maw(kit, 12, -7, 7.4, roars); fangs(kit, 14.6, -8, false, [-6, -2, 3, 6], 6.4, 1.6); fangs(kit, 14, -4, true, [-4, 1, 5], 4); kit.as('eye', () => eyesOf(kit, hurt, 9.6, 3, 4.6, [250, 236, 110], [30, 34, 30], shade(BRINE, 0.5))); for (let n = 0; n < 7; n++) kit.next().pipe([54, 78, 52], [[-3, 9, (n - 3) * 2.6], [-12, 4, (n - 3) * 4], [-15, -14 - (n % 3) * 4, (n - 3) * 4.6]], 2.4, 1); },
  dress(b) { b.kit.next().ball(shade(BRINE, 1.24), b.on([7, b.trunk * 0.4, 0]), [9, 14, 11]); strap(b, 19, 2.2, [70, 84, 58]); for (const [y, z] of [[1, 17], [0.9, -18], [0.6, 14]] as const) b.kit.next().ball([214, 206, 188], b.on([3, b.trunk * y, z]), [4, 3, 4]); b.kit.next().limb([70, 84, 58], b.on([0, -2, 0]), b.on([0, 4, 0]), 15, 14.4, 0.86); },
}), 0.92, 40, fishTail([62, 98, 88], [158, 96, 72], 14, true));
const COAL: Rgb = [214, 84, 44];
const salamander = onTail(half({
  made: 'scale',
  skin: COAL, trunk: 31, arm: 14.6, limb: 5.6, shoulders: 15.6, waist: 11, head: 0.98, weapon: 'spear',
  face: reptile(COAL, [250, 178, 92], 15, (kit) => { for (const s of BOTH) kit.next().spike([84, 40, 40], [-1, 7, s * 6], [-11, 19, s * 9], 3); lit(kit, () => fire(kit, [-6, 5, 0], 8, 18)); }),
  dress(b) { for (let n = 0; n < 5; n++) b.kit.next().ball([250, 178, 92], b.on([8.4, b.trunk * (0.12 + n * 0.16), 0]), [3, 3, 7]); for (const s of BOTH) b.kit.next().ball([84, 74, 78], b.on([0, b.trunk * 0.95, s * 15.4]), [8, 5.4, 7]); belted(b, 12.4); },
}), 0.98, 37, (kit, stance, [x, y]) => {
  const sway = at({ step1: 9, step2: -9, strike: -7, cast: 6 }, stance);
  const points = stance === 'down' ? bend(13, [x, y, 0], [x + 30, 9, 24], [x + 40, 7, -30], [x + 70, 5, 8]) : bend(14, [x, y, 0], [x + 24, -12, 0], [x - 16, 3, 40 + sway], [x - 62, 6, -14 - sway]);
  kit.as('scale', () => swell(kit.next(), COAL, points, (q) => 11.4 * (1 - q * 0.74))); points.slice(1).forEach((p, i) => { if (i % 2) kit.next().ball([84, 40, 40], add(p, [0, 5 - i * 0.22, 0]), [6 - i * 0.24, 4, 7 - i * 0.26]); });
  if (stance !== 'down') lit(kit, () => { for (const i of [6, 9, 12]) fire(kit, add(points[i]!, [0, 3, 0]), 5 - i * 0.2, 12); });
});
const SKY: Rgb = [92, 142, 196];
const djinni = onTail(half({
  made: 'skin',
  skin: SKY, trunk: 33, arm: 15.6, limb: 6.2, shoulders: 18, waist: 10.4, head: 0.96, weapon: 'scimitar',
  face: faceOf(calm('#5c8ec4', { beard: 'short', hairColor: '#1c2236' }), (kit) => { kit.next().ball([28, 34, 54], [-4, 12, 0], [5, 4, 5]); kit.next().pipe([28, 34, 54], [[-4, 14, 0], [-10, 21, 0], [-19, 12, 0]], 3, 1); kit.next().limb(GOLD, [-3.6, 11, 0], [-4, 14, 0], 4.4, 4); for (const s of BOTH) { kit.next().spike(SKY, [-1, 0, s * 9], [-6, 6, s * 18], 3, 0.5); kit.next().ball(GOLD, [0, -5, s * 11], 1.8); } }),
  dress(b) { for (const s of BOTH) b.kit.next().limb(b.accent, b.on([0, b.trunk * 0.4, s * 9]), b.on([0, b.trunk * 0.92, s * 13]), 7, 8, 0.9); b.kit.next().limb(GOLD, b.on([0, -2, 0]), b.on([0, 5, 0]), 11.6, 11.4, 0.84); },
  over({ kit }, arms) { for (const { elbow, end } of arms) kit.next().limb(GOLD, add(elbow, add(end, elbow, -1), 0.5), add(elbow, add(end, elbow, -1), 0.85), 6.2, 6); },
}), 0.98, 42, (kit, stance, hip) => {
  if (stance === 'down') { swell(kit.next(), shade(SKY, 1.3), bend(9, hip, [hip[0] + 24, 9, 10], [hip[0] + 40, 6, -8], [hip[0] + 60, 4, 4]), (q) => 11 * (1 - q * 0.8)); return; }
  kit.within(new THREE.Matrix4().makeTranslation(hip[0] * 0.6, 0, 0), () => whirl(kit, shade(SKY, 1.25), [226, 238, 250], stance, hip[1] + 3, 17));
});

export const OLD_FOLK = {
  kobold: upright(kobold), lizardfolk: upright(lizardfolk), sahuagin: upright(sahuagin), tarrasque: upright(tarrasque), gargoyle: upright(gargoyle), 'earth-elemental': upright(earthElemental), magmin: upright(magmin), azer: upright(azer),
  efreeti: upright(efreeti), 'shield-guardian': upright(shieldGuardian), 'face-taker': upright(faceTaker), satyr: upright(satyr), dryad, sprite, centaur: scaled(0.85, centaur), lamia: scaled(0.93, lamia), drider, merfolk: scaled(0.97, merfolk), merrow, salamander, djinni,
} satisfies Record<string, Build>;
export type OldFolkName = keyof typeof OLD_FOLK;
