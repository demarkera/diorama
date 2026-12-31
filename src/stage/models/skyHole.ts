/**
 * A round hole in a white sky, high over a place, and through it the sky as it was: deep, with stars and thin cloud that
 * moves. Its edge is torn into threads; a soft light falls out of it. It hangs over its squares and leans to the south, so
 * that it is seen from there; it may stand outside the map. `w`: how wide. `text`: how high its middle hangs (14 without
 * it). `color`: of the light. States: `open` (and without a word), `tears` (it opens now, in three seconds), `closed`.
 */
import * as THREE from 'three';
import { BEHIND } from './farSkin.js';
import { kit, tintOf, type Builder } from './model.js';

export const skyHole: Builder = (p) => {
  const k = kit();
  const half = Math.max(4, p.w) / 2;
  const high = Number(p.text) || 14;
  const tint = new THREE.Color(tintOf(p.color, '#ffe9b8')).getRGB(new THREE.Color(), THREE.SRGBColorSpace);
  const uniforms = { uTime: { value: 0 }, uOpen: { value: 1 }, uTint: { value: tint } };
  const look = { uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const;
  /** Soft noise that goes round without a seam. */
  const noise = `float dot2(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
    float soft(vec2 v) { vec2 i = floor(v), f = fract(v); f = f * f * (3.0 - 2.0 * f); return mix(mix(dot2(i), dot2(i + vec2(1.0, 0.0)), f.x), mix(dot2(i + vec2(0.0, 1.0)), dot2(i + 1.0), f.x), f.y); }`;

  // Twice as wide as the hole: round it lies the white that it is torn into.
  const hole = k.mesh(new THREE.PlaneGeometry(half * 4, half * 4), k.keep(new THREE.ShaderMaterial({
    ...look,
    vertexShader: 'varying vec2 vAt; void main() { vAt = uv * 4.0 - 2.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vAt; uniform float uTime, uOpen; uniform vec3 uTint; ${noise}
      void main() {
        float d = length(vAt);
        vec2 way = vAt / max(d, 0.001);
        // The edge: slow bays, and threads that hang into it.
        float bays = soft(way * 2.3 + 7.0) * 0.16 + soft(way * 6.0 + uTime * 0.03) * 0.07;
        float thread = soft(way * 9.0 + vec2(d * 0.9 - uTime * 0.04, 20.0));
        float edge = max(0.0001, uOpen) * (0.92 + bays - thread * 0.13);
        float inside = smoothstep(edge + 0.015, edge - 0.02, d);
        // The sky as it was: deep blue, lighter to the edge, thin cloud, stars.
        vec3 deep = mix(vec3(0.05, 0.08, 0.24), vec3(0.23, 0.36, 0.66), smoothstep(0.1, 1.05, d / max(uOpen, 0.05)));
        float cloud = soft(vAt * vec2(2.2, 5.0) + vec2(uTime * 0.06, 0.0)) * soft(vAt * vec2(5.0, 9.0) + vec2(uTime * 0.09, 3.0));
        deep += vec3(0.5, 0.45, 0.55) * smoothstep(0.3, 0.75, cloud) * 0.5;
        vec2 cell = floor(vAt * 17.0), spot = fract(vAt * 17.0) - 0.5;
        float chance = dot2(cell);
        float star = step(0.8, chance) * smoothstep(0.16 * chance, 0.02, length(spot + (vec2(dot2(cell + 3.0), dot2(cell + 9.0)) - 0.5) * 0.6)) * (0.75 + 0.25 * sin(uTime * 1.3 + chance * 90.0));
        deep += vec3(1.0, 0.97, 0.88) * star;
        // Light on the torn edge, and rays that go out over the white.
        float rim = exp(-abs(d - edge) * 26.0) + 0.45 * exp(-max(0.0, d - edge) * 5.0) * (1.0 - inside);
        float rays = (1.0 - inside) * exp(-max(0.0, d - edge) * 2.6) * smoothstep(0.45, 0.95, thread) * 0.5;
        float veil = (1.0 - inside) * smoothstep(2.0, 0.9, d) * 0.55;
        float shine = clamp((rim + rays) * min(1.0, uOpen * 3.0), 0.0, 1.0);
        vec3 white = vec3(0.914, 0.925, 0.933);
        vec3 color = mix(deep * inside + white * veil, mix(uTint, vec3(1.0, 0.99, 0.95), 0.45), shine);
        float a = max(inside, max(veil, shine)) * smoothstep(2.0, 1.6, d);
        gl_FragColor = vec4(color * smoothstep(2.0, 1.6, d), a) * min(1.0, uOpen * 4.0);
      }`,
  })), 0, high);
  hole.rotation.x = 0.5;
  hole.renderOrder = BEHIND.thing;

  // The light that falls out of it, wider to the ground.
  const fall = k.mesh(new THREE.CylinderGeometry(half * 0.8, half * 1.25, high, 24, 1, true), k.keep(new THREE.ShaderMaterial({
    ...look,
    vertexShader: 'varying vec2 vAt; varying float vEdge; void main() { vAt = uv; vec3 n = normalize(normalMatrix * normal); vec4 seen = modelViewMatrix * vec4(position, 1.0); vEdge = abs(dot(n, normalize(seen.xyz))); gl_Position = projectionMatrix * seen; }',
    fragmentShader: `varying vec2 vAt; varying float vEdge; uniform float uTime, uOpen; uniform vec3 uTint; ${noise}
      void main() {
        float beams = 0.55 + 0.45 * soft(vec2(vAt.x * 22.0 + uTime * 0.05, 1.0));
        float a = 0.2 * uOpen * beams * smoothstep(0.0, 0.75, vEdge) * smoothstep(0.0, 0.35, vAt.y) * smoothstep(1.0, 0.8, vAt.y);
        gl_FragColor = vec4(uTint * a, a * 0.35);
      }`,
  })), 0, high / 2);
  fall.renderOrder = BEHIND.light;

  let [want, last]: [number, number | null] = [1, null];
  return {
    object: k.object,
    state(is) {
      want = is === 'closed' ? 0 : 1;
      if (is === 'tears') uniforms.uOpen.value = 0;
      else if (last === null) uniforms.uOpen.value = want;
    },
    frame(second, moving) {
      const by = last === null ? 0 : Math.max(0, second - last);
      last = second;
      const now = uniforms.uOpen.value;
      uniforms.uOpen.value = !moving ? want : want > now ? Math.min(want, now + (by / 3) * (1.5 - now)) : Math.max(want, now - by / 3);
      hole.visible = fall.visible = uniforms.uOpen.value > 0.005;
      if (moving) uniforms.uTime.value = second;
    },
    dispose: k.dispose,
  };
};
