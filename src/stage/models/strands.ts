/**
 * Fine lines through the air, all of one kind in one draw: threads, a rope, the line of a ward. Each is a ribbon that always
 * turns to the eye and never gets thinner than about one dot, so that a hair is still a hair at 40 squares. No lights, no fog.
 */
import * as THREE from 'three';

export type Point = readonly [x: number, y: number, z: number];
export interface Strand {
  from: Point; to: Point;
  /** Half of its width, in squares. */
  wide: number;
  color: string; alpha: number;
  /** What lies round it: a halo, or a dark rim where the ground is pale. `spread`: how far, in squares. */
  round?: { color: string; alpha: number; spread: number };
  /** How far the middle hangs down. */
  sag?: number;
  /** How far it swings to the side; `still`: it lies like this and does not swing. */
  sway?: number; still?: boolean;
  /** Small lights that run from `from` to `to`; how strong. */
  runs?: number;
  /** Turned of two cords: a rope. */
  twist?: boolean;
  /** 0 to 1: so much of its foot is gone up already. */
  up?: number;
  phase?: number;
}

const VERTEX = `
attribute vec3 aFrom; attribute vec3 aTo; attribute vec4 aShape; attribute vec4 aInk; attribute vec4 aRound; attribute vec4 aMore;
uniform float uTime; uniform float uDot; uniform float uUp;
varying float vAcross; varying float vWide; varying float vReach; varying float vAlong; varying float vFar;
varying vec4 vInk; varying vec4 vRound; varying vec3 vMore;
vec3 at(float t) {
  vec3 p = mix(aFrom, aTo, t);
  p.y -= aShape.y * 4.0 * t * (1.0 - t);
  vec2 along = normalize(aTo.xz - aFrom.xz + vec2(0.0001, 0.0));
  float swing = aMore.y > 0.5 ? sin(t * 7.5) : sin(uTime * 0.5 + aMore.x + t * 4.0);
  p.xz += vec2(-along.y, along.x) * aShape.z * swing * 4.0 * t * (1.0 - t);
  return p;
}
void main() {
  float t = mix(max(aShape.w, uUp), 1.0, position.x);
  vec3 p = at(t);
  vec4 eye = modelViewMatrix * vec4(p, 1.0);
  vec3 way = mat3(modelViewMatrix) * (at(t + 0.01) - at(t - 0.01));
  float far = length(eye.xyz);
  vec3 side = normalize(cross(way, eye.xyz));
  float px = far * uDot;
  float reach = max(aShape.x + aRound.a, px * 1.6);
  eye.xyz += side * position.y * reach;
  gl_Position = projectionMatrix * eye;
  vAcross = position.y * reach; vWide = aShape.x; vReach = reach; vFar = far;
  vAlong = distance(aFrom, aTo) * t;
  vInk = aInk; vRound = vec4(aRound.rgb, aMore.z); vMore = vec3(aMore.x, aMore.w, 0.0);
}`;
const FRAGMENT = `
uniform float uTime; uniform float uMost; uniform vec3 uHaze; uniform float uFoot;
varying float vAcross; varying float vWide; varying float vReach; varying float vAlong; varying float vFar;
varying vec4 vInk; varying vec4 vRound; varying vec3 vMore;
void main() {
  float px = max(fwidth(vAcross), 0.00001);
  float off = abs(vAcross) / px;
  float wide = min(vWide / px, uMost);
  float r = max(wide, 0.5);
  float core = (1.0 - smoothstep(r - 0.5, r + 0.6, off)) * mix(0.45, 1.0, min(1.0, wide * 2.0));
  float runs = abs(vMore.y);
  vec3 ink = vInk.rgb;
  float a = vInk.a;
  if (vMore.y > 0.0) {
    float k = fract((vAlong - uTime * 1.7) / 6.0 + vMore.x * 0.159);
    float bead = exp(-pow((k - 0.5) * 9.0, 2.0));
    a = min(1.0, a * (1.0 + bead * runs * 1.6));
  } else if (vMore.y < 0.0) {
    // Two cords, turned, and round.
    float by = clamp(vAcross / vWide, -1.0, 1.0);
    float turn = abs(fract(vAlong * 6.5 + by * 0.42) - 0.5) * 2.0;
    ink *= mix(0.6, 1.08, smoothstep(0.02, 0.5, turn)) * (1.0 - 0.45 * by * by);
  }
  core *= a;
  float round = vRound.a * pow(max(0.0, 1.0 - abs(vAcross) / vReach), 1.7);
  float all = core + round * (1.0 - core);
  float seen = (1.0 - smoothstep(uHaze.x, uHaze.y, vFar)) * smoothstep(uHaze.z, uHaze.z * 2.5 + 0.1, vFar) * mix(1.0, smoothstep(0.0, 0.55, vAlong), uFoot);
  if (all * seen < 0.004) discard;
  gl_FragColor = vec4((ink * core + vRound.rgb * round * (1.0 - core)) / all, all * seen);
}`;

/** `most`: so many at one time; `pieces`: of how many straight parts each is; `haze`: from where to where they fade into the air; `near`: closer to the eye than this they are not drawn; `thin`: half the dots that one may be wide at the most, however near; `foot`: the lowest half square comes out of the ground softly. */
export function strands(most: number, { pieces = 2, haze = [60, 80], thin = 999, near = 0.6, foot = false }: { near?: number; pieces?: number; thin?: number; haze?: [number, number]; foot?: boolean } = {}) {
  const shape = new THREE.InstancedBufferGeometry();
  const [corners, index]: [number[], number[]] = [[], []];
  for (let i = 0; i <= pieces; i++) corners.push(i / pieces, -1, 0, i / pieces, 1, 0);
  for (let i = 0; i < pieces; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  shape.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3));
  shape.setIndex(index);
  const of = (name: string, size: number) => {
    const a = new THREE.InstancedBufferAttribute(new Float32Array(most * size), size);
    a.setUsage(THREE.DynamicDrawUsage);
    shape.setAttribute(name, a);
    return a;
  };
  const [from, to, form, ink, round, more] = [of('aFrom', 3), of('aTo', 3), of('aShape', 4), of('aInk', 4), of('aRound', 4), of('aMore', 4)];
  shape.instanceCount = 0;
  const uniforms = { uTime: { value: 0 }, uDot: { value: 0.001 }, uUp: { value: 0 }, uMost: { value: thin }, uHaze: { value: new THREE.Vector3(...haze, near) }, uFoot: { value: foot ? 1 : 0 } };
  const skin = new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const object = new THREE.Mesh(shape, skin);
  object.frustumCulled = false;
  object.renderOrder = 4;
  const size = new THREE.Vector2();
  object.onBeforeRender = (renderer, _, camera) => {
    renderer.getDrawingBufferSize(size);
    uniforms.uDot.value = 2 / (camera.projectionMatrix.elements[5]! * Math.max(1, size.y));
  };
  const tint = new THREE.Color();
  const rgb = (color: string) => tint.set(color).convertLinearToSRGB();
  return {
    object,
    set(list: Strand[]) {
      const n = Math.min(most, list.length);
      for (let i = 0; i < n; i++) {
        const s = list[i]!;
        from.setXYZ(i, ...s.from);
        to.setXYZ(i, ...s.to);
        form.setXYZW(i, s.wide, s.sag ?? 0, s.sway ?? 0, s.up ?? 0);
        rgb(s.color);
        ink.setXYZW(i, tint.r, tint.g, tint.b, s.alpha);
        rgb(s.round?.color ?? s.color);
        round.setXYZW(i, tint.r, tint.g, tint.b, s.round?.spread ?? 0);
        more.setXYZW(i, s.phase ?? 0, s.still ? 1 : 0, s.round?.alpha ?? 0, s.twist ? -1 : s.runs ?? 0);
      }
      shape.instanceCount = n;
      object.visible = n > 0 && uniforms.uUp.value < 1;
      for (const a of [from, to, form, ink, round, more]) a.needsUpdate = true;
    },
    /** 0 to 1: the feet of all are gone up so far. */
    up(by: number) { uniforms.uUp.value = by; object.visible = by < 1 && shape.instanceCount > 0; },
    frame(second: number, moving: boolean) { if (moving) uniforms.uTime.value = second; },
    dispose() { shape.dispose(); skin.dispose(); },
  };
}
