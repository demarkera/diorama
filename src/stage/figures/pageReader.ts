/** Somebody young who died over a book and went on with it: long black hair, a robe, glasses with a light behind them, ink to the wrists. `pages`: what was written turns round them in the air. */
import * as THREE from 'three';
import type { Look } from '../looks.js';
import { add, type Kit, type V } from './kit.js';
import { at, buildPerson, type Stance } from './person.js';
import { shut } from './wild.js';
import { chance } from '../glow.js';

type Built = (kit: Kit, stance: Stance) => void;

type Rgb = [number, number, number];
const BOTH = [1, -1] as const;
const LOOK: Look = { build: 'slim', head: 'person', wears: 'nothing', hair: 'long', beard: 'none', glasses: true, outfit: 'robe', skin: '#b9c4bc', hairColor: '#1c1a20', cloth: '#3a3648' };
const [HAIR, INK, PAPER, WRITTEN, LIGHT, PALE]: [Rgb, Rgb, Rgb, Rgb, Rgb, Rgb] = [[28, 26, 32], [16, 16, 34], [238, 232, 214], [62, 56, 84], [150, 240, 220], [236, 255, 248]];

/** One page, a little bent, with lines on it. */
function page(kit: Kit, p: V, turn: [number, number, number], n: number) {
  kit.within(new THREE.Matrix4().makeTranslation(...p).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn, 'YXZ'))), () => {
    // One in three is black with ink.
    const [paper, ink] = n % 3 === 2 ? [WRITTEN, PAPER] : [PAPER, WRITTEN];
    kit.as('paint', () => kit.next().sheet(paper, [-8, 0, 8].map((y) => [-6, 0, 6].map((z): V => [(z * z) * 0.06 - 1, y, z]))));
    if (!kit.coarse) kit.small(() => { for (const [i, y] of [5, 2, -1, -4].entries()) for (const x of [-0.5, 0.9]) kit.next().rod(ink, [[x + 0.5, y, -4], [x - 0.9, y, 0], [x + 0.5 - (i === 3 ? 0.9 : 0), y, i === 3 ? 0 : 4]], 0.5); });
  });
}
export const pageReader = (accent: Rgb, pages = false): Built => (kit, stance) => {
  buildPerson(kit, { look: LOOK, accent, weapon: 'none', shield: false, cape: false }, stance, {
    hat(k) {
      // The hair again, with a parting: it is left out where something is on a head. It falls over one cheek.
      k.next().ball(HAIR, [-2.2, 3.8, 0], [11.4, 11, 11.4]);
      for (const s of BOTH) { k.next().ball(HAIR, [5.4, 8.6, s * 5.4], [5, 3.6, 5.4]); k.next().pipe(HAIR, [[5, 7, s * 9.4], [4.4, -3, s * 10.6], [3, -14, s * 10]], 3, 1.3); }
      k.next().pipe(HAIR, [[8.6, 8.6, -5], [11.6, 3, -8.6], [10.4, -7, -9]], 2, 0.7);
      if (!shut(stance)) k.as('glow', () => { for (const s of BOTH) { k.next().ball(LIGHT, [11.2, 0.4, s * 4.4], [1.1, 2.4, 2.6]); k.next().ball(PALE, [12, 0.4, s * 4.4], [0.7, 1.4, 1.5]); } });
      // Who writes puts a hand to the face.
      k.next().ball(INK, [9.6, -6.4, 4.6], [1.4, 1.7, 1.3]);
    },
    carry(k, { right, left }) {
      k.small(() => { for (const [i, hand] of [right, left].entries()) { k.next().ball(INK, hand, [3.7, 3.9, 3.7]); for (let n = 0; n < 3; n++) k.next().ball(INK, add(hand, [(chance(n, i) - 0.2) * 5, -2 + n * 3.4, (chance(n, i + 4) - 0.5) * 6]), 1.8 - n * 0.3); } });
      // A pen, behind it the feather.
      if (stance === 'down') return;
      k.next().limb([44, 40, 52], add(right, [3, -4, 0]), add(right, [0, 3, 0]), 0.7, 0.9); k.as('feather', () => k.next().spike(PAPER, add(right, [0, 2, 0]), add(right, [-8, 17, 3]), 2.4, 0.4));
    },
  });
  if (!pages || stance === 'down') return;
  // Three turns of them, higher and wider, as leaves in a wind.
  const wind = at({ step1: 0.3, step2: -0.3, windup: -0.5, strike: 0.6, cast: 0.2 }, stance);
  for (let n = 0; n < 15; n++) {
    const q = n / 14;
    const a = q * Math.PI * 5.4 + wind;
    const far = 29 + q * 12 + (chance(n, 31) - 0.5) * 6;
    // None before the face.
    page(kit, [Math.cos(a) * far, q < 0.66 ? 12 + q * 72 : 97 + (q - 0.66) * 36, Math.sin(a) * far], [(chance(n, 32) - 0.5) * 0.9, -a + (chance(n, 33) - 0.5) * 0.9, (chance(n, 34) - 0.5) * 0.7], n);
  }
};
