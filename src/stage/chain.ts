/** A chain between two who are held together, for `Stage.world`. */
import * as THREE from 'three';

export function chain(links = 18) {
  const geometry = new THREE.TorusGeometry(0.07, 0.022, 5, 8);
  const material = new THREE.MeshLambertMaterial({ color: '#8b8f96' });
  const object = new THREE.InstancedMesh(geometry, material, links);
  object.frustumCulled = false;
  object.visible = false;
  const dummy = new THREE.Object3D();
  const [from, to, next] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  const at = (k: number, out: THREE.Vector3) => out.lerpVectors(from, to, k).setY(from.y + (to.y - from.y) * k - Math.sin(Math.PI * k) * 0.35);
  return {
    object,
    /** Each end: a place on the map and the height of the ground there. */
    set(a: { x: number; y: number; z: number } | null, b: { x: number; y: number; z: number } | null) {
      object.visible = !!a && !!b;
      if (!a || !b) return;
      from.set(a.x, a.z + 0.55, a.y);
      to.set(b.x, b.z + 0.55, b.y);
      for (let i = 0; i < links; i++) {
        at(i / (links - 1), dummy.position);
        dummy.lookAt(at(Math.min(1, (i + 1) / (links - 1)), next));
        // Each link turned a quarter against the one before.
        dummy.rotateY(Math.PI / 2);
        dummy.rotateX((i % 2) * (Math.PI / 2));
        dummy.updateMatrix();
        object.setMatrixAt(i, dummy.matrix);
      }
      object.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      object.dispose();
    },
  };
}
