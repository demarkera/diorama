/**
 * A great city on an island in black water, seen from a hill far off: it rises to its middle, so that all of it is seen.
 * It takes no fog and no light, so it stands outside the map (20 to 30 squares off). Its front looks south; something very
 * high may stand in its middle, a third of its depth from the back. Its points of light are white. The words of the state
 * add up: `quays` (the quarter in front on the right has no white light, and warm windows), `dome` (the great dome is lit
 * yellow), `battle` (fires at the wall, and smoke), `out` (no white light in all the city).
 */
import * as THREE from 'three';
import { Parts, type V } from './parts.js';
import { BEHIND, farHouse, farSkin } from './farSkin.js';
import { chance } from '../glow.js';
import { kit, type Builder } from './model.js';

const HOUSES = 430;
/** What a point of light is, for its shader. */
const [WHITE, WARM, DOME, FIRE, GLOW, SMOKE] = [0, 1, 2, 3, 4, 5];

export const farCity: Builder = (p) => {
  const k = kit();
  const [wide, deep] = [p.w > 1 ? p.w : 60, p.h > 1 ? p.h : 14];
  /** The shore, as an ellipse with bays; `by`: 1 at the shore, 0 in the middle. */
  const [rx, rz] = [wide * 0.4, deep * 0.43];
  const shore = (a: number) => 1 + 0.05 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 7);
  const outOf = (x: number, z: number) => Math.hypot(x / rx, z / rz) / shore(Math.atan2(z / rz, x / rx));
  /** The hill that the city stands on; its top is behind the middle. */
  const ground = (x: number, z: number) => {
    const out = Math.min(1, outOf(x, z));
    return 0.3 + 2.9 * (1 - out ** 1.5) * (0.72 + 0.28 * Math.min(1, Math.max(-1, -z / rz))) ;
  };
  const quay = (x: number, z: number) => x > rx * 0.24 && z > -rz * 0.15;

  // ---- the lights: points that the state puts on and off ----
  const lights: { at: V; kind: number; size: number; part: number }[] = [];
  const light = (at: V, kind: number, size: number, part = 0) => lights.push({ at, kind, size, part });

  // ---- the houses, thick at the middle ----
  const spots: { x: number; z: number; w: number; h: number; d: number; turn: number }[] = [];
  for (let i = 0; spots.length < HOUSES && i < HOUSES * 8; i++) {
    const a = chance(i, 21) * Math.PI * 2;
    const out = Math.sqrt(chance(i, 22)) * 0.93;
    const [x, z] = [Math.cos(a) * rx * out * shore(a), Math.sin(a) * rz * out * shore(a)];
    // Streets, the square of the church, the burnt quarter on the left, and the middle, where the high thing stands.
    if (Math.abs(((x + z * 0.6) % 4.2) - 0.3) < 0.2 || Math.hypot(x + 6.4, (z + 0.4) * 1.6) < 1.9 || Math.hypot(x, z + deep * 0.12) < 1.3) continue;
    if (Math.hypot(x + rx * 0.62, (z - 1.2) * 2.4) < 3.4 && chance(i, 23) < 0.85) continue;
    const near = 1 - out;
    spots.push({ x, z, w: 0.5 + chance(i, 24) * 0.45, h: 0.4 + chance(i, 25) * 0.4 + near * 0.3, d: 0.42 + chance(i, 26) * 0.24, turn: (chance(i, 27) - 0.5) * 0.5 });
  }
  const skin = farSkin({ low: 0.42, high: 0.05, top: 3.4 });
  k.keep(skin.material);
  const houses = k.keep(new THREE.InstancedMesh(k.keep(farHouse()), skin.material, spots.length));
  const at = new THREE.Object3D();
  const tone = new THREE.Color();
  spots.forEach(({ x, z, w, h, d, turn }, i) => {
    const y = ground(x, z);
    at.position.set(x, y - 0.1, z);
    at.rotation.y = turn;
    at.scale.set(w, h, d);
    at.updateMatrix();
    houses.setMatrixAt(i, at.matrix);
    houses.setColorAt(i, tone.set(['#4a4c5e', '#565264', '#3f4456', '#5c5660'][i % 4]!).multiplyScalar(0.75 + chance(i, 28) * 0.5));
    const part = quay(x, z) ? 1 : 0;
    // A lamp in the street before it, and in some houses a window.
    if (i % 6 < 5) light([x + w * 0.55, y + 0.3 + chance(i, 29) * h * 1.1, z + d * 0.75], WHITE, 1.1 + chance(i, 30) ** 3 * 2, part);
    if (part || i % 9 === 0) light([x - w * 0.2 + chance(i, 31) * w * 0.4, y + h * (0.3 + chance(i, 32) * 0.4), z + d * 0.62], WARM, 0.8 + chance(i, 33) * 0.5, part);
  });
  houses.frustumCulled = false;
  k.object.add(houses);
  skin.watch(houses);

  // ---- the hill, walls, towers, the church, bridges, ships; and the black water with a soft edge ----
  const parts = new Parts();
  const [stone, pale, roof, gold] = ['#4c4e5c', '#6a6a78', '#2c3040', '#5e4e34'];
  const plain = { line: 0, foot: 0.1 } as const;
  const around = 44;
  const rim = (i: number, by = 1): [number, number] => { const a = (i / around) * Math.PI * 2; return [Math.cos(a) * rx * shore(a) * by, Math.sin(a) * rz * shore(a) * by]; };
  const hill = new THREE.BufferGeometry();
  const land: number[] = [];
  const steps = [1, 0.8, 0.5, 0];
  for (let i = 0; i < around; i++) for (let s = 1; s < steps.length; s++) {
    const corner = (n: number, by: number): V => { const [x, z] = rim(n % around, by); return [x, ground(x * 0.999, z * 0.999), z]; };
    const [a, b, c, d] = [corner(i, steps[s - 1]!), corner(i + 1, steps[s - 1]!), corner(i + 1, steps[s]!), corner(i, steps[s]!)];
    land.push(...a, ...d, ...b);
    if (steps[s]) land.push(...b, ...d, ...c);
  }
  hill.setAttribute('position', new THREE.Float32BufferAttribute(land, 3));
  parts.put(hill, '#262a36', [0, 0, 0], plain);
  // The wall along the shore, with a tower at each third piece. Behind the city nobody sees it.
  for (let i = 0; i < around; i++) {
    const [[x0, z0], [x1, z1]] = [rim(i, 1.01), rim(i + 1, 1.01)];
    if (z0 < -rz * 0.4 && z1 < -rz * 0.4) continue;
    const long = Math.hypot(x1 - x0, z1 - z0);
    parts.box(i % 2 ? stone : '#45485a', [long + 0.05, 0.5, 0.16], [(x0 + x1) / 2, 0, (z0 + z1) / 2], { ...plain, turn: [0, -Math.atan2(z1 - z0, x1 - x0), 0] });
    if (i % 3) continue;
    parts.put(new THREE.CylinderGeometry(0.2, 0.24, 0.9, 6), pale, [x0, 0.45, z0], plain);
    parts.put(new THREE.ConeGeometry(0.3, 0.5, 6), roof, [x0, 1.15, z0], plain);
    light([x0, 0.72, z0 + 0.26], WHITE, 2, quay(x0, z0) ? 1 : 0);
  }
  // The great church: a nave, two towers, a drum, a dome of gold with a small tower of glass on it.
  const [cx, cz] = [-6.4, -0.5];
  const cy = ground(cx, cz);
  parts.box(pale, [2.1, 1, 1.5], [cx, cy - 0.1, cz + 0.4], plain);
  parts.slab(roof, [[-1.15, 0], [1.15, 0], [0, 0.6]], 1.5, [cx, cy + 0.9, cz + 0.45], plain);
  for (const s of [-1, 1]) {
    parts.box('#747482', [0.42, 1.9, 0.42], [cx + s * 1.1, cy - 0.1, cz + 1.05], plain);
    parts.put(new THREE.ConeGeometry(0.33, 0.85, 4), roof, [cx + s * 1.1, cy + 2.2, cz + 1.05], { ...plain, turn: [0, Math.PI / 4, 0] });
  }
  parts.put(new THREE.CylinderGeometry(0.95, 1.02, 0.7, 14), pale, [cx, cy + 1.25, cz - 0.15], plain);
  parts.put(new THREE.SphereGeometry(0.98, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), gold, [cx, cy + 1.6, cz - 0.15], { ...plain, foot: 0.35 });
  parts.put(new THREE.CylinderGeometry(0.16, 0.2, 0.4, 6), pale, [cx, cy + 2.72, cz - 0.15], plain);
  parts.put(new THREE.ConeGeometry(0.2, 0.45, 6), gold, [cx, cy + 3.12, cz - 0.15], plain);
  light([cx, cy + 2.0, cz + 0.95], DOME, 17);
  light([cx, cy + 2.72, cz + 0.2], DOME, 5);
  // Other towers, so that the line of the roofs is not even.
  for (let i = 0; i < 13; i++) {
    const [x, z] = [(chance(i, 41) - 0.5) * rx * 1.6, (chance(i, 42) - 0.65) * rz];
    if (outOf(x, z) > 0.85 || Math.abs(x - cx) < 2 || Math.abs(x) < 1.6) continue;
    const [y, high] = [ground(x, z), 1.1 + chance(i, 43) * 1.1];
    parts.box(i % 2 ? stone : pale, [0.32, high, 0.32], [x, y - 0.1, z], plain);
    parts.put(new THREE.ConeGeometry(0.27, 0.6 + chance(i, 44) * 0.5, 4), roof, [x, y + high + 0.2, z], { ...plain, turn: [0, Math.PI / 4, 0] });
    light([x, y + high * 0.8, z + 0.25], WHITE, 1.8, quay(x, z) ? 1 : 0);
  }
  // A long bridge on each side, on arches.
  for (const s of [-1, 1]) {
    const from = s * rx * 0.97;
    const long = wide / 2 - rx + 1.5;
    parts.box(stone, [long, 0.13, 0.34], [from + (s * long) / 2, 0.36, 0.6], plain);
    for (let i = 0; i < 6; i++) {
      const x = from + s * (i + 0.7) * (long / 6);
      parts.box('#3a3d4b', [0.2, 0.4, 0.34], [x, 0, 0.6], plain);
      light([x, 0.62, 0.8], WHITE, 1.4);
    }
  }
  // Three quays reach out at the front on the right, with ships.
  for (let i = 0; i < 3; i++) {
    const x = rx * (0.34 + i * 0.17);
    const z = rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
    parts.box('#3b3a44', [0.3, 0.14, 1.7], [x, 0.04, z + 0.85], plain);
    for (let n = 0; n < 3; n++) light([x, 0.4, z + 0.3 + n * 0.55], WHITE, 1.8, 1);
    for (const s of [-1, 1]) {
      const [sx, sz] = [x + s * 0.62, z + 0.55 + chance(i * 2 + s, 45) * 0.7];
      parts.slab('#2b2320', [[-0.42, 0.2], [-0.3, 0], [0.3, 0], [0.48, 0.24]], 0.22, [sx, 0.02, sz], plain);
      for (const m of [-0.12, 0.16]) parts.bar('#1f1a1a', [sx + m, 0.1, sz], [sx + m, 1.15 + m, sz], 0.022, 0.012, 3, plain);
      parts.box('#7a766e', [0.3, 0.3, 0.02], [sx + 0.02, 0.55, sz], plain);
      light([sx + 0.3, 0.34, sz + 0.14], WARM, 0.9, 1);
    }
  }
  const all = parts.geometry();
  // The water: dark, and thinner to its edge.
  const water: { at: number[]; color: number[] } = { at: [], color: [] };
  const bands = [[0.7, 1], [1.12, 0.96], [1.5, 0.5], [2, 0]] as const;
  for (let i = 0; i < around; i++) for (let b = 1; b < bands.length; b++) {
    const ring = (n: number, [by]: readonly [number, number]): V => { const a = ((n % around) / around) * Math.PI * 2; return [Math.cos(a) * (rx * Math.min(by, 1.12 + (by - 1.12) * 0.5)), 0.03, Math.sin(a) * rz * by]; };
    const [near, far] = [bands[b - 1]!, bands[b]!];
    for (const [n, of] of [[i, near], [i + 1, near], [i, far], [i + 1, near], [i + 1, far], [i, far]] as const) { water.at.push(...ring(n, of)); water.color.push(0.012, 0.016, 0.03, of[1]); }
  }
  const join = (name: string, more: number[], size: number) => all.setAttribute(name, new THREE.Float32BufferAttribute([...more, ...all.getAttribute(name).array], size));
  join('position', water.at, 3);
  join('color', water.color, 4);
  all.deleteAttribute('normal');
  all.deleteAttribute('uv');
  const body = k.mesh(all, k.keep(new THREE.MeshBasicMaterial()));
  const solid = farSkin({ low: 0.36, high: 0.05, top: 3.4, side: THREE.DoubleSide });
  body.material = k.keep(solid.material);
  solid.watch(body);

  // The light of so many lamps hangs over the roofs.
  for (let i = 0; i < 17; i++) light([(i / 16 - 0.5) * rx * 1.7, ground((i / 16 - 0.5) * rx * 1.7, 0) + 0.5, 0], GLOW, 44, i > 9 ? 1 : 0);
  // Fires at the wall, and smoke that leans over the roofs.
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.1 + 0.8 * (i / 6) + (chance(i, 51) - 0.5) * 0.08);
    const [x, z] = [Math.cos(a) * rx * 0.97, Math.sin(a) * rz * 0.97];
    light([x, 0.75, z + 0.3], FIRE, 7 + chance(i, 52) * 5);
    if (i % 2) light([x + 0.8, 0.95, z], FIRE, 5);
    for (let n = 0; n < 9; n++) light([x + n * n * 0.07, 1.1 + n * 0.62, z - 0.4], SMOKE, 5 + n * 1.5, n);
  }

  // ---- all lights: one cloud of points; its light on the water is in the same points, once more, upside down ----
  const uniforms = { uTime: { value: 0 }, uWhite: { value: new THREE.Vector2(1, 1) }, uWarm: { value: 0 }, uDome: { value: 0 }, uBattle: { value: 0 }, uTall: { value: 800 } };
  const mirrored = lights.filter((l) => l.kind < GLOW && l.at[2] > rz * 0.35);
  const points = new THREE.BufferGeometry();
  const rows = [...lights.map((l) => ({ ...l, down: 0 })), ...mirrored.map((l) => ({ ...l, size: Math.min(3, l.size), at: [l.at[0], 0.05, rz * Math.sqrt(Math.max(0, 1 - (l.at[0] / rx) ** 2)) + 0.5 + l.at[1] * 1.5 + chance(l.at[0], 53)] as V, down: 1 }))]
    // Smoke first: the lights are drawn over it.
    .sort((a, b) => (b.kind === SMOKE ? 1 : 0) - (a.kind === SMOKE ? 1 : 0));
  points.setAttribute('position', new THREE.Float32BufferAttribute(rows.flatMap((l) => l.at), 3));
  points.setAttribute('what', new THREE.Float32BufferAttribute(rows.flatMap((l) => [l.kind, l.size, l.part, l.down]), 4));
  const shine = k.keep(new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 what; uniform float uTime, uWarm, uDome, uBattle, uTall; uniform vec2 uWhite; varying float vPower, vKind, vDown, vBeat; varying vec3 vColor;
      void main() {
        vec3 at = position;
        float beat = fract(sin(dot(position.xz, vec2(12.9, 78.2))) * 43758.5);
        vKind = what.x; vDown = what.w; vBeat = uTime * 6.0 + beat * 40.0;
        float size = what.y * 0.3;
        if (what.x < 0.5) { vColor = vec3(0.86, 0.93, 1.0); vPower = mix(uWhite.x, uWhite.y, what.z) * (0.85 + 0.15 * sin(uTime * 0.7 + beat * 40.0)); }
        else if (what.x < 1.5) { vColor = vec3(1.0, 0.72, 0.36); vPower = mix(0.45, 0.35 + uWarm * 0.65, what.z); }
        else if (what.x < 2.5) { vColor = vec3(1.0, 0.8, 0.3); vPower = uDome; }
        else if (what.x < 3.5) { vColor = vec3(1.0, 0.4, 0.08); vPower = uBattle * (0.8 + 0.2 * sin(uTime * 7.0 + beat * 40.0)); }
        else if (what.x < 4.5) { vColor = vec3(0.72, 0.8, 1.0); vPower = 0.085 * mix(uWhite.x, uWhite.y, what.z); }
        else {
          // Each puff goes up to the place of the next one, and begins again.
          float go = fract(uTime * 0.12);
          float n = what.z + go;
          at += vec3((2.0 * what.z + 1.0) * 0.07 * go + 0.12 * sin(n * 1.7 + position.z * 9.0), go * 0.62, 0.0);
          size += go * 0.45; vColor = vec3(0.085, 0.075, 0.095);
          vPower = uBattle * 0.62 * smoothstep(0.0, 1.0, n) * (1.0 - n / 9.0);
        }
        if (what.w > 0.5) { vPower *= 0.32; size *= 2.6; at.x += sin(uTime * 1.1 + beat * 30.0) * 0.03; }
        vec4 seen = modelViewMatrix * vec4(at, 1.0);
        gl_Position = projectionMatrix * seen;
        gl_PointSize = vPower < 0.01 ? 0.0 : max(what.x < 1.5 ? 2.2 : 2.0, size * projectionMatrix[1][1] * uTall / -seen.z * 0.5);
      }`,
    fragmentShader: `varying float vPower, vKind, vDown, vBeat; varying vec3 vColor;
      void main() {
        vec2 at = gl_PointCoord * 2.0 - 1.0;
        float a;
        float over = vKind > 4.5 ? 1.0 : 0.4;
        if (vDown > 0.5) a = exp(-abs(at.x) * 7.0) * (1.0 - abs(at.y));
        else if (vKind > 3.5) a = smoothstep(1.0, 0.0, length(at)) * smoothstep(1.0, 0.3, length(at));
        else { float d = length(at); a = (exp(-d * 4.5) * 1.1 + smoothstep(0.45, 0.2, d) * (vKind < 1.5 ? 0.8 : 0.0)) * smoothstep(1.0, 0.7, d); }
        vec3 color = vColor;
        if (vKind > 2.5 && vKind < 3.5 && vDown < 0.5) {
          // A tongue of fire in its glow, yellow at the heart.
          float y = 0.42 - at.y;
          float wide = 0.3 * sqrt(clamp(y * 3.0, 0.0, 1.0)) * clamp(1.0 - y * 0.95, 0.0, 1.0);
          float off = abs(at.x + 0.09 * sin(y * 7.0 - vBeat) * y);
          float fire = smoothstep(wide, wide * 0.55, off) * step(0.0, y);
          a = max(a * 0.55, fire);
          over = mix(over, 1.0, fire);
          color = mix(color, vec3(1.0, 0.86, 0.4), fire * smoothstep(wide * 0.9, 0.0, off) * (1.0 - y * 0.6));
        }
        a = clamp(a * vPower, 0.0, 1.0);
        gl_FragColor = vec4(color * a, a * over);
      }`,
  }));
  const cloud = new THREE.Points(k.keep(points), shine);
  cloud.frustumCulled = false;
  cloud.renderOrder = BEHIND.light;
  const size = new THREE.Vector2();
  cloud.onBeforeRender = (renderer) => { uniforms.uTall.value = renderer.getDrawingBufferSize(size).y; };
  k.object.add(cloud);

  const now = { white: 1, quays: 1, warm: 0, dome: 0, battle: 0 };
  let want = { ...now };
  let last: number | null = null;
  const show = () => {
    uniforms.uWhite.value.set(now.white, now.quays);
    [uniforms.uWarm.value, uniforms.uDome.value, uniforms.uBattle.value] = [now.warm, now.dome, now.battle];
  };
  return {
    object: k.object,
    state(is) {
      const has = (word: string) => (is?.split(' ').includes(word) ? 1 : 0);
      want = { white: 1 - has('out'), quays: (1 - has('out')) * (1 - has('quays')), warm: Math.max(has('quays'), has('out')), dome: has('dome'), battle: has('battle') };
      if (last === null) { Object.assign(now, want); show(); }
    },
    frame(second, moving) {
      const by = last === null || !moving ? 1 : Math.min(1, Math.max(0, second - last) * 1.6);
      last = second;
      for (const key of Object.keys(now) as (keyof typeof now)[]) now[key] += (want[key] - now[key]) * by;
      show();
      if (moving) uniforms.uTime.value = second;
    },
    dispose: k.dispose,
  };
};
