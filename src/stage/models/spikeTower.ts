/**
 * A needle of black iron, very high and very far off: eight ribs that turn round it, barbs along them, a crown of claws,
 * and in the claws a white star that breathes. It takes no fog and no light, so it may stand outside the map (30 squares
 * off or so). States: `lit` (and without a word), `ring` (the star is large and a white ring stands round it), `dark`.
 * `text`: how high, in squares (14 without it). `color`: of the star.
 */
import * as THREE from 'three';
import { BEHIND, farSkin } from './farSkin.js';
import { chance } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';

/** How wide it is at a height, from the foot (0) to under the crown (1): roots, a long shaft, a collar. */
const OUTLINE = [[0, 2.5], [0.025, 1.7], [0.07, 1.3], [0.16, 1.06], [0.3, 0.9], [0.46, 0.76], [0.62, 0.62], [0.76, 0.5], [0.86, 0.42], [0.905, 0.4], [0.915, 0.62], [0.93, 0.5]] as const;
const SIDES = 8;
const TWIST = 1.5;

/** Plates and seams, and small windows with white light behind them. */
function plates(): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 512 });
  const pen = c.getContext('2d')!;
  pen.fillStyle = '#b9bcc8';
  pen.fillRect(0, 0, 64, 512);
  for (let y = 0; y < 512; y += 16) for (let x = -8; x < 64; x += 16) {
    const dark = 110 + Math.floor(chance(y * 3 + x, 3) * 110);
    pen.fillStyle = `rgb(${dark},${dark},${dark + 12})`;
    pen.fillRect(x + ((y / 16) % 2) * 8, y, 15, 15);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  return map;
}

export const spikeTower: Builder = (p) => {
  const k = kit();
  const high = Math.max(4, Number(p.text) || 14);
  const wide = high * 0.066;
  const star = high * 0.958;

  // ---- the iron ----
  const [places, colors, spots]: [number[], number[], number[]] = [[], [], []];
  const color = new THREE.Color();
  const put = (v: THREE.Vector3, tint: string, light: number, u: number, w: number) => {
    places.push(v.x, v.y, v.z);
    color.set(tint).multiplyScalar(light);
    colors.push(color.r, color.g, color.b, 1);
    spots.push(u, w);
  };
  const face = (all: THREE.Vector3[], tint: string, light: (v: THREE.Vector3) => number, uv: [number, number][]) => {
    for (const i of all.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) put(all[i]!, tint, light(all[i]!), uv[i]![0], uv[i]![1]);
  };
  const at = (side: number, y: number, r: number) => {
    const a = ((side + 0.5) / SIDES) * Math.PI * 2 + (y - 0.96) * TWIST;
    return new THREE.Vector3(Math.cos(a) * r * wide, y * high, Math.sin(a) * r * wide);
  };
  /** The star shines down on the uppermost part, and the sky a little on the west side. */
  const lit = (v: THREE.Vector3) => 0.55 + 0.75 * Math.max(0, v.y / high - 0.55) ** 1.2 * 3 + 0.35 * Math.max(0, -v.x / wide);
  for (let i = 1; i < OUTLINE.length; i++) for (let s = 0; s < SIDES; s++) {
    const [[y0, r0], [y1, r1]] = [OUTLINE[i - 1]!, OUTLINE[i]!];
    face([at(s, y0, r0), at(s, y1, r1), at(s + 1, y1, r1), at(s + 1, y0, r0)], s % 2 ? '#1b1d26' : '#13141b', lit, [[s / 2, y0 * 6], [s / 2, y1 * 6], [(s + 1) / 2, y1 * 6], [(s + 1) / 2, y0 * 6]]);
  }
  // The ribs: blades on the edges; the one side catches a thin line of light.
  const uv: [number, number][] = [[0.1, 0.01], [0.1, 0.01], [0.1, 0.01], [0.1, 0.01]];
  const RIB = [0, 1, 3, 4, 5, 6, 7, 8, 9].map((i) => OUTLINE[i]!);
  for (let s = 0; s < SIDES; s++) for (let i = 1; i < RIB.length; i++) {
    const [[y0, r0], [y1, r1]] = [RIB[i - 1]!, RIB[i]!];
    const out = (y: number, r: number) => at(s, y, r * 1.22 + 0.08);
    const beside = (y: number, r: number, by: number) => at(s + by, y, r);
    face([beside(y0, r0, 0.16), out(y0, r0), out(y1, r1), beside(y1, r1, 0.16)], '#0b0b10', lit, uv);
    face([out(y0, r0), beside(y0, r0, -0.16), beside(y1, r1, -0.16), out(y1, r1)], '#5d6880', (v) => 0.35 + 1.5 * (v.y / high) ** 1.6, uv);
  }
  /** A thorn: three sides, from its foot to its point. */
  const thorn = (foot: THREE.Vector3, point: THREE.Vector3, r: number, tint: string) => {
    const way = point.clone().sub(foot).normalize();
    const a = new THREE.Vector3(-way.z, 0, way.x).normalize().multiplyScalar(r);
    const b = way.clone().cross(a).normalize().multiplyScalar(r);
    const ring = [a, a.clone().multiplyScalar(-0.5).addScaledVector(b, 0.87), a.clone().multiplyScalar(-0.5).addScaledVector(b, -0.87)].map((v) => foot.clone().add(v));
    ring.forEach((v, i) => face([v, ring[(i + 1) % 3]!, point], i ? tint : '#3a4152', lit, uv));
  };
  // Barbs along the ribs, every second rib at each height; they point up and out.
  [0.2, 0.34, 0.47, 0.59, 0.7, 0.8].forEach((y, row) => {
    const r = OUTLINE.reduce((best, o) => (Math.abs(o[0] - y) < Math.abs(best[0] - y) ? o : best))[1];
    for (let s = row % 2; s < SIDES; s += 2) thorn(at(s, y, r * 1.05), at(s, y + 0.055, r * 1.25 + 1.15 - y * 0.5), wide * 0.2, '#101118');
  });
  // Small needles stand round its foot, as pupils round a master.
  for (let s = 0; s < SIDES * 2; s++) {
    const inner = s % 2;
    const y = (inner ? 0.3 : 0.17) + chance(s, 5) * 0.07;
    const foot = at(s / 2, 0, inner ? 1.75 : 2.7);
    thorn(foot, new THREE.Vector3(foot.x * 0.86, y * high, foot.z * 0.86), wide * (inner ? 0.42 : 0.5), '#12131a');
  }
  // Slits with white light behind them, one over the other in a long turn: somewhere in there goes a stair.
  for (let i = 0; i < 44; i++) {
    const y = 0.13 + (i / 44) * 0.74;
    const n = OUTLINE.findIndex((o) => o[0] > y);
    const [[y0, r0], [y1, r1]] = [OUTLINE[n - 1]!, OUTLINE[n]!];
    const r = (y: number) => (r0 + ((r1 - r0) * (y - y0)) / (y1 - y0)) * 1.012;
    const s = Math.floor(i * 0.62) + 0.5;
    const spot = (by: number, up: number) => { const [a, b] = [at(Math.floor(s), y + up, r(y + up)), at(Math.ceil(s), y + up, r(y + up))]; return a.lerp(b, 0.5 + by); };
    face([spot(-0.09, 0), spot(-0.09, 0.011), spot(0.09, 0.011), spot(0.09, 0)], '#ffffff', () => 1.3, uv);
  }
  // The crown: claws that go out and close over the star.
  const CLAW = [[0.915, 0.5, 0.24], [0.935, 1.22, 0.24], [0.965, 1.5, 0.19], [0.997, 1.22, 0.13], [1.02, 0.62, 0]] as const;
  for (let s = 0; s < SIDES; s++) {
    const long = s % 2 ? 0.86 : 1;
    const rows = CLAW.map(([y, r, thick]) => {
      const mid = at(s, 0.915 + (y - 0.915) * (s % 2 ? 0.8 : 1.12), r * long);
      const out = new THREE.Vector3(mid.x, 0, mid.z).normalize();
      const by = thick * wide;
      return [mid.clone().addScaledVector(out, by), mid.clone().add(new THREE.Vector3(-out.z, 0, out.x).multiplyScalar(by * 0.8)), mid.clone().add(new THREE.Vector3(out.z, 0, -out.x).multiplyScalar(by * 0.8))];
    });
    for (let i = 1; i < rows.length; i++) for (let e = 0; e < 3; e++) face([rows[i - 1]![e]!, rows[i]![e]!, rows[i]![(e + 1) % 3]!, rows[i - 1]![(e + 1) % 3]!], e === 1 ? '#a8b6cc' : '#0c0d12', () => (e === 1 ? 0.8 : 1), uv);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(places, 3));
  shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
  shape.setAttribute('uv', new THREE.Float32BufferAttribute(spots, 2));
  const skin = farSkin({ low: 0.72, high: 0.06, top: high * 0.42, map: k.keep(plates()), side: THREE.DoubleSide });
  const iron = k.mesh(shape, k.keep(skin.material));
  skin.watch(iron);

  // ---- the star, its halo and the ring: one card that turns to the eye ----
  const tint = new THREE.Color(tintOf(p.color, '#d3e2ff')).getRGB({ r: 0, g: 0, b: 0 } as THREE.Color, THREE.SRGBColorSpace);
  const uniforms = { uTime: { value: 0 }, uPower: { value: 1 }, uRing: { value: 0 }, uTint: { value: new THREE.Vector3(tint.r, tint.g, tint.b) } };
  const light = k.keep(new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 vAt; void main() { vAt = position.xy; vec4 mid = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mid.xy += position.xy * SIZE; gl_Position = projectionMatrix * mid; }'.replace('SIZE', (high * 0.62).toFixed(2)),
    fragmentShader: `varying vec2 vAt; uniform float uTime, uPower, uRing; uniform vec3 uTint;
      void main() {
        float d = length(vAt);
        float big = 1.0 + uRing * 0.75;
        float breath = 1.0 + 0.07 * sin(uTime * 0.9);
        float core = smoothstep(0.042 * big, 0.022 * big, d);
        float halo = 0.85 * exp(-d * 13.0 / (big * breath)) + 0.42 * exp(-d * 4.6 / (big * breath));
        float rays = 0.55 * exp(-abs(vAt.x) * 90.0 / big) * exp(-abs(vAt.y) * 9.0 / (big * breath)) + 0.4 * exp(-abs(vAt.y) * 110.0 / big) * exp(-abs(vAt.x) * 13.0 / (big * breath));
        float ring = uRing * (smoothstep(0.022, 0.0, abs(d - 0.6)) + 0.35 * exp(-abs(d - 0.6) * 22.0));
        float a = clamp((core + halo + rays + ring) * uPower, 0.0, 1.0) * smoothstep(1.0, 0.35, d);
        gl_FragColor = vec4(mix(uTint, vec3(0.97, 0.985, 1.0), clamp(core + ring + halo * 0.6, 0.0, 1.0)) * a, a * mix(0.55, 1.0, clamp(core + ring, 0.0, 1.0)));
      }`,
  }));
  const card = k.mesh(new THREE.PlaneGeometry(2, 2), light, 0, star);
  card.renderOrder = BEHIND.light;
  card.frustumCulled = false;

  let want = { power: 1, ring: 0 };
  let last: number | null = null;
  return {
    object: k.object,
    state(is) {
      want = { power: is === 'dark' ? 0 : 1, ring: is === 'ring' ? 1 : 0 };
      if (last === null) [uniforms.uPower.value, uniforms.uRing.value] = [want.power, want.ring];
    },
    frame(second, moving) {
      // It changes in about two seconds, never with a flash.
      const by = last === null || !moving ? 1 : Math.min(1, Math.max(0, second - last) * 1.6);
      last = second;
      uniforms.uPower.value += (want.power - uniforms.uPower.value) * by;
      uniforms.uRing.value += (want.ring - uniforms.uRing.value) * by;
      card.visible = uniforms.uPower.value > 0.01;
      if (moving) uniforms.uTime.value = second;
    },
    dispose: k.dispose,
  };
};
