/**
 * Figures and built things are pictures, and a picture throws the shadow of a board. So each has its shape here too: nobody
 * sees it, it only stands in the light. The shadows are drawn anew only when something moved, came or went.
 */
import * as THREE from 'three';

export interface Casters {
  /** What the game master built, all of it, each kind once: in the place of what was there. */
  things(kinds: readonly { shape: THREE.BufferGeometry; at: readonly THREE.Matrix4[] }[]): void;
  /** Between two calls of `settled`, once for each who is seen there. Who is not named throws no shadow: players would see where somebody hides. */
  person(id: string, shape: THREE.BufferGeometry, at: THREE.Matrix4): void;
  /** The ground or a wall is another one. */
  changed(): void;
  /** Everybody was named: whether the shadows must be drawn anew. The shapes are in the scene only for that. */
  settled(): boolean;
  dispose(): void;
}

const unseen = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
/** Less than this nobody sees. */
const SAME = 0.002;

export function castersIn(world: THREE.Object3D): Casters {
  const all = new THREE.Group();
  world.add(all);
  const add = <T extends THREE.Mesh>(m: T): T => {
    m.castShadow = true;
    m.frustumCulled = false;
    m.matrixAutoUpdate = false;
    all.add(m);
    return m;
  };
  let built: THREE.InstancedMesh[] = [];
  const people = new Map<string, { mesh: THREE.Mesh; named: boolean }>();
  /** Kept for the page by who made them; what this renderer has of them goes with it. */
  const used = new Set<THREE.BufferGeometry>();
  let anew = true;
  const clear = () => {
    for (const m of built) { all.remove(m); m.dispose(); }
    built = [];
  };
  return {
    things(kinds) {
      clear();
      anew = true;
      for (const { shape, at } of kinds) {
        const m = add(new THREE.InstancedMesh(shape, unseen, at.length));
        at.forEach((place, i) => m.setMatrixAt(i, place));
        built.push(m);
        used.add(shape);
      }
    },
    person(id, shape, at) {
      let p = people.get(id);
      if (!p) {
        people.set(id, (p = { mesh: add(new THREE.Mesh(shape, unseen)), named: true }));
        p.mesh.matrix.makeScale(0, 0, 0);
      }
      p.named = true;
      const { mesh } = p;
      if (mesh.geometry === shape && mesh.matrix.elements.every((n, i) => Math.abs(n - at.elements[i]!) < SAME)) return;
      used.add(shape);
      mesh.geometry = shape;
      mesh.matrix.copy(at);
      anew = true;
    },
    changed: () => { anew = true; },
    settled() {
      for (const [id, p] of people) {
        if (!p.named) {
          all.remove(p.mesh);
          people.delete(id);
          anew = true;
        }
        p.named = false;
      }
      const now = anew;
      anew = false;
      all.visible = now;
      return now;
    },
    dispose() {
      clear();
      world.remove(all);
      used.forEach((g) => g.dispose());
    },
  };
}
