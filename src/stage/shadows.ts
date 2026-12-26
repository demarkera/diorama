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
  /** The ground, a wall or a picture on a board is another one, or the browser forgot the shadows. */
  changed(): void;
  /** Everybody was named: whether the shadows must be drawn anew. */
  settled(): boolean;
  dispose(): void;
}

/** Only the light sees what is on it: whoever makes the light turns it on in the camera of its shadow. */
export const CASTERS_ONLY = 1;
/** Less than this nobody sees, in squares of the map; a turn is measured at the edge of the body. */
const SAME = 0.002;
const BODY = 50;
const moved = (a: THREE.Matrix4, b: THREE.Matrix4) => a.elements.some((n, i) => Math.abs(n - b.elements[i]!) * (i < 12 ? BODY : 1) > SAME);

export function castersIn(world: THREE.Object3D): Casters {
  const all = new THREE.Group();
  // Of this stage alone: shared, it would keep every closed one in memory. A cape or a wing is a sheet with two sides.
  const unseen = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  world.add(all);
  const add = <T extends THREE.Mesh>(m: T): T => {
    m.castShadow = true;
    m.layers.set(CASTERS_ONLY);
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
      if (mesh.geometry === shape && !moved(mesh.matrix, at)) return;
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
      return now;
    },
    dispose() {
      clear();
      world.remove(all);
      unseen.dispose();
      used.forEach((g) => g.dispose());
    },
  };
}
