/**
 * A chain as thick as an arm over the water, between two pillars of stone. States: up (without a word), `down` (it sinks, in
 * four seconds; at the pillars it hangs into the water). As many squares long as `w` or `h` says, 1 wide.
 */
import * as THREE from 'three';
import { paintedSkin, Parts } from './parts.js';
import { fade } from './fade.js';
import { kit, tintOf, type Builder } from './model.js';

const [HIGH, STEP] = [1.32, 0.33];

export const seaChain: Builder = (p) => {
  const k = kit();
  const long = Math.max(p.w, p.h);
  const end = long / 2 - 0.5;
  const skin = k.keep(paintedSkin());
  const pillars = new Parts();
  const stone = { grain: 'stone', line: 0.016 } as const;
  const iron = { grain: 'iron', line: 0.012 } as const;
  for (const s of [-1, 1]) {
    pillars.put(new THREE.CylinderGeometry(0.4, 0.48, 0.3, 8), '#8c8a92', [s * end, 0.15, 0], stone).put(new THREE.CylinderGeometry(0.28, 0.36, 1.3, 8), '#a5a2aa', [s * end, 0.95, 0], stone);
    pillars.put(new THREE.CylinderGeometry(0.38, 0.32, 0.16, 8), '#8c8a92', [s * end, 1.66, 0], stone).put(new THREE.ConeGeometry(0.34, 0.24, 8), '#a5a2aa', [s * end, 1.86, 0], stone);
    pillars.put(new THREE.CylinderGeometry(0.33, 0.335, 0.12, 8, 1, true), '#6a707c', [s * end, HIGH - 0.06, 0], iron).ring('#6a707c', 0.13, 0.04, [s * (end - 0.38), HIGH, 0], iron, 8, 4);
  }
  k.mesh(pillars.geometry(), skin.material);

  const link = new Parts();
  link.put(new THREE.TorusGeometry(0.145, 0.055, 3, 8).scale(1.45, 1, 1), tintOf(p.color, '#a9b0bd'), [0, 0, 0], { ...iron, foot: 0 });
  const reach = end - 0.5;
  // Long enough for the way down too.
  const many = Math.ceil((reach * 2 + 2.4) / STEP);
  const chain = k.keep(new THREE.InstancedMesh(k.keep(link.geometry()), skin.material, many));
  chain.frustumCulled = false;
  k.object.add(chain);
  if (p.h > p.w) k.object.rotation.y = Math.PI / 2;

  const at = new THREE.Object3D();
  const [one, two] = [new THREE.Vector3(), new THREE.Vector3()];
  const lie = (down: number) => {
    // A deep bow has steep ends and a flat middle under the water.
    const [sag, power] = [THREE.MathUtils.lerp(0.5, HIGH + 0.5, down), THREE.MathUtils.lerp(2, 9, down)];
    const spot = (u: number, to: THREE.Vector3) => to.set(u * reach, HIGH - sag * (1 - Math.abs(u) ** power), 0);
    // Links lie end to end along the bow, so first how long it is.
    const steps = 160;
    const length = [0];
    for (let i = 1; i <= steps; i++) length.push(length[i - 1]! + spot((i / steps) * 2 - 1, one).distanceTo(spot(((i - 1) / steps) * 2 - 1, two)));
    const links = Math.min(many, Math.round(length[steps]! / STEP) + 1);
    let j = 0;
    for (let i = 0; i < links; i++) {
      const want = (i / (links - 1)) * length[steps]!;
      while (j < steps - 1 && length[j + 1]! < want) j++;
      const part = (want - length[j]!) / Math.max(1e-6, length[j + 1]! - length[j]!);
      spot((j / steps) * 2 - 1, one);
      spot(((j + 1) / steps) * 2 - 1, two);
      at.position.lerpVectors(one, two, part);
      at.rotation.set((i % 2) * (Math.PI / 2), 0, Math.atan2(two.y - one.y, two.x - one.x), 'ZYX');
      at.updateMatrix();
      chain.setMatrixAt(i, at.matrix);
    }
    chain.count = links;
    chain.instanceMatrix.needsUpdate = true;
  };
  const sink = fade(4, (now) => lie(now * now * (3 - 2 * now)));
  return {
    object: k.object,
    state(is) { sink.to(is === 'down' ? 1 : 0); },
    frame(second, moving) { sink.frame(second, moving); },
    dispose: k.dispose,
  };
};
