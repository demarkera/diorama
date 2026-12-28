/** `isCut` of thirdPerson.ts on the graphics card: the walls of a stage with a hole for who has to be seen. */
import * as THREE from 'three';
import { CUTS, STUMP, type CutAway } from './thirdPerson.js';

const HOLE = `
  for (int i = 0; i < ${CUTS}; i++) {
    if (i >= uFocusN) break;
    if (vCut.y <= uFoci[i].z + ${STUMP}) continue;
    vec2 d = uFoci[i].xy - uEye;
    float len = max(length(d), 0.001);
    vec2 q = vCut.xz - uEye;
    float along = dot(q, d) / len;
    float off = abs(q.x * d.y - q.y * d.x) / len;
    if (along > -2.0 && along < len - 0.3 && off < 1.5 + max(0.0, len - along) * 0.25) discard;
  }`;

export function cutter() {
  const uniforms = { uEye: { value: new THREE.Vector2() }, uFoci: { value: Array.from({ length: CUTS }, () => new THREE.Vector3()) }, uFocusN: { value: 0 } };
  const mine = new Set<THREE.Material>();
  let used = false;
  const open = (material: THREE.Material) => {
    const [before, key] = [material.onBeforeCompile, material.customProgramCacheKey()];
    material.onBeforeCompile = (shader, renderer) => {
      before.call(material, shader, renderer);
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = `varying vec3 vCut;\n${shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCut = (modelMatrix * vec4(transformed, 1.0)).xyz;')}`;
      shader.fragmentShader = `varying vec3 vCut;\nuniform vec2 uEye;\nuniform vec3 uFoci[${CUTS}];\nuniform int uFocusN;\n${shader.fragmentShader.replace('void main() {', `void main() {${HOLE}`)}`;
    };
    // Two that were not the same before are not the same after.
    material.customProgramCacheKey = () => `cut ${key}`;
    material.needsUpdate = true;
  };
  return {
    add(material: THREE.Material) {
      if (mine.has(material)) return;
      mine.add(material);
      if (used) open(material);
    },
    set(view: CutAway | null) {
      // An app that never asks for it pays nothing.
      if (view && !used) { used = true; mine.forEach(open); }
      const foci = view?.foci.slice(0, CUTS) ?? [];
      uniforms.uFocusN.value = foci.length;
      if (view) uniforms.uEye.value.set(view.eye.x, view.eye.y);
      foci.forEach((f, i) => uniforms.uFoci.value[i]!.set(f.x, f.y, f.z ?? 0));
    },
  };
}
