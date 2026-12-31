/**
 * For things that stand far off, beyond the fog of a place: their colors are their own and no light touches them, but the
 * lower they are, the more they take of the haze of the air as it is now. They are drawn behind all that is see-through in
 * the place (`BEHIND`), and over the ring at the horizon.
 */
import * as THREE from 'three';

/** Order of drawing: the ring at the horizon, then what stands far off, the lights at it, and what is before them (roofs, clouds). */
export const BEHIND = { ring: -9, thing: -6, light: -5, front: -4 } as const;

/** `low`: how much haze at the height `from` (0 without it) and under it; `high`: at `top` and above. */
export interface Haze { low: number; high: number; from?: number; top: number; map?: THREE.Texture; side?: THREE.Side }

/** The skin, and what the mesh has to be told before each picture. Colors stand in the corners (four numbers: the last is how solid). */
export function farSkin({ low, high, from = 0, top, map, side = THREE.FrontSide }: Haze) {
  const uniforms = { uHaze: { value: new THREE.Color('#000000') } };
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, forceSinglePass: true, side, ...(map && { map }) });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `varying float vHigh;\n${shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec4 hazeAt = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        hazeAt = instanceMatrix * hazeAt;
      #endif
      vHigh = (modelMatrix * hazeAt).y;`)}`;
    shader.fragmentShader = `varying float vHigh; uniform vec3 uHaze;\n${shader.fragmentShader.replace('#include <fog_fragment>', `
      gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, mix(${low.toFixed(3)}, ${high.toFixed(3)}, smoothstep(${from.toFixed(2)}, ${top.toFixed(2)}, vHigh)));`)}`;
  };
  material.customProgramCacheKey = () => `far ${low} ${high} ${from} ${top}`;
  return { material, watch: (mesh: THREE.Object3D) => { mesh.renderOrder = BEHIND.thing; mesh.onBeforeRender = (_r, scene) => airOf(scene, uniforms.uHaze.value); } };
}

/** The color of the air of a scene as it is now. Three lays fog over a color that is ready for the screen, and so do we: `raw` gives it as a material takes it. */
export function airOf(scene: THREE.Scene, into: THREE.Color, raw = false): void {
  const air = scene.fog?.color ?? (scene.background instanceof THREE.Color ? scene.background : null);
  if (!air) return;
  if (raw) into.copy(air);
  else air.getRGB(into, THREE.SRGBColorSpace);
}

/** A house: a block and a steep roof, one square large, its foot at 0. Its colors are only light and dark, for the color of each instance; `roof`: what its roof has in place of white; `pointed`: a tower with a pointed roof. */
export function farHouse(roof: [number, number, number] = [1, 1, 1], pointed = false): THREE.BufferGeometry {
  const [places, colors]: [number[], number[]] = [[], []];
  const face = (light: number, blue: number, ...all: [number, number, number][]) => {
    const [r, g, b] = all.some((v) => v[1] > 1.2) && all.some((v) => v[2]) && (pointed || all.length === 4) ? roof : [1, 1, 1];
    for (const i of all.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) { places.push(...all[i]!); colors.push(light * r, light * g, light * blue * b, 1); }
  };
  const [x, z] = [0.5, 0.5];
  face(0.8, 1.05, [-x, 0, z], [x, 0, z], [x, 1, z], [-x, 1, z]);
  face(0.45, 1.2, [x, 0, z], [x, 0, -z], [x, 1, -z], [x, 1, z]);
  face(1, 1, [-x, 0, -z], [-x, 0, z], [-x, 1, z], [-x, 1, -z]);
  if (pointed) {
    const [e, low, tip] = [0.62, 0.97, [0, 1.62, 0] as [number, number, number]];
    face(0.62, 1.15, [-e, low, e], [e, low, e], tip);
    face(0.4, 1.2, [e, low, e], [e, low, -e], tip);
    face(0.85, 1.05, [-e, low, -e], [-e, low, e], tip);
  } else {
  // The ridge runs from east to west: its slope looks at the eye.
  const [r, over] = [1.75, 0.08];
  face(0.5, 1.25, [-x - over, 0.95, z + over], [x + over, 0.95, z + over], [x + over, r, 0], [-x - over, r, 0]);
  face(0.36, 1.2, [x, 1, z], [x, 1, -z], [x, r, 0]);
  face(0.7, 1, [-x, 1, -z], [-x, 1, z], [-x, r, 0]);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(places, 3));
  shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  return shape;
}
