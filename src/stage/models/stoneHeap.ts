/** A heap of small white cut stones, many still in their gold claws: somebody threw them away. States: clear (without a word, with a little light in them), `dull` (grey). Made for 1 by 1, and as wide as its squares. */
import * as THREE from 'three';
import { paintedSkin, Parts } from './parts.js';
import { fade } from './fade.js';
import { chance } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';

export const stoneHeap: Builder = (p) => {
  const k = kit();
  const [stones, claws] = [new Parts(), new Parts()];
  const many = Math.min(80, 44 * p.w * p.h);
  for (let i = 0; i < many; i++) {
    // The more to the middle, the higher; some rolled away.
    const [far, a] = [i > many * 0.82 ? 0.36 + chance(i, 1) * 0.12 : chance(i, 1) * 0.32, chance(i, 2) * Math.PI * 2];
    const size = 0.075 + chance(i, 3) * 0.05;
    const y = size * 0.7 + Math.max(0, 0.34 - far) * (0.45 + chance(i, 4) * 0.75);
    const [x, z] = [Math.cos(a) * far * p.w, Math.sin(a) * far * p.h];
    const turn: [number, number, number] = [chance(i, 5) * 3, chance(i, 6) * 3, chance(i, 7) * 3];
    stones.put(new THREE.OctahedronGeometry(size).scale(1, 1.35, 1), i % 4 ? '#e9ecee' : '#cfd9e6', [x, y, z], { turn, line: 0.01, foot: 0.25 });
    if (i % 3 === 0) claws.put(new THREE.TorusGeometry(size * 0.86, 0.013, 3, 6), '#dca83a', [x, y, z], { turn: [turn[0] + Math.PI / 2, turn[1], turn[2]], line: 0, foot: 0 });
  }
  const white = tintOf(p.color, '#dfe9f4');
  const skin = k.keep(paintedSkin({ emissive: white }));
  k.mesh(stones.geometry(), skin.material);
  k.mesh(claws.geometry(), k.keep(paintedSkin()).material);
  const [clear, grey] = [new THREE.Color('#ffffff'), new THREE.Color('#a19fa6')];
  const shine = fade(1, (now) => {
    skin.material.color.lerpColors(grey, clear, now);
    skin.material.emissiveIntensity = now * 0.16;
  });
  return { object: k.object, state(is) { shine.to(is === 'dull' ? 0 : 1); }, frame(second, moving) { shine.frame(second, moving); }, dispose: k.dispose };
};
