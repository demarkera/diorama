/**
 * A street lamp as high as a man and a half: a white globe without a flame in a cage of iron, and a bar under it for a
 * ladder. States: `lit` (without a word), `out` (grey glass), `broken` (a dark hole, splinters on the ground). It has no
 * real light of its own.
 */
import * as THREE from 'three';
import { paintedSkin, Parts, type V } from './parts.js';
import { fade } from './fade.js';
import { chance, dropGlow, glow } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';

const [IRON, EDGE, GLASS] = ['#5a6270', '#7d8694', '#c3cbd0'];
/** The middle of the globe, and how wide it is. */
const [Y, R] = [1.94, 0.23];

function iron(broken: boolean): THREE.BufferGeometry {
  const parts = new Parts();
  const how = { grain: 'iron', line: 0.013 } as const;
  const thin = { grain: 'iron', line: 0, foot: 0 } as const;
  const tube = (top: number, foot: number, high: number, y: number, sides = 6, color = IRON, more = {}) => parts.put(new THREE.CylinderGeometry(top, foot, high, sides), color, [0, y + high / 2, 0], { ...how, ...more });
  tube(0.17, 0.23, 0.2, 0, 8);
  tube(0.05, 0.1, 1.42, 0.2);
  tube(0.095, 0.095, 0.06, 0.62, 6, EDGE, { line: 0 });
  tube(0.17, 0.05, 0.14, 1.58, 8);
  // The bar for the ladder, its ends bent up.
  parts.bar(IRON, [-0.33, 1.4, 0], [0.33, 1.4, 0], 0.026, 0.026, 4, thin);
  for (const s of [-1, 1]) parts.bar(IRON, [s * 0.32, 1.39, 0], [s * 0.36, 1.5, 0], 0.026, 0.02, 4, thin);
  // Four ribs that hold the globe, and the hat over it.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const at = (by: number, y: number): V => [Math.cos(a) * by, y, Math.sin(a) * by];
    const row = [at(0.15, 1.7), at(R + 0.035, Y), at(0.13, Y + 0.24)];
    for (let j = 1; j < 3; j++) parts.bar(IRON, row[j - 1]!, row[j]!, 0.018, 0.018, 3, thin);
  }
  parts.put(new THREE.ConeGeometry(0.21, 0.17, 8), IRON, [0, Y + 0.3, 0], how);
  parts.put(new THREE.ConeGeometry(0.035, 0.2, 4), EDGE, [0, Y + 0.44, 0], thin);
  if (broken) {
    // What stands of the globe: teeth of glass round a black hole.
    parts.put(new THREE.SphereGeometry(R * 0.8, 7, 4), '#0b0c10', [0, Y - 0.02, 0], thin);
    const tooth = (at: V, turn: V, by: number) => parts.put(new THREE.ConeGeometry(0.075 * by, 0.2 * by, 3).scale(1, 1, 0.25), GLASS, at, { turn, line: 0, foot: 0 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      tooth([Math.cos(a) * R * 0.86, Y - 0.1 + chance(i, 7) * 0.05, Math.sin(a) * R * 0.86], [0, Math.PI / 2 - a, 0], 0.8 + chance(i, 8) * 0.5);
    }
    for (let i = 0; i < 15; i++) {
      const [a, far] = [chance(i, 11) * Math.PI * 2, 0.26 + chance(i, 12) * 0.4];
      tooth([Math.cos(a) * far, 0.02, Math.sin(a) * far], [Math.PI / 2 - 0.12, chance(i, 13) * 6, 0], 0.55 + chance(i, 14) * 0.65);
    }
  }
  return parts.geometry();
}

export const whiteLamp: Builder = (p) => {
  const k = kit();
  const skin = k.keep(paintedSkin());
  const whole = k.keep(iron(false));
  let broken: THREE.BufferGeometry | null = null;
  const stand = new THREE.Mesh(whole, skin.material);
  k.object.add(stand);

  // White, and never whiter: the halo stands behind the globe, not over it.
  const white = new THREE.Color(tintOf(p.color, '#e9ecee'));
  const [grey, none] = [new THREE.Color('#7f8b96'), new THREE.Color('#000000')];
  const light = k.keep(new THREE.MeshLambertMaterial({ vertexColors: true, fog: false, toneMapped: false }));
  const ball = new THREE.SphereGeometry(R, 11, 7);
  // Without its light one sees that it is glass: a glint above, and darker below.
  const spots = ball.getAttribute('position');
  const shine = new THREE.Vector3(-0.45, 0.6, 0.66).normalize();
  ball.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: spots.count }, (_, i) => {
    const up = new THREE.Vector3().fromBufferAttribute(spots, i).normalize().dot(shine);
    return Array<number>(3).fill(up > 0.9 ? 2.6 : 0.55 + up * 0.4);
  }).flat(), 3));
  const globe = k.mesh(ball, light, 0, Y, 0);
  const halo = glow('#dbe6f0');
  halo.position.y = Y;
  k.object.add(halo);
  let power = 1;
  const breathe = (by: number) => {
    halo.scale.setScalar(1.75 * by);
    halo.material.opacity = 0.5 * power;
  };
  const burn = fade(0.5, (now) => {
    power = now;
    light.color.lerpColors(grey, none, now);
    light.emissive.lerpColors(none, white, now);
    halo.visible = now > 0;
    breathe(1);
  });
  return {
    object: k.object,
    state(is) {
      const gone = is === 'broken';
      stand.geometry = gone ? (broken ??= k.keep(iron(true))) : whole;
      globe.visible = !gone;
      burn.to(gone || is === 'out' ? 0 : 1);
    },
    frame(second, moving) {
      burn.frame(second, moving);
      // It does not flicker, it only breathes, as somebody who sleeps.
      if (moving && power > 0) breathe(1 + Math.sin(second * 0.7) * 0.03);
    },
    dispose() { dropGlow(halo); k.dispose(); },
  };
};
