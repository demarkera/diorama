/**
 * A lamp in a shell as large as two hands: a scallop that stands open, a pearl of light in it. States: `lit` (without a word), `out` (it shuts;
 * the shell is seen, no light), `ray` (open by a finger: one narrow light to the south, over the ground). It is awake and burns on in a quiet
 * place. No real light of its own; two draws.
 */
import * as THREE from 'three';
import { Parts } from './parts.js';
import { fade } from './fade.js';
import { litSkin } from './litSkin.js';
import { kit, tintOf, type Builder } from './model.js';

/** How far a half reaches from its hinge, how deep it is, in how many ribs. */
const [LONG, DEEP, RIBS] = [0.5, 0.19, 14];
const HINGE = new THREE.Vector3(0, 0.15, -0.2);
/** How far the upper half is turned back, and how strong the pearl and the ray are. */
const STATES: Record<string, [number, number, number]> = { lit: [1.2, 1, 0], out: [0, 0, 0], ray: [0.3, 0.5, 1] };

/** One half, its hinge at 0, its hollow side down. */
function half(parts: Parts): void {
  const spot = (i: number, r: number, inside: boolean): THREE.Vector3 => {
    const a = (i / RIBS - 0.5) * 2.5;
    // Ribs, and a scalloped edge.
    const rib = i % 2 ? 1 : 0;
    const far = r * LONG * (1 - 0.16 * Math.abs(a / 1.25) ** 3) * (r === 1 && !rib ? 0.93 : 1);
    const high = DEEP * Math.sin(Math.min(1, r * 1.02) * Math.PI) ** 0.7 * (1 - 0.3 * (a / 1.25) ** 2) + (rib ? 0.022 * r : 0);
    return new THREE.Vector3(Math.sin(a) * far, inside ? high * 0.8 - 0.012 * (1 - r) : high + 0.008, Math.cos(a) * far + 0.02);
  };
  const skin = (inside: boolean, rings: number[], paint: (v: THREE.Vector3, n: number) => string, line: number) => {
    const at: number[] = [];
    const face = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => { for (const v of inside ? [a, c, b] : [a, b, c]) at.push(v.x, v.y, v.z); };
    for (let i = 0; i < RIBS; i++) for (let n = 0; n < rings.length; n++) {
      const [c, d] = [spot(i, rings[n]!, inside), spot(i + 1, rings[n]!, inside)];
      if (!n) { face(new THREE.Vector3(0, 0, 0), c, d); continue; }
      const [a, b] = [spot(i, rings[n - 1]!, inside), spot(i + 1, rings[n - 1]!, inside)];
      face(a, c, d);
      face(a, d, b);
    }
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    parts.put(shape, '#e6cdb4', [0, 0, 0], { line, foot: 0, paint });
  };
  // Outside in bands, as it grew; inside mother of pearl.
  skin(false, [0.45, 1], (v, n) => (Math.hypot(v.x, v.z) > LONG * 0.72 ? '#f2dcc4' : n % 6 < 3 ? '#d39a80' : '#c08a78'), 0.012);
  skin(true, [0.5, 0.99], (v) => (Math.hypot(v.x, v.z) > LONG * 0.7 ? '#fff4e2' : '#ecd2dc'), 0);
}

const VERTEX = `
attribute vec3 aTell; varying vec3 vTell; varying float vFar;
void main() {
  vTell = aTell;
  vec4 seen = modelViewMatrix * vec4(position, 1.0);
  // The halo: a card that looks at the eye.
  if (aTell.z < 0.5) seen.xyz += vec3(aTell.xy * 1.1, 0.12);
  vFar = length(seen.xyz);
  gl_Position = projectionMatrix * seen;
}`;
const FRAGMENT = `
uniform vec3 uColor; uniform float uPearl; uniform float uRay; uniform float uBreath; varying vec3 vTell; varying float vFar;
void main() {
  float a; vec3 ink = uColor;
  float r = length(vTell.xy);
  if (vTell.z < 0.5) {
    float pearl = 1.0 - smoothstep(0.075, 0.13, r);
    a = max(pearl, 0.62 * pow(max(0.0, 1.0 - r), 2.4) * uBreath) * uPearl;
    ink = mix(uColor, vec3(1.0, 0.98, 0.92), max(pearl, 0.6 * (1.0 - smoothstep(0.08, 0.32, r))));
  } else if (vTell.z < 1.5) {
    a = 0.42 * pow(max(0.0, 1.0 - r), 1.7) * uPearl * uBreath;
  } else {
    // The ray: x across, y along; the one that stands and the one that lies on the ground.
    float edge = 1.0 - smoothstep(0.45, 1.0, abs(vTell.x));
    float along = smoothstep(0.0, 0.02, vTell.y) * pow(max(0.0, 1.0 - vTell.y), 0.8);
    a = edge * along * uRay * (vTell.z < 2.5 ? 0.42 : 0.55);
    ink = mix(uColor, vec3(1.0, 0.98, 0.92), 0.55 * (1.0 - vTell.y) * (1.0 - abs(vTell.x)));
  }
  if (a < 0.004) discard;
  gl_FragColor = vec4(ink, a);
}`;

/** Halo, the light on the ground, and the ray: six squares to the south. */
function light(): THREE.BufferGeometry {
  const [at, tell]: [number[], number[]] = [[], []];
  const card = (kind: number, spot: (x: number, y: number) => [number, number, number], say = (x: number, y: number): [number, number] => [x, y]) => {
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) { at.push(...spot(x, y)); tell.push(...say(x, y), kind); }
  };
  const long = (y: number) => (y + 1) / 2;
  const ray = (x: number, y: number): [number, number] => [x, long(y)];
  card(1, (x, y) => [x * 2, 0.025, y * 2 + 0.15]);
  // It falls from the mouth of the shell to the ground.
  card(3, (x, y) => [x * (0.1 + long(y) * 0.62), 0.03, 0.2 + long(y) * 6], ray);
  card(2, (x, y) => [x * (0.05 + long(y) * 0.5), 0.27 - long(y) * 0.2, 0.2 + long(y) * 5.4], ray);
  for (const s of [-1, 1]) card(2, (x, y) => [s * (0.03 + long(y) * 0.12), 0.27 + x * (0.05 + long(y) * 0.32) - long(y) * 0.05, 0.2 + long(y) * 4.6], ray);
  card(0, () => [0, 0.25, 0.04]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setAttribute('aTell', new THREE.Float32BufferAttribute(tell, 3));
  return g;
}

export const shellLamp: Builder = (p) => {
  const k = kit();
  const parts = new Parts();
  // The lower half lies on its back.
  parts.within([HINGE.x, HINGE.y, HINGE.z], [0, 0, Math.PI], () => half(parts));
  const still = parts.triangles * 3;
  half(parts);
  const skin = k.keep(litSkin(parts, tintOf(p.color, '#ffd08a')));
  const body = skin.geometry;
  k.mesh(body, skin.material);
  // The upper half is turned about its hinge in the one mesh that both are.
  const [spots, ways] = [body.getAttribute('position') as THREE.BufferAttribute, body.getAttribute('normal') as THREE.BufferAttribute];
  const [spots0, ways0] = [spots.clone(), ways.clone()];
  const [v, turn] = [new THREE.Vector3(), new THREE.Matrix4()];
  const open = fade(0.35, (by) => {
    turn.makeRotationX(-by);
    for (let i = still; i < spots.count; i++) {
      v.fromBufferAttribute(spots0, i).applyMatrix4(turn).add(HINGE);
      spots.setXYZ(i, v.x, v.y, v.z);
      v.fromBufferAttribute(ways0, i).applyMatrix4(turn);
      ways.setXYZ(i, v.x, v.y, v.z);
    }
    spots.needsUpdate = ways.needsUpdate = true;
  });
  const uniforms = { uColor: { value: new THREE.Color(tintOf(p.color, '#ffc978')).convertLinearToSRGB() }, uPearl: { value: 0 }, uRay: { value: 0 }, uBreath: { value: 1 } };
  const shine = k.mesh(light(), k.keep(new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })));
  shine.frustumCulled = false;
  const seen = () => { shine.visible = uniforms.uPearl.value > 0 || uniforms.uRay.value > 0; };
  const pearl = fade(0.4, (now) => { uniforms.uPearl.value = now; skin.material.emissiveIntensity = now * 0.45; seen(); });
  const ray = fade(0.4, (now) => { uniforms.uRay.value = now; seen(); });
  return {
    object: k.object,
    state(is) { const to = STATES[is ?? 'lit'] ?? STATES.lit!; open.to(to[0]); pearl.to(to[1]); ray.to(to[2]); },
    frame(second, moving) {
      for (const f of [open, pearl, ray]) f.frame(second, moving);
      if (moving) uniforms.uBreath.value = 1 + Math.sin(second * 0.9) * 0.08;
    },
    dispose: k.dispose,
  };
};
