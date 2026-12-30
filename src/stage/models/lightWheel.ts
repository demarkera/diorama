/**
 * A mill wheel of light, with falling water; it turns. `w`: how wide it is, in squares (2 to 6; one: 2); its axle looks south.
 * States: turning (without a word), 'still' and 'sky' (over the mountains: thinner, `FAR` squares to the north of where it is
 * put, its foot behind the edge of the world; it turns once and then hangs there). For the sky: `w` 24 to 32, at the north
 * edge. As somebody who rolls: `wheelBody` of lightShapes.ts.
 */
import * as THREE from 'three';
import { Kit } from '../figures/kit.js';
import { chance, dropGlow, glow } from '../glow.js';
import { shapeOfLight, wheel } from './lightShapes.js';
import { kit, tintOf, type Builder } from './model.js';

const DROPS = 96;
/** Seconds for one turn, in a place and in the sky. */
const [TURN, ONCE] = [12, 24];
/** The eye of the stage sees 80 squares. */
const FAR = 26;

export const lightWheel: Builder = (p) => {
  const k = kit();
  const r = (p.w > 1 ? p.w : 2) / 2;
  const color = tintOf(p.color, '#a8dcf4');
  // Built as large as the figure, so that the parts are as fine.
  const built = new Kit();
  wheel(built, 50, 30, 0);
  const light = k.keep(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.88, fog: false }));
  const turning = k.mesh(shapeOfLight(built, color), light);
  turning.scale.setScalar(r / 50);

  const water = k.keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.6), transparent: true, opacity: 0.8, fog: false, depthWrite: false }));
  const drops = k.keep(new THREE.InstancedMesh(k.keep(new THREE.OctahedronGeometry(1, 0)), water, DROPS));
  drops.frustumCulled = false;
  const halo = glow(color);
  halo.material.opacity = 0.3;
  halo.scale.setScalar(r * 3.6);
  k.object.add(drops, halo);

  let [sky, still, since, shown] = [false, false, null as number | null, 0];
  const place = new THREE.Object3D();
  /** The drops leave the rim at the right, over half of its height, and fall to the ground; in the sky they fall out of sight. */
  const rain = (second: number) => {
    const [middle, floor] = [turning.position.y, 0];
    for (let i = 0; i < DROPS; i++) {
      const a = chance(i, 3) * 1.25 - 0.15;
      const from = middle + Math.sin(a) * r;
      const falls = Math.sqrt((2 * (from - floor)) / (r * 2.2));
      const t = ((second / falls + chance(i, 5)) % 1) * falls;
      const size = r * (0.022 + chance(i, 7) * 0.026);
      place.position.set(Math.cos(a) * r + t * r * 0.16, from - r * 1.1 * t * t, turning.position.z + (chance(i, 9) - 0.5) * r * 0.56);
      place.scale.set(size, size * (1.4 + t * 3), size);
      place.updateMatrix();
      drops.setMatrixAt(i, place.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
  };
  const state = (is: string | undefined) => {
    [still, sky, since] = [is === 'still', is === 'sky', null];
    const [y, z] = [sky ? r * 1.15 : r * 1.04, sky ? -FAR : 0];
    turning.position.set(0, y, z);
    halo.position.set(0, y, z - r * 0.4);
    light.opacity = sky ? 0.7 : 0.88;
    rain(shown);
  };
  state(undefined);
  return {
    object: k.object, state,
    frame(second, moving) {
      if (!moving) return;
      since ??= second;
      const gone = second - since;
      // Once: it begins and ends softly.
      const part = Math.min(1, gone / ONCE);
      if (sky) turning.rotation.z = -Math.PI * 2 * part * part * (3 - 2 * part);
      else if (!still) turning.rotation.z = (-second / TURN) * Math.PI * 2;
      if (!still) rain((shown = second));
    },
    dispose() { dropGlow(halo); k.dispose(); },
  };
};
