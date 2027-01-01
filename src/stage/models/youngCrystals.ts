/**
 * Small crystals that grow again in a ring round an empty hollow, clear and white, with a light in them that comes and goes like breath; low in
 * the south, so that who kneels in the middle is seen. `color`: of their light. States: `young` (without a word); `colors`: white light falls into
 * the highest of them, and seven colors come out of it, over the ground and as high as a man, on whoever stands there. Two draws.
 */
import * as THREE from 'three';
import { Parts, type V } from './parts.js';
import { fade } from './fade.js';
import { chance } from '../glow.js';
import { litSkin } from './litSkin.js';
import { kit, tintOf, type Builder } from './model.js';

const SEVEN = ['#f0463c', '#ff8a2e', '#ffd63e', '#4fc25a', '#35a8ee', '#4a5ce6', '#a052d8'];
/** How far the seven go out, and how high they stand, in squares. */
const [FAR, HIGH] = [7.5, 2.3];
/** From where the white light comes. */
const FALLS = new THREE.Vector3(-0.5, 3, -0.6);

const VERTEX = `
attribute vec4 aTell; attribute vec3 aInk; uniform float uTime; varying vec4 vTell; varying vec3 vInk; varying float vFar;
void main() {
  vTell = aTell; vInk = aInk;
  vec4 seen = modelViewMatrix * vec4(position, 1.0);
  if (aTell.z < 0.5) seen.xyz += vec3(aTell.xy * aTell.w, 0.1);
  if (aTell.z > 0.5 && aTell.z < 1.5) seen.xyz += normalize(cross(mat3(modelViewMatrix) * vec3(${FALLS.toArray().map((n) => n.toFixed(2)).join(', ')}), seen.xyz)) * aTell.x * mix(0.62, 0.16, aTell.y) * max(0.6, aTell.w);
  vFar = length(seen.xyz);
  gl_Position = projectionMatrix * seen;
}`;
const FRAGMENT = `
uniform float uTime; uniform float uColors; uniform vec3 uColor; varying vec4 vTell; varying vec3 vInk; varying float vFar;
void main() {
  vec3 ink = vInk; float a;
  if (vTell.z < 0.5) {
    // The light in a crystal.
    float breath = 0.8 + 0.2 * sin(uTime * 0.8 + vTell.w * 20.0);
    a = 0.55 * pow(max(0.0, 1.0 - length(vTell.xy)), 2.2) * breath;
    ink = mix(uColor, vInk, uColors);
  } else if (vTell.z < 1.5) {
    // White, from above, into the highest: x across, y down.
    float side = abs(vTell.x);
    float dust = 0.88 + 0.12 * sin(vTell.x * 9.0 + uTime * 0.4) * sin(vTell.y * 7.0 - uTime * 0.7);
    a = (exp(-side * side * 6.0) * 0.5 + exp(-side * side * 40.0) * 0.3) * smoothstep(0.0, 0.55, vTell.y) * dust * smoothstep(1.0, 0.8, side) * uColors;
  } else if (vTell.z > 3.5) {
    // The upper side of its light: what stands in it has its color.
    float front = smoothstep(0.0, 0.25, uColors * 1.35 - vTell.y - vTell.w * 0.1);
    a = 0.3 * front * (1.0 - smoothstep(0.45, 1.0, abs(vTell.x))) * smoothstep(0.02, 0.2, vTell.y) * pow(max(0.0, 1.0 - vTell.y), 0.7) * smoothstep(2.0, 5.0, vFar);
  } else {
    // One of the seven: x across, y outward. They go out one after the other.
    float out_ = vTell.y;
    float front = smoothstep(0.0, 0.25, uColors * 1.35 - out_ - vTell.w * 0.1);
    float side = vTell.z < 2.5 ? 1.0 - smoothstep(0.72, 1.0, abs(vTell.x)) : pow(max(0.0, 1.0 - vTell.x), 1.3);
    float shimmer = 0.86 + 0.14 * sin(out_ * 9.0 - uTime * 0.9 + vTell.w * 5.0);
    a = side * front * shimmer * pow(max(0.0, 1.0 - out_), 0.85) * (vTell.z < 2.5 ? 0.74 : 0.42) * smoothstep(0.0, 0.03, out_);
    if (vTell.z > 2.5) a *= smoothstep(1.5, 5.0, vFar);
    ink = mix(ink, vec3(1.0), 0.35 * exp(-out_ * 14.0));
  }
  if (a < 0.004) discard;
  gl_FragColor = vec4(ink, min(a, 0.92));
}`;

export const youngCrystals: Builder = (p) => {
  const k = kit();
  const color = tintOf(p.color, '#e2effa');
  const base = new THREE.Color(color);
  const mixed = (to: string, by: number, from = base) => from.clone().lerp(new THREE.Color(to), by);
  const by = Math.max(0.35, Math.min(1, Math.min(p.w, p.h) / 4));
  const hex = (c: THREE.Color) => `#${c.getHexString()}`;
  const [low, mid, top] = [mixed('#2c4668', 0.62), mixed('#5b84ae', 0.35), mixed('#ffffff', 0.8)];
  const parts = new Parts();
  /** Which of the seven each part takes, by the triangles until its end. */
  const hues: { until: number; hue: number }[] = [];
  const lights: { at: V; hue: number; size: number }[] = [];
  /** Six long faces, a shoulder that is not level, and a point beside its middle. */
  const crystal = (x: number, z: number, r: number, tall: number, lean: [number, number], seed: number, sides: number, line: number, hue: number) => {
    const ring = (i: number, up: number) => {
      const a = ((i % sides) / sides) * Math.PI * 2 + chance(seed, 9) * 2;
      const wide = r * (up ? 1 : 0.78) * (0.82 + chance(i % sides, seed + 40) * 0.3);
      const y = up ? tall * (0.62 + chance(i % sides, seed + 60) * 0.14) : -0.03;
      return new THREE.Vector3(x + Math.cos(a) * wide + (lean[0] * y) / tall, y, z + Math.sin(a) * wide + (lean[1] * y) / tall);
    };
    const tip = new THREE.Vector3(x + lean[0] + r * 0.2, tall, z + lean[1] - r * 0.1);
    const at: number[] = [];
    const face = (...v: THREE.Vector3[]) => { for (const o of v) at.push(o.x, o.y, o.z); };
    for (let i = 0; i < sides; i++) face(ring(i, 0), ring(i, 1), ring(i + 1, 1), ring(i, 0), ring(i + 1, 1), ring(i + 1, 0), ring(i, 1), tip, ring(i + 1, 1));
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    parts.put(shape, hex(mid), [0, 0, 0], {
      line, foot: 0,
      // Dark at the foot, white at the point; each face a tone of its own, and the slanting ones catch the light.
      paint: (v, n) => {
        const own = chance(Math.floor(n / 3), seed + 80) * 0.5 + (n % 3 === 2 ? 0.42 : 0);
        const t = THREE.MathUtils.clamp((v.y / tall) * 0.75 + own - 0.08, 0, 1);
        return hex(t < 0.5 ? low.clone().lerp(mid, t * 2) : mid.clone().lerp(top, t * 2 - 1));
      },
    });
    hues.push({ until: parts.triangles * 3, hue });
  };
  const [rx, rz] = [p.w * 0.36, p.h * 0.36];
  const hueAt = (a: number) => Math.floor((((a / (Math.PI * 2) + 0.75) % 1) + 1) % 1 * 6.99);
  // The highest stands in the north; to the south they are lower.
  const [TALL, tallAt]: [number, V] = [1.75 * by, [0, 0, -rz * 1.02]];
  crystal(0, tallAt[2], 0.25 * by, TALL, [0.05 * by, 0.12 * by], 3, 6, 0.018, 7);
  lights.push({ at: [0.02, TALL * 0.7, tallAt[2] + 0.1 * by], hue: 7, size: 1.15 * by });
  for (let i = 1; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2 + (chance(i, 1) - 0.5) * 0.24;
    const north = (1 - Math.sin(a)) / 2;
    const [r, tall] = [1 + (chance(i, 2) - 0.5) * 0.18, (0.42 + north * 0.75 + chance(i, 3) * 0.28) * by];
    const [x, z] = [Math.cos(a) * rx * r, Math.sin(a) * rz * r];
    crystal(x, z, (0.13 + north * 0.05 + chance(i, 4) * 0.04) * by, tall, [Math.cos(a) * 0.24 * tall, Math.sin(a) * 0.24 * tall], i * 7, 6, 0.016, hueAt(a));
    lights.push({ at: [x * 1.04, tall * 0.62, z * 1.04], hue: hueAt(a), size: (0.5 + north * 0.35) * by });
    // Two children at its foot.
    for (const s of [-1, 1]) {
      const [b, far] = [a + s * (0.17 + chance(i * 2 + s, 5) * 0.09), r + (chance(i * 2 + s, 6) - 0.4) * 0.3];
      const small = (0.18 + chance(i * 2 + s, 7) * 0.26 + north * 0.14) * by;
      crystal(Math.cos(b) * rx * far, Math.sin(b) * rz * far, (0.06 + chance(i * 2 + s, 8) * 0.03) * by, small, [Math.cos(b) * 0.45 * small, Math.sin(b) * 0.45 * small], i * 7 + 2 + s, 5, s < 0 ? 0.011 : 0, hueAt(a));
    }
  }
  const skin = k.keep(litSkin(parts, mixed('#ffffff', 0.3), 0.2));
  const body = skin.geometry;
  k.mesh(body, skin.material);

  // ---- the light: in each of them, the white that comes, the seven that go ----
  const [at, tell, ink]: [number[], number[], number[]] = [[], [], []];
  const tint = new THREE.Color();
  const card = (kind: number, hue: string, more: number, spot: (x: number, y: number) => V, say = (x: number, y: number): [number, number] => [x, y]) => {
    tint.set(hue).convertLinearToSRGB();
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) { at.push(...spot(x, y)); tell.push(...say(x, y), kind, more); ink.push(tint.r, tint.g, tint.b); }
  };
  for (const l of lights) card(0, l.hue < 7 ? SEVEN[l.hue]! : '#ffffff', l.size, () => l.at);
  const from: V = [0.02, TALL * 0.8, tallAt[2]];
  // One card that turns about its own length to the eye; it gets narrower to the point.
  card(1, '#ffffff', by, (_, y) => [from[0] + (1 - y) * FALLS.x, from[1] + (1 - y) * FALLS.y, from[2] + (1 - y) * FALLS.z], (x, y) => [x, (y + 1) / 2]);
  const long = FAR * Math.max(0.6, by);
  SEVEN.forEach((hue, i) => {
    // From the north to the south, open to both sides.
    const edge = (n: number) => Math.PI / 2 + (3.5 - n) * 0.3;
    const [a0, a1] = [edge(i), edge(i + 1)];
    const way = (a: number, far: number, y: number): V => [from[0] + Math.cos(a) * far, y, from[2] + Math.sin(a) * far];
    const out = (y: number) => ((y + 1) / 2) * long;
    card(2, hue, i, (x, y) => way(x < 0 ? a0 - 0.02 : a1 + 0.02, out(y), 0.03 + i * 0.001), (x, y) => [x, (y + 1) / 2]);
    card(4, hue, i, (x, y) => way(x < 0 ? a0 - 0.05 : a1 + 0.05, out(y), from[1] + (HIGH - from[1]) * ((y + 1) / 2)), (x, y) => [x, (y + 1) / 2]);
    // As high as a man: `x` is the height here.
    card(3, hue, i, (x, y) => way((a0 + a1) / 2, out(y), x < 0 ? 0.03 : 0.03 + (from[1] + (HIGH - from[1]) * ((y + 1) / 2))), (x, y) => [x < 0 ? 0 : 1, (y + 1) / 2]);
  });
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  shape.setAttribute('aTell', new THREE.Float32BufferAttribute(tell, 4));
  shape.setAttribute('aInk', new THREE.Float32BufferAttribute(ink, 3));
  const uniforms = { uTime: { value: 0 }, uColors: { value: 0 }, uColor: { value: base.clone().convertLinearToSRGB() } };
  const shine = k.mesh(shape, k.keep(new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })));
  shine.frustumCulled = false;
  // After the figures: the colors lie on their coats.
  shine.renderOrder = 3;

  const own = body.getAttribute('color') as THREE.BufferAttribute;
  const was = own.clone();
  const SEVENTH = SEVEN.map((c) => new THREE.Color(c));
  const colors = fade(2.2, (now) => {
    uniforms.uColors.value = now;
    let i = 0;
    for (const h of hues) {
      const to = SEVENTH[h.hue];
      if (to) for (let j = i; j < h.until; j++) {
        const lit = Math.min(1, (was.getX(j) + was.getY(j) + was.getZ(j)) / 2.1);
        const m = now * (lit < 0.06 ? 0 : 0.72);
        own.setXYZ(j, was.getX(j) * (1 - m) + (to.r * 0.75 + 0.25) * lit * 1.25 * m, was.getY(j) * (1 - m) + (to.g * 0.75 + 0.25) * lit * 1.25 * m, was.getZ(j) * (1 - m) + (to.b * 0.75 + 0.25) * lit * 1.25 * m);
      }
      i = h.until;
    }
    own.needsUpdate = true;
  });
  return {
    object: k.object,
    state(is) { colors.to(is === 'colors' ? 1 : 0); },
    frame(second, moving) {
      colors.frame(second, moving);
      if (!moving) return;
      uniforms.uTime.value = second;
      skin.material.emissiveIntensity = 0.2 + Math.sin(second * 0.8) * 0.05;
    },
    dispose: k.dispose,
  };
};
