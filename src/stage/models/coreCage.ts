/**
 * A white crystal as large as a house in a cage of twelve ribs of black iron, on a round step; on each rib a setting like
 * an empty hand. The words of the state add up: `blue`, `gold`, `clear`, `brown` (a stone in its hand, and its light in the
 * crystal; `clear` is still on its way in), `rings` (all stands still, and white rings stand round it), `held` (a small dark
 * figure in the middle, a thread to her from each hand), `empty` (no crystal, no light, the ribs stand open like a crown).
 * Each change takes two seconds. Made for 8 by 8 squares, 9 high; the light is lowest at 1.6, so a steep camera sees it.
 */
import * as THREE from 'three';
import { paintedSkin, Parts, realLight, type V } from './parts.js';
import { chance } from '../glow.js';
import { kit, type Builder } from './model.js';

/** As white as anything here gets: under an air that makes all a tenth brighter this is `#e9ecee`. */
const WHITE = '#d3d7da';
const [IRON, RIDGE] = ['#30343d', '#454b57'];
const RIBS = 12;
const angle = (i: number) => ((i + 0.5) / RIBS) * Math.PI * 2 + Math.PI / 2;
/** How far out and how high a rib goes: shut, and open. */
const SHUT: [number, number][] = [[3.72, 0.4], [3.86, 1.5], [3.84, 2.7], [3.62, 4.1], [3.12, 5.6], [2.3, 7.1], [1.45, 8.3], [0.72, 9]];
const OPEN: [number, number][] = [[3.72, 0.4], [3.86, 1.5], [3.88, 2.7], [3.92, 4.1], [4.06, 5.5], [4.4, 6.9], [4.95, 8], [5.75, 8.8]];

/** The lights that can be set in it: whose hand holds the stone, and how the light goes round in the crystal. */
const LIGHTS = {
  blue: { rib: 1, color: '#1f74dc', heart: '#93b8de', far: 1.35, y: 3.25, lean: 0.55, speed: 0.62, off: 0.4 },
  gold: { rib: 10, color: '#eb9c10', heart: '#dcc78a', far: 1.25, y: 3.6, lean: -0.6, speed: 0.62, off: 0.4 + Math.PI },
  clear: { rib: 9, color: '#3fb7a4', heart: '#c4ddd6', far: 1.5, y: 4.4, lean: 0.25, speed: 0.8, off: 2 },
  brown: { rib: 2, color: '#8a4a1c', heart: '#e8b582', far: 1.05, y: 2.75, lean: 0.12, speed: 0.4, off: 5 },
} as const;
type Light = keyof typeof LIGHTS;
const NAMES = Object.keys(LIGHTS) as Light[];
const TAIL = 13;

// ---- soft lights that also show on white: one drawing call for all of them ----
const CELL = { glow: 0, figure: 1, ring: 2, beam: 3 } as const;
/** `up`: it always faces the eye; `flat`: it lies; a place: a thread that goes there. */
export interface Soft { at: V; wide: number; high?: number; color: string; power: number; cell?: keyof typeof CELL; flat?: boolean; to?: V }
export function softLights(most: number) {
  const c = Object.assign(document.createElement('canvas'), { width: 1024, height: 256 });
  const pen = c.getContext('2d')!;
  const shine = pen.createRadialGradient(128, 128, 0, 128, 128, 124);
  for (const [at, a] of [[0, 1], [0.16, 0.86], [0.38, 0.42], [0.68, 0.11], [1, 0]] as const) shine.addColorStop(at, `rgba(255,255,255,${a})`);
  pen.fillStyle = shine;
  pen.fillRect(0, 0, 256, 256);
  figure(pen, 256);
  const ring = pen.createRadialGradient(640, 128, 96, 640, 128, 126);
  for (const [at, a] of [[0, 0], [0.55, 0.14], [0.78, 1], [0.86, 1], [1, 0]] as const) ring.addColorStop(at, `rgba(255,255,255,${a})`);
  pen.fillStyle = ring;
  pen.fillRect(512, 0, 256, 256);
  const beam = pen.createLinearGradient(768, 0, 1024, 0);
  for (const [at, a] of [[0.02, 0], [0.3, 0.12], [0.44, 1], [0.56, 1], [0.7, 0.12], [0.98, 0]] as const) beam.addColorStop(at, `rgba(255,255,255,${a})`);
  pen.fillStyle = beam;
  pen.fillRect(768, 0, 256, 256);
  const map = new THREE.CanvasTexture(c);
  const shape = new THREE.InstancedBufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  shape.setIndex([0, 1, 2, 0, 2, 3]);
  const row = (n: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(most * n), n); a.setUsage(THREE.DynamicDrawUsage); return a; };
  const [at, size, tone, way] = [row(3), row(4), row(4), row(3)];
  Object.entries({ aAt: at, aSize: size, aTone: tone, aWay: way }).forEach(([name, a]) => shape.setAttribute(name, a));
  const material = new THREE.ShaderMaterial({
    uniforms: { map: { value: map } }, transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aAt; attribute vec4 aSize; attribute vec4 aTone; attribute vec3 aWay; varying vec2 vUv; varying vec4 vTone;
      void main() {
        vUv = vec2((position.x + 0.5 + aSize.z) / 4.0, position.y + 0.5); vTone = aTone;
        vec4 p;
        if (aSize.w > 1.5) {
          vec3 a = (modelViewMatrix * vec4(aAt, 1.0)).xyz, b = (modelViewMatrix * vec4(aAt + aWay, 1.0)).xyz;
          vec3 side = normalize(cross(b - a, a)) * aSize.x;
          p = vec4(mix(a, b, position.y + 0.5) + side * position.x, 1.0);
        } else if (aSize.w > 0.5) p = modelViewMatrix * vec4(aAt + vec3(position.x * aSize.x, 0.0, -position.y * aSize.y), 1.0);
        else p = modelViewMatrix * vec4(aAt, 1.0) + vec4(position.xy * aSize.xy * length(modelMatrix[0].xyz), 0.0, 0.0);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying vec4 vTone;
      void main() {
        float a = texture2D(map, vUv).a * vTone.a;
        if (a < 0.004) discard;
        gl_FragColor = vec4(vTone.rgb, 1.0);
        #include <colorspace_fragment>
        gl_FragColor = vec4(gl_FragColor.rgb * a, a);
      }`,
  });
  const object = new THREE.Mesh(shape, material);
  object.frustumCulled = false;
  object.renderOrder = 3;
  const color = new THREE.Color();
  return {
    object,
    /** All that is there now, the farthest first. */
    draw(list: Soft[]) {
      const seen = list.filter((s) => s.power > 0.004).slice(0, most);
      seen.forEach((s, i) => {
        color.set(s.color);
        at.setXYZ(i, ...s.at);
        size.setXYZW(i, s.wide, s.high ?? s.wide, CELL[s.cell ?? (s.to ? 'beam' : 'glow')], s.to ? 2 : s.flat ? 1 : 0);
        tone.setXYZW(i, color.r, color.g, color.b, Math.min(1, s.power));
        way.setXYZ(i, s.to ? s.to[0] - s.at[0] : 0, s.to ? s.to[1] - s.at[1] : 0, s.to ? s.to[2] - s.at[2] : 0);
      });
      shape.instanceCount = seen.length;
      for (const a of [at, size, tone, way]) a.needsUpdate = true;
    },
    dispose() { map.dispose(); material.dispose(); shape.dispose(); },
  };
}

/** Who hangs there: a slim figure, the head on the breast, the arms a little out, hair and hem that float. */
function figure(pen: CanvasRenderingContext2D, x: number) {
  pen.save();
  pen.translate(x + 128, 0);
  pen.fillStyle = pen.strokeStyle = '#ffffff';
  pen.lineCap = pen.lineJoin = 'round';
  // The dress, and its torn hem.
  pen.beginPath();
  pen.moveTo(-15, 72);
  pen.bezierCurveTo(-13, 96, -11, 104, -14, 118);
  pen.bezierCurveTo(-24, 150, -34, 178, -40, 206);
  for (const [px, py] of [[-30, 198], [-26, 214], [-17, 200], [-8, 222], [0, 203], [9, 220], [17, 199], [28, 212], [31, 196], [42, 203]] as const) pen.lineTo(px, py);
  pen.bezierCurveTo(34, 176, 23, 148, 14, 118);
  pen.bezierCurveTo(11, 104, 13, 96, 15, 72);
  pen.fill();
  // Feet that point down.
  for (const [a, b] of [[-7, -5], [8, 5]] as const) { pen.lineWidth = 7; pen.beginPath(); pen.moveTo(a, 200); pen.lineTo(b, 232); pen.stroke(); pen.lineWidth = 4; pen.beginPath(); pen.moveTo(b, 232); pen.lineTo(b * 0.6, 243); pen.stroke(); }
  // Arms, and open hands.
  for (const s of [-1, 1]) {
    pen.lineWidth = 9; pen.beginPath(); pen.moveTo(s * 13, 74); pen.quadraticCurveTo(s * 29, 92, s * 38, 116); pen.stroke();
    pen.lineWidth = 6.5; pen.beginPath(); pen.moveTo(s * 38, 116); pen.quadraticCurveTo(s * 45, 132, s * 55, 143); pen.stroke();
    pen.lineWidth = 2.6;
    for (const [fx, fy] of [[62, 146], [61, 152], [56, 155]] as const) { pen.beginPath(); pen.moveTo(s * 54, 142); pen.lineTo(s * fx, fy); pen.stroke(); }
  }
  // Neck and head, sunk.
  pen.lineWidth = 9; pen.beginPath(); pen.moveTo(0, 74); pen.lineTo(3, 58); pen.stroke();
  pen.beginPath(); pen.ellipse(5, 49, 12, 15, 0.35, 0, Math.PI * 2); pen.fill();
  // The hair goes up in one long wave, as under water.
  for (const [ax, ay, bx, by, cx, cy, wide] of [[-14, 34, 2, 22, -16, 3, 9], [-4, 28, 14, 18, 4, 1, 10], [10, 30, 26, 20, 24, 4, 9], [20, 36, 38, 28, 41, 9, 6], [-16, 44, -20, 28, -34, 18, 6], [22, 48, 44, 44, 55, 26, 4]] as const) {
    pen.lineWidth = wide; pen.beginPath(); pen.moveTo(5, 46); pen.quadraticCurveTo(ax, ay, (ax + bx) / 2, (ay + by) / 2); pen.stroke();
    pen.lineWidth = wide * 0.62; pen.beginPath(); pen.moveTo((ax + bx) / 2, (ay + by) / 2); pen.quadraticCurveTo(bx, by, (bx + cx) / 2, (by + cy) / 2); pen.stroke();
    pen.lineWidth = wide * 0.28; pen.beginPath(); pen.moveTo((bx + cx) / 2, (by + cy) / 2); pen.lineTo(cx, cy); pen.stroke();
  }
  pen.restore();
}

/** A bar with a ridge on each side along `line` (out, up), as `wide` and `deep` as it says at each point. */
function spine(line: [number, number][], wide: (n: number) => number, deep: (n: number) => number) {
  const spots: number[] = [];
  const row = line.map(([x, y], n) => {
    const [a, b] = [line[Math.max(0, n - 1)]!, line[Math.min(line.length - 1, n + 1)]!];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const out = [(b[1] - a[1]) / long, -(b[0] - a[0]) / long] as const;
    const [w, d] = [wide(n), deep(n)];
    return [[x + out[0] * d, y + out[1] * d, 0], [x, y, w], [x - out[0] * d, y - out[1] * d, 0], [x, y, -w]] as V[];
  });
  const face = (...all: V[]) => { for (const v of all) spots.push(...v); };
  for (let n = 1; n < row.length; n++) for (let i = 0; i < 4; i++) {
    const [a, b, c, d] = [row[n - 1]![i]!, row[n - 1]![(i + 1) % 4]!, row[n]![(i + 1) % 4]!, row[n]![i]!];
    face(a, c, b, a, d, c);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
  return shape;
}

export const coreCage: Builder = (p) => {
  const k = kit();
  const size = Math.min(p.w > 1 ? p.w : 8, p.h > 1 ? p.h : 8) / 8;
  const all = new THREE.Group();
  all.scale.setScalar(size);
  k.object.add(all);

  // ---- the iron. Built twice with the same corners, shut and open: between them it can move ----
  const metal = { grain: 'iron', line: 0.022, foot: 0.12 } as const;
  /** Where the stone of a hand is, seen from the rib. */
  const palm: V = [2.98, 3.02, 0];
  const stones: { name: Light; from: number; to: number; at: THREE.Vector3 }[] = [];
  const iron = (line: [number, number][], first: boolean) => {
    const parts = new Parts();
    parts.put(new THREE.CylinderGeometry(3.95, 3.98, 0.24, 24), IRON, [0, 0.12, 0], metal);
    parts.put(new THREE.CylinderGeometry(3.42, 3.5, 0.24, 24), RIDGE, [0, 0.36, 0], metal);
    // What the lowest point of the crystal hangs over: a black mouth with a rim.
    parts.put(new THREE.CylinderGeometry(1.32, 1.5, 0.1, 12), IRON, [0, 0.53, 0], { ...metal, line: 0.015, paint: (at) => (Math.hypot(at.x, at.z) < 0.2 ? '#0a0b0e' : '#5a6270') });
    for (let i = 0; i < RIBS; i++) parts.within([0, 0, 0], [0, -angle(i), 0], () => {
      parts.put(spine(line, (n) => 0.21 - n * 0.022, (n) => 0.3 - n * 0.034), IRON, [0, 0, 0], { ...metal, line: 0.03, paint: (_, n) => ['#4b5260', '#20232a', '#2a2e37', '#666f7e'][Math.floor(n / 2) % 4]! });
      parts.box(RIDGE, [0.5, 0.34, 0.62], [3.66, 0.4, 0], { ...metal, line: 0.018 });
      // A thorn outward where the hoop goes round.
      const [tx, ty] = line[4]!;
      parts.bar(RIDGE, [tx, ty, 0], [tx + 0.62, ty + 0.5, 0], 0.13, 0, 4, { line: 0, foot: 0 });
      // The hand: a wrist, a palm, four fingers and a thumb, that hold nothing.
      const bone = { line: 0, foot: 0, grain: 'iron' } as const;
      parts.bar(RIDGE, [3.8, 2.3, 0], [3.22, 2.52, 0], 0.17, 0.13, 5, bone);
      parts.put(new THREE.CylinderGeometry(0.36, 0.22, 0.13, 6), RIDGE, [3.05, 2.56, 0], { ...metal, line: 0.02, turn: [0, 0, -0.22] });
      for (const z of [-0.27, -0.09, 0.09, 0.27]) {
        const knee: V = [2.52 + Math.abs(z) * 0.35, 2.86, z * 1.45];
        parts.bar(RIDGE, [2.8, 2.6, z], knee, 0.075, 0.06, 3, bone);
        parts.bar(RIDGE, knee, [2.6 + Math.abs(z) * 0.3, 3.36, z * 1.05], 0.06, 0.008, 3, bone);
      }
      parts.bar(RIDGE, [3.1, 2.58, 0.28], [3.02, 2.86, 0.56], 0.08, 0.062, 3, bone);
      parts.bar(RIDGE, [3.02, 2.86, 0.56], [2.9, 3.24, 0.44], 0.062, 0.008, 3, bone);
      const name = NAMES.find((n) => LIGHTS[n].rib === i);
      if (!name) return;
      const from = parts.triangles * 3;
      parts.put(new THREE.OctahedronGeometry(0.24).scale(1, 1.7, 1), LIGHTS[name].color, palm, { line: 0.02, foot: 0, turn: [0, 0.4, 0.12], paint: (_, n) => (n % 3 === 0 ? LIGHTS[name].heart : LIGHTS[name].color) });
      if (first) stones.push({ name, from, to: parts.triangles * 3, at: new THREE.Vector3(...palm).applyEuler(new THREE.Euler(0, -angle(i), 0)) });
    });
    // Two hoops hold the ribs.
    for (const [n, thick] of [[1, 0.07], [4, 0.085]] as const) parts.ring(RIDGE, line[n]![0], thick, [0, line[n]![1], 0], { ...metal, line: 0, foot: 0, turn: [Math.PI / 2, 0, 0] }, 24, 4);
    return parts.geometry();
  };
  const cage = k.keep(iron(SHUT, true));
  const open = iron(OPEN, false);
  const spots = cage.getAttribute('position') as THREE.BufferAttribute;
  const tones = cage.getAttribute('color') as THREE.BufferAttribute;
  const [shutAt, openAt] = [Float32Array.from(spots.array), Float32Array.from(open.getAttribute('position').array)];
  open.dispose();
  const dark = Float32Array.from(tones.array);
  // The side that looks at the crystal has its light on it.
  const lit = (() => {
    const out = Float32Array.from(dark);
    const normals = cage.getAttribute('normal');
    const [here, n, white] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Color('#a9bccd')];
    for (let i = 0; i < spots.count; i++) {
      const j = i * 4;
      if (dark[j]! + dark[j + 1]! + dark[j + 2]! < 0.035) continue;
      here.fromBufferAttribute(spots, i);
      const to = new THREE.Vector3(0, THREE.MathUtils.clamp(here.y, 2.4, 6), 0).sub(here);
      const by = Math.max(0, n.fromBufferAttribute(normals, i).dot(to.clone().normalize())) * THREE.MathUtils.clamp(3.4 / to.length() - 0.35, 0, 1) * 0.8;
      out[j] = dark[j]! + (white.r - dark[j]!) * by;
      out[j + 1] = dark[j + 1]! + (white.g - dark[j + 1]!) * by;
      out[j + 2] = dark[j + 2]! + (white.b - dark[j + 2]!) * by;
    }
    return out;
  })();
  k.mesh(cage, k.keep(paintedSkin()).material, 0, 0, 0, all);

  // ---- the crystal: first its line, then the far side seen from the inside, then the near side as glass ----
  const SIDES = 9;
  const LEVELS: [number, number][] = [[2.3, 1.3], [3.3, 2.02], [4.6, 2.3], [6.3, 1.5]];
  const ring = (n: number, i: number) => {
    const [y, r] = LEVELS[n]!;
    const a = ((i % SIDES) / SIDES) * Math.PI * 2 + (n % 2) * 0.1;
    const by = r * (0.93 + chance(i % SIDES, 31 + n) * 0.14);
    return new THREE.Vector3(Math.cos(a) * by, y + (chance(i % SIDES, 41 + n) - 0.5) * 0.7, Math.sin(a) * by);
  };
  const [foot, tip] = [new THREE.Vector3(0.1, 1.6, 0), new THREE.Vector3(-0.2, 9.1, 0.1)];
  const faces: THREE.Vector3[][] = [];
  for (let i = 0; i < SIDES; i++) {
    faces.push([ring(0, i), ring(0, i + 1), foot]);
    for (let n = 1; n < LEVELS.length; n++) {
      const [a, b, c, d] = [ring(n - 1, i), ring(n, i), ring(n, i + 1), ring(n - 1, i + 1)];
      if ((i + n) % 2) faces.push([a, b, c], [a, c, d]); else faces.push([a, b, d], [b, c, d]);
    }
    faces.push([ring(3, i), tip, ring(3, i + 1)]);
  }
  const shapeOf = (list: THREE.Vector3[][], turned = false) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap((f) => (turned ? [f[0]!, f[2]!, f[1]!] : f)).flatMap((v) => v.toArray()), 3));
    return g;
  };
  const glass = new Parts();
  const FACETS = ['#ccd3d9', '#8fa5bb', '#b7c5d2', '#6f89a4', '#d2d8dc', '#9db0c3', '#c4cfd8'];
  const INNER = ['#7f98b2', '#56708c', '#9db2c7', '#68829d', '#b9c9d6'];
  glass.put(shapeOf(faces), '#5b6b7c', [0, 0, 0], { line: 0.08, foot: 0 });
  glass.put(shapeOf(faces, true), '#8fa5bb', [0, 0, 0], { line: 0, foot: 0, paint: (_, n) => INNER[Math.floor(chance(n, 5) * 5)]! });
  glass.put(shapeOf(faces), '#d0dae2', [0, 0, 0], { line: 0, foot: 0.1, alpha: () => 0.76, paint: (_, n) => FACETS[Math.floor(chance(n, 3) * 7)]! });
  // Where two faces meet there is a line of light. It lies on its face, so one does not see it from behind.
  const seams: THREE.Vector3[][] = [];
  for (const f of faces) for (let e = 0; e < 3; e++) {
    const [a, b, c] = [f[e]!, f[(e + 1) % 3]!, f[(e + 2) % 3]!];
    const wide = 0.02 + chance(Math.round(a.x * 90 + b.y * 50), 9) * 0.035;
    const to = (v: THREE.Vector3) => v.clone().lerp(c, wide / Math.max(0.4, v.distanceTo(c)));
    seams.push([a, b, to(b)], [a, to(b), to(a)]);
  }
  glass.put(shapeOf(seams), '#bac4cc', [0, 0, 0], { line: 0, foot: 0, alpha: () => 0.9 });
  // What it mirrors: a pale sky with bright and dark stripes, so that its faces change as it turns.
  const sky = Object.assign(document.createElement('canvas'), { width: 256, height: 128 });
  const pen = sky.getContext('2d')!;
  const down = pen.createLinearGradient(0, 0, 0, 128);
  for (const [at, c] of [[0, '#cdd5dc'], [0.42, '#c2ced9'], [0.52, '#8ea2b6'], [1, '#4e6073']] as const) down.addColorStop(at, c);
  pen.fillStyle = down;
  pen.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 11; i++) { pen.fillStyle = i % 3 ? WHITE : '#62788e'; pen.globalAlpha = 0.75; pen.fillRect(Math.floor(chance(i, 21) * 250), 12 + chance(i, 22) * 40, 5 + chance(i, 23) * 15, 30 + chance(i, 24) * 60); }
  const mirror = k.keep(new THREE.CanvasTexture(sky));
  mirror.mapping = THREE.EquirectangularReflectionMapping;
  mirror.colorSpace = THREE.SRGBColorSpace;
  const pane = k.keep(paintedSkin({ transparent: true, depthWrite: false, envMap: mirror, combine: THREE.MixOperation, reflectivity: 0.24, emissive: '#c8d4de', emissiveIntensity: 0.2 }));
  const crystal = k.mesh(glass.geometry(), pane.material, 0, 0, 0, all);
  crystal.renderOrder = 2;

  const soft = k.keep(softLights(110));
  all.add(soft.object);
  const lamp = realLight('#dfe8f0', 13 * size);
  if (lamp) {
    lamp.light.position.set(0, 2.6 * size, 4.6 * size);
    k.object.add(lamp.light);
  }

  // ---- what is so now, and what it goes to ----
  const WORDS = [...NAMES, 'rings', 'held', 'empty'] as const;
  type Word = (typeof WORDS)[number];
  const now = Object.fromEntries(WORDS.map((w) => [w, 0])) as Record<Word, number>;
  const goal = { ...now };
  let [last, turns, started] = [0, 0, false];
  const soften = (v: number) => v * v * (3 - 2 * v);

  const form = () => {
    const wide = soften(now.empty);
    const a = spots.array as Float32Array;
    const c = tones.array as Float32Array;
    for (let i = 0; i < a.length; i++) a[i] = shutAt[i]! + (openAt[i]! - shutAt[i]!) * wide;
    for (let i = 0; i < c.length; i++) c[i] = lit[i]! + (dark[i]! - lit[i]!) * wide;
    for (const s of stones) {
      const by = soften(now[s.name]) * (1 - wide);
      for (let i = s.from; i < s.to; i++) { a[i * 3] = s.at.x + (a[i * 3]! - s.at.x) * by; a[i * 3 + 1] = s.at.y + (a[i * 3 + 1]! - s.at.y) * by; a[i * 3 + 2] = s.at.z + (a[i * 3 + 2]! - s.at.z) * by; }
    }
    spots.needsUpdate = tones.needsUpdate = true;
  };
  const HEART: V = [0, 3.45, 0];
  const lights = () => {
    const on = 1 - soften(now.empty);
    const still = soften(now.rings);
    const held = soften(now.held);
    const slow = 0.5 + Math.sin(turns * 0.9) * 0.5;
    const list: Soft[] = [];
    // The light on the step, and the light in the middle.
    list.push({ at: [0, 0.62, 0], wide: 6.4, flat: true, color: '#c5d6e4', power: 0.55 * on });
    list.push({ at: [0, 4, 0], wide: 8, high: 10, color: '#c6d0d9', power: (0.1 + slow * 0.04 + still * 0.16) * on });
    list.push({ at: HEART, wide: 2.4 + held * 1.9, high: 3.4 + held * 1.6, color: WHITE, power: (0.3 + slow * 0.12 + held * 0.65) * on });
    for (const name of NAMES) {
      const l = LIGHTS[name];
      const power = soften(now[name]) * on;
      if (power <= 0) continue;
      const stone = stones.find((s) => s.name === name)!.at;
      const orbit = (a: number, r = l.far): V => [Math.cos(a) * r, l.y + Math.sin(a + 0.6) * r * l.lean, Math.sin(a) * r];
      list.push({ at: stone.toArray() as V, wide: 1.5, color: l.color, power: 0.55 * power });
      const head = turns * l.speed + l.off;
      for (let n = TAIL - 1; n >= 0; n--) {
        // One that goes in is a long thread out of its hand; the others follow their own tail.
        const far = n / (TAIL - 1);
        const from = orbit(head - n * 0.17);
        const at: V = name === 'clear' ? from.map((v, j) => v + (stone.getComponent(j) - v) * far ** 1.7) as V : from;
        const drift = name === 'clear' ? 0.65 + 0.35 * Math.sin(turns * 3 - n * 0.9 + Math.PI) : 1;
        list.push({ at, wide: (n ? 1.15 : 1.5) * (1 - far * 0.62), color: l.color, power: (n ? 0.62 * (1 - far * 0.75) * drift : 0.95) * power });
        if (n < 3) list.push({ at, wide: 0.62 - n * 0.16, color: l.heart, power: (0.95 - n * 0.28) * power });
      }
    }
    if (still > 0) for (const [y, wide, power] of [[2.35, 9.6, 0.95], [4.1, 7.2, 0.75], [5.9, 5.4, 0.55]] as const) list.push({ at: [0, y, 0], wide: wide * (0.7 + still * 0.3), flat: true, cell: 'ring', color: WHITE, power: power * still * on });
    if (held > 0) {
      for (let i = 0; i < RIBS; i++) {
        const hand = new THREE.Vector3(...palm).applyEuler(new THREE.Euler(0, -angle(i), 0));
        list.push({ at: hand.toArray() as V, to: [0, HEART[1] + 0.45, 0], wide: 0.06, color: '#456f9f', power: (0.7 + 0.3 * Math.sin(turns * 1.4 + i * 2)) * held });
      }
      list.push({ at: HEART, wide: 2.3, high: 2.3, cell: 'figure', color: '#151822', power: 0.96 * held });
    }
    soft.object.visible = list.length > 0;
    soft.draw(list);
    crystal.visible = on > 0.01;
    crystal.rotation.y = turns * 0.13;
    pane.material.opacity = on;
    pane.material.emissiveIntensity = 0.2 + slow * 0.03 + still * 0.02;
    if (lamp) lamp.light.intensity = (3.6 + slow * 0.5 + still * 0.8) * on;
  };
  return {
    object: k.object,
    state(is) {
      const words = is?.split(' ') ?? [];
      for (const w of WORDS) goal[w] = words.includes(w) ? 1 : 0;
      if (started) return;
      Object.assign(now, goal);
      form();
      lights();
    },
    frame(second, moving) {
      const by = THREE.MathUtils.clamp(second - last, 0, 0.1);
      last = second;
      started = true;
      const [open, set] = [now.empty, NAMES.map((n) => now[n]).join()];
      let changed = false;
      for (const w of WORDS) if (now[w] !== goal[w]) {
        now[w] = moving ? THREE.MathUtils.clamp(now[w] + Math.sign(goal[w] - now[w]) * by * 0.5, 0, 1) : goal[w];
        changed = true;
      }
      if (open !== now.empty || set !== NAMES.map((n) => now[n]).join()) form();
      if (moving) turns += by * (1 - soften(now.rings));
      if (moving || changed) lights();
    },
    dispose() { lamp?.dispose(); k.dispose(); },
  };
};
