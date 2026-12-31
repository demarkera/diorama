/**
 * A storm of winged ones, far off: twelve white figures with long robes that fly round a middle, each on its own ring. It
 * covers the squares that they fly over; nobody can touch them. `text`: how high the lowest flies (6 without it). States:
 * `fly` (and without a word), `fall` (they burn and come down, once), `gone`. `color`: of the tips of their wings.
 */
import * as THREE from 'three';
import { chance } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';

const MANY = 12;

export const farWings: Builder = (p) => {
  const k = kit();
  const [wide, deep] = [Math.max(4, p.w), Math.max(4, p.h)];
  const low = Number(p.text) || 6;

  // One of them, a square high, that looks along +x: a robe that ends in a point, a head with gold behind it, two wide wings.
  const [places, wings, lights]: [number[], number[], number[]] = [[], [], []];
  type P = [number, number, number];
  /** `flap`: how far out on the wing: it swings with that. `light`: 0 dark to 1; over 1: the color of the tips. */
  const face = (at: P[], flap: number[], light: number[]) => at.forEach((v, i) => { places.push(...v); wings.push(flap[i]!); lights.push(light[i]!); });
  for (const s of [-1, 1]) {
    // It does not lie in the air as a bird does: it hangs from its wings, the robe drawn out behind and below.
    face([[0.2, 0.12, 0], [-0.62, -0.92, 0], [0.04, 0.02, s * 0.15]], [0, 0, 0], [0.95, 0.45, 0.7]);
    face([[0.2, 0.12, 0], [0.04, 0.02, s * 0.15], [-0.02, 0.2, 0]], [0, 0, 0], [1, 0.8, 1]);
    face([[0.04, 0.02, s * 0.15], [-0.62, -0.92, 0], [-0.36, -0.42, s * 0.2]], [0, 0, 0], [0.75, 0.45, 0.6]);
    face([[0.25, 0.3, 0], [0.14, 0.18, s * 0.075], [0.1, 0.36, 0]], [0, 0, 0], [1, 0.9, 0.9]);
    // The gold behind the head.
    face([[0.09, 0.28, 0], [0.05, 0.12, s * 0.2], [0.05, 0.5, 0]], [0, 0, 0], [2, 2, 2]);
    face([[0.05, 0.12, s * 0.2], [0.05, 0.4, s * 0.17], [0.05, 0.5, 0]], [0, 0, 0], [2, 2, 2]);
    // Shoulder, bend, and the feathers behind.
    const [root, bend, tip]: P[] = [[0.14, 0.06, s * 0.05], [0.3, 0.06, s * 0.55], [0.02, 0.06, s * 1.25]];
    face([root!, bend!, [-0.2, 0.04, s * 0.42]], [0.05, 0.55, 0.42], [1, 1, 0.75]);
    face([root!, [-0.2, 0.04, s * 0.42], [-0.22, 0.03, s * 0.12]], [0.05, 0.42, 0.12], [0.95, 0.75, 0.62]);
    face([bend!, tip!, [-0.12, 0.05, s * 0.78]], [0.55, 1.25, 0.78], [1, 1.9, 0.85]);
    face([bend!, [-0.12, 0.05, s * 0.78], [-0.2, 0.04, s * 0.42]], [0.55, 0.78, 0.42], [1, 0.8, 0.7]);
    face([[0.1, 0.05, s * 0.95], tip!, [-0.24, 0.05, s * 1.0]], [0.95, 1.25, 1], [1, 1.8, 1.4]);
  }
  const shape = k.keep(new THREE.InstancedBufferGeometry());
  shape.setAttribute('position', new THREE.Float32BufferAttribute(places, 3));
  shape.setAttribute('wing', new THREE.Float32BufferAttribute(wings, 1));
  shape.setAttribute('light', new THREE.Float32BufferAttribute(lights, 1));
  // How far from the middle, how high, where on its ring, how quick (some fly against the others).
  shape.setAttribute('way', new THREE.InstancedBufferAttribute(Float32Array.from({ length: MANY * 4 }, (_, i) => {
    const n = i >> 2;
    return [0.5 + chance(n, 61) * 0.5, low + chance(n, 62) * low * 0.6, ((n + chance(n, 63) * 0.6) / MANY) * Math.PI * 2, (0.2 + chance(n, 64) * 0.13) * (n % 4 === 3 ? -1 : 1)][i % 4]!;
  }), 4));
  shape.instanceCount = MANY;
  const tip = new THREE.Color(tintOf(p.color, '#ffd98a')).getRGB(new THREE.Color(), THREE.SRGBColorSpace);
  const uniforms = { uTime: { value: 0 }, uFall: { value: 0 }, uHere: { value: 1 }, uWide: { value: new THREE.Vector2(wide / 2, deep / 2) }, uTip: { value: tip } };
  const skin = k.keep(new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide,
    vertexShader: `attribute float wing, light; attribute vec4 way; uniform float uTime, uFall, uHere; uniform vec2 uWide; varying float vLight, vFire;
      void main() {
        float beat = way.z * 7.0;
        float fall = clamp(uFall * 1.6 - fract(way.z * 3.7) * 0.6, 0.0, 1.0);
        // Two strong beats, then it glides.
        float stroke = sin(uTime * 5.0 + beat) * smoothstep(-0.2, 0.6, sin(uTime * 0.9 + beat)) * 0.55 + 0.22;
        vec3 at = position;
        float turn = mix(stroke, 1.15, fall) * smoothstep(0.0, 0.6, wing) * (0.6 + 0.5 * wing);
        at.y += sin(turn) * wing;
        at.z = sign(position.z) * mix(abs(position.z), abs(position.z) * cos(turn), step(0.04, wing));
        at *= 0.95 * uHere * (1.0 - smoothstep(0.92, 1.0, fall));
        float a = way.z + uTime * way.w;
        float side = sign(way.w);
        vec2 ring = uWide * way.x * (1.0 - fall * 0.35);
        vec3 mid = vec3(cos(a) * ring.x, way.y + sin(uTime * 0.6 + beat) * 0.7, sin(a) * ring.y);
        mid.y = mix(mid.y, 0.2, fall * fall);
        vec3 ahead = normalize(vec3(-sin(a) * ring.x * side, fall * -14.0 + cos(uTime * 0.6 + beat) * 0.5, cos(a) * ring.y * side));
        // It leans into the turn.
        vec3 inward = normalize(vec3(-mid.x, 0.0, -mid.z) + 0.001);
        vec3 up = normalize(vec3(0.0, 1.0, 0.0) + inward * 0.55);
        vec3 right = normalize(cross(ahead, up));
        up = cross(right, ahead);
        vec3 spot = mid + ahead * at.x + up * at.y + right * at.z;
        vLight = light; vFire = fall > 0.0 ? smoothstep(0.0, 0.3, fall) : 0.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(spot, 1.0);
      }`,
    fragmentShader: `varying float vLight, vFire; uniform vec3 uTip;
      void main() {
        vec3 white = vec3(0.94, 0.95, 0.98) * mix(0.55, 1.0, min(vLight, 1.0));
        vec3 color = mix(white, uTip, clamp(vLight - 1.0, 0.0, 1.0));
        color = mix(color, mix(vec3(0.16, 0.08, 0.07), vec3(1.0, 0.55, 0.16), smoothstep(0.7, 1.6, vLight)), vFire);
        gl_FragColor = vec4(color, 1.0);
      }`,
  }));
  const flock = k.mesh(shape, skin);
  flock.frustumCulled = false;

  let [fall, here, want, last]: [number, number, string, number | null] = [0, 1, 'fly', null];
  return {
    object: k.object,
    state(is) {
      want = is ?? 'fly';
      if (last === null) [fall, here] = [want === 'fall' ? 1 : 0, want === 'gone' ? 0 : 1];
    },
    frame(second, moving) {
      const by = last === null || !moving ? 9 : Math.max(0, second - last);
      last = second;
      fall = want === 'fall' ? Math.min(1, fall + by / 5) : 0;
      here += ((want === 'gone' ? 0 : 1) - here) * Math.min(1, by * 1.6);
      [uniforms.uFall.value, uniforms.uHere.value] = [fall, here];
      flock.visible = here > 0.02 && fall < 1;
      if (moving) uniforms.uTime.value = second;
    },
    dispose: k.dispose,
  };
};
