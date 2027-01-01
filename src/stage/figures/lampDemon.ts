/** The demon with the claws of a crab, and in the right one a miner's lamp that burns. `broken`: the lamp is crushed, and what was in it runs out. */
import * as THREE from 'three';
import { add, type Kit, type V } from './kit.js';
import type { Stance } from './person.js';
import { SRD_MORE } from './srdMore.js';
import { chance } from '../glow.js';

type Built = (kit: Kit, stance: Stance) => void;

type Rgb = [number, number, number];
const [IRON, GLASS, FIRE, PALE, SOOT]: [Rgb, Rgb, Rgb, Rgb, Rgb] = [[92, 97, 108], [168, 196, 200], [255, 170, 60], [255, 244, 200], [30, 26, 30]];
/** The color of its claws: by that they are found. */
const CLAW = '156,66,88';

function lamp(kit: Kit, broken: boolean) {
  kit.as('metal', () => {
    kit.next().rod(IRON, Array.from({ length: 9 }, (_, i): V => { const t = (i / 8) * Math.PI; return [0, Math.sin(t) * 7, Math.cos(t) * 5.4]; }), 0.9);
    if (!broken) { kit.next().limb(IRON, [0, -3, 0], [0, 0, 0], 6.6, 3.4); kit.next().limb(IRON, [0, -21, 0], [0, -17.4, 0], 7, 6.6); }
    else { kit.next().limb(IRON, [2, -4, 0], [-1, -0.6, 1], 6.6, 3.4); kit.next().limb(IRON, [5, -14, 3], [3.6, -11, 2], 7, 6); }
    for (let i = 0; i < 4; i++) { const t = (i / 4) * Math.PI * 2 + 0.6; const [x, z] = [Math.cos(t) * 6, Math.sin(t) * 6]; kit.next().rod(IRON, broken ? [[x, -4, z], [x * 1.7, -9, z * 1.5], [x + 5, -13, z + 3]] : [[x, -3, z], [x, -18, z]], 0.8); }
  });
  if (broken) {
    for (let i = 0; i < 6; i++) kit.next().spike(GLASS, [i - 2, -6 - i, (i % 3 - 1) * 5], [chance(i, 1) * 14 - 4, -10 - chance(i, 2) * 9, (chance(i, 3) - 0.5) * 20], 2);
    for (const [x, z, long] of [[1, 0, 25], [4, 3, 17], [-1, -3, 14]] as const) kit.next().pipe(SOOT, [[x, -8, z], [x + 1, -8 - long * 0.6, z], [x, -8 - long, z]], 2, 0.8);
    return;
  }
  if (kit.coarse) { kit.next().ball(FIRE, [0, -10, 0], 6); return; }
  kit.as('glow', () => { kit.next().ball(FIRE, [0, -10.4, 0], [5.6, 6.8, 5.6]); for (const s of [1, -1]) for (const [x, z] of [[s * 4.4, 0], [0, s * 4.4]] as const) kit.next().ball(PALE, [x, -10.8, z], [2.6, 3.8, 2.6]); });
}
const HIDE: Rgb = [120, 50, 56];
export const lampDemon = (broken = false): Built => (kit, stance) => {
  const claws: { p: V; m: THREE.Matrix4 }[] = [];
  const { ball } = kit;
  kit.ball = (c, p, r) => { if (c.join() === CLAW) claws.push({ p, m: kit.at }); ball.call(kit, c, p, r); };
  try { SRD_MORE.glabrezu(kit, stance, HIDE); } finally { kit.ball = ball; }
  const right = claws.map(({ p, m }) => new THREE.Vector3(...p).applyMatrix4(m)).sort((a, b) => b.z - a.z)[0];
  if (!right || stance === 'down') return;
  // It hangs from the claw, whatever the arm does, and nothing of it is under the ground.
  const p = add([right.x, right.y, right.z], [9, -5, 1]);
  kit.within(new THREE.Matrix4().makeTranslation(p[0], Math.max(broken ? 36 : 26, p[1]), p[2]).multiply(new THREE.Matrix4().makeScale(1.15, 1.15, 1.15)), () => lamp(kit, broken));
};
