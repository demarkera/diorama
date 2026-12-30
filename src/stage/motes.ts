/**
 * Things in the air over a map, for `Stage.world`: embers that rise, ash and snow that fall. All of them are one draw.
 * They stay in a box: the map with 4 squares round it, 6 high.
 */
import * as THREE from 'three';
import { chance } from './glow.js';

/** `many`: over each square, as long as there are not too many in all. `fall`: squares in a second, up where it is less than 0; `drift`: how far they go to the side and back. */
const KINDS = {
  embers: { color: '#ff8a2a', size: 0.09, fall: -0.45, drift: 0.35, many: 0.25, glows: true },
  ash: { color: '#8d8a88', size: 0.08, fall: 0.22, drift: 0.3, many: 0.35, glows: false },
  snow: { color: '#f4f7ff', size: 0.09, fall: 0.6, drift: 0.45, many: 0.5, glows: false },
} as const;
export type Motes = keyof typeof KINDS;
const [ROUND, HIGH, MOST] = [4, 6, 1500];

/** A soft dot: one that comes near the camera is no square. */
function dot(): THREE.DataTexture {
  const wide = 16;
  const all = Uint8Array.from({ length: wide * wide * 4 }, (_, i) => (i % 4 < 3 ? 255 : 255 * Math.min(1, Math.max(0, (1 - Math.hypot(((i >> 2) % wide) - 7.5, (i >> 6) - 7.5) / 8) * 2.5))));
  const map = new THREE.DataTexture(all, wide, wide);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function motes(kind: Motes, cols: number, rows: number) {
  const { color, size, fall, drift, many: over, glows } = KINDS[kind];
  const many = Math.min(MOST, Math.round(over * (cols + 2 * ROUND) * (rows + 2 * ROUND)));
  /** So far from the edge of the box that no drift leads out of it. */
  const within = (long: number, by: number) => drift - ROUND + by * (long + 2 * (ROUND - drift));
  const all = Array.from({ length: many }, (_, i) => ({ x: within(cols, chance(i, 71)), y: chance(i, 72) * HIGH, z: within(rows, chance(i, 73)), falls: fall * (0.7 + chance(i, 74) * 0.6) }));
  const shape = new THREE.BufferGeometry();
  const at = new THREE.BufferAttribute(new Float32Array(many * 3), 3);
  shape.setAttribute('position', at);
  const map = dot();
  const skin = new THREE.PointsMaterial({ map, color, size, transparent: true, opacity: 0.85, depthWrite: false, blending: glows ? THREE.AdditiveBlending : THREE.NormalBlending });
  const object = new THREE.Points(shape, skin);
  object.frustumCulled = false;
  const set = (second: number) => {
    all.forEach(({ x, y, z, falls }, i) => at.setXYZ(i, x + Math.sin(second * 0.7 + i) * drift, THREE.MathUtils.euclideanModulo(y - second * falls, HIGH), z + Math.cos(second * 0.5 + i * 1.7) * drift));
    at.needsUpdate = true;
  };
  set(0);
  return {
    object,
    /** Once a picture. Where somebody wants less motion (`moving` is false) they hang still. */
    frame(second: number, moving = true) { if (moving) set(second); },
    dispose() { shape.dispose(); skin.dispose(); map.dispose(); },
  };
}
