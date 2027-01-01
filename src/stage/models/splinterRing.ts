/**
 * Splinters of glass that stand and lie in a ring round something, their points inward: long blades, and slivers between them. A glint goes
 * slowly round from one to the next. `color`: of what they are. States: `ring` (without a word), `gap` (a way in at the south), `out` (they are
 * gone). Two draws.
 */
import * as THREE from 'three';
import { Parts, type V } from './parts.js';
import { fade } from './fade.js';
import { chance } from '../glow.js';
import { litSkin } from './litSkin.js';
import { kit, tintOf, type Builder } from './model.js';

const [BLADES, SLIVERS] = [17, 30];

export const splinterRing: Builder = (p) => {
  const k = kit();
  const base = new THREE.Color(tintOf(p.color, '#bcd6e6'));
  const mixed = (to: string, by: number) => `#${base.clone().lerp(new THREE.Color(to), by).getHexString()}`;
  const tones = [mixed('#ffffff', 0.75), mixed('#0c1a2c', 0.45), mixed('#ffffff', 0.35), mixed('#0c1a2c', 0.2)];
  const parts = new Parts();
  /** Where each corner's splinter stands, and whether it stands in the way in. */
  const roots: { until: number; at: V; gate: boolean }[] = [];
  const lights: { at: V; size: number; a: number; gate: boolean }[] = [];
  const [rx, rz] = [p.w * 0.42, p.h * 0.42];
  const big = Math.min(1, Math.min(p.w, p.h) / 5 + 0.15);
  const splinter = (a: number, by: number, long: number, wide: number, lean: number, twist: number, line: number, n: number) => {
    const at: V = [Math.cos(a) * rx * by, 0, Math.sin(a) * rz * by];
    // Four long faces to a point; a blade is widest a third of its way up, and not even.
    const belly = line > 0.01;
    const shape = new THREE.ConeGeometry(wide, long, 4, belly ? 2 : 1, true).scale(1, 1, 0.5).translate(0, long / 2, 0);
    if (belly) {
      const spots = shape.getAttribute('position');
      for (let j = 0; j < spots.count; j++) if (Math.abs(spots.getY(j) - long / 2) < 0.01) spots.setXYZ(j, spots.getX(j) * 2.3 + wide * 0.2, long * (0.36 + (spots.getX(j) > 0 ? 0.14 : 0)), spots.getZ(j) * 2);
    }
    // First it leans, then it is turned so that it leans inward.
    parts.within(at, [0, -a + Math.PI / 2, 0], () => parts.within([0, -0.03, 0], [-lean, 0, 0], () => parts.put(shape, tones[2]!, [0, 0, 0], { turn: [0, twist, 0], line, foot: 0.12, paint: (_, i) => tones[(i + n) % 4]! })));
    const gate = Math.sin(a) > 0.8;
    roots.push({ until: parts.triangles * 3, at, gate });
    return { at, gate };
  };
  for (let i = 0; i < BLADES; i++) {
    const a = ((i + 0.5 + (chance(i, 1) - 0.5) * 0.35) / BLADES) * Math.PI * 2;
    const [long, lean] = [(0.8 + chance(i, 2) ** 1.5 * 0.85) * big, 0.4 + chance(i, 3) * 0.45];
    const { gate } = splinter(a, 1 + chance(i, 4) * 0.1, long, (0.1 + chance(i, 5) * 0.06) * big, lean, (chance(i, 6) - 0.5) * 1.2, 0.02, i);
    const [far, high] = [1 - (Math.sin(lean) * long * 0.92) / rx, Math.cos(lean) * long * 0.92];
    lights.push({ at: [Math.cos(a) * rx * far, high, Math.sin(a) * rz * far], size: 0.16 + long * 0.1, a: a / (Math.PI * 2), gate });
  }
  for (let i = 0; i < SLIVERS; i++) {
    const a = ((i + chance(i, 11)) / SLIVERS) * Math.PI * 2;
    splinter(a, 0.86 + chance(i, 12) * 0.36, (0.2 + chance(i, 13) * 0.32) * big, (0.05 + chance(i, 14) * 0.04) * big, 1.15 + chance(i, 15) * 0.32, chance(i, 16) * 3, i % 2 ? 0.008 : 0, i);
  }
  const skin = k.keep(litSkin(parts, base, 0.16));
  const body = skin.geometry;
  k.mesh(body, skin.material);

  // A star of light on each point, one after the other round the ring.
  const [at, tell, more]: [number[], number[], number[]] = [[], [], []];
  for (const l of lights) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) { at.push(...l.at); tell.push(x, y, l.size); more.push(l.a, l.gate ? 1 : 0); }
  const stars = new THREE.BufferGeometry();
  stars.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  stars.setAttribute('aTell', new THREE.Float32BufferAttribute(tell, 3));
  stars.setAttribute('aMore', new THREE.Float32BufferAttribute(more, 2));
  const uniforms = { uTime: { value: 0 }, uThere: { value: new THREE.Vector2() }, uColor: { value: base.clone().lerp(new THREE.Color('#ffffff'), 0.6).convertLinearToSRGB() } };
  const glint = k.mesh(stars, k.keep(new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec3 aTell; attribute vec2 aMore; uniform float uTime; uniform vec2 uThere; varying vec2 vAt; varying float vLit;
void main() {
  vAt = aTell.xy;
  float turn = fract(aMore.x - uTime * 0.09);
  vLit = (0.22 + 0.85 * exp(-pow((turn - 0.5) * 7.0, 2.0))) * mix(uThere.x, uThere.y, aMore.y);
  vec4 seen = modelViewMatrix * vec4(position, 1.0);
  seen.xyz += vec3(aTell.xy * aTell.z * (0.6 + vLit), 0.08);
  gl_Position = projectionMatrix * seen;
}`,
    fragmentShader: `uniform vec3 uColor; varying vec2 vAt; varying float vLit;
void main() {
  vec2 off = abs(vAt);
  float ray = max(0.0, 1.0 - off.x - off.y);
  float star = pow(ray, 2.0) * 0.45 + ray * (exp(-off.x * 22.0) + exp(-off.y * 22.0)) * 0.55;
  gl_FragColor = vec4(uColor, star * vLit);
}`,
  })));
  glint.frustumCulled = false;

  // They sink into the ground: those of the way in alone, or all.
  const spots = body.getAttribute('position') as THREE.BufferAttribute;
  const spots0 = spots.clone();
  const sink = (gate: boolean, now: number) => {
    let i = 0;
    for (const r of roots) {
      if (r.gate === gate) for (let j = i; j < r.until; j++) spots.setXYZ(j, r.at[0] + (spots0.getX(j) - r.at[0]) * now, spots0.getY(j) * now - (1 - now) * 0.05, r.at[2] + (spots0.getZ(j) - r.at[2]) * now);
      i = r.until;
    }
    spots.needsUpdate = true;
    uniforms.uThere.value.setComponent(gate ? 1 : 0, now);
    k.object.visible = uniforms.uThere.value.x > 0 || uniforms.uThere.value.y > 0;
  };
  const [rest, way] = [fade(0.7, (now) => sink(false, now)), fade(0.7, (now) => sink(true, now))];
  return {
    object: k.object,
    state(is) { rest.to(is === 'out' ? 0 : 1); way.to(is === 'out' || is === 'gap' ? 0 : 1); },
    frame(second, moving) { rest.frame(second, moving); way.frame(second, moving); if (moving) uniforms.uTime.value = second; },
    dispose: k.dispose,
  };
};
