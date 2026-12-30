/**
 * The monsters of the D&D rules (SRD) that had no body of their own and stood as a person. A body goes into `SRD_MORE` under
 * its creature name; who it is, by the name on the map, into `SRD_KINDS`. Nothing outside this file has to change.
 */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { DARK, shade, type Weapon } from '../people.js';
import { beastEyes, buildBeast, cord, dog, type BeastShape } from './beast.js';
import { BOTH, eyesOf } from './head.js';
import { add, bend, between, joint, type Kit, type V } from './kit.js';
import { buildMonster, fangs, gown, loincloth, type Monster } from './monster.js';
import { at, type Stance } from './person.js';
import { BEAT, roars, shut } from './wild.js';
import { HORN, TOOTH, MOUTH, IRON, GOLD, EMBER, FLAME, moved, tipped, sized, lunge, horns, wings, feathers, birdWings, tail, barb, flames, fiendHead, manlike, made, mouth, vest, sash, type Worn, type SrdBuild } from './srdKit.js';

export type { SrdBuild } from './srdKit.js';

// ---------- giants ----------

interface Giant {
  skin: Rgb; hair: Rgb | null; beard?: number; cloth: Rgb; weapon: Weapon;
  broad?: number; stoop?: number; head?: number; eye?: Rgb;
  crown?(kit: Kit): void; dress(b: Worn): void;
}
const giantHead = (g: Giant) => (kit: Kit, hurt: boolean, open: boolean) => {
  kit.ball(g.skin, [0, 0, 0], [11, 11.6, 11]);
  kit.ball(g.skin, [3.6, -6.4, 0], [8.4, 6, 9]);
  kit.next().ball(shade(g.skin, 1.1), [11.4, -1.6, 0], [3.4, 3.2, 3.2]);
  for (const s of BOTH) kit.next().ball(g.skin, [-1, -0.5, s * 11], [2.4, 3.6, 1.8]);
  eyesOf(kit, hurt, 9.8, 2.2, 4.3, g.eye ?? [250, 244, 224], [40, 30, 34], g.hair ?? shade(g.skin, 0.6));
  const hair = g.hair;
  if (hair) kit.as('hair', () => {
    kit.next().ball(hair, [-2.6, 4.6, 0], [10.8, 9.4, 11.6]);
    for (const [x, z] of [[-8, 8], [-10, 0], [-8, -8]] as const) kit.spike(hair, [x * 0.7, 6, z], [x - 3, -13, z * 1.2], 4.6);
  });
  if (g.beard) kit.as('hair', () => {
    const c = hair ?? shade(g.skin, 0.6);
    kit.next().ball(c, [6, -10, 0], [7.4, 4.6, 9.6]);
    for (const z of [-6, -2, 2, 6]) kit.next().spike(c, [6.6 - Math.abs(z) * 0.4, -10, z], [9 - Math.abs(z) * 0.6, -10 - g.beard! + Math.abs(z), z * 1.1], 3.8);
    for (const s of BOTH) kit.spike(c, [11, -4.6, s], [9, -9, s * 8], 2);
  });
  // In the beard where there is one.
  mouth(kit, [[0, 0, 11, 11.6, 11], [3.6, -6.4, 8.4, 6, 9], ...(g.beard ? [[6, -10, 7.4, 4.6, 9.6] as const] : [])], -7.4, 4.2, open ? 2.4 : 0);
  g.crown?.(kit);
};
const giant = (g: Giant): SrdBuild => manlike({
  skin: g.skin, leg: 32, trunk: 37, arm: 17, limb: 7.4 * (g.broad ?? 1), shoulders: 20 * (g.broad ?? 1), waist: 13 * (g.broad ?? 1), stoop: g.stoop ?? 0.08, head: g.head ?? 0.82,
  weapon: g.weapon, feet: 'boots', boots: shade(g.cloth, 0.6), face: giantHead(g), dress: (b) => g.dress(b),
});

const HILL: Rgb = [198, 146, 104];
const hillGiant = giant({
  skin: HILL, hair: [86, 60, 40], cloth: [116, 86, 56], weapon: 'greatclub', stoop: 0.2, head: 0.74, broad: 1.08,
  dress(b) {
    b.kit.next().ball(b.kit.coarse ? HILL : shade(HILL, 1.02), b.on([5, b.trunk * 0.3, 0]), [13, 13, 14]);
    b.kit.as('fur', () => vest(b, [132, 104, 70], 0.62, 0.92));
    sash(b, 3.4, [92, 62, 40]);
    loincloth(b, [116, 86, 56], 15.4, 19, [70, 48, 30]);
    b.kit.next().ball([92, 62, 40], add(b.hips, [2, -2, 15]), [6, 7, 4]);
  },
});
const STONE_SKIN: Rgb = [150, 148, 146];
const stoneGiant = giant({
  skin: STONE_SKIN, hair: null, cloth: [94, 84, 74], weapon: 'greatclub', head: 0.76,
  dress(b) {
    loincloth(b, [94, 84, 74], 13.6, 18, [62, 52, 44]);
    sash(b, 2.6, [94, 84, 74]);
    // Grooves of his own carving.
    for (const y of [0.55, 0.72]) b.kit.next().rod(shade(STONE_SKIN, 0.55), [-1, -0.5, 0, 0.5, 1].map((z) => b.on([14.6 - z * z * 4, b.trunk * (y - Math.abs(z) * 0.14), z * 14])), 0.9);
  },
});
const FROST: Rgb = [158, 190, 214];
const frostGiant = giant({
  skin: FROST, hair: [236, 242, 248], beard: 20, cloth: [104, 78, 58], weapon: 'greataxe', eye: [190, 236, 255], broad: 1.04,
  crown(kit) {
    kit.next().limb(IRON, [-0.5, 7.4, 0], [-0.5, 11, 0], 11.8, 10.6);
    horns(kit, [[-1, 9, 10], [-2, 13, 17], [1, 21, 19]], 3);
  },
  dress(b) {
    b.kit.as('fur', () => {
      b.kit.next().ball([222, 222, 214], b.on([-3, b.trunk * 0.96, 0]), [13, 8, 23]);
      for (let n = 0; n < 9; n++) b.kit.next().spike([206, 208, 204], b.on([-12, b.trunk * 0.96, (n - 4) * 5]), b.on([-17, b.trunk * 0.72, (n - 4) * 5.6]), 4);
    });
    b.kit.next();
    b.kit.as('metal', () => vest(b, IRON, 0.1, 0.5));
    loincloth(b, [104, 78, 58], 14, 20, [60, 42, 30]);
  },
});
const ASH: Rgb = [86, 70, 68];
const BLAZE: Rgb = [236, 106, 30];
const fireGiant = giant({
  skin: ASH, hair: BLAZE, beard: 14, cloth: [58, 60, 70], weapon: 'greatsword', eye: FLAME, broad: 1.1,
  dress(b) {
    const plate: Rgb = [58, 60, 70];
    b.kit.as('metal', () => {
      vest(b, plate, 0.05, 0.93);
      for (const s of BOTH) {
        b.kit.next().ball(shade(plate, 1.35), b.on([0, b.trunk * 0.96, s * 21]), [10, 7.6, 9]);
        b.kit.spike(IRON, b.on([0, b.trunk * 1.06, s * 22]), b.on([-2, b.trunk * 1.3, s * 27]), 3);
      }
      for (const y of [0.4, 0.62]) b.kit.next().rod(IRON, [-1, 0, 1].map((z) => b.on([14.6 - z * z * 5, b.trunk * y, z * 14])), 1.3);
    });
    loincloth(b, shade(plate, 0.8), 14.6, 17, [180, 80, 40]);
  },
});
const CLOUD: Rgb = [188, 200, 226];
const cloudGiant = giant({
  skin: CLOUD, hair: [246, 244, 250], cloth: [112, 132, 196], weapon: 'morningstar', head: 0.76,
  crown(kit) { kit.next().limb(GOLD, [-1, 7.6, 0], [-1, 10.4, 0], 11.6, 11.4); kit.ball([90, 200, 230], [10.6, 9, 0], 1.8); },
  dress(b) {
    const silk: Rgb = [112, 132, 196];
    vest(b, silk, 0, 0.82);
    gown(b, silk, 14, 14);
    b.kit.next().limb(GOLD, b.on([0, 0, 0]), b.on([0, 4.6, 0]), 15.4, 15, 0.82);
    for (let n = 0; n < 9; n++) { const t = (n / 8 - 0.5) * 2.4; b.kit.next().ball(GOLD, b.on([Math.cos(t) * 14, b.trunk * (0.94 - Math.cos(t) * 0.18), Math.sin(t) * 13]), 2); }
  },
});
const STORM: Rgb = [112, 156, 168];
const stormGiant = giant({
  skin: STORM, hair: [70, 84, 112], beard: 24, cloth: [66, 60, 116], weapon: 'greatsword', eye: [200, 250, 255],
  crown(kit) {
    kit.next().limb(GOLD, [-0.5, 7.6, 0], [-0.5, 10.6, 0], 11.8, 11.6);
    for (let n = -2; n <= 2; n++) kit.spike(GOLD, [10.4 - Math.abs(n) * 1.8, 10, n * 4.4], [11 - Math.abs(n) * 2, 19 - Math.abs(n) * 2, n * 5], 1.8);
  },
  dress(b) {
    const cloak: Rgb = [66, 60, 116];
    b.kit.next().sheet(cloak, [1, 0.7, 0.35, 0].map((q) => [-1, -0.5, 0, 0.5, 1].map((z): V => add(b.on([-13 - (1 - q) * 8, b.trunk * q * 0.95, z * (18 + (1 - q) * 6)]), [0, q ? 0 : -14, 0]))));
    b.kit.as('mail', () => vest(b, [166, 176, 190], 0.05, 0.72));
    sash(b, 3, GOLD);
    loincloth(b, cloak, 14, 18, GOLD);
    b.kit.kept(() => b.kit.as('glow', () => b.kit.next().rod([220, 250, 255], [[15.4, 0.7, -3], [16.4, 0.55, 2], [16.4, 0.5, -2], [15.4, 0.3, 3]].map(([x, y, z]) => b.on([x!, b.trunk * y!, z!])), 1.1)));
  },
});
const ETTIN: Rgb = [176, 138, 104];
const ettinHead = giantHead({ skin: ETTIN, hair: [60, 46, 36], cloth: ETTIN, weapon: 'none', dress: () => {} });
const ettin = manlike({
  skin: ETTIN, leg: 31, trunk: 36, arm: 18, limb: 7.4, shoulders: 22, waist: 13, stoop: 0.18, head: 0.68, weapon: 'morningstar',
  // Two heads on one neck: they do not look the same way.
  face(kit, hurt, open) {
    for (const s of BOTH) kit.within(moved(s > 0 ? 3 : -1, s > 0 ? 0 : 2.4, s * 12).multiply(new THREE.Matrix4().makeRotationY(-s * 0.35)), () => { kit.next(); ettinHead(kit, hurt, s > 0 ? open : !open && !hurt); });
  },
  dress(b) {
    b.kit.as('fur', () => vest(b, [106, 80, 56], 0.55, 0.95));
    sash(b, 3.4, [72, 50, 34]);
    loincloth(b, [96, 72, 52], 14, 19, [60, 42, 28]);
    b.kit.next().ball([230, 220, 196], add(b.hips, [13, 0, -6]), [3.4, 4.4, 3.4]);
  },
});

// ---------- golems ----------

const golemEyes = (kit: Kit, hurt: boolean, x: number, y: number, z: number, c: Rgb) => {
  kit.kept(() => kit.as('glow', () => { for (const s of BOTH) kit.next().box(hurt ? shade(c, 0.45) : c, [x, y, s * z], [1.6, hurt ? 1 : 2.8, 3.8]); }));
};
const CLAY: Rgb = [176, 112, 76];
const clayGolem = manlike({
  skin: CLAY, leg: 27, trunk: 39, arm: 19, limb: 8.4, shoulders: 21, waist: 14, stoop: 0.24, head: 0.8, fists: CLAY, armsWide: 1.1,
  face(kit, hurt, open) {
    kit.ball(CLAY, [0, -2, 0], [11.6, 12, 11.6]);
    kit.next().ball(shade(CLAY, 0.9), [7.6, 3, 0], [5.4, 3, 10]);
    golemEyes(kit, hurt, 11.6, 0.4, 4.4, [255, 196, 80]);
    kit.next().box(shade(CLAY, 0.45), [10.6, -7, 0], [1.6, open ? 4 : 1.4, 8]);
  },
  dress(b) {
    // Lumps where the hands of its maker left them, and the words that move it.
    for (const [x, y, z, r] of [[8, 0.86, 9, 6], [-8, 0.66, -7, 7], [4, 0.3, -9, 5], [-9, 0.9, 6, 6], [9, 0.55, -8, 4]] as const) b.kit.next().ball(shade(CLAY, 1.08), b.on([x, b.trunk * y, z]), r);
    b.kit.next().sheet([224, 206, 160], [0.8, 0.5].map((y) => [-4, 4].map((z): V => b.on([16.4, b.trunk * y, z]))));
    for (const y of [0.73, 0.65, 0.57]) b.kit.box(DARK, b.on([17, b.trunk * y, 0]), [0.6, 1, 5]);
    b.kit.as('metal', () => {
      const band: Rgb = [96, 106, 128];
      b.kit.next().limb(band, b.on([0, 0, 0]), b.on([0, 6, 0]), 15.6, 15.8, 0.82);
      for (const s of BOTH) b.kit.next().limb(band, b.on([0, b.trunk * 0.9, s * 19]), b.on([0, b.trunk * 0.9, s * 24]), 8.6, 8.6);
    });
  },
});
const ROCK: Rgb = [164, 160, 150];
const stoneGolem = made('stone', {
  skin: ROCK, leg: 29, trunk: 38, arm: 17.5, limb: 7.8, shoulders: 21, waist: 12, stoop: 0.05, head: 0.8, fists: shade(ROCK, 0.85),
  face(kit, hurt) {
    // A carved face, calm as a statue.
    kit.box(ROCK, [-0.5, -1, 0], [19, 23, 19]);
    kit.next().box(shade(ROCK, 1.12), [8.6, 4.6, 0], [4, 3.6, 17]);
    kit.box(ROCK, [10.4, -1.4, 0], [3, 8, 3.4]);
    golemEyes(kit, hurt, 9.4, 1.4, 4.6, [120, 230, 255]);
    kit.box(shade(ROCK, 0.55), [9.4, -7.4, 0], [1.4, 1.4, 9]);
    kit.next().box(shade(ROCK, 0.8), [-1, 11.6, 0], [16, 4, 16]);
  },
  dress(b) {
    for (const s of BOTH) b.kit.next().box(shade(ROCK, 0.9), b.on([0, b.trunk * 0.98, s * 20]), [17, 12, 14], [s * 0.25, 0, 0]);
    b.kit.next().box(shade(ROCK, 0.72), b.on([13, b.trunk * 0.66, 0]), [4, 15, 17]);
    b.kit.kept(() => b.kit.as('glow', () => b.kit.next().box([120, 230, 255], b.on([15.4, b.trunk * 0.66, 0]), [1.4, 6, 6], [Math.PI / 4, 0, 0])));
    b.kit.next();
    for (const z of [-9, 0, 9]) b.kit.box(shade(ROCK, z ? 0.86 : 0.74), add(b.hips, [z ? 6 : 8, -7, z]), [7, 14, 8]);
    b.kit.as('leaf', () => { for (const [x, y, z, r] of [[-4, 1.14, 18, 9], [-11, 0.9, 5, 8], [-11, 0.66, 9, 7], [-12, 0.46, 6, 5], [-2, 1.12, -17, 6]] as const) b.kit.next().ball([100, 132, 78], b.on([x, b.trunk * y, z]), [r * 0.7, r * 0.55, r]); });
  },
});
const PLATE: Rgb = [92, 98, 110];
const ironGolem = made('metal', {
  skin: PLATE, leg: 28, trunk: 39, arm: 18, limb: 8.2, shoulders: 22, waist: 12.6, stoop: 0.08, head: 0.74, fists: [56, 60, 70], weapon: 'greatsword',
  face(kit, hurt) {
    kit.limb(PLATE, [0, -11, 0], [0, 7, 0], 11, 10);
    kit.ball(PLATE, [0, 7, 0], [10, 7.4, 10]);
    kit.next().box([30, 32, 40], [9.8, 0, 0], [2.4, 5.4, 15]);
    golemEyes(kit, hurt, 11, 0, 3.8, EMBER);
    kit.box(shade(PLATE, 0.8), [9.6, -6.6, 0], [2.4, 6, 9]);
    for (const z of [-2.6, 0, 2.6]) kit.box(DARK, [11, -6.6, z], [0.6, 5, 0.9]);
    kit.next().spike([150, 158, 170], [0, 13, 0], [-6, 24, 0], 4, 0.3);
  },
  dress(b) {
    const rivet: Rgb = [176, 184, 192];
    for (const s of BOTH) {
      b.kit.next().ball(shade(PLATE, 1.2), b.on([0, b.trunk * 0.95, s * 22]), [12, 10, 10]);
      b.kit.next().limb([56, 60, 70], b.on([-13, b.trunk * 0.7, s * 8]), b.on([-15, b.trunk * 1.2, s * 10]), 4, 3.4);
      for (const y of [0.3, 0.5, 0.7]) b.kit.ball(rivet, b.on([15, b.trunk * y, s * 9]), 1.6);
    }
    b.kit.next().ball(shade(PLATE, 1.15), b.on([6, b.trunk * 0.68, 0]), [10, 12, 15]);
    // The furnace in its belly.
    b.kit.kept(() => b.kit.as('glow', () => b.kit.next().ball(EMBER, b.on([12.4, b.trunk * 0.3, 0]), [2.6, 5, 6.6])));
    for (const z of [-4, 0, 4]) b.kit.next().rod([56, 60, 70], [b.on([15, b.trunk * 0.44, z]), b.on([15.4, b.trunk * 0.16, z])], 1);
    for (const z of [-8, 0, 8]) b.kit.next().box(shade(PLATE, 0.9), add(b.hips, [z ? 8 : 10, -6, z]), [3.6, 13, 7.4]);
  },
});

// ---------- fiends ----------

const BALOR: Rgb = [128, 36, 32];
const balor = manlike({
  skin: BALOR, leg: 32, trunk: 35, arm: 17, limb: 7, shoulders: 19, waist: 10.6, stoop: 0.1, head: 0.86, weapon: 'greatsword', feet: 'hooves',
  face: fiendHead(BALOR, FLAME, (kit) => { horns(kit, [[0, 8, 6], [-2, 17, 13], [3, 25, 15], [10, 28, 13]], 4, [56, 40, 40]); }),
  dress(b) {
    wings(b, shade(BALOR, 0.7), [66, 24, 30], 56, 36, 2.6);
    for (let n = 0; n < 5; n++) flames(b.kit, b.on([-9, b.trunk * (0.25 + n * 0.18), n % 2 ? 5 : -5]), 14, 4);
    for (const s of BOTH) flames(b.kit, b.on([0, b.trunk, s * 17]), 16, 4.4);
    sash(b, 2.6, [56, 40, 40]);
    loincloth(b, [56, 40, 40], 11, 17, [180, 130, 50]);
    tail(b, BALOR, 3.6, (p) => flames(b.kit, p, 10, 3.4));
  },
  // The whip of fire in the other hand.
  over(b, [, left]) {
    const h = left!.end;
    const reach = b.pose === 'strike' ? 34 : 12;
    b.kit.kept(() => b.kit.as('glow', () => b.kit.next().pipe(EMBER, bend(10, h, add(h, [reach * 0.6, 14, -10]), add(h, [reach * 0.2, -24, -18]), [h[0] + reach, b.pose === 'down' ? h[1] : 4, h[2] - 12]), 2.2, 0.8)));
  },
});
const PIT: Rgb = [164, 46, 38];
const pitFiend = manlike({
  skin: PIT, leg: 31, trunk: 37, arm: 17.5, limb: 7.8, shoulders: 21, waist: 11.6, stoop: 0.12, head: 0.82, weapon: 'maul', feet: 'claws',
  face: fiendHead(PIT, [255, 230, 90], (kit, _h, open) => {
    horns(kit, [[1, 8, 7], [-3, 15, 11], [-10, 19, 11], [-16, 16, 10]], 3.6, [60, 44, 44]);
    fangs(kit, 11.6, open ? -10 : -8.4, false, [-4.6, 4.6], 4, 1.2);
  }),
  dress(b) {
    wings(b, shade(PIT, 0.72), [92, 36, 40], 58, 42, 2.8);
    for (let n = 0; n < 5; n++) b.kit.next().spike([60, 44, 44], b.on([-9, b.trunk * (0.2 + n * 0.18), 0]), b.on([-18, b.trunk * (0.28 + n * 0.18), 0]), 3);
    for (const y of [0.34, 0.5]) b.kit.next().rod(shade(PIT, 0.7), [-1, 0, 1].map((z) => b.on([10 - z * z * 3, b.trunk * y, z * 9])), 1.4);
    b.kit.as('metal', () => { for (const s of BOTH) b.kit.next().ball([62, 58, 66], b.on([0, b.trunk * 0.98, s * 20]), [9, 7, 8]); });
    loincloth(b, [52, 40, 44], 12, 20, [212, 166, 74]);
    tail(b, PIT, 4, barb(b.kit, [60, 44, 44]), 40);
  },
});
const HORNED: Rgb = [112, 58, 58];
const hornedDevil = manlike({
  skin: HORNED, leg: 33, trunk: 33, arm: 16.5, limb: 6, shoulders: 17, waist: 9.6, stoop: 0.2, head: 0.86, weapon: 'trident', feet: 'claws',
  face: fiendHead(HORNED, [255, 190, 60], (kit) => {
    horns(kit, [[2, 8, 6], [2, 16, 16], [8, 24, 18]], 4);
    horns(kit, [[-3, 9, 4], [-12, 15, 6], [-18, 14, 7]], 2.6);
    kit.next().spike(HORN, [8, -10, 0], [13, -17, 0], 2.6);
  }),
  dress(b) {
    wings(b, HORNED, [180, 112, 72], 52, 34, 2.4);
    sash(b, 2.4, [70, 46, 30]);
    loincloth(b, [70, 46, 30], 10, 15);
    tail(b, HORNED, 3.2, barb(b.kit, HORN));
  },
});
const RIME: Rgb = [176, 208, 230];
const iceDevil = made('hide', {
  skin: RIME, leg: 36, trunk: 33, arm: 17, limb: 5, shoulders: 15, waist: 6.4, stoop: 0.22, head: 0.9, weapon: 'spear', claws: true, feet: 'claws',
  // An insect's head: great eyes and pincers at the mouth.
  face(kit, hurt, open) {
    kit.ball(RIME, [0, 1, 0], [11, 9.4, 9]);
    kit.ball(shade(RIME, 0.9), [7, -4, 0], [6, 5, 5.4]);
    kit.kept(() => kit.as('eye', () => { for (const s of BOTH) kit.next().ball(hurt ? DARK : [58, 74, 130], [6.6, 3.4, s * 6], [5, 5.4, 4.4]); }));
    for (const s of BOTH) {
      kit.next().pipe([92, 112, 150], [[9, -6, s * 3.4], [15, -9, s * (open ? 8 : 5)], [17, -13, s * (open ? 3 : 0.8)]], 2.2, 0.7);
      kit.next().pipe(shade(RIME, 0.8), [[2, 9, s * 3], [3, 18, s * 7], [11, 22, s * 11]], 1.2, 0.5);
    }
  },
  dress(b) {
    for (let n = 0; n < 4; n++) b.kit.next().ball(shade(RIME, n % 2 ? 0.86 : 1.06), b.on([2, b.trunk * (0.12 + n * 0.16), 0]), [6.6 + n, 4.6, 8 + n * 2]);
    for (const s of BOTH) b.kit.next().spike([232, 248, 255], b.on([-3, b.trunk * 0.95, s * 14]), b.on([-9, b.trunk * 1.35, s * 21]), 4);
    tail(b, shade(RIME, 0.9), 4.6, (p) => { for (const [x, y, z] of [[-9, 4, 0], [-4, 10, 0], [-6, 2, 7], [-6, 2, -7]] as const) b.kit.next().spike([232, 248, 255], p, add(p, [x, y, z]), 2.8); }, 40);
  },
});
const BARBED: Rgb = [96, 126, 82];
const barbedDevil = manlike({
  skin: BARBED, leg: 33, trunk: 31, arm: 15.5, limb: 5.4, shoulders: 15, waist: 8.6, stoop: 0.16, head: 0.92, claws: true, feet: 'claws',
  face: fiendHead(BARBED, [255, 220, 60], (kit) => { for (const [x, y, z] of [[2, 19, 0], [-8, 18, 6], [-8, 18, -6], [-15, 8, 4], [-15, 8, -4], [-4, 10, 17], [-4, 10, -17]] as const) kit.next().spike(HORN, [x * 0.4, y * 0.35, z * 0.4], [x, y, z], 2.4); }),
  dress(b) {
    // Thorns all over.
    for (let r = 0; r < 5; r++) for (let n = 0; n < 9; n++) {
      const t = ((n + (r % 2) / 2) / 9) * Math.PI * 2;
      if (Math.cos(t) > 0.75) continue;
      const [w, y] = [8 + r * 1.8, b.trunk * (0.12 + r * 0.19)];
      if (n % 3 === 0) b.kit.next();
      b.kit.spike(HORN, b.on([Math.cos(t) * w * 0.66, y, Math.sin(t) * w * 0.9]), b.on([Math.cos(t) * (w + 7), y + 5, Math.sin(t) * (w + 8)]), 2);
    }
    loincloth(b, [88, 56, 44], 8.6, 13);
    tail(b, BARBED, 3.4, barb(b.kit, HORN));
  },
  over(b, arms) {
    for (const { from, elbow, end } of arms) for (const [p, q] of [[from, elbow], [elbow, end]] as const) b.kit.next().spike(HORN, between(p, q, 0.4), add(between(p, q, 0.6), [-7, 5, 0]), 1.8);
  },
});
const BEARD: Rgb = [170, 106, 78];
const beardedDevil = manlike({
  skin: BEARD, leg: 32, trunk: 30, arm: 14.5, limb: 5.4, shoulders: 15, waist: 9, stoop: 0.14, head: 0.94, weapon: 'glaive', feet: 'hooves',
  face: fiendHead(BEARD, [255, 214, 70], (kit, _h, open) => {
    horns(kit, [[0, 9, 5], [-3, 14, 7], [-7, 15, 8]], 2.6, [66, 52, 44]);
    // The beard that writhes.
    for (const [n, z] of [-7, -3.5, 0, 3.5, 7].entries()) {
      const sway = (n % 2 ? 4 : -2) + (open ? 5 : 0);
      kit.next().pipe([108, 122, 62], [[8, -10, z], [11 + sway, -16, z * 1.4], [8 + sway * 1.6, -22, z * 1.2], [13 + sway, -26, z * 1.7]], 2.4, 0.9);
    }
  }),
  dress(b) {
    b.kit.as('scale', () => vest(b, [88, 92, 74], 0.05, 0.85));
    loincloth(b, [106, 62, 48], 10, 16);
    tail(b, BEARD, 2.6);
  },
});
const OSSEOUS: Rgb = [222, 210, 176];
const boneDevil = manlike({
  skin: OSSEOUS, bones: true, leg: 40, trunk: 34, arm: 17, limb: 4.4, shoulders: 15, waist: 7, stoop: 0.24, head: 0.88, claws: true, feet: 'claws',
  face(kit, hurt, open) {
    kit.ball(OSSEOUS, [0, 1, 0], [9.6, 10, 8.6]);
    kit.limb(OSSEOUS, [3, -2, 0], [13, -8, 0], 6, 3.4);
    golemEyes(kit, hurt, 8.4, 1, 3.6, [120, 240, 130]);
    kit.next().ball(shade(OSSEOUS, 0.9), [8, -9, 0], [5, 3, 4.4]);
    mouth(kit, [[8, -9, 5, 3, 4.4], [8, -5, 5.4, 4, 4.6]], -8.4, 3, open ? 2 : 0.7, 'up');
    horns(kit, [[-2, 8, 5], [-8, 16, 8], [-6, 24, 9]], 2.4, [108, 70, 56]);
  },
  dress(b) {
    for (const s of BOTH) b.kit.next().ball([108, 70, 56], b.on([0, b.trunk, s * 15]), [5, 4, 5]);
    loincloth(b, [108, 70, 56], 7.4, 14);
    // A scorpion's tail over the shoulder.
    const up = b.pose === 'strike' ? 22 : b.pose === 'down' ? -30 : 0;
    const points = bend(9, add(b.hips, [-5, 0, 0]), add(b.hips, [-42, 2, 0]), add(b.hips, [-34, b.trunk + 36, 0]), add(b.hips, [4 + up, b.trunk + 24 - up * 0.6, 8]));
    b.kit.next();
    points.forEach((p, i) => { b.kit.ball(shade(OSSEOUS, i % 2 ? 0.86 : 1), p, 4.6 - i * 0.2); if (i) b.kit.limb(OSSEOUS, points[i - 1]!, p, 2.4, 2.4); });
    b.kit.next().spike([108, 70, 56], points.at(-1)!, add(points.at(-1)!, [11, -8, 1]), 4);
  },
});
const links = (kit: Kit, points: V[], r = 2.1) => {
  points.forEach((p, i) => { kit.next().ball(i % 2 ? [150, 158, 170] : [92, 98, 110], p, i % 2 ? [r, r * 0.7, r * 1.3] : [r * 1.3, r, r * 0.7]); });
};
const GREYED: Rgb = [150, 128, 128];
const chainDevil = manlike({
  skin: GREYED, leg: 33, trunk: 31, arm: 15, limb: 5.2, shoulders: 15, waist: 9, stoop: 0.1, head: 0.92, weapon: 'flail', feet: 'boots', boots: [56, 46, 46],
  face(kit, hurt, open) {
    fiendHead(GREYED, [255, 70, 50])(kit, hurt, open);
    kit.next().limb([66, 48, 48], [-0.5, 5, 0], [-0.5, 8, 0], 11.8, 11);
    links(kit, Array.from({ length: 12 }, (_, n): V => [Math.cos(n / 1.9) * 11.4, 5.6 - n * 1.5, Math.sin(n / 1.9) * 11.4]), 1.7);
  },
  dress(b) {
    vest(b, [66, 48, 48], 0, 0.55);
    loincloth(b, [66, 48, 48], 10, 22);
    b.kit.as('metal', () => {
      for (const [from, turns] of [[0.95, 1.2], [0.55, -1.1]] as const) links(b.kit, Array.from({ length: 22 }, (_, n): V => { const t = (n / 21) * Math.PI * 2 * turns; return b.on([Math.cos(t) * 13, b.trunk * (from - (n / 21) * 0.5), Math.sin(t) * 15]); }));
    });
  },
  over(b, arms) {
    b.kit.as('metal', () => {
      for (const [i, { elbow, end }] of arms.entries()) {
        const floor = b.pose === 'down' ? end[1] - 4 : 4;
        links(b.kit, bend(9, between(elbow, end, 0.7), add(end, [4, -12, i ? -8 : 8]), [end[0] - 6, floor + 6, end[2] * 1.3], [end[0] + (b.pose === 'strike' ? 24 : 8), floor, end[2] * 1.2]));
      }
    });
  },
});
const FAIR: Rgb = [226, 178, 152];
const fiendWoman = (skin: Rgb, hair: Rgb, eye: Rgb, more: (kit: Kit) => void) => (kit: Kit, hurt: boolean, open: boolean) => {
  kit.ball(skin, [0, 0, 0], [9.8, 11.2, 9.4]);
  kit.ball(skin, [3, -6, 0], [6.4, 5.2, 6]);
  kit.spike(skin, [9, -1, 0], [12.4, -3, 0], 1.8);
  eyesOf(kit, hurt, 8.6, 1, 3.9, eye, [40, 30, 34], shade(hair, 0.8));
  mouth(kit, [[0, 0, 9.8, 11.2, 9.4], [3, -6, 6.4, 5.2, 6]], -6.2, 2.8, open ? 1.8 : 0);
  kit.as('hair', () => {
    kit.next().ball(hair, [-3, 4, 0], [10.2, 10.6, 10.6]);
    for (const [x, z] of [[1, 9], [-7, 8], [-10, 0], [-7, -8], [1, -9]] as const) kit.next().pipe(hair, [[x * 0.6, 5, z * 0.8], [x - 3, -5, z * 1.1], [x - 4, -19, z]], 3.8, 1.2);
  });
  more(kit);
};
const erinyes = manlike({
  skin: FAIR, leg: 36, trunk: 29, arm: 14, limb: 4.4, shoulders: 13, waist: 7.4, stoop: 0.04, head: 0.86, weapon: 'sword', feet: 'boots', boots: [46, 38, 50], legs: [72, 62, 78],
  face: fiendWoman(FAIR, [40, 32, 40], [255, 80, 60], (kit) => horns(kit, [[2, 9, 6], [-1, 15, 9], [-6, 17, 9]], 2, [70, 40, 40])),
  dress(b) {
    birdWings(b, [52, 46, 62], 48, 22);
    b.kit.as('metal', () => { vest(b, [62, 58, 66], 0.1, 0.86); for (const s of BOTH) b.kit.next().ball(GOLD, b.on([0, b.trunk * 0.97, s * 13]), [5, 4, 5]); });
    loincloth(b, [130, 34, 40], 8.4, 19, GOLD);
    sash(b, 1.6, [130, 34, 40]);
  },
});
const ROSE: Rgb = [212, 132, 130];
const succubus = manlike({
  skin: ROSE, leg: 36, trunk: 28, arm: 14, limb: 4, shoulders: 11.6, waist: 6.6, stoop: 0.04, head: 0.9, feet: 'boots', boots: [62, 34, 62],
  face: fiendWoman(ROSE, [66, 30, 66], [255, 210, 90], (kit) => horns(kit, [[3, 9, 5], [0, 15, 8], [4, 19, 9]], 2.2, [66, 40, 44])),
  dress(b) {
    wings(b, shade(ROSE, 0.7), [100, 40, 80], 44, 28, 1.8);
    vest(b, [84, 34, 78], 0.05, 0.8);
    gown(b, [84, 34, 78], 7.6, 20);
    b.kit.next().limb(GOLD, b.on([0, 0, 0]), b.on([0, 3, 0]), 8.4, 8.2, 0.82);
    tail(b, ROSE, 2, (p) => { b.kit.next().spike([84, 34, 78], add(p, [2, 0, 0]), add(p, [-7, 4, 0]), 3.4, 0.4); });
  },
});
const HAGSKIN: Rgb = [126, 96, 154];
const nightHag = manlike({
  skin: HAGSKIN, leg: 29, trunk: 28, arm: 16, limb: 4.4, shoulders: 12, waist: 10, stoop: 0.4, head: 1.02, claws: true, sleeves: [58, 46, 66],
  face: fiendWoman(HAGSKIN, [216, 214, 224], [255, 60, 50], (kit) => {
    horns(kit, [[2, 9, 6], [-2, 17, 11], [-9, 18, 12], [-13, 12, 11]], 3, [60, 48, 52]);
    kit.next().pipe(shade(HAGSKIN, 1.15), [[8, 0, 0], [15, -2, 0], [16, -8, 0]], 2.8, 1.4);
  }),
  dress(b) {
    const rag: Rgb = [58, 46, 66];
    vest(b, rag);
    gown(b, rag, 10.4, 4);
    b.kit.next().limb([122, 84, 56], b.on([0, 0, 0]), b.on([0, 3, 0]), 11.6, 11.4, 0.84);
    // Her bag of souls, and the heartstone.
    b.kit.next().ball([122, 84, 56], add(b.hips, [3, -6, -12]), [6, 8, 5]);
    b.kit.kept(() => b.kit.as('glow', () => b.kit.next().ball([120, 240, 200], b.on([11, b.trunk * 0.7, 0]), 2.8)));
  },
});
const VULTURE: Rgb = [104, 92, 100];
const vrock = manlike({
  skin: VULTURE, leg: 33, trunk: 33, arm: 17, limb: 5.6, shoulders: 17, waist: 9, stoop: 0.34, head: 0.94, claws: true, feet: 'claws', legs: [196, 152, 92],
  face(kit, hurt, open) {
    const bare: Rgb = [196, 112, 100];
    kit.next().pipe(bare, [[-6, -10, 0], [-3, -3, 0], [1, 1, 0]], 4.6, 5);
    kit.ball(bare, [1, 2, 0], [9.6, 9, 8]);
    const beak: Rgb = [222, 196, 130];
    kit.next().pipe(beak, [[7, 2, 0], [15, 0.5, 0], [19, -3, 0], [18.6, -7, 0]], 4.6, 1.2);
    kit.next().pipe(shade(beak, 0.75), [[7, -3, 0], [15, open ? -11 : -5, 0]], 2.8, 1);
    eyesOf(kit, hurt, 7.6, 4, 4.4, [255, 190, 50], DARK, shade(bare, 0.5));
    for (const [x, z] of [[-9, 5], [-9, -5], [-11, 0]] as const) kit.next().spike(VULTURE, [x * 0.5, -6, z], [x - 7, 6, z * 1.4], 4.4, 0.5);
  },
  dress(b) {
    birdWings(b, [72, 60, 74], 50, 24);
    for (let r = 0; r < 3; r++) for (let n = 0; n < 7; n++) { const z = (n - 3) * (3 + r * 0.6); b.kit.next().spike(shade(VULTURE, (r + n) % 2 ? 1.18 : 0.9), b.on([8 - Math.abs(n - 3), b.trunk * (0.42 + r * 0.22), z]), b.on([11 - Math.abs(n - 3), b.trunk * (0.2 + r * 0.22), z * 1.05]), 3.6, 0.5); }
    loincloth(b, [118, 66, 58], 9.4, 14);
  },
});
const HIDE_OF_DOG: Rgb = [92, 82, 112];
/** A claw of a crab at the end of an arm, open when it is to close on somebody. */
const pincer = (kit: Kit, c: Rgb, end: V, way: V, big: number, open: boolean) => {
  const d = new THREE.Vector3(...way).normalize().toArray() as V;
  const at_ = (k: number, up: number): V => add(add(end, d, k * big), [0, up * big, 0]);
  kit.next().ball(c, at_(4, 0), [big * 6, big * 5, big * 4]);
  for (const s of BOTH) kit.next().pipe(shade(c, 1.12), [at_(7, s * 3), at_(13, s * (open ? 8 : 4)), at_(19, s * (open ? 3 : 0.5))], big * 2.8, big * 0.8);
};
const glabrezu = manlike({
  skin: HIDE_OF_DOG, leg: 31, trunk: 37, arm: 17, limb: 6.6, shoulders: 21, waist: 11, stoop: 0.22, head: 0.84, claws: true, feet: 'claws',
  face(kit, hurt, open) {
    kit.ball(HIDE_OF_DOG, [0, 0, 0], [10.6, 10.6, 10.4]);
    kit.limb(HIDE_OF_DOG, [3, -2, 0], [17, -7, 0], 7.4, 4.4);
    kit.next().ball(DARK, [18.4, -6.4, 0], 2.4);
    kit.next().ball(shade(HIDE_OF_DOG, 0.9), [9, -9, 0], [7.4, 4.4, 5.6]);
    mouth(kit, [[9, -9, 7.4, 4.4, 5.6]], -9.4, 3.8, open ? 2.8 : 0, 'both');
    fangs(kit, 15.4, -8.2, true, [-2.6, 2.6], 3.4);
    eyesOf(kit, hurt, 9.4, 2.4, 4.2, [255, 200, 60], DARK, shade(HIDE_OF_DOG, 0.6));
    horns(kit, [[-1, 8, 6], [1, 16, 12], [9, 20, 13], [16, 18, 11]], 3.6);
  },
  dress(b) {
    // A second pair of small arms, with hands, below the great claws.
    for (const s of BOTH) {
      const [from, end] = [b.on([4, b.trunk * 0.5, s * 11]), b.on([19, b.trunk * (b.pose === 'cast' ? 0.7 : 0.34), s * 7])];
      const [elbow, hand] = joint(from, end, 11, 11, [-0.3, -1, s]);
      b.kit.next().bone(HIDE_OF_DOG, from, elbow, 3.6, 3);
      b.kit.next().bone(HIDE_OF_DOG, elbow, hand, 3, 2.4);
      b.kit.ball([178, 150, 160], hand, 2.8);
    }
    loincloth(b, [120, 50, 56], 11.6, 17, GOLD);
  },
  over(b, arms) {
    for (const { elbow, end } of arms) pincer(b.kit, [156, 66, 88], end, add(end, elbow, -1), 1.55, b.pose !== 'strike' && b.pose !== 'down');
  },
});
const FROGSKIN: Rgb = [134, 138, 74];
const hezrou = manlike({
  skin: FROGSKIN, leg: 26, trunk: 38, arm: 19, limb: 8, shoulders: 21, waist: 16, stoop: 0.34, head: 0.96, claws: true, feet: 'claws',
  face(kit, hurt, open) {
    kit.ball(FROGSKIN, [1, -3, 0], [13, 9.6, 14]);
    kit.next().ball([196, 190, 124], [7, open ? -11 : -10, 0], [8, 3.4, 11]);
    mouth(kit, [[1, -3, 13, 9.6, 14], [7, -10, 8, 3.4, 11]], -6.4, 9.6, open ? 3.6 : 0, 'up');
    for (const s of BOTH) kit.next().ball(FROGSKIN, [5, 5, s * 7], 4.8);
    eyesOf(kit, hurt, 9, 5.6, 7, [255, 200, 40], DARK, shade(FROGSKIN, 0.6));
  },
  dress(b) {
    b.kit.next().ball([196, 190, 124], b.on([8, b.trunk * 0.4, 0]), [12, 15, 14]);
    for (let n = 0; n < 6; n++) b.kit.next().spike([92, 68, 44], b.on([-12, b.trunk * (0.24 + n * 0.14), 0]), b.on([-24, b.trunk * (0.4 + n * 0.14), 0]), 3.6);
    for (const [y, z, r] of [[0.9, 12, 4], [0.7, -13, 3.4], [0.5, 14, 2.8], [1, -8, 3]] as const) b.kit.next().ball(shade(FROGSKIN, 0.66), b.on([-6, b.trunk * y, z]), r);
    loincloth(b, [92, 68, 44], 16.4, 13);
  },
});
const BRISTLE: Rgb = [128, 98, 86];
const nalfeshnee = manlike({
  skin: BRISTLE, leg: 25, trunk: 40, arm: 21, limb: 8, shoulders: 22, waist: 18, stoop: 0.3, head: 0.84, claws: true, feet: 'hooves',
  face(kit, hurt, open) {
    kit.ball(BRISTLE, [0, 0, 0], [11.6, 11, 11.4]);
    kit.next().limb([186, 126, 118], [5, -3, 0], [15, -5, 0], 7, 6.4);
    for (const s of BOTH) kit.ball(DARK, [15.6, -4.6, s * 2.4], [0.9, 1.7, 1.2]);
    kit.next().ball(shade(BRISTLE, 1.08), [5, -9, 0], [7, 5, 8]);
    mouth(kit, [[5, -9, 7, 5, 8]], -10, 5, open ? 2.8 : 0, 'up');
    for (const s of BOTH) kit.next().pipe(TOOTH, [[9, -10, s * 6], [14, -8, s * 9], [14.6, -1, s * 9.4]], 2, 0.8);
    eyesOf(kit, hurt, 9.6, 3, 4.6, [255, 80, 50], DARK, shade(BRISTLE, 0.55));
    for (const s of BOTH) kit.next().spike(BRISTLE, [-2, 7, s * 7], [-7, 19, s * 13], 4, 0.5);
    kit.as('fur', () => { for (const z of [-4, 0, 4]) kit.next().spike([66, 46, 44], [-3, 8, z], [-10, 18, z * 1.3], 3.6); });
  },
  dress(b) {
    // Wings that look too small to carry it.
    wings(b, [150, 90, 88], [112, 62, 68], 30, 20, 1.8);
    b.kit.next().ball(shade(BRISTLE, 1.16), b.on([8, b.trunk * 0.34, 0]), [13, 16, 17]);
    b.kit.as('fur', () => { for (let n = 0; n < 7; n++) b.kit.next().spike([66, 46, 44], b.on([-10, b.trunk * (0.45 + n * 0.09), 0]), b.on([-22, b.trunk * (0.54 + n * 0.09), 0]), 4.4); });
    loincloth(b, [98, 56, 62], 18, 13, GOLD);
  },
});
const DRETCH: Rgb = [170, 166, 128];
const dretch = manlike({
  skin: DRETCH, leg: 21, trunk: 30, arm: 17, limb: 4.6, shoulders: 13, waist: 14, stoop: 0.42, head: 1.2, claws: true, feet: 'claws',
  face(kit, hurt, open) {
    kit.ball(DRETCH, [0, -1, 0], [11.4, 10.4, 11]);
    kit.ball(DRETCH, [4, -7, 0], [7.6, 5, 8]);
    for (const s of BOTH) kit.next().spike(DRETCH, [-1, 1, s * 9], [-6, 5, s * 19], 4, 0.6);
    // Its mouth hangs open.
    mouth(kit, [[0, -1, 11.4, 10.4, 11], [4, -7, 7.6, 5, 8]], -7.4, 5.2, open ? 3.2 : 1.3, 'up');
    eyesOf(kit, hurt, 9.6, 1.4, 4.4, [236, 230, 150], DARK, shade(DRETCH, 0.6));
    for (const z of [-3, 1, 5]) kit.next().spike([88, 74, 60], [0, 9, z * 0.6], [-3, 16, z * 1.2], 1);
  },
  dress(b) {
    b.kit.next().ball(shade(DRETCH, 1.08), b.on([5, b.trunk * 0.3, 0]), [12.6, 12, 14]);
    for (const [y, z] of [[0.82, 8], [0.6, -9], [0.45, 4]] as const) b.kit.next().ball([140, 100, 92], b.on([-9, b.trunk * y, z]), 2.6);
    loincloth(b, [88, 74, 60], 13, 9);
  },
});
const WAX: Rgb = [198, 134, 122];
/** A lump of a soul that hardly holds its shape. */
const lemure: SrdBuild = (kit, stance) => {
  const down = stance === 'down';
  const lean = at({ step1: 6, step2: -3, windup: -10, strike: 16, hurt: -12, dodge: -13 }, stance);
  const high = down ? 0.3 : at({ step1: 1.04, step2: 0.94, windup: 1.12, strike: 0.92, cast: 1.15, kneel: 0.75 }, stance, 1);
  kit.as('slime', () => {
    kit.next().ball(shade(WAX, 0.72), [0, 3, 0], [down ? 40 : 28, 4, down ? 32 : 24]);
    kit.next().ball(WAX, [lean * 0.2, 16 * high, 0], [22, 18 * high, 19]);
    kit.ball(WAX, [lean * 0.6, 34 * high, 0], [15, 14 * high, 14]);
    for (const s of BOTH) {
      const hand: V = down ? [20, 5, s * 30] : [lean + at({ windup: 6, strike: 30, cast: 20 }, stance, 20), at({ windup: 56, cast: 62, strike: 30 }, stance, 20) * high, s * 22];
      kit.next().pipe(WAX, bend(5, [lean * 0.4, 28 * high, s * 12], [8, 32 * high, s * 24], [12, 14, s * 26], hand), 6.4, 3.4);
      for (const z of [-2, 2]) kit.spike(shade(WAX, 0.8), hand, add(hand, [7, -4, z * 2]), 2);
    }
    for (const [x, y, z] of [[16, 20, 9], [-18, 14, -6], [4, 8, -18], [13, 9, -12]] as const) kit.next().ball([126, 62, 84], [x + lean * 0.2, y * high, z], [8, 10 * high, 8]);
  });
  const head: V = [lean + 2, 48 * high, 0];
  kit.within(moved(...head).multiply(tipped(down ? 0.6 : at({ hurt: 0.4, cast: 0.35, strike: -0.3 }, stance))), () => {
    kit.as('slime', () => kit.next().ball(WAX, [0, 0, 0], [11, 12, 10.6]));
    // Holes for eyes and a slack mouth.
    for (const s of BOTH) kit.next().ball([66, 30, 36], [9.6, 2 - (s > 0 ? 1.6 : 0), s * 4.2], [2, shut(stance) ? 1 : 3, 2.8]);
    mouth(kit, [[0, 0, 11, 12, 10.6]], -6, 3.2, roars(stance) ? 3.6 : 1.6);
  });
};
const TIGER: Rgb = [222, 136, 58];
const rakshasa = manlike({
  skin: TIGER, leg: 34, trunk: 32, arm: 15, limb: 5.4, shoulders: 16, waist: 9, stoop: 0.02, head: 0.96, claws: true, sleeves: [122, 36, 62], feet: 'claws',
  face(kit, hurt, open) {
    kit.as('fur', () => {
      kit.ball(TIGER, [0, 0, 0], [11, 11, 11]);
      kit.limb([240, 230, 212], [3, -3, 0], [12, -5.4, 0], 6.6, 4.8);
      for (const s of BOTH) {
        kit.next().spike(TIGER, [-3, 8, s * 6], [-5, 18, s * 10], 4.4, 0.6);
        kit.next().spike([240, 230, 212], [1, -5, s * 8], [-3, -13, s * 16], 4.4, 0.6);
      }
    });
    kit.next().ball([70, 40, 44], [13, -3.6, 0], [2, 2, 2.6]);
    mouth(kit, [[8, -5, 7.4, 5.4, 5.8]], -7.6, 3.8, open ? 2.4 : 0, 'both');
    fangs(kit, 13.6, -7, true, [-2.2, 2.2], 3);
    eyesOf(kit, hurt, 9.4, 2.6, 4.4, [250, 220, 70], DARK, [44, 32, 30]);
    for (const x of [6, 0, -6]) kit.next().limb([44, 32, 30], [x, 10.4 - Math.abs(x) * 0.2, -4], [x, 10.4 - Math.abs(x) * 0.2, 4], 1.1, 1.1);
  },
  dress(b) {
    const silk: Rgb = [122, 36, 62];
    vest(b, silk, 0, 0.95);
    gown(b, silk, 10.6, 16);
    b.kit.next().limb(GOLD, b.on([0, 0, 0]), b.on([0, 4, 0]), 11.6, 11.4, 0.82);
    for (const s of BOTH) b.kit.next().rod(GOLD, [b.on([4, b.trunk * 0.98, s * 7]), b.on([12.4, b.trunk * 0.62, s * 3]), b.on([11, b.trunk * 0.1, s * 2])], 1.4);
    tail(b, TIGER, 2.8);
  },
});
const SIXFOLD: Rgb = [188, 138, 112];
const SERPENT: Rgb = [70, 116, 78];
/** The snake that carries who has no legs: a coil on the ground, up to the hips of the body it is given. */
function coils(kit: Kit, skin: Rgb, belly: Rgb, stance: Stance, hips: V, r: number) {
  const sway = at({ step1: 7, step2: -7, strike: 6 }, stance);
  kit.as('scale', () => {
    const down = stance === 'down';
    const points = down
      ? bend(18, hips, [10, r, 30], [-30, r, -34], [-60, 3, 10])
      : [...bend(6, hips, add(hips, [-2, -12, 0]), [14, r * 2, 6], [6, r, 16]), ...bend(8, [6, r, 16], [-22, r, 40], [-40, r, -30], [-8, r * 0.8, -26]).slice(1), ...bend(6, [-8, r * 0.8, -26], [-30, r * 0.7, -20], [-44, r * 0.6, sway], [-64, 3, 14 + sway]).slice(1)];
    points.forEach((p, i) => {
      const thick = r * (i < points.length * 0.6 ? 1 : 1 - ((i - points.length * 0.6) / (points.length * 0.4)) * 0.75);
      kit.next().ball(i % 2 ? skin : shade(skin, 0.86), p, thick);
      if (i) kit.limb(skin, points[i - 1]!, p, thick, thick);
      if (i < 6 && !down) kit.ball(belly, add(p, [thick * 0.5, 0, 0]), thick * 0.66);
    });
  });
}
const marilith: SrdBuild = (kit, stance, accent, weapon, held) => {
  const down = stance === 'down';
  const hips: V = down ? [14, 9, 0] : [lunge(stance) * 0.6, at({ kneel: 26, dodge: 30 }, stance, 37), 0];
  coils(kit, SERPENT, [206, 190, 118], stance, hips, 9.4);
  const body: Monster = {
    rides: true, skin: SIXFOLD, leg: 30, trunk: 30, arm: 14, limb: 4.4, shoulders: 13, waist: 8, stoop: 0, head: 0.9, weapon: 'scimitar',
    face: fiendWoman(SIXFOLD, [44, 30, 34], [255, 210, 70], (k) => k.next().limb(GOLD, [-1, 7, 0], [-1, 10, 0], 10.8, 10.2)),
    dress(b) {
      b.kit.as('metal', () => { const worn = { ...b, waist: 8, shoulders: 13 }; vest(worn, [170, 120, 50], 0.5, 0.82); vest(worn, [170, 120, 50], 0, 0.14); });
      // Four more arms, each with its blade.
      for (const [row, s] of [[0, 1], [0, -1], [1, 1], [1, -1]] as const) {
        const from = b.on([0, b.trunk * (0.66 - row * 0.3), s * (12 - row * 2.4)]);
        const up = at({ windup: 16, strike: -4, cast: 20, hurt: -8, down: -6 }, b.pose);
        const to = add(from, [b.pose === 'strike' ? 24 : 9, -row * 12 + up - 2, s * (17 - row * 5)]);
        const [elbow, hand] = joint(from, to, 14, 14, [-0.4, -1, s * 0.6]);
        b.kit.next().bone(SIXFOLD, from, elbow, 4, 3.2);
        b.kit.next().bone(SIXFOLD, elbow, hand, 3.2, 2.6);
        b.kit.ball(SIXFOLD, hand, 3.2);
        b.kit.kept(() => b.kit.as('metal', () => {
          const mid = add(hand, [8, 8 - row * 8, s * 3]);
          b.kit.next().pipe([190, 198, 210], [hand, mid, add(mid, [3, 11 - row * 9, s * 2])], 1.9, 0.7);
          b.kit.box(GOLD, hand, [3, 3, 7]);
        }));
      }
    },
  };
  // The fallen one lies from the coil on, not on it.
  const torso = down ? moved(14, 10, 0).multiply(tipped(-Math.PI / 2 + 0.12)).multiply(moved(0, -30, 0)) : moved(hips[0], hips[1] - 30, 0);
  kit.within(torso, () => buildMonster(kit, body, stance, accent, weapon, held));
};
const HOUND: Rgb = [110, 54, 46];
const hellHound: SrdBuild = (kit, stance) => {
  const breath = stance === 'cast';
  const beast: BeastShape = {
    fur: HOUND, long: 47, back: 62, rump: 13, chest: 19, legs: 5.4, paw: EMBER, neck: [21, 14], thick: 11,
    head(k, f, look) {
      dog(19, 10, [46, 26, 26], FLAME)(k, f, look);
      horns(k, [[-2, 9, 4], [-8, 15, 6], [-15, 15, 7]], 2.4, [46, 34, 34]);
      if (breath) flames(k, [22, -9, 0], 16, 5);
    },
    tail: (k, f, p, sway, rise) => { cord(2.4, 26)(k, f, p, sway, rise); flames(k, [p[0] - 20, p[1] - 17, p[2] + sway * 1.6], 13, 3.6); },
    coat(k, f, top, thick) {
      for (let n = 0; n < 7; n++) flames(k, add(top(0.25 + n * 0.12), [0, -4, 0]), 9 + (n % 2) * 6, 3.4);
      // The hide is cracked, and it glows inside.
      k.kept(() => k.as('glow', () => { for (const s of BOTH) for (const q of [0.2, 0.55, 0.85]) k.next().rod(EMBER, [add(top(q), [0, -9, s * thick(q) * 0.74]), add(top(q), [4, -16, s * thick(q) * 0.8]), add(top(q), [1, -23, s * thick(q) * 0.66])], 1); }));
      void f;
    },
  };
  buildBeast(kit, beast, stance);
};

// ---------- hags and the undead ----------

const hag = (skin: Rgb, hair: Rgb, rag: Rgb, trim: (b: Worn) => void, locks: number, eye: Rgb) => manlike({
  skin, leg: 29, trunk: 28, arm: 17, limb: 3.8, shoulders: 11, waist: 8.4, stoop: 0.46, head: 1.08, claws: true, sleeves: rag,
  face(kit, hurt, open) {
    kit.ball(skin, [0, 0, 0], [10, 11.6, 9.6]);
    kit.spike(skin, [3, -5, 0], [12, -17, 0], 6);
    kit.next().pipe(shade(skin, 1.16), [[8, 1.6, 0], [15, -1, 0], [18, -7, 0]], 2.8, 1.3);
    mouth(kit, [[0, 0, 10, 11.6, 9.6], [5, -7.6, 4.8, 4, 4.6]], -7.4, 3.6, open ? 2.2 : 0, 'up');
    eyesOf(kit, hurt, 8.8, 2, 4, eye, [40, 30, 34], shade(skin, 0.5));
    kit.as('hair', () => {
      kit.next().ball(hair, [-3, 4, 0], [10.2, 10.2, 10.8]);
      for (const [x, z] of [[3, 10], [-4, 11], [-10, 7], [-12, 0], [-10, -7], [-4, -11], [3, -10]] as const) kit.next().pipe(shade(hair, z % 2 ? 0.86 : 1), [[x * 0.8, 6, z * 0.8], [x - 3, 6 - locks * 0.5, z * 1.3], [x - 1, 6 - locks, z * 1.1]], 3.4, 1.2);
    });
  },
  dress(b) {
    vest(b, rag);
    gown(b, rag, 9, 4);
    trim(b);
  },
});
const greenHag = hag([118, 152, 70], [66, 92, 48], [112, 82, 56], (b) => {
  b.kit.as('leaf', () => {
    for (const [y, z, s] of [[0.96, 10, 1], [0.96, -10, -1], [0.8, -12, -1], [0.14, 9, 1]] as const) b.kit.next().ball([70, 122, 48], b.on([-3, b.trunk * y, z]), [5, 3, 6 + s]);
    for (let n = 0; n < 5; n++) b.kit.next().spike([92, 140, 56], b.on([0, 2, (n - 2) * 4.4]), add(b.on([8, 2, (n - 2) * 5]), [0, -13, 0]), 3, 0.4);
  });
  b.kit.next().limb([72, 50, 34], b.on([0, 0, 0]), b.on([0, 3, 0]), 9.8, 9.6, 0.84);
  b.kit.next().ball([230, 222, 196], b.on([8, -2, 6]), 3.2);
}, 30, [255, 190, 40]);
const seaHag = hag([132, 172, 168], [52, 104, 96], [62, 76, 96], (b) => {
  b.kit.as('leaf', () => { for (let n = 0; n < 7; n++) { const t = (n / 6 - 0.5) * 2.6; b.kit.next().pipe([74, 122, 78], [b.on([Math.cos(t) * 8, b.trunk * 0.95, Math.sin(t) * 11]), b.on([Math.cos(t) * 12, b.trunk * 0.5, Math.sin(t) * 13]), add(b.on([Math.cos(t) * 11, 0, Math.sin(t) * 12]), [0, -8, 0])], 2, 0.8); } });
  for (let n = 0; n < 7; n++) { const t = (n / 6 - 0.5) * 2; b.kit.next().ball(n % 2 ? [236, 226, 206] : [226, 140, 120], b.on([Math.cos(t) * 10.4, b.trunk * (0.9 - Math.cos(t) * 0.24), Math.sin(t) * 9.6]), 2.2); }
  b.kit.next().ball([226, 140, 120], add(b.hips, [6, -2, -9]), [4.4, 3, 4.4]);
}, 40, [220, 250, 240]);
const DUSTY: Rgb = [214, 204, 170];
const lich = manlike({
  skin: DUSTY, bones: true, leg: 35, trunk: 31, arm: 14, limb: 4, shoulders: 13, waist: 7, stoop: 0.06, head: 0.98, weapon: 'skullStaff', sleeves: [62, 34, 82],
  face(kit, hurt, open) {
    kit.ball(DUSTY, [0, 2, 0], [10.4, 10.4, 9.8]);
    kit.box(DUSTY, [5, -6, 0], [9, 7, 9]);
    for (const s of BOTH) kit.next().ball([34, 22, 34], [9.4, 1.6, s * 4], [2.2, 3, 3]);
    golemEyes(kit, hurt, 11.4, 1.4, 3.9, [110, 250, 160]);
    kit.next().box(DARK, [9.6, -6.6, 0], [1, open ? 3 : 1, 6]);
    fangs(kit, 9.8, -5.2, true, [-2, 0, 2], 1.8, 0.8);
    kit.next().limb(GOLD, [-0.5, 7, 0], [-0.5, 10.4, 0], 10.8, 10.4);
    for (let n = 0; n < 6; n++) { const t = (n / 6) * Math.PI * 2; kit.spike(GOLD, [Math.cos(t) * 10 - 0.5, 10, Math.sin(t) * 9.6], [Math.cos(t) * 12 - 0.5, 18, Math.sin(t) * 11.4], 2); }
    kit.kept(() => kit.as('glow', () => kit.ball([110, 250, 160], [10.4, 8.8, 0], 1.8)));
  },
  dress(b) {
    const robe: Rgb = [62, 34, 82];
    gown(b, robe, 10, 3);
    for (const s of BOTH) {
      b.kit.next().sheet(robe, [0.98, 0.5, 0].map((q) => [0, 0.5, 1].map((z): V => b.on([(8 - z * 16) * (1 - z * 0.3), b.trunk * q, s * (z * 4 + 9 + (1 - q) * 1)]))));
      b.kit.next().spike(shade(robe, 0.8), b.on([-5, b.trunk * 0.9, s * 7]), b.on([-11, b.trunk * 1.5, s * 13]), 7, 0.35);
      b.kit.next().ball(GOLD, b.on([0, b.trunk * 0.98, s * 14]), [5, 3.6, 5]);
    }
    b.kit.next().limb(GOLD, b.on([0, 0, 0]), b.on([0, 3.4, 0]), 10, 9.8, 0.82);
    // The phylactery is elsewhere; this is only a chain of office.
    b.kit.next().rod(GOLD, [b.on([3, b.trunk, 8]), b.on([11, b.trunk * 0.58, 0]), b.on([3, b.trunk, -8])], 1);
  },
});
const PALLID: Rgb = [206, 206, 216];
const vampireHead = (skin: Rgb, hair: Rgb, wild: boolean) => (kit: Kit, hurt: boolean, open: boolean) => {
  kit.ball(skin, [0, 0, 0], [9.8, 11.4, 9.4]);
  kit.ball(skin, [3, -6.4, 0], [6.6, 5.4, 6]);
  kit.spike(skin, [9, 0, 0], [12.6, -2.6, 0], 2);
  for (const s of BOTH) kit.next().spike(skin, [-1, 0, s * 8.4], [-5, 7, s * 14], 3, 0.5);
  eyesOf(kit, hurt, 8.6, 1.4, 3.9, [255, 60, 50], [70, 10, 14], wild ? shade(skin, 0.6) : hair);
  mouth(kit, [[0, 0, 9.8, 11.4, 9.4], [3, -6.4, 6.6, 5.4, 6]], -6.6, 3, open ? 2.2 : wild ? 0.9 : 0, 'up');
  kit.as('hair', () => {
    kit.next().ball(hair, [-2.6, 4.6, 0], [10, 9.4, 10]);
    if (wild) for (const [x, y, z] of [[-13, 13, 6], [-15, 12, -5], [-18, 3, 0], [-13, -7, 8], [-13, -7, -8]] as const) kit.next().spike(hair, [x * 0.3, y * 0.3 + 3, z * 0.7], [x, y, z * 1.4], 4.4);
    else kit.next().spike(hair, [6, 10, 0], [10.6, 5.4, 0], 3.6, 1.4);
  });
};
const vampireSpawn = manlike({
  skin: PALLID, leg: 34, trunk: 29, arm: 16, limb: 4.2, shoulders: 13, waist: 7.6, stoop: 0.34, head: 0.98, claws: true,
  face: vampireHead(PALLID, [66, 56, 62], true),
  dress(b) {
    vest(b, [88, 74, 82], 0.05, 0.9);
    loincloth(b, [66, 52, 66], 8.6, 18);
    for (const [y, z, h] of [[0.86, -1.4, 5], [0.8, 1, 8], [0.88, 2.6, 3]] as const) b.kit.next().box([132, 24, 34], b.on([9.6, b.trunk * y, z]), [0.8, h, 1.3]);
  },
});
const vampire = manlike({
  skin: PALLID, leg: 36, trunk: 30, arm: 14.5, limb: 4.4, shoulders: 14, waist: 8, stoop: 0, head: 0.9, claws: true, sleeves: [42, 36, 48], feet: 'boots', boots: [30, 26, 34],
  face: vampireHead(PALLID, [32, 28, 36], false),
  dress(b) {
    const lining: Rgb = [146, 26, 40];
    vest(b, [42, 36, 48], 0, 0.94);
    b.kit.next().sheet([236, 232, 224], [0.92, 0.5].map((q) => [-1, 1].map((z): V => b.on([12, b.trunk * q, z * (q > 0.7 ? 4 : 1)]))));
    b.kit.next().ball(lining, b.on([12, b.trunk * 0.9, 0]), 2);
    // The cloak and its high collar.
    const open = b.pose === 'cast' || b.pose === 'windup' ? 14 : b.pose === 'down' ? 8 : 0;
    const fall = [1, 0.66, 0.33, 0].map((q) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((z): V => add(b.on([-10 - (1 - q) * 9 + Math.abs(z) * 4, b.trunk * q * 0.96, z * (14 + (1 - q) * (8 + open))]), [0, q ? 0 : -24, 0])));
    b.kit.next().sheet([34, 28, 40], fall);
    b.kit.next().sheet(lining, fall.map((r) => r.map((p) => add(p, [1.2, 0, 0]))));
    for (const s of BOTH) b.kit.next().spike(lining, b.on([-5, b.trunk * 0.92, s * 8]), b.on([-9, b.trunk * 1.38, s * 13]), 6, 0.35);
  },
});
const MIST: Rgb = [196, 204, 220];
/** Only a mist in the shape of nothing, with two eyes in it. */
const mist: SrdBuild = (kit, stance) => {
  const down = stance === 'down';
  const stir = at({ step1: 1, step2: -1, windup: 2, strike: 3, cast: 4, hurt: -1.8, dodge: -2.6, kneel: 0.5, use: 1.5 }, stance);
  const lean = at({ strike: 12, windup: -6, hurt: -9, dodge: -12 }, stance);
  const high = down ? 0.4 : at({ kneel: 0.8, cast: 1.3, windup: 1.15, hurt: 0.85 }, stance, 1);
  const flat = down ? 0.55 : 1;
  const drift = stir * 0.3;
  const top = down ? 0.55 : high;
  // All one thing and all of its own light: no line goes round a layer. The tones alone tell them apart.
  kit.next().as('glow', () => {
    // [how wide, where it begins, how high it swells, how far it leans, how ragged]
    const layers = [[34, 0.6, 4.6, 0.2, 1], [26, 3.8, 5, 0.45, 0.9], [19, 7.6, 5.4, 0.7, 0.75], [15, 11.4, 8, 1, 0.7]] as const;
    layers.forEach(([wide, from, swell, leans, ragged], k) => {
      const last = k === layers.length - 1;
      /** A point of this layer: `p` from its rim (0) to its middle (1), `t` round it; the front of the top one has a dent. */
      const on = (p: number, t: number): V => {
        const torn = 1 + (0.17 * Math.sin(t * 3 + k * 2 + drift) + 0.11 * Math.sin(t * 7 - k + drift) + 0.07 * Math.sin(t * 13 + k)) * ragged * (1 - p);
        const dent = last ? 3.6 * Math.exp(-((Math.atan2(Math.sin(t), Math.cos(t)) / 0.55) ** 2) - ((p - 0.45) / 0.2) ** 2) : 0;
        const r = wide * Math.cos((p * Math.PI) / 2) ** 0.75 * torn - dent;
        return [Math.cos(t) * r + lean * leans, (from + swell * Math.sin((p * Math.PI) / 2) ** (last ? 1 : 0.7)) * top, Math.sin(t) * r];
      };
      const around = (p: number) => Array.from({ length: 41 }, (_, n) => on(p, ((n % 40) / 40) * Math.PI * 2));
      const bands = last ? 10 : 6;
      for (let b = 0; b < bands; b++) {
        const p = (b + 0.5) / bands;
        kit.sheet(shade(MIST, last ? 0.82 + 0.2 * p : 1 - 0.22 * p + k * 0.012), [around(b / bands), around((b + 1) / bands)]);
      }
      if (last) {
        // The face: a shadow in the dent, and two small lights deep in it.
        const spot = (p: number, t: number, off: number): V => { const [x, y, z] = on(p, t); return [x + off, y, z]; };
        const hollow = (c: Rgb, t: number, p: number, wideBy: number, highBy: number, off: number) => kit.sheet(c, [-1, -0.7, 0, 0.7, 1].map((v) => [-1, -0.5, 0, 0.5, 1].map((u) => spot(p + v * highBy, t + u * wideBy * Math.sqrt(Math.max(0.04, 1 - v * v)), off))));
        for (const s of BOTH) hollow(shade(MIST, 0.66), s * 0.34, 0.47, 0.22, 0.13, 0.35);
        if (roars(stance)) hollow(shade(MIST, 0.56), 0, 0.22, 0.17, 0.1, 0.4);
        kit.kept(() => { for (const s of BOTH) hollow(shut(stance) ? [110, 40, 50] : [255, 56, 46], s * 0.34, 0.47, 0.13, shut(stance) ? 0.025 : 0.065, 0.75); });
      }
    });
    // Its torn ends, that lie down and run out along the floor.
    for (let k = 0; k < 11; k++) {
      const t = k * 0.571 + Math.sin(k * 4.1) * 0.2 + drift * 0.3;
      const [near, long, wide] = [k % 3 === 2 ? 19 : 27, 13 + ((k * 7) % 5) * 2.2, 3.4 + (k % 3)];
      const line = (side: number) => Array.from({ length: 8 }, (_, i): V => {
        const q = i / 7; const out = Math.min(46, near + long * q); const a = t + Math.sin(q * 3.4 + k + stir) * 0.16 * (k % 2 ? 1 : -1) + q * q * 0.22 * (k % 2 ? 1 : -1);
        const half = side * wide * (1 - q) ** 1.2;
        return [Math.cos(a) * out - Math.sin(a) * half + lean * 0.2, (3.4 - q * 2.8 - Math.abs(side) * 0.5) * flat + 0.3, Math.sin(a) * out + Math.cos(a) * half];
      });
      kit.sheet(shade(MIST, 0.92 + (k % 3) * 0.04), [line(1), line(0), line(-1)]);
    }
    // Dark only underneath, against the floor.
    kit.sheet([112, 118, 150], [0.05, 30].map((r) => Array.from({ length: 25 }, (_, n): V => { const t = ((n % 24) / 24) * Math.PI * 2; const w = r * (1 + 0.14 * Math.sin(t * 5 + drift)); return [Math.cos(t) * w, 0.3, Math.sin(t) * w]; })));
  });
};
const SNAKE: Rgb = [112, 140, 62];
const STONY: Rgb = [156, 182, 128];
const medusa = manlike({
  skin: STONY, leg: 34, trunk: 28, arm: 13.5, limb: 4.2, shoulders: 11.6, waist: 7.4, stoop: 0.06, head: 1, weapon: 'bow',
  face(kit, hurt, open) {
    kit.ball(STONY, [0, 0, 0], [9.8, 11.2, 9.4]);
    kit.ball(STONY, [3, -6, 0], [6.4, 5.2, 6]);
    kit.spike(STONY, [9, -1, 0], [12.4, -3, 0], 1.8);
    kit.kept(() => kit.as('glow', () => { for (const s of BOTH) kit.next().ball(hurt ? DARK : [255, 236, 90], [9, 1.2, s * 3.8], [1.4, hurt ? 0.8 : 2.2, 2.6]); }));
    mouth(kit, [[0, 0, 9.8, 11.2, 9.4], [3, -6, 6.4, 5.2, 6]], -6.4, 2.8, open ? 2 : 0, 'up');
    // Snakes for hair, each with a head of its own.
    for (const [n, [x, y, z]] of ([[6, 15, 3], [2, 16, -7], [-4, 19, 2], [-8, 12, 11], [-9, 13, -11], [-15, 6, 0], [-10, -4, 12], [-11, -5, -12], [0, 10, 14], [1, 9, -14]] as [number, number, number][]).entries()) {
      const wave = (n % 2 ? 3 : -3) * (open ? 1.6 : 1);
      const end: V = [x + 4 + (open ? 3 : 0), y + wave, z * 1.3];
      kit.next().pipe(shade(SNAKE, n % 2 ? 1 : 1.2), [[x * 0.4, 6, z * 0.4], [x, y - wave, z * 0.9], end], 2.6, 1.8);
      kit.ball(shade(SNAKE, 1.3), end, [3, 2, 2.4]);
      kit.kept(() => kit.ball([220, 60, 50], add(end, [2.4, 0.8, 0]), 0.9));
    }
  },
  dress(b) {
    const linen: Rgb = [134, 84, 148];
    vest(b, linen, 0, 0.82);
    gown(b, linen, 8.6, 5);
    b.kit.next().limb(GOLD, b.on([0, 0, 0]), b.on([0, 3, 0]), 9.4, 9.2, 0.82);
    sash(b, 1.8, GOLD);
  },
});

// ---------- plants ----------

const BARK: Rgb = [128, 90, 56];
const LEAF: Rgb = [82, 134, 52];
const crownOf = (kit: Kit, at_: V, r: number, c: Rgb = LEAF) => {
  kit.as('leaf', () => {
    kit.next().ball(c, at_, [r, r * 0.8, r]);
    for (let n = 0; n < 9; n++) { const t = n * 2.4; if (n % 2 === 0) kit.next(); kit.ball(shade(c, [0.82, 1, 1.18][n % 3]!), add(at_, [Math.cos(t) * r * 0.8, Math.sin(n * 1.7) * r * 0.55, Math.sin(t) * r * 0.8]), r * 0.55); }
  });
};
const tree = (o: { bark: Rgb; leaf: Rgb; broad: number; arm: number; crown: number; beard: boolean }): SrdBuild => made('wood', {
  skin: o.bark, leg: 28, trunk: 42, arm: o.arm, limb: 6 * o.broad, shoulders: 17 * o.broad, waist: 12 * o.broad, stoop: 0.08, head: 0.8, feet: 'claws', fists: shade(o.bark, 0.82),
  // The face is a hollow of the trunk, under the crown.
  face(kit, hurt, open) {
    kit.limb(o.bark, [-1, -14, 0], [-1, 10, 0], 12.4, 9.6);
    for (const s of BOTH) {
      kit.next().ball(shade(o.bark, 0.4), [10, 1.6, s * 4.6], [2.4, 3.2, 3.4]);
      kit.kept(() => kit.as('glow', () => { if (!hurt) kit.ball([255, 214, 80], [11.8, 1.4, s * 4.4], 1.5); }));
      kit.next().pipe(shade(o.bark, 1.2), [[10, 7, s * 1], [11, 6, s * 6], [8, 8.6, s * 10]], 2.4, 1.2);
    }
    kit.next().spike(o.bark, [9, 0, 0], [17, -6, 0], 3.4);
    kit.next().ball([48, 28, 22], [10.4, -9.6, 0], [2.4, open ? 4.4 : 1.6, 5]);
    if (o.beard) kit.as('leaf', () => { for (const z of [-6, -2, 2, 6]) kit.next().spike([142, 160, 92], [9, -12, z], [12, -26 + Math.abs(z), z * 1.2], 3.4); });
    crownOf(kit, [-4, 15, 0], o.crown, o.leaf);
    for (const s of BOTH) kit.next().pipe(o.bark, [[-2, 7, s * 6], [-3, 18, s * 15], [0, 27, s * 19]], 3, 0.9);
  },
  dress(b) {
    // Ridges of bark, knots and roots.
    for (let n = 0; n < 7; n++) { const t = (n / 7) * Math.PI * 2 + 0.3; b.kit.next().rod(shade(o.bark, n % 2 ? 0.7 : 1.22), [0.05, 0.5, 0.92].map((q) => b.on([Math.cos(t) * (10 + q * 4) * o.broad, b.trunk * q, Math.sin(t + q * 0.4) * (13 + q * 5) * o.broad])), 2); }
    b.kit.next().ball(shade(o.bark, 0.55), b.on([12 * o.broad, b.trunk * 0.4, -5]), [2, 3.6, 3]);
    for (const s of BOTH) crownOf(b.kit, b.on([-5, b.trunk * 1.02, s * 18 * o.broad]), o.crown * 0.55, o.leaf);
    for (let n = 0; n < 5; n++) { const z = (n - 2) * 5.4 * o.broad; b.kit.next().spike(shade(o.bark, 0.86), add(b.hips, [0, 0, z * 0.6]), add(b.hips, [n % 2 ? 8 : -9, -13, z * 1.3]), 3.4); }
  },
  over(b, arms) {
    for (const [i, { elbow, end }] of arms.entries()) {
      const way = new THREE.Vector3(...add(end, elbow, -1)).normalize().toArray() as V;
      for (const n of [-1, 0, 1]) b.kit.next().spike(o.bark, end, add(add(end, way, 12), [0, n * 4, n * 3]), 2.6);
      b.kit.as('leaf', () => b.kit.next().ball(shade(o.leaf, i ? 0.9 : 1.1), add(elbow, [-3, 4, 0]), [5.4, 4, 5.4]));
    }
  },
});
const treant = tree({ bark: BARK, leaf: LEAF, broad: 1.1, arm: 19, crown: 17, beard: true });
const awakenedTree = tree({ bark: [112, 100, 84], leaf: [150, 146, 58], broad: 0.82, arm: 18, crown: 15, beard: false });
const awakenedShrub: SrdBuild = (kit, stance) => {
  const down = stance === 'down';
  const step = at({ step1: 8, step2: -8 }, stance);
  const low = at({ kneel: -6, hurt: -3, cast: 5, windup: 4 }, stance);
  const whole = down ? moved(20, 10, 0).multiply(tipped(Math.PI / 2 - 0.1)) : moved(lunge(stance), 0, 0).multiply(tipped(at({ strike: -0.35, windup: 0.25, hurt: 0.3, dodge: 0.3 }, stance)));
  kit.within(whole, () => {
    kit.as('wood', () => {
      for (const s of BOTH) {
        const foot: V = [step * s + 3, 2, s * 10];
        kit.next().pipe(BARK, [[0, 22 + low, s * 4], [-4 + step * s * 0.5, 12, s * 9], foot], 4, 2);
        for (const z of [-1, 1]) kit.spike(BARK, foot, add(foot, [9, -1.4, z * 4]), 1.8);
        const hand: V = [at({ strike: 30, windup: -6, cast: 14 }, stance, 14), at({ windup: 52, cast: 56, strike: 30, hurt: 26 }, stance, 24) + low, s * 26];
        kit.next().pipe(BARK, [[2, 30 + low, s * 9], [2, 36 + low, s * 22], hand], 3.2, 1.6);
        for (const y of [-4, 2, 7]) kit.spike(BARK, hand, add(hand, [8, y, s * 3]), 1.4);
      }
    });
    crownOf(kit, [-5, 34 + low, 0], 18);
    crownOf(kit, [-4, 48 + low, 0], 11, shade(LEAF, 1.15));
    kit.as('wood', () => kit.next().ball([96, 68, 44], [13, 33 + low, 0], [8, 15, 17]));
    for (const s of BOTH) {
      kit.next().ball([40, 26, 20], [19.6, 38 + low, s * 7], [2, 5, 5.4]);
      kit.kept(() => kit.as('glow', () => kit.next().ball(shut(stance) ? [120, 100, 40] : [255, 214, 80], [21.2, 38 + low, s * 7], [1.6, shut(stance) ? 0.9 : 3, 3.4])));
      kit.as('wood', () => kit.next().pipe(BARK, [[20, 43 + low, s * 2], [21, 45 + low, s * 7], [18, 47 + low, s * 13]], 2.4, 1.2));
    }
    kit.next().ball(DARK, [20.6, 26 + low, 0], [1.8, roars(stance) ? 5 : 2, 8]);
    if (roars(stance)) for (const z of [-5, 0, 5]) kit.spike(BARK, [21.6, 30.4 + low, z], [22, 26.4 + low, z], 1.6);
    for (const [y, z] of [[52, 8], [40, -17], [28, 16]] as const) kit.next().ball([200, 60, 60], [6, y + low, z], 2.4);
  });
};
const MOSS: Rgb = [86, 112, 56];
const shamblingMound: SrdBuild = (kit, stance) => {
  const down = stance === 'down';
  const step = at({ step1: 9, step2: -9 }, stance);
  const x = lunge(stance);
  const high = down ? 0.42 : at({ windup: 1.1, cast: 1.12, hurt: 0.92, dodge: 0.88, kneel: 0.78 }, stance, 1);
  const rot: Rgb = [112, 88, 52];
  kit.as('leaf', () => {
    for (const s of BOTH) {
      kit.next().limb(shade(MOSS, 0.66), [x * 0.3, 30 * high, s * 11], [step * s + (down ? 20 : 0), 3, s * 16], 9, 11);
      kit.ball(shade(MOSS, 0.6), [step * s + (down ? 24 : 5), 4, s * 16], [13, 5, 11]);
    }
    kit.next().ball(MOSS, [x * 0.5, 40 * high, 0], [24, 26 * high, 25]);
    kit.ball(MOSS, [x * 0.8 + 3, 62 * high, 0], [20, 17 * high, 20]);
    kit.next().ball(shade(MOSS, 1.12), [x + 8, 76 * high, 0], [13, 11 * high, 13]);
    // Hanging weed and roots, all round it.
    for (let n = 0; n < 34; n++) {
      const t = n * 2.39;
      const q = ((n * 5) % 17) / 17;
      const r = 26 - q * 9;
      const p: V = [x * (0.4 + q * 0.5) + Math.cos(t) * r * 0.9, (28 + q * 52) * high, Math.sin(t) * r];
      kit.next().pipe(n % 4 === 0 ? rot : shade(MOSS, 0.8 + (n % 3) * 0.22), [p, add(p, [Math.cos(t) * 5, -6 * high, Math.sin(t) * 5]), add(p, [Math.cos(t) * 6 - step * 0.2, -20 * high, Math.sin(t) * 6])], 3, 0.9);
    }
    for (const s of BOTH) {
      const hand: V = down ? [x + 24, 5, s * 42] : [x + at({ windup: -4, strike: 46, cast: 22, hurt: 4 }, stance, 24), at({ windup: 82, cast: 86, strike: 36, hurt: 52, kneel: 22 }, stance, 18), s * (stance === 'strike' ? 14 : 34)];
      const shoulder: V = [x * 0.7, 58 * high, s * 19];
      const elbow: V = add(between(shoulder, hand, 0.5), [-6, stance === 'windup' ? 8 : -4, s * 9]);
      kit.next().pipe(MOSS, [shoulder, elbow], 9, 7);
      kit.next().pipe(shade(MOSS, 0.86), [elbow, hand], 7, 8.6);
      for (const [y, z] of [[-6, -4], [1, 0], [-4, 5]] as const) kit.next().pipe(rot, [hand, add(hand, [9, y, z]), add(hand, [13, y - 8, z * 1.6])], 2.6, 0.9);
    }
  });
  kit.kept(() => kit.as('glow', () => { for (const s of BOTH) kit.next().ball(shut(stance) ? [90, 90, 40] : [236, 240, 90], [x + 19.4, 76 * high, s * 5], [1.8, shut(stance) ? 0.8 : 2, 2.6]); }));
  if (roars(stance)) kit.next().ball([34, 28, 20], [x + 20, 66 * high, 0], [3, 5, 8]);
  for (const [px, py, pz, c] of [[20, 52, -13, [224, 190, 80]], [-14, 80, 8, [200, 80, 90]], [10, 40, 22, [224, 190, 80]]] as const) kit.next().ball(c as unknown as Rgb, [px + x * 0.5, py * high, pz], 3);
};

// ---------- birds ----------

interface Bird { body: Rgb; chest: Rgb; head: Rgb; wing: Rgb; beak: Rgb; leg: Rgb; eye: Rgb; span: number; more?(kit: Kit): void }
const bird = (o: Bird): SrdBuild => (kit, stance) => {
  const down = stance === 'down';
  const y = down ? 14 : at({ idle: 42, step1: 46, step2: 38, windup: 52, strike: 32, cast: 45, hurt: 38, dodge: 54, kneel: 24, use: 38 }, stance);
  // A great wing that is beaten down would leave the picture.
  const up = down ? -0.2 : stance === 'kneel' ? 0.4 : Math.max(-0.2, at(BEAT, stance));
  const pitch = down ? 0.1 : at({ idle: 0.34, step1: 0.26, step2: 0.42, windup: 0.75, strike: 0.15, hurt: 0.6, dodge: 0.55, kneel: 0.9 }, stance, 0.34);
  const roll = down ? new THREE.Matrix4().makeRotationX(0.75) : new THREE.Matrix4();
  kit.within(moved(lunge(stance), y, 0).multiply(roll), () => {
    kit.within(tipped(pitch), () => {
      kit.as('feather', () => {
        for (const s of BOTH) feathers(kit, o.wing, shade(o.wing, 1.25), [3, 6, s * 8], s, o.span * (down ? 0.4 : stance === 'kneel' ? 0.55 : 1), up, o.span * 0.46);
        for (const z of [-2, -1, 0, 1, 2]) kit.next().spike(shade(o.wing, z % 2 ? 0.8 : 1), [-10, -1, z * 2.6], [-33 + Math.abs(z) * 2, -6, z * 7], 4.4, 0.4);
        kit.next().ball(o.body, [0, 0, 0], [17, 12, 11]);
        kit.next().ball(o.chest, [6, -2.6, 0], [11, 9.6, 9.4]);
      });
    });
    const talons = stance === 'strike';
    for (const s of BOTH) {
      const from: V = [-2, -7, s * 5];
      const foot: V = talons ? [22, -14 + s * 2, s * 7] : down ? [-16, -4, s * 9] : [stance === 'windup' ? 8 : 0, -21, s * 6.4];
      kit.as('feather', () => kit.next().limb(o.body, from, between(from, foot, 0.5), 4.4, 3));
      kit.next().limb(o.leg, between(from, foot, 0.45), foot, 2.2, 1.7);
      for (const [fx, fz] of [[1, -1], [1.2, 0], [1, 1], [-0.8, 0]] as const) {
        const toe = add(foot, [fx * 6, talons ? 3 : -1.6, fz * 3.4]);
        kit.next().limb(o.leg, foot, toe, 1.5, 1);
        kit.kept(() => kit.spike([52, 42, 38], toe, add(toe, [fx * 2.6, -2.4, 0]), 1.1));
      }
    }
    const h: V = [at({ strike: 22, windup: 9, hurt: 8 }, stance, 14), at({ strike: 6, windup: 19, hurt: 12, kneel: 18, cast: 18 }, stance, 14), 0];
    kit.within(moved(...h).multiply(tipped(down ? -0.3 : at({ strike: -0.35, windup: 0.25, cast: 0.5, hurt: 0.3 }, stance))), () => {
      const open = roars(stance);
      kit.as('feather', () => {
        kit.next().limb(o.head, [-7, -8, 0], [0, 0, 0], 7.4, 6.6);
        kit.ball(o.head, [0, 0, 0], [8.4, 7.6, 7.2]);
      });
      kit.next().pipe(o.beak, [[6, 1, 0], [12.4, 0, 0], [15, -2.6, 0], [14.4, -6, 0]], 3.6, 0.9);
      kit.next().pipe(shade(o.beak, 0.8), [[6, -2.4, 0], [12, open ? -9 : -3.6, 0]], 2.2, 0.8);
      beastEyes(kit, shut(stance), [4.6, 1.8, 5.4], 1.9, o.eye, shade(o.head, 0.6));
      o.more?.(kit);
    });
  });
};
const eagle = bird({ body: [112, 76, 48], chest: [142, 102, 66], head: [240, 236, 224], wing: [90, 62, 44], beak: [244, 188, 50], leg: [232, 184, 62], eye: [250, 214, 60], span: 50 });
const giantEagle = bird({
  body: [164, 112, 52], chest: [206, 164, 96], head: [208, 160, 80], wing: [128, 80, 40], beak: [240, 190, 70], leg: [226, 176, 66], eye: [255, 160, 40], span: 56,
  more(kit) { kit.as('feather', () => { for (const [y, z] of [[9, 0], [8, 4], [8, -4]] as const) kit.next().spike([128, 80, 40], [-3, 5, z * 0.6], [-17, y + 6, z * 1.8], 3, 0.5); }); },
});
const hawk = bird({
  body: [134, 110, 96], chest: [226, 208, 180], head: [112, 100, 98], wing: [104, 80, 68], beak: [70, 66, 76], leg: [232, 184, 62], eye: [240, 120, 40], span: 42,
  more(kit) { kit.next().box([232, 222, 202], [2.4, 4.6, 5.6], [8, 1.2, 1.6]); kit.box([232, 222, 202], [2.4, 4.6, -5.6], [8, 1.2, 1.6]); },
});
const bloodHawk = bird({
  body: [150, 52, 44], chest: [198, 106, 76], head: [172, 46, 40], wing: [112, 34, 36], beak: [60, 46, 46], leg: [196, 152, 80], eye: [255, 220, 70], span: 44,
  more(kit) { kit.as('feather', () => { for (const x of [0, -4, -8]) kit.next().spike([92, 26, 30], [x, 5, 0], [x - 9, 15, 0], 2.8, 0.5); }); },
});
const roc = bird({
  body: [96, 70, 62], chest: [188, 146, 96], head: [226, 212, 190], wing: [70, 52, 56], beak: [220, 148, 56], leg: [196, 140, 70], eye: [255, 90, 40], span: 62,
  more(kit) {
    kit.as('feather', () => { for (const [y, z] of [[21, 0], [17, 5], [17, -5]] as const) kit.next().spike([168, 62, 44], [-1, 6, z * 0.4], [-13, y, z], 3.2, 0.5); });
    kit.next().ball([168, 62, 44], [8, -5, 0], [2.4, 3.6, 2]);
  },
});
const raven = bird({ body: [46, 46, 60], chest: [62, 62, 80], head: [46, 46, 60], wing: [40, 40, 54], beak: [74, 74, 86], leg: [78, 72, 76], eye: [96, 70, 48], span: 46 });
const vulture = bird({
  body: [86, 66, 54], chest: [108, 84, 66], head: [204, 134, 118], wing: [70, 54, 48], beak: [224, 204, 160], leg: [190, 170, 140], eye: [84, 60, 40], span: 52,
  // A bare head on a bare neck, out of a ruff.
  more(kit) {
    kit.next().pipe([204, 134, 118], [[-8, -9, 0], [-7, -3, 0], [-2, 0, 0]], 3.8, 4.4);
    for (let n = 0; n < 11; n++) { const t = (n / 11) * Math.PI * 2; kit.next().ball(n % 2 ? [240, 232, 214] : [220, 208, 188], [-10 + Math.sin(t) * 2, -10 + Math.cos(t) * 4.6, Math.sin(t) * 7], 3.6); }
  },
});
/** Many small ravens that fly as one. */
const ravens: SrdBuild = (kit, stance, accent) => {
  const down = stance === 'down';
  const stir = at({ step1: 0.5, step2: -0.5, windup: 1.1, strike: 1.9, cast: 2.6, hurt: -0.9, dodge: -1.5, kneel: 0.3, use: 0.8 }, stance);
  const moves: Stance[] = ['idle', 'step1', 'step2', 'windup'];
  for (let n = 0; n < 7; n++) {
    const t = stir + n * 2.4;
    const r = n === 0 ? 0 : 18 + (n % 3) * 9;
    const p: V = down
      ? [Math.cos(t) * r * 1.3, 0, Math.sin(t) * r]
      : [Math.cos(t) * r + lunge(stance) * 1.6, at({ strike: -8, cast: 10, kneel: -18, hurt: -4 }, stance) + (n % 4) * 13 - 6 + Math.sin(t * 2) * 5, Math.sin(t) * r];
    const turn = new THREE.Matrix4().makeRotationY(down ? t : Math.sin(t) * 0.35);
    kit.within(moved(...p).multiply(moved(0, down ? 0 : 20, 0)).multiply(turn).multiply(sized(0.55)), () => {
      kit.next();
      raven(kit, down ? 'down' : moves[(n + (stance === 'idle' ? 0 : 1)) % 4]!, accent);
    });
  }
};

// ---------- sharks ----------

interface Shark { top: Rgb; belly: Rgb; thick: number; fin: number; patches?: Rgb; blunt?: boolean; scarred?: boolean; more?(kit: Kit): void }
/** Stations from the snout to the tail: x, and how thick there against the thickest. */
const SNOUTED: [number, number][] = [[54, 0.04], [50, 0.2], [42, 0.46], [32, 0.7], [20, 0.92], [8, 1], [-4, 0.95], [-16, 0.73], [-28, 0.46], [-40, 0.24]];
const BLUNT: [number, number][] = [[43, 0.06], [41, 0.42], [36, 0.66], [28, 0.86], [18, 0.97], [6, 1], [-6, 0.93], [-18, 0.7], [-29, 0.44], [-40, 0.22]];
/** Swimming a little over the ground; on its side when it is dead. */
const shark = (o: Shark): SrdBuild => (kit, stance) => {
  const down = stance === 'down';
  const sway = at({ idle: 5, step1: 13, step2: -13, windup: -10, strike: 4, cast: -4, hurt: 12, dodge: -15, kneel: 8, use: 0 }, stance);
  const open = roars(stance) || stance === 'hurt';
  const y = down ? o.thick * 0.7 : at({ windup: 40, strike: 30, cast: 40, dodge: 42, kneel: 22 }, stance, 34);
  const whole = moved(lunge(stance) * 1.4, y, 0).multiply(down ? new THREE.Matrix4().makeRotationX(Math.PI / 2 - 0.2) : tipped(at({ windup: 0.3, strike: -0.08, hurt: 0.22, dodge: 0.15 }, stance)));
  const t = o.thick;
  const shape = o.blunt ? BLUNT : SNOUTED;
  const bent = (x: number) => sway * Math.max(0, (8 - x) / 48) ** 1.6;
  const thick = (x: number) => {
    const i = Math.max(1, shape.findIndex(([px]) => px <= x));
    const [[x0, r0], [x1, r1]] = [shape[i - 1]!, shape[i]!];
    return t * (r0 + ((r1 - r0) * (x0 - x)) / (x0 - x1));
  };
  /** On the skin: `a` goes round, 0 at the side of z, a quarter on the back. `out`: so far over it. */
  const skin = (x: number, a: number, side = 1, out = 0, r = thick(x)): V => [x, Math.sin(a) * (r + out) - (x > 30 ? (x - 30) * -0.06 : 0), bent(x) + side * Math.cos(a) * (r * 0.9 + out)];
  const loft = (c: Rgb, from: number, to: number) => kit.sheet(c, shape.map(([x, r]) => Array.from({ length: 13 }, (_, i) => skin(x, from + ((to - from) * i) / 12, 1, 0, r * t))));
  kit.within(whole, () => {
    kit.as('hide', () => {
      kit.next();
      loft(o.top, -0.3, Math.PI + 0.3);
      loft(o.belly, Math.PI + 0.3, Math.PI * 2 - 0.3);
      // The mouth, under the snout.
      const drop = open ? t * 0.55 : 0;
      for (const s of BOTH) kit.next().rod(MOUTH, [40, 34, 28, 23].map((x, i) => skin(x, -0.55 - (i === 3 ? 0 : 0.2), s, 0.2)), open ? 1.4 : 0.8);
      if (open) {
        kit.next().sheet(MOUTH, [22, 28, 34, 40].map((x) => [-2.3, -1.9, -1.57, -1.24, -0.84].map((a) => skin(x, a, 1, 0.3))));
        kit.next().limb(o.belly, skin(20, -1.57), [o.blunt ? 39 : 41, -t * 0.62 - drop, 0], t * 0.34, t * 0.12);
      }
      kit.kept(() => kit.as('eye', () => {
        for (let n = 0; n < 5; n++) for (const s of BOTH) {
          const p = skin(26 + n * 3.4, -0.72, s, 0.4);
          kit.spike(TOOTH, p, add(p, [0, open ? -4.6 : -2.2, 0]), 1.2);
          if (open) { const q: V = [p[0] - 2, -t * 0.62 - drop * (0.55 + n * 0.1) + 1, p[2] * 0.6]; kit.spike(TOOTH, q, add(q, [0, 3.6, 0]), 1.1); }
        }
      }));
      // The high fin on the back, the two at the sides, and the tail.
      kit.next().spike(o.top, [2, t * 0.86, 0], [-12, t * 0.86 + o.fin, bent(-12)], 9, 0.22);
      for (const s of BOTH) kit.next().spike(o.top, [8, -t * 0.5, s * t * 0.7], [-10, -t * 1.05, s * (t + o.fin)], 6.4, 0.25);
      kit.next().spike(o.top, [-37, 0, bent(-37)], [-56, t * 1.35, sway * 1.5], 6.4, 0.22);
      kit.spike(o.top, [-37, 0, bent(-37)], [-50, -t * 0.9, sway * 1.4], 5, 0.22);
      for (const s of BOTH) {
        if (o.patches) {
          kit.next().ball(o.patches, skin(28, 0.42, s, -1.6), [6.4, 3, 2.4]);
          kit.ball(o.patches, skin(-8, -0.3, s, -2), [11, t * 0.3, 3]);
        }
        // Old scars.
        if (o.scarred) for (const [x, a, run] of s > 0 ? [[4, 0.5, 7], [-4, 0.9, 6]] as const : [[24, 0.7, 6]] as const) kit.next().rod([196, 168, 170], [0, 0.5, 1].map((q) => skin(x - run * q, a - 0.22 * q, s, 0.15)), 0.5);
        // Gills: short lines.
        for (const x of [17, 13.6, 10.2]) kit.next().rod(shade(o.top, 0.5), [-0.28, 0, 0.3].map((a) => skin(x - a * 3, a, s, 0.25)), 0.55);
      }
      beastEyes(kit, shut(stance), skin(o.blunt ? 31 : 35, 0.32, 1, -0.6), 2, o.patches ? [70, 60, 66] : [190, 204, 210]);
    });
    o.more?.(kit);
  });
};
const reefShark = shark({
  top: [138, 128, 112], belly: [236, 232, 220], thick: 11, fin: 15,
  more(kit) { kit.next().spike([44, 40, 40], [-8.4, 21, 0.4], [-12.4, 27, 0.5], 2.6, 0.3); },
});
const hunterShark = shark({ top: [80, 108, 134], belly: [222, 232, 236], thick: 13, fin: 18 });
const giantShark = shark({ top: [84, 90, 100], belly: [206, 206, 200], thick: 18, fin: 22, scarred: true });
const orca = shark({ top: [36, 38, 48], belly: [244, 244, 240], patches: [244, 244, 240], thick: 17, fin: 27, blunt: true });

// ---------- aberrations ----------

/** A round mouth full of teeth, looking along x. */
const jawsOf = (kit: Kit, x: number, y: number, z: number, r: number, open: boolean) => {
  kit.next().ball(MOUTH, [x, y, z], [r * 0.4, open ? r : r * 0.45, r]);
  kit.kept(() => kit.as('eye', () => {
    for (let n = 0; n < 8; n++) {
      const t = (n / 8) * Math.PI * 2;
      const k = open ? 1 : 0.45;
      kit.spike(TOOTH, [x + r * 0.34, y + Math.cos(t) * r * k * 0.92, z + Math.sin(t) * r * 0.92], [x + r * 0.55, y + Math.cos(t) * r * k * 0.45, z + Math.sin(t) * r * 0.45], r * 0.14);
    }
  }));
};
const ABOLETH: Rgb = [76, 112, 104];
const aboleth: SrdBuild = (kit, stance) => {
  const down = stance === 'down';
  const sway = at({ step1: 11, step2: -11, windup: -7, strike: 5, hurt: 9, dodge: -10 }, stance);
  const rise = down ? -13 : at({ cast: 12, windup: 7, hurt: -4, kneel: -4 }, stance);
  const open = roars(stance);
  const x = lunge(stance);
  const belly: Rgb = [196, 142, 128];
  kit.as('slime', () => {
    const tailOf = bend(10, [x, 30 + rise, 0], [x - 26, 26 + rise, sway], [x - 40, 12, -sway], [x - 62, down ? 6 : 24, sway * 1.6]);
    kit.next().pipe(ABOLETH, tailOf, 17, 3);
    const end = tailOf.at(-1)!;
    for (const s of [1, -1]) kit.next().spike(shade(ABOLETH, 0.8), end, add(end, [-11, s * 13, 0]), 6, 0.22);
    kit.next().ball(ABOLETH, [x + 10, 33 + rise, 0], [25, 18, 18]);
    kit.next().ball(belly, [x + 14, 26 + rise, 0], [20, 11, 13]);
    for (const s of BOTH) kit.next().spike(shade(ABOLETH, 0.8), [x + 2, 27 + rise, s * 14], [x - 14, 14 + rise, s * 36], 9, 0.22);
    for (let n = 0; n < 4; n++) kit.next().spike(shade(ABOLETH, 0.62), [x + 8 - n * 9, 48 + rise - n * 2, 0], [x - 2 - n * 9, 61 + rise - n * 4, 0], 5, 0.25);
    // Four long tentacles from about the mouth.
    for (const [s, high] of [[1, 1], [-1, 1], [1, 0], [-1, 0]] as const) {
      const from: V = [x + 24, 25 + rise + high * 12, s * 11];
      const to: V = down ? [x + 38 + high * 14, 3, s * (34 - high * 8)]
        : stance === 'strike' ? [x + 66, 22 + high * 30, s * 12] : [x + 34 + high * 8, (high ? 50 : 6) + rise + (open ? 12 : 0), s * (30 + high * 4 + sway * 0.6)];
      kit.next().pipe(ABOLETH, bend(9, from, add(from, [18, high ? 16 : -10, s * 10]), add(to, [-18, high ? 10 : -6, s * 6]), to), 4.6, 1.4);
    }
  });
  jawsOf(kit, x + 33, 23 + rise, 0, 8, open);
  // Three eyes, one over the other.
  for (const [y, px] of [[46, 29], [39.4, 33], [32.8, 34.6]] as const) {
    kit.next().ball(shade(ABOLETH, 0.55), [x + px - 1, y + rise, 0], [3, 3.2, 6]);
    kit.kept(() => kit.as('eye', () => {
      if (shut(stance)) return kit.box(DARK, [x + px + 1.4, y + rise, 0], [1, 1, 8]);
      kit.ball([228, 70, 56], [x + px + 0.6, y + rise, 0], [2.4, 2.2, 4.6]);
      kit.ball(DARK, [x + px + 2.8, y + rise, 0], [0.8, 1.8, 1.2]);
    }));
  }
};
const SHELL: Rgb = [134, 70, 58];
const chuul: SrdBuild = (kit, stance) => {
  const down = stance === 'down';
  const step = at({ step1: 7, step2: -7 }, stance);
  const x = lunge(stance);
  const y = down ? 14 : at({ windup: 32, cast: 30, hurt: 22, dodge: 20, kneel: 16 }, stance, 26);
  const open = roars(stance);
  const whole = down ? moved(x, 44, 0).multiply(new THREE.Matrix4().makeRotationX(Math.PI)) : new THREE.Matrix4();
  kit.within(whole, () => kit.as('hide', () => {
    for (const s of BOTH) for (let n = 0; n < 3; n++) {
      const from: V = [x + 8 - n * 14, y - 3, s * 12];
      const foot: V = down ? [from[0] + 2, 44, s * (16 - n)] : [from[0] + 6 - n * 7 + step * (n % 2 ? -s : s), 1.5, s * (33 - n)];
      const [knee, end] = joint(from, foot, 20, 22, [0, 1, down ? s : 0]);
      kit.next().bone(SHELL, from, knee, 3.8, 3);
      kit.next().bone(shade(SHELL, 0.8), knee, end, 3, 1.2);
    }
    for (let n = 0; n < 4; n++) kit.next().ball(n % 2 ? shade(SHELL, 1.14) : SHELL, [x - 10 - n * 11, y + 1 - n * 2.4, 0], [10 - n, 9 - n * 1.4, 15 - n * 2.6]);
    for (const s of [-1, 0, 1]) kit.next().spike(shade(SHELL, 0.82), [x - 46, y - 6, s * 4], [x - 62, y - 9, s * 13], 5, 0.3);
    kit.next().ball(SHELL, [x + 8, y + 4, 0], [18, 14, 17]);
    for (let n = 0; n < 5; n++) kit.next().spike([232, 196, 150], [x + 14 - n * 8, y + 14, 0], [x + 9 - n * 8, y + 24, 0], 3);
    for (const s of BOTH) {
      // The great pincers.
      const from: V = [x + 14, y + 4, s * 15];
      const to: V = down ? [x + 26, y + 2, s * 36] : [x + at({ windup: 16, strike: 48, cast: 30, hurt: 22 }, stance, 34), y + at({ windup: 30, cast: 32, strike: 4, hurt: 14 }, stance, 6), s * (stance === 'strike' ? 14 : 30)];
      const [elbow, end] = joint(from, to, 19, 19, [-0.3, 0.4, s]);
      kit.next().bone(SHELL, from, elbow, 6, 5);
      kit.next().bone(shade(SHELL, 1.1), elbow, end, 5, 5.4);
      pincer(kit, [164, 84, 62], end, [1, 0, -s * 0.35], 1.2, stance !== 'strike' && !down);
      // Eyes on stalks.
      const eye: V = [x + 27, y + 17 - (shut(stance) ? 4 : 0), s * 9];
      kit.next().limb(SHELL, [x + 20, y + 9, s * 6], eye, 2.4, 2);
      kit.kept(() => kit.as('eye', () => { kit.next().ball([250, 206, 60], eye, 3.2); kit.ball(DARK, add(eye, [2.6, 0, 0]), [1, shut(stance) ? 0.5 : 2, 1.6]); }));
    }
    // Tentacles where a mouth would be.
    for (const [n, z] of [-7, -3.5, 0, 3.5, 7].entries()) {
      const wave = (n % 2 ? 5 : -3) + (open ? 7 : 0);
      kit.next().pipe([196, 140, 160], [[x + 23, y, z], [x + 30 + wave, y - 5, z * 1.3], [x + 30 + wave * 1.8, y - (open ? 6 : 15), z * 1.8]], 2.8, 1.1);
    }
  }));
};
const HIDE_OF_CLOAK: Rgb = [66, 52, 70];
/** A great ray that looks like a cloak, with a face on the underside. */
const cloaker: SrdBuild = (kit, stance) => {
  const down = stance === 'down';
  const up = down ? 0 : at(BEAT, stance);
  const y = down ? 7 : at({ windup: 56, strike: 40, cast: 52, hurt: 48, dodge: 60, kneel: 40 }, stance, 46);
  const tilt = down ? 0 : at({ idle: 0.72, step1: 0.56, step2: 0.86, windup: 1.3, strike: 0.5, cast: 1.2, hurt: 1.15, dodge: 0.6, kneel: 0.7, use: 0.9 }, stance);
  const fold = stance === 'strike' ? 16 : 0;
  kit.within(moved(lunge(stance), y, 0).multiply(tipped(tilt)), () => kit.as('hide', () => {
    // Head towards +x, wide wings; the belly faces down and ahead.
    const cloth = (dy: number, k: number) => [26, 14, 2, -12, -24].map((x, i) => [-1, -0.72, -0.42, -0.16, 0, 0.16, 0.42, 0.72, 1].map((z): V => {
      const a = Math.abs(z);
      const wide = [14, 40, 52, 34, 12][i]! * k;
      return [x - a * a * (i ? 14 : 4), dy + a * a * up * 30 - (down ? 0 : Math.sin(i * 1.3) * 2) + fold * a * a, z * wide];
    }));
    kit.next().sheet(HIDE_OF_CLOAK, cloth(1.4, 1));
    kit.next().sheet([176, 148, 130], cloth(-1.4, 0.9));
    kit.next().ball(HIDE_OF_CLOAK, [2, 1, 0], [26, 6.4, 11]);
    for (const s of BOTH) {
      kit.next().pipe(shade(HIDE_OF_CLOAK, 1.3), [[20, 1, s * 7], [6, 1 + up * 8, s * 30], [-12, 1 + up * 24 + fold, s * 48]], 3.4, 1);
      kit.next().spike([232, 220, 190], [22, 2, s * 9], [34, 4, s * 13], 2.8);
    }
    const whip = bend(9, [-18, 0, 0], [-32, -2, 8], [-38, down ? 0 : -6, -12], [stance === 'strike' ? 20 : -46, down ? 0 : -2, stance === 'strike' ? 34 : 14]);
    kit.next().pipe(HIDE_OF_CLOAK, whip, 4, 1);
    for (const s of [1, -1]) kit.next().spike([232, 220, 190], whip.at(-1)!, add(whip.at(-1)!, [-7, 0, s * 5]), 2);
    // The face, on the underside.
    for (const s of BOTH) kit.kept(() => kit.as('glow', () => kit.next().ball(shut(stance) ? [110, 50, 46] : [255, 84, 60], [16, -3.6, s * 6.4], [2.6, 1.4, 3])));
    kit.next().ball(MOUTH, [6, -4, 0], [roars(stance) ? 8 : 4, 2.4, 9]);
    kit.kept(() => kit.as('eye', () => { for (const z of [-6, -2, 2, 6]) kit.spike(TOOTH, [10, -5, z], [6, -7.4, z * 0.9], 1.6); }));
  }));
};
const FLESH: Rgb = [192, 120, 120];
/** A heap of flesh with mouths and eyes all over. */
const gibberingMouther: SrdBuild = (kit, stance) => {
  const down = stance === 'down';
  const x = lunge(stance);
  const stir = at({ step1: 0.6, step2: -0.6, windup: 1.2, strike: 2, cast: 2.8, hurt: -1, dodge: -1.6, use: 0.9 }, stance);
  const high = down ? 0.45 : at({ windup: 1.15, cast: 1.22, hurt: 0.85, dodge: 0.82, kneel: 0.7 }, stance, 1);
  const open = roars(stance);
  kit.as('slime', () => {
    kit.next().ball(shade(FLESH, 0.7), [x * 0.3, 3, 0], [down ? 46 : 36, 4.6, down ? 40 : 32]);
    kit.next().ball(FLESH, [x * 0.5, 18 * high, 0], [28, 20 * high, 27]);
    for (let n = 0; n < 9; n++) {
      const t = stir * 0.4 + n * 2.4;
      const r = 12 + (n % 3) * 7;
      kit.next().ball(n % 3 ? shade(FLESH, [1, 1.14][n % 3 - 1]!) : [126, 80, 124], [x * 0.8 + Math.cos(t) * r, (12 + ((n * 4) % 9) * 3.4) * high, Math.sin(t) * r], [13, 13 * high, 13]);
    }
    const lash = stance === 'strike';
    for (const [n, a] of [0.5, -0.7, 2.2, -2.4].entries()) {
      const to: V = [x + Math.cos(a) * (lash && n < 2 ? 60 : 44), lash && n < 2 ? 26 : 3, Math.sin(a) * (lash && n < 2 ? 22 : 40)];
      kit.next().pipe(shade(FLESH, 0.9), bend(7, [x * 0.5 + Math.cos(a) * 18, 14 * high, Math.sin(a) * 18], [x + Math.cos(a) * 34, 24 * high, Math.sin(a) * 30], add(to, [0, 14, 0]), to), 7, 2.4);
    }
  });
  for (const [px, py, pz, r, turn] of [[34, 22, 2, 11, 0], [27, 42, -18, 7, 0.6], [23, 12, 27, 7, -0.9], [-9, 30, -31, 7, 1.9], [-31, 20, 8, 7, 3], [4, 42, 28, 6, -1.4]] as const) {
    kit.within(moved(x * 0.6, 0, 0).multiply(new THREE.Matrix4().makeRotationY(turn)).multiply(moved(px, py * high, Math.abs(turn) > 0.3 ? 0 : pz)), () => jawsOf(kit, 0, 0, 0, r, open ? (px + pz) % 3 !== 0 : px === 34));
  }
  for (const [n, [a, py, r]] of ([[0.25, 36, 4], [-0.45, 30, 3.2], [0.9, 30, 2.8], [-1.2, 40, 3.6], [1.7, 24, 3], [-2.1, 22, 2.6], [2.8, 36, 3], [-0.1, 52, 3.6], [0.55, 10, 2.4], [-2.9, 44, 2.8]] as [number, number, number][]).entries()) {
    const p: V = [x * 0.7 + Math.cos(a) * 29, py * high, Math.sin(a) * 29];
    kit.kept(() => kit.as('eye', () => {
      kit.next().ball(shut(stance) || (stance === 'step1' && n % 3 === 0) ? shade(FLESH, 0.6) : [244, 232, 180], p, r * 1.35);
      if (!shut(stance)) kit.ball(DARK, add(p, [Math.cos(a) * r * 1.1, 0, Math.sin(a) * r * 1.1]), r * 0.66);
    }));
  }
};
const FILTH: Rgb = [142, 118, 82];
/** A round heap on three legs, with two long tentacles, an eye on a stalk and a mouth that is most of it. */
const otyugh: SrdBuild = (kit, stance) => {
  const down = stance === 'down';
  const x = lunge(stance);
  const step = at({ step1: 8, step2: -8 }, stance);
  const y = down ? 24 : at({ windup: 40, cast: 39, hurt: 33, dodge: 30, kneel: 26 }, stance, 36);
  const open = roars(stance) || stance === 'hurt';
  kit.as('hide', () => {
    for (const [n, [fx, fz]] of ([[14, 25], [14, -25], [-28, 0]] as [number, number][]).entries()) {
      const hip: V = [x + fx * 0.5, y - 10, fz * 0.6];
      const foot: V = down ? [x + fx * 1.7, 4, fz * 1.5] : [x + fx + step * (n === 1 ? -1 : 1), 4, fz];
      kit.next().limb(shade(FILTH, 0.82), hip, foot, 10, 7);
      kit.ball(shade(FILTH, 0.82), add(foot, [3, -0.6, 0]), [9.6, 4, 8.4]);
    }
    kit.next().ball(FILTH, [x, y, 0], [27, down ? 21 : 26, 27]);
    for (const [px, py, pz, r] of [[-18, 14, 13, 7], [-21, 4, -15, 8], [-6, 23, -9, 6], [2, 17, 19, 5], [-10, -6, 23, 6]] as const) kit.next().ball(shade(FILTH, 0.74), [x + px, y + py, pz], r);
    kit.next().ball(MOUTH, [x + 22, y - 3, 0], [8, open ? 14 : 3.4, 18]);
    kit.kept(() => kit.as('eye', () => {
      for (let n = -4; n <= 4; n++) {
        const z = n * 4;
        const gap = open ? 12 : 2.6;
        kit.spike(TOOTH, [x + 28 - n * n * 0.4, y - 3 + gap, z], [x + 29 - n * n * 0.4, y - 3 + gap - 6, z], 2);
        kit.spike(TOOTH, [x + 28 - n * n * 0.4, y - 3 - gap, z + 2], [x + 29 - n * n * 0.4, y - 3 - gap + 5, z + 2], 1.8);
      }
    }));
    for (const s of BOTH) {
      const from: V = [x + 8, y + 10, s * 22];
      const to: V = down ? [x + 36, 5, s * 54] : [x + at({ windup: -6, strike: 66, cast: 30, hurt: 14 }, stance, 38), at({ windup: 80, cast: 84, strike: 30, hurt: 44, kneel: 6 }, stance, 16) + (s > 0 ? 0 : 8), s * (stance === 'strike' ? 16 : 40)];
      kit.next().pipe(shade(FILTH, 1.12), bend(9, from, add(from, [6, 22, s * 26]), add(to, [-20, 18, s * 8]), to), 5.4, 2.4);
      // A flat end full of thorns.
      kit.next().ball([172, 116, 100], to, [8, 4, 6]);
      for (const [dx, dz] of [[7, 0], [3, 5], [3, -5], [-3, 6]] as const) kit.spike(HORN, add(to, [dx * 0.5, 0, dz * 0.5]), add(to, [dx * 1.4, -3, dz * 1.4]), 1.4);
    }
    const eye: V = [x + at({ strike: 22, hurt: -2 }, stance, 12), y + (down ? 14 : at({ hurt: 34, cast: 50, windup: 46 }, stance, 41)), 0];
    kit.next().pipe(FILTH, bend(6, [x, y + 20, 0], [x - 6, y + 34, 0], [x + 2, eye[1] + 6, 0], eye), 4.4, 3.4);
    kit.next().ball(FILTH, eye, 6.4);
    kit.kept(() => kit.as('eye', () => {
      if (shut(stance)) return kit.box(DARK, add(eye, [6, 0, 0]), [1.4, 1.2, 8]);
      kit.ball([244, 228, 150], add(eye, [3.6, 0, 0]), 4.4);
      kit.ball(DARK, add(eye, [7.4, 0, 0]), [1.2, 2.6, 2]);
    }));
  });
};

// ---------- beasts of two kinds, and the snake that guards ----------

const griffon: SrdBuild = (kit, stance) => {
  const down = stance === 'down';
  const white: Rgb = [236, 230, 214];
  const wing: Rgb = [128, 88, 52];
  const beast: BeastShape = {
    fur: [198, 150, 84], long: 46, back: 58, rump: 15, chest: 18, legs: 5, paw: [70, 56, 46], neck: [19, 19], thick: 10.4,
    head(k, _f, look) {
      k.as('feather', () => {
        k.next().limb(white, [-9, -10, 0], [0, 0, 0], 10, 9);
        k.ball(white, [0, 0, 0], [10.4, 9.8, 9]);
        for (const s of BOTH) k.next().spike(white, [-4, 7, s * 5], [-12, 18, s * 8], 3.4, 0.6);
        for (const [y, z] of [[-10, 7], [-10, -7], [-14, 0]] as const) k.next().spike(white, [-4, y * 0.5, z], [-13, y - 7, z * 1.3], 4, 0.5);
      });
      const beak: Rgb = [240, 184, 56];
      k.next().pipe(beak, [[7, 1.6, 0], [15, 0.6, 0], [18.6, -2.6, 0], [17.6, -7.4, 0]], 4.8, 1.1);
      k.next().pipe(shade(beak, 0.8), [[7, -3.4, 0], [14.6, look.open ? -11 : -5, 0]], 2.8, 1);
      beastEyes(k, look.shut, [6, 2.6, 6.8], 2.2, [250, 200, 50], [122, 84, 48]);
    },
    tail: cord(2.2, 34, undefined, [112, 72, 40]),
    coat(k, _f, top) {
      const p = top(0.72);
      for (const s of BOTH) k.as('feather', () => feathers(k, wing, shade(wing, 1.25), add(p, [2, -3, s * 7]), s, down ? 26 : 52, down ? -0.35 : at(BEAT, stance) * 0.65 + 0.3, 24));
    },
  };
  buildBeast(kit, beast, stance);
};
const NAGA: Rgb = [64, 140, 140];
/** A great serpent with the face of one who guards: a frill of gold, and calm eyes. */
const naga: SrdBuild = (kit, stance) => {
  const down = stance === 'down';
  const belly: Rgb = [232, 204, 120];
  const open = roars(stance);
  const [hx, hy] = down ? [42, 9] : at<[number, number]>({ step1: [20, 70], step2: [13, 72], windup: [-6, 82], strike: [44, 50], cast: [10, 86], hurt: [-6, 58], dodge: [-18, 62], kneel: [16, 46], use: [30, 44] }, stance, [16, 72]);
  coils(kit, NAGA, belly, stance, down ? [30, 8, 0] : [-6, 22, 0], 8.6);
  kit.as('scale', () => {
    const neck = down ? bend(5, [30, 8, 0], [34, 8, 0], [38, 9, 0], [hx - 2, hy, 0]) : bend(10, [-6, 22, 0], [-30, 42, 0], [hx - 26, hy - 16, 0], [hx - 3, hy - 4, 0]);
    kit.next().pipe(NAGA, neck, 8.6, 6.6);
    kit.next().pipe(belly, neck.slice(2).map((p) => add(p, [3.6, -1, 0])), 5.4, 4.6);
    for (let i = 1; i < neck.length - 1; i += 2) kit.next().spike(GOLD, add(neck[i]!, [-5, 2, 0]), add(neck[i]!, [-14, 8, 0]), 3, 0.35);
  });
  kit.within(moved(hx, hy, 0).multiply(tipped(down ? 0 : at({ strike: -0.2, cast: 0.25, hurt: 0.3 }, stance))), () => {
    for (let n = -4; n <= 4; n++) { const t = n * 0.42; kit.next().spike(n % 2 ? GOLD : [232, 232, 210], [-4, Math.cos(t) * 5, Math.sin(t) * 5], [-10, Math.cos(t) * (open ? 23 : 18), Math.sin(t) * (open ? 23 : 18)], 4.4, 0.35); }
    kit.as('scale', () => {
      kit.next().ball(NAGA, [0, 0, 0], [10, 9.6, 8.8]);
      kit.ball(NAGA, [6, -3, 0], [8, 5.4, 6.6]);
    });
    kit.next().ball(belly, [5, open ? -11 : -7.4, 0], [8, 2.8, 5.4]);
    if (open) { kit.next().ball(MOUTH, [8, -7.6, 0], [6, 3.4, 4.6]); fangs(kit, 12, -5, true, [-2.6, 2.6], 5, 1.1); }
    beastEyes(kit, shut(stance), [6.4, 2.4, 6.2], 2, [255, 236, 130], [42, 92, 100]);
    kit.kept(() => kit.as('glow', () => kit.next().ball([120, 230, 255], [9.6, 5.6, 0], 2)));
    kit.next().limb(GOLD, [-1, 6, 0], [-1, 8.6, 0], 8.4, 7.4);
  });
};

/** A little smaller, for who would reach over the edge of the photo with a weapon, a horn or a tail. */
const fitted = (k: number, build: SrdBuild): SrdBuild => (kit, stance, accent, weapon, held) => kit.within(sized(k), () => build(kit, stance, accent, weapon, held));

export const SRD_MORE = {
  'hill-giant': fitted(0.975, hillGiant), 'stone-giant': fitted(0.985, stoneGiant), 'frost-giant': fitted(0.965, frostGiant), 'fire-giant': fitted(0.945, fireGiant), 'cloud-giant': cloudGiant, 'storm-giant': fitted(0.945, stormGiant), ettin: fitted(0.975, ettin),
  'clay-golem': clayGolem, 'stone-golem': stoneGolem, 'iron-golem': fitted(0.905, ironGolem),
  balor: fitted(0.945, balor), 'pit-fiend': fitted(0.955, pitFiend), 'horned-devil': fitted(0.965, hornedDevil), 'ice-devil': iceDevil, 'barbed-devil': barbedDevil, 'bearded-devil': fitted(0.945, beardedDevil), 'bone-devil': fitted(0.98, boneDevil), 'chain-devil': chainDevil,
  erinyes: fitted(0.985, erinyes), succubus, 'night-hag': nightHag, vrock: fitted(0.945, vrock), glabrezu, hezrou, nalfeshnee, dretch, lemure, rakshasa, marilith: fitted(0.925, marilith), 'hell-hound': hellHound,
  'green-hag': greenHag, 'sea-hag': seaHag, lich, 'vampire-spawn': vampireSpawn, vampire, 'vampire-mist': mist, medusa,
  treant, 'awakened-tree': awakenedTree, 'awakened-shrub': awakenedShrub, 'shambling-mound': fitted(0.98, shamblingMound),
  raven, vulture, eagle, 'giant-eagle': giantEagle, hawk, 'blood-hawk': bloodHawk, roc, 'raven-swarm': ravens,
  'reef-shark': reefShark, 'hunter-shark': hunterShark, 'giant-shark': giantShark, 'killer-whale': orca,
  aboleth, chuul, cloaker, 'gibbering-mouther': gibberingMouther, otyugh, griffon: fitted(0.97, griffon), 'guardian-naga': fitted(0.945, naga),
} satisfies Record<string, SrdBuild>;
export type SrdMoreName = keyof typeof SRD_MORE;
/** Bodies of other files that fit a monster as they are. */
type Lent = 'unwound' | 'sewn-together';

/** The pictures of each group (art.ts), with the sign that a name which art.ts does not know gets by its type. */
const [FIEND, BIG, MADE, BIRD, FISH, ODD, PLANT] = [/^devil-mask$/, /^giant$/, /^golem-head$/, /^(eagle-head|paw-print)$/, /^(shark-jaws|paw-print)$/, /^brain-tentacle$/, /^tree-face$/];
const [VAMPIRE, WITCH] = [/^vampire-dracula$/, /^wizard-face$/];
/**
 * Words of a name on the map, in English and in Portuguese, then the creature and how high it is for its token. Without a
 * fourth value only a picture that many kinds share counts (bestiary.ts); with one, only a picture that it fits. The longer
 * name stands before the shorter one that is in it.
 */
export const SRD_KINDS = ([
  ['hill giant|gigantes? das? colinas?', 'hill-giant', 1.45, BIG], ['stone giant|gigantes? d[ae]s? pedras?', 'stone-giant', 1.55, BIG], ['frost giant|gigantes? d[oe] gelo', 'frost-giant', 1.65, BIG],
  ['fire giant|gigantes? d[oe] fogo', 'fire-giant', 1.6, BIG], ['cloud giant|gigantes? das? nuve(?:m|ns)', 'cloud-giant', 1.75, BIG], ['storm giant|gigantes? das? tempestades?', 'storm-giant', 1.85, BIG], ['ettin', 'ettin', 1.45, BIG],
  ['flesh golem|gole(?:m|ns) de carne', 'sewn-together', 1.2, MADE], ['clay golem|gole(?:m|ns) de (?:argila|barro)', 'clay-golem', 1.35, MADE], ['stone golem|gole(?:m|ns) de pedra', 'stone-golem', 1.45, MADE], ['iron golem|gole(?:m|ns) de ferro', 'iron-golem', 1.55, MADE],
  ['balor', 'balor', 1.6, FIEND], ['pit fiend|diabos? d[oa] (?:fosso|abismo)', 'pit-fiend', 1.6, FIEND], ['horned devil|diabos? (?:chifrudos?|cornudos?|com chifres)', 'horned-devil', 1.35, FIEND], ['ice devil|diabos? d[oe] gelo', 'ice-devil', 1.4, FIEND],
  ['barbed devil|diabos? (?:farpados?|espinhosos?)', 'barbed-devil', 1.05, FIEND], ['bearded devil|diabos? barbad[oa]s?|diabos? barbudos?', 'bearded-devil', 1, FIEND], ['bone devil|diabos? (?:ósseos?|de ossos?)', 'bone-devil', 1.4, FIEND], ['chain devil|diabos? (?:das correntes|acorrentados?)', 'chain-devil', 1.05, FIEND],
  ['erinyes|er[ií]nias?', 'erinyes', 1.05, FIEND], ['succubus|incubus|s[uú]cubo|[ií]ncubo', 'succubus', 1, FIEND], ['night hag|(?:bruxas?|megeras?) (?:da noite|noturnas?)', 'night-hag', 0.95, FIEND], ['vrock', 'vrock', 1.3, FIEND], ['glabrezu', 'glabrezu', 1.45, FIEND],
  ['hezrou', 'hezrou', 1.3, FIEND], ['nalfeshnee', 'nalfeshnee', 1.45, FIEND], ['dretch', 'dretch', 0.7, FIEND], ['lemure|l[eê]mure', 'lemure', 0.85, FIEND], ['rakshasa', 'rakshasa', 1.05, FIEND], ['marilith', 'marilith', 1.3, FIEND],
  ['hell ?hound|c(?:[ãa]o|[ãa]es) infern(?:al|ais)|masti(?:m|ns) infern(?:al|ais)', 'hell-hound', 1, FIEND],
  ['green hag|(?:bruxas?|megeras?) verde', 'green-hag', 0.95, WITCH], ['sea hag|(?:bruxas?|megeras?) (?:do mar|marinha)', 'sea-hag', 0.95, WITCH],
  ['mummy|m[uú]mia', 'unwound', 1.05, /^mummy-head$/], ['lich|liche', 'lich', 1.05, /^skull-staff$/],
  ['mist form|forma de n[eé]voa', 'vampire-mist', 1, VAMPIRE], ['vampire spawn|(?:cria|prole) vamp[ií]rica|cria de vampiro', 'vampire-spawn', 1, VAMPIRE], ['vampire|vampir[oa]', 'vampire', 1.08, VAMPIRE],
  ['medusa', 'medusa', 1, /^medusa-head$/],
  ['treant|ente|arvoroso', 'treant', 1.75, PLANT], ['awakened tree|[aá]rvores? desperta', 'awakened-tree', 1.6, PLANT], ['awakened shrub|arbustos? desperto', 'awakened-shrub', 0.65, PLANT], ['shambling mound|mont[ií]culos? errante|montes? cambaleante', 'shambling-mound', 1.3, PLANT],
  ['swarm of ravens|(?:enxame|bando) de corvos', 'raven-swarm', 1, BIRD], ['raven|corvo', 'raven', 0.45, BIRD], ['giant vulture|abutres? gigante', 'vulture', 1.3, BIRD], ['vulture|abutre|urubu', 'vulture', 0.85, BIRD],
  ['giant eagle|[aá]guias? gigante', 'giant-eagle', 1.3, BIRD], ['eagle|[aá]guia', 'eagle', 0.7, BIRD], ['blood hawk|fal(?:c[ãa]o|c[õo]es) (?:de sangue|sangrento)', 'blood-hawk', 0.6, BIRD], ['hawk|falc(?:[ãa]o|[õo]es)|gavi(?:[ãa]o|[õo]es)', 'hawk', 0.5, BIRD],
  ['roc|p[aá]ssaro roca', 'roc', 1.9, BIRD], ['griffon|griffin|gryphon|grifo', 'griffon', 1.2, BIRD],
  ['reef shark|tubar(?:[ãa]o|[õo]es) (?:de|do) recife', 'reef-shark', 0.85, FISH], ['hunter shark|tubar(?:[ãa]o|[õo]es) ca[cç]ador', 'hunter-shark', 1.15, FISH], ['giant shark|tubar(?:[ãa]o|[õo]es) gigante', 'giant-shark', 1.7, FISH], ['killer whale|orca|baleias? assassina', 'killer-whale', 1.55, FISH],
  ['aboleth', 'aboleth', 1.35, ODD], ['chuul', 'chuul', 1.2, ODD], ['cloaker|mantos? vivo|capas? viva', 'cloaker', 1.15, ODD], ['gibbering mouther|boca(?:rr)?as? balbuciante|tagarela', 'gibbering-mouther', 0.95, ODD], ['otyugh', 'otyugh', 1.3, ODD],
  ['guardian naga|nagas? guardi[ãa]', 'guardian-naga', 1.25, /^snake-tongue$/],
] satisfies [words: string, creature: SrdMoreName | Lent, tall: number, art: RegExp][]) as [words: string, creature: SrdMoreName, tall: number, art?: RegExp][];
/** How far off the ground, in squares. */
export const SRD_ALOFT: Partial<Record<SrdMoreName, number>> = {
  eagle: 0.45, 'giant-eagle': 0.45, hawk: 0.45, 'blood-hawk': 0.45, roc: 0.6, 'raven-swarm': 0.3, 'vampire-mist': 0.2, cloaker: 0.45, 'reef-shark': 0.1, 'hunter-shark': 0.1, 'giant-shark': 0.1, 'killer-whale': 0.1, aboleth: 0.1, erinyes: 0.25, vrock: 0.2,
  raven: 0.45, vulture: 0.45,
};
/** Without hands: they use a thing as they cast a spell. */
export const SRD_HANDLESS: ReadonlySet<string> = new Set<SrdMoreName>([
  'hell-hound', 'lemure', 'vampire-mist', 'awakened-shrub', 'shambling-mound', 'eagle', 'giant-eagle', 'hawk', 'blood-hawk', 'raven', 'vulture', 'roc', 'raven-swarm', 'reef-shark', 'hunter-shark', 'giant-shark', 'killer-whale',
  'aboleth', 'chuul', 'cloaker', 'gibbering-mouther', 'otyugh', 'griffon', 'guardian-naga',
]);
