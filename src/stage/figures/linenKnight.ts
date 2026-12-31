/** Somebody in mail who was wound in linen and laid down, and stood up again: over the helmet, the face and the arms to the fingers, dusty, and one end of it has come loose. */
import * as THREE from 'three';
import type { Rgb } from '../looks.js';
import { add, bend, between, unit, type Kit, type V } from './kit.js';
import { at, buildPerson, type Somebody, type Stance } from './person.js';
import { chance } from '../glow.js';

type Built = (kit: Kit, stance: Stance) => void;

const [LINEN, DUST, HOLE]: [Rgb, Rgb, Rgb] = [[206, 194, 166], [128, 118, 102], [16, 12, 14]];
const mixed = (a: Rgb, b: Rgb, k: number): Rgb => a.map((v, i) => Math.round(v + (b[i]! - v) * k)) as Rgb;
const linen = (n: number) => mixed(LINEN, DUST, chance(n, 61) * 0.62);

/** One turn of a band round a limb, a little aslant: `r` wide there. */
function turn(kit: Kit, a: V, b: V, r: number, n: number) {
  const slant = 0.3 * (n % 2 ? 1 : -1);
  const way = unit(add(b, a, -1));
  const end = add(b, [way[1] * slant * r, -way[0] * slant * r, way[1] * slant * r * 0.6]);
  kit.next().limb(linen(n), a, end, r, r * 0.97);
}

export const linenKnight = (who: Somebody): Built => (kit, stance) => {
  kit.known = { loose: true };
  // Every bone of the body as it is built: the linen goes round it afterwards.
  const bones: [a: V, b: V, r1: number, r2: number][] = [];
  const bone = kit.bone;
  kit.bone = (c, a, b, r1, r2) => { bones.push([a, b, r1, r2]); bone.call(kit, c, a, b, r1, r2); };
  // Dust lies on all of it.
  kit.recolored((c) => (c === LINEN || c === HOLE ? c : mixed(c, DUST, 0.34)), () => buildPerson(kit, who, stance, {
    hat(k) {
      // Linen over the face and the helmet; only its crown and its crest look out.
      k.recolored(null, () => {
        k.next().ball(linen(3), [1.3, -2, 0], [13, 12.6, 12.2]);
        for (const [n, [y, r, tilt, x]] of ([[-10, 9.6, 0.16, 2.2], [-6.4, 12, -0.12, 1.6], [-2.6, 13.4, 0.1, 1.2], [3.6, 13.8, -0.14, 0.8], [7.4, 13, 0.12, 0]] as const).entries()) k.next().limb(linen(n + 10), [x - tilt * 6, y - 2, tilt * 9], [x + tilt * 6, y + 2, -tilt * 9], r, r * 0.985);
        // Two holes that are higher than wide, as those of a skull: round or wide ones were spectacles.
        for (const s of [1, -1]) k.within(new THREE.Matrix4().makeTranslation(13, 0.4, s * 4.5).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(s * 0.2, s * -0.36, 0))), () => {
          k.next().ball(mixed(LINEN, HOLE, 0.55), [0, 0, 0], [0.8, 3.7, 2.6]); k.ball(HOLE, [0.35, -0.4, 0], [0.75, 2.7, 1.75]);
        });
        // A band over the brow comes down over one of them.
        k.next().limb(linen(22), [12.2, 6.4, -7.4], [13.4, 3.4, 5.6], 1.9, 1.7);
        // One band goes across below them.
        k.next().limb(linen(17), [10.6, -3.4, 8.6], [12.4, -7.4, -4.6], 2.2, 2);
      });
    },
    carry(k, { left, on }) {
      kit.bone = bone;
      k.recolored(null, () => k.small(() => {
        for (const [i, [a, b, r1, r2]] of bones.entries()) {
          const many = Math.max(2, Math.round(Math.hypot(...add(b, a, -1)) / 4.2));
          for (let n = 0; n < many; n++) { if (chance(n + i * 7, 62) < 0.16) continue; const q = n / many; turn(k, between(a, b, q), between(a, b, q + 0.88 / many), (r1 + (r2 - r1) * q) * 1.13, n + i * 7); }
        }
        // Aslant over the mail, from the shoulder to the hip and back.
        for (const s of [1, -1]) for (let n = 0; n < 2; n++) k.next().sheet(linen(n + s * 3 + 30), [0, 1].map((edge) => Array.from({ length: 9 }, (_, i): V => { const t = (i / 8) * Math.PI; return on([Math.sin(t) * (10.4 + n * 0.5), 23 - n * 7 - (i / 8) * 17 - edge * 4, s * Math.cos(t) * 12.6]); })));
        // The end that came loose hangs from the left wrist and moves with it.
        const sway = at({ step1: 7, step2: -5, strike: -12, windup: 6, cast: -4, hurt: 8 }, stance, 2);
        const low = Math.min(left[1] - 4, stance === 'down' ? 8 : 34);
        const hang = stance === 'down' ? bend(8, left, add(left, [2, 0, -8]), add(left, [10, -1, -14]), add(left, [18, 0, -10])) : bend(8, left, add(left, [1, -low * 0.4, -3]), add(left, [sway, -low * 0.6, 3]), add(left, [sway * 1.4, -low, -2]));
        k.next().sheet(linen(5), hang.map((p, i) => [add(p, [0, 0, -1.9]), add(p, [Math.sin(i * 0.9) * 1.6, i === 8 ? -3 : 0, 1.9])]));
      }));
    },
  }));
};
