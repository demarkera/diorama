/** An old woman who is half bark, the left half: she has stood in one place for a year, and it has taken root. What is left of her is grey hair, one eye and one hand. */
import * as THREE from 'three';
import type { Look } from '../looks.js';
import { add, bend, type Kit, type V } from './kit.js';
import { at, buildPerson, type Somebody, type Stance } from './person.js';
import { shut } from './wild.js';
import { chance } from '../glow.js';

type Built = (kit: Kit, stance: Stance) => void;

type Rgb = [number, number, number];
const [BARK, MOSS, LEAF, HAIR, AMBER]: [Rgb, Rgb, Rgb, Rgb, Rgb] = [[92, 72, 52], [104, 122, 70], [122, 148, 74], [140, 140, 136], [240, 176, 70]];
const dark = (c: Rgb, by: number): Rgb => c.map((v) => Math.min(255, Math.round(v * by))) as Rgb;
const LOOK: Look = { build: 'slim', head: 'person', wears: 'nothing', hair: 'long', beard: 'none', glasses: false, outfit: 'fur', skin: '#a89a84', hairColor: '#8c8c88', cloth: '#4e5a48' };
const wood = (kit: Kit, build: () => void) => kit.as('wood', build);
/** One plate of bark over the next, from `a` to `b`. */
const plate = (kit: Kit, p: V, size: V, turn: V, n: number) => wood(kit, () => kit.next().box(dark(BARK, 0.78 + chance(n, 5) * 0.42), p, size, turn));
function twig(kit: Kit, points: V[], r: number, n: number) {
  wood(kit, () => kit.next().pipe(BARK, points, r, r * 0.4));
  const end = points.at(-1)!;
  kit.small(() => { for (let i = 0; i < 4; i++) kit.next().ball(i % 2 ? LEAF : MOSS, add(end, [(chance(i, n) - 0.5) * 7, (chance(i, n + 1) - 0.3) * 6, (chance(i, n + 2) - 0.5) * 7]), [3, 1.5, 2.3]); });
}

export const barkElder = (accent: Rgb): Built => (kit, given) => {
  // She does not walk: she only leans, as a tree does, and her roots stay.
  const lean = at({ step1: 0.045, step2: -0.045 }, given);
  const stance: Stance = lean ? 'idle' : given;
  const down = stance === 'down';
  const who: Somebody = { look: LOOK, accent, weapon: 'none', shield: false, extras: ['leafCloak'] };
  // Lying, her twigs are a little too long for her photo.
  const size = down ? 0.95 : 1;
  kit.within(new THREE.Matrix4().makeScale(size, size, size).multiply(new THREE.Matrix4().makeRotationZ(-lean)), () => buildPerson(kit, who, stance, {
    hat(k) {
      // The hair again: it is left out where something is on a head. At the left there is none.
      k.next().ball(HAIR, [-2.4, 3.6, 1.6], [11.4, 11.2, 10]); k.ball(HAIR, [5, 9.6, 5.6], [5, 3.2, 4.4]);
      // More than half of the face, from the brow to the neck, and round to the back of the head.
      for (const [i, [x, y, z, long, turn]] of ([[9.2, 7.6, -4, 9, 0.1], [10.2, 1, -7.4, 8, -0.1], [10.4, -5.6, -4.4, 8, 0.14], [6.4, -9.8, -6, 8, -0.12], [4.4, 4.6, -10.2, 11, 0.06], [3, -5, -9.8, 10, -0.08], [10.6, 5.8, 0.4, 7, 0.1], [-4, 6, -10, 12, 0], [-5, -5, -9.4, 11, 0.1], [2, 12, -5, 8, 1.2], [11, -10, 0.6, 5, 0.1]] as const).entries()) k.as('wood', () => k.next().box(dark(BARK, 0.8 + (i % 4) * 0.12), [x, y, z], [3.6, long, 4.6], [0.1, z * 0.1, turn]));
      if (!shut(stance)) k.as('glow', () => k.next().ball(AMBER, [12.6, 1, -4.5], [1.5, 1.9, 1.9]));
      for (const [x, y, z] of [[8, 11.6, -8], [4, -12, -9], [10, -8, -8.6], [-6, 11, -9]] as const) k.next().ball(MOSS, [x, y, z], [3, 1.9, 3]);
      // What were two twigs is a crown of them, on one side.
      twig(k, [[2, 9, -8], [-1, 18, -13], [4, 27, -15]], 2.6, 1); twig(k, [[-1, 18, -13], [-9, 24, -18], [-9, 32, -19]], 1.9, 2); twig(k, [[1, 14, -11], [9, 21, -19], [11, 26, -24]], 1.7, 3); twig(k, [[-4, 8, -9], [-13, 14, -17], [-17, 20, -24]], 1.9, 4);
    },
    carry(k, { left, on }) {
      // The left arm is a branch: it ends where a hand was, and goes on.
      const from = on([0, 23, -12]);
      wood(k, () => { k.next().pipe(BARK, bend(6, from, add(from, [0, -3, -9]), add(left, [-2, 4, -7]), left), 5.6, 3.6); });
      for (const [n, way] of ([[13, 9, -6], [11, -3, -10], [6, 14, -12], [15, 2, 2]] as const).entries()) { const mid = add(left, [way[0] * 0.5, way[1] * 0.5 + 2, way[2] * 0.5]); twig(k, [left, mid, add(left, [...way])], 1.9, 10 + n); }
      // Plates over the chest, the shoulder and the hip of that side.
      for (let n = 0; n < 20; n++) { const [h, t] = [n % 5, 0.15 + Math.floor(n / 5) * 0.62]; plate(k, on([Math.sin(t + 0.4) * -4 + Math.cos(t) * 9.6, 1 + h * 6.2, -3 - Math.sin(t) * 11.2]), [4, 9.6, 6.4], [0, t, (chance(n, 6) - 0.5) * 0.3], n); }
      for (const p of [[2, 27, -13], [6, 19, -11], [7, 7, -10]] as const) k.next().ball(MOSS, on([...p]), [4.4, 2.2, 4.4]);
      twig(k, [on([-3, 25, -12]), on([-7, 36, -20]), on([-5, 46, -25])], 2.6, 20); twig(k, [on([-7, 36, -20]), on([-15, 41, -26])], 1.7, 21);
    },
  }));
  if (down) return;
  // One leg is a trunk, and it goes into the ground.
  wood(kit, () => { kit.next().pipe(BARK, [[0, 40, -7], [1, 24, -9], [0, 9, -9]], 9, 11); });
  for (let n = 0; n < 14; n++) { const t = (n / 7) * Math.PI * 2 + (n > 6 ? 0.4 : 0); plate(kit, [Math.cos(t) * 10, n > 6 ? 30 : 15, -8.6 + Math.sin(t) * 9.4], [3.4, 17, 7], [0, -t, 0], 30 + n); }
  for (let n = 0; n < 11; n++) {
    const t = (n / 11) * Math.PI * 2 + chance(n, 8) * 0.4;
    const far = 19 + chance(n, 9) * 13;
    const foot = (q: number, y: number): V => [Math.cos(t + q * 0.2) * far * q, y, -7 + Math.sin(t + q * 0.2) * far * q];
    wood(kit, () => kit.next().pipe(dark(BARK, 0.82 + (n % 3) * 0.1), [foot(0.2, 11), foot(0.55, 4.6), foot(0.8, 2.6), foot(1, 0.6)], 4.4, 1.1));
  }
  kit.small(() => { for (let n = 0; n < 8; n++) kit.next().ball(n % 3 ? MOSS : LEAF, [Math.cos(n * 2.4) * (9 + n), 3 + (n % 2) * 5, -7 + Math.sin(n * 2.4) * (9 + n)], [4, 1.8, 3.4]); });
};
