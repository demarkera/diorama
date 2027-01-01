/**
 * A white floor, 14x14, with a hole of 8x8 in the middle whose edge points up; cracks run out from it to the rim, flat, so that one can walk on
 * them. One looks down into the hole. States: `open` (without a word), `heals` (in 6 seconds the points sink and plates of glass grow from the edge
 * to the middle, with all colors in their seams), `whole` (it is closed: one walks there). Another size is the same picture, larger or smaller.
 */
import * as THREE from 'three';
import { fade } from './fade.js';
import { chance } from '../glow.js';
import { rainbow } from './milkGlass.js';
import { kit, tintOf, type Builder } from './model.js';
import { UNDER } from '../stillVeil.js';

type Flat = [x: number, z: number];
const TAKES = 6;
/** How long one plate grows, as a share of all. */
const ONE = 0.3;
/** Over the floor of the map and under the marks of a fight, which lie 0.025 over it. */
const [FLOOR, PIT, PLATE, SEAM] = [0.007, 0.007, 0.01, 0.014];
/** The hole is a square with round corners: 4 is its edge. */
const off = ([x, z]: Flat) => (x ** 4 + z ** 4) ** 0.25;

/** The floor breaks where each piece is nearest to its own middle: pieces of about 1.2 squares. */
function pieces() {
  const mids: Flat[] = [];
  for (let r = 0; r < 13; r++) for (let c = 0; c < 13; c++) mids.push([(c - 6 + (r % 2) * 0.5) * 1.22 + (chance(r * 13 + c, 1) - 0.5) * 0.62, (r - 6) * 1.12 + (chance(r * 13 + c, 2) - 0.5) * 0.62]);
  return mids.map((mid, own) => {
    let ring: Flat[] = [[-7, -7], [7, -7], [7, 7], [-7, 7]];
    mids.forEach((other, i) => {
      if (i === own || Math.hypot(other[0] - mid[0], other[1] - mid[1]) > 4.5) return;
      const [nx, nz] = [other[0] - mid[0], other[1] - mid[1]];
      const far = (nx * (other[0] + mid[0]) + nz * (other[1] + mid[1])) / 2;
      const over = ([x, z]: Flat) => nx * x + nz * z - far;
      ring = ring.flatMap((a, j) => {
        const b = ring[(j + 1) % ring.length]!;
        const [da, db] = [over(a), over(b)];
        const cut: Flat[] = da * db < 0 ? [[a[0] + ((b[0] - a[0]) * da) / (da - db), a[1] + ((b[1] - a[1]) * da) / (da - db)]] : [];
        return da <= 0 ? [a, ...cut] : cut;
      });
    });
    return { mid, ring };
  }).filter((c) => c.ring.length > 2);
}

/** What one sees in the hole: the broken edge of the floor, roots of glass under it, and far down a pale mist. The way of the eye is followed to the wall. */
const PIT_SHADE = `
uniform sampler2D uEdge; uniform vec3 uEyeIn; varying vec2 vIn;
float edgeAt(vec2 p) { return (texture2D(uEdge, p / 10.0 + 0.5).r - 0.25) * 4.0; }
vec3 pit() {
  vec3 way = normalize(vec3(vIn.x, 0.0, vIn.y) - uEyeIn);
  float flat1 = max(length(way.xz), 0.001);
  float t = 0.0;
  for (int i = 0; i < 14; i++) { float d = edgeAt(vIn + way.xz * t); if (d < 0.015) break; t += max(d, 0.02) / flat1; }
  float deep = -way.y * t;
  vec2 hit = vIn + way.xz * t;
  float turn = atan(hit.y, hit.x);
  float fold = 0.5 + 0.5 * sin(turn * 23.0 + sin(turn * 9.0) * 2.0);
  float fine = 0.5 + 0.5 * sin(turn * 71.0 + deep * 0.6);
  vec3 slab = mix(vec3(0.62, 0.70, 0.78), vec3(0.93, 0.96, 0.98), smoothstep(0.55, 0.0, deep) * (0.6 + 0.4 * fine));
  vec3 root = mix(vec3(0.10, 0.15, 0.22), vec3(0.34, 0.46, 0.56), fold * (0.5 + 0.5 * fine));
  float thick = 0.42 + fold * 0.22;
  vec3 c = deep < thick ? slab : root * exp(-(deep - thick) * 0.42);
  c = mix(c, vec3(0.02, 0.03, 0.045), smoothstep(thick, thick + 0.05, deep) * smoothstep(thick + 0.3, thick, deep) * 0.8);
  return c + vec3(0.05, 0.09, 0.13) * smoothstep(4.0, 12.0, deep);
}`;

export const brokenFloor: Builder = (p) => {
  const k = kit();
  const size = p.w > 1 || p.h > 1 ? Math.min(p.w, p.h) / 14 : 1;
  k.object.scale.set(size, Math.min(1, size), size);
  const all = pieces();
  const inside = all.filter((c) => Math.max(...c.ring.map(off)) < 4.35 || off(c.mid) < 3.2);
  const name = ([x, z]: Flat) => `${Math.round(x * 200)},${Math.round(z * 200)}`;
  /** Each line between two pieces once: how many pieces of the hole have it. */
  const lines = new Map<string, { a: Flat; b: Flat; of: number[] }>();
  all.forEach((c) => c.ring.forEach((a, i) => {
    const b = c.ring[(i + 1) % c.ring.length]!;
    const key = [name(a), name(b)].sort().join(' ');
    const line = lines.get(key) ?? { a, b, of: [] };
    if (inside.includes(c)) line.of.push(inside.indexOf(c));
    lines.set(key, line);
  }));
  const rim = [...lines.values()].filter((l) => l.of.length === 1);

  // ---- the hole ----
  const DOTS = 80;
  const far = new Uint8Array(DOTS * DOTS * 4);
  for (let z = 0; z < DOTS; z++) for (let x = 0; x < DOTS; x++) {
    const at: Flat = [((x + 0.5) / DOTS - 0.5) * 10, ((z + 0.5) / DOTS - 0.5) * 10];
    let near = 9;
    let within = false;
    for (const { a, b } of rim) {
      const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
      const t = THREE.MathUtils.clamp(((at[0] - a[0]) * dx + (at[1] - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
      near = Math.min(near, Math.hypot(at[0] - a[0] - dx * t, at[1] - a[1] - dz * t));
      if (a[1] > at[1] !== b[1] > at[1] && at[0] < a[0] + (dx * (at[1] - a[1])) / dz) within = !within;
    }
    far[(z * DOTS + x) * 4] = THREE.MathUtils.clamp((within ? near : -near) / 4 + 0.25, 0, 1) * 255;
  }
  const edge = k.keep(new THREE.DataTexture(far, DOTS, DOTS));
  edge.magFilter = edge.minFilter = THREE.LinearFilter;
  edge.needsUpdate = true;
  const eye = { value: new THREE.Vector3() };
  const pitSkin = k.skin('#ffffff');
  // It is flat, so the stage has nothing to cut away, and its own shade stays.
  pitSkin.userData.cuts = true;
  pitSkin.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uEdge: { value: edge }, uEyeIn: eye });
    shader.vertexShader = `varying vec2 vIn;\n${shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvIn = position.xz;')}`;
    shader.fragmentShader = `${PIT_SHADE}\n${shader.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= pit();')}`;
  };
  pitSkin.customProgramCacheKey = () => 'broken-floor';
  const holeAt: number[] = [];
  for (const { ring } of inside) for (let i = 1; i < ring.length - 1; i++) for (const [x, z] of [ring[0]!, ring[i + 1]!, ring[i]!]) holeAt.push(x, PIT, z);
  const holeShape = new THREE.BufferGeometry();
  holeShape.setAttribute('position', new THREE.Float32BufferAttribute(holeAt, 3));
  holeShape.setAttribute('normal', new THREE.Float32BufferAttribute(holeAt.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  const hole = k.mesh(holeShape, pitSkin);
  hole.onBeforeRender = (_r, _s, camera) => { hole.worldToLocal(eye.value.setFromMatrixPosition(camera.matrixWorld)); };

  // ---- the plates that close it, and the points of its edge ----
  const base = new THREE.Color(tintOf(p.color, '#f1f6fa'));
  const [spots, normals, tones]: [number[], number[], number[]] = [[], [], []];
  const plates = inside.map((c) => {
    const long = Math.hypot(...c.mid) || 1;
    const out: Flat = [c.mid[0] / long, c.mid[1] / long];
    // It hangs on the corner that is the farthest from the middle of the hole.
    const hinge = Math.max(...c.ring.map(([x, z]) => x * out[0] + z * out[1]));
    return { ...c, out, hinge, waits: (1 - ONE) * THREE.MathUtils.clamp(1 - off(c.mid) / 3.9, 0, 1) * 0.95 + chance(Math.round(long * 90), 3) * 0.035 };
  });
  const grown = plates.map(() => 0);
  const [v, u, w, n, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Color()];
  const put = (tone: THREE.Color) => {
    n.copy(u).sub(v).cross(w.clone().sub(v)).normalize();
    for (const q of [v, u, w]) { spots.push(q.x, q.y, q.z); normals.push(n.x, n.y, n.z); tones.push(tone.r, tone.g, tone.b); }
  };
  // The floor round the hole is there always, a tone lighter or darker from piece to piece.
  const outside = all.filter((q) => !inside.includes(q));
  outside.forEach(({ ring }, i) => { for (let j = 1; j < ring.length - 1; j++) { v.set(ring[0]![0], FLOOR, ring[0]![1]); u.set(ring[j + 1]![0], FLOOR, ring[j + 1]![1]); w.set(ring[j]![0], FLOOR, ring[j]![1]); put(c.copy(base).multiplyScalar(0.86 + chance(i, 9) * 0.12)); } });
  const always = spots.length;
  const build = (now: number) => {
    spots.length = normals.length = tones.length = always;
    plates.forEach((plate, i) => {
      const t = (grown[i] = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((now - plate.waits) / ONE, 0, 1), 0, 1));
      if (!t) return;
      const [sin, cos] = [Math.sin((1 - t) * 1.25), Math.cos((1 - t) * 1.25)];
      const at = (to: THREE.Vector3, [x, z]: Flat, under = 0) => {
        const along = (x * plate.out[0] + z * plate.out[1] - plate.hinge) * t;
        const [px, pz] = [plate.mid[0] + (x - plate.mid[0]) * t, plate.mid[1] + (z - plate.mid[1]) * t];
        const own = px * plate.out[0] + pz * plate.out[1];
        // Toward the middle it stands up, and lies down as it grows.
        const flat = plate.hinge + along * cos - own + under * sin;
        return to.set(px + plate.out[0] * flat, PLATE - along * sin - under * cos, pz + plate.out[1] * flat);
      };
      const light = 1 - t;
      plate.ring.forEach((a, j) => {
        const b = plate.ring[(j + 1) % plate.ring.length]!;
        // The faces of a break in it are a tone lighter or darker; while it grows it has a color.
        const tone = c.copy(base).multiplyScalar(0.9 + chance(i * 7 + j, 4) * 0.12).lerp(rainbow(i * 0.11 + j * 0.05, 0.72), light * 0.75);
        [at(v, plate.mid), at(u, b), at(w, a)];
        put(tone);
        if (t === 1) return;
        const side = rainbow(i * 0.11 + j * 0.13, 0.62);
        [at(v, a), at(u, b), at(w, b, 0.1)]; put(side);
        [at(v, a), at(u, b, 0.1), at(w, a, 0.1)]; put(side);
      });
    });
    const left = Math.max(0, 1 - now / 0.3);
    if (left) rim.forEach(({ a, b }, i) => {
      const mid: Flat = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (long < 0.25) return;
      const way = Math.hypot(...mid);
      const [ox, oz] = [mid[0] / way, mid[1] / way];
      const high = (0.3 + chance(i, 5) * 0.75) * Math.min(1.1, long + 0.25) * left;
      const slip = (chance(i, 6) - 0.5) * 0.7;
      // A broken plate that stands on the edge and leans over the hole.
      const tip = new THREE.Vector3(mid[0] + (b[0] - a[0]) * slip - ox * high * 0.35, high, mid[1] + (b[1] - a[1]) * slip - oz * high * 0.35);
      const back = 0.13;
      const [a1, b1] = [new THREE.Vector3(a[0], 0, a[1]), new THREE.Vector3(b[0], 0, b[1])];
      const [a2, b2] = [new THREE.Vector3(a[0] + ox * back, 0, a[1] + oz * back), new THREE.Vector3(b[0] + ox * back, 0, b[1] + oz * back)];
      const tone = (by: number) => c.copy(base).lerp(new THREE.Color('#7f98ac'), by + chance(i, 7) * 0.15);
      for (const [p1, p2, p3, by] of [[a1, b1, tip, 0.45], [b2, a2, tip, 0], [a2, a1, tip, 0.25], [b1, b2, tip, 0.7]] as const) { v.copy(p1); u.copy(p2); w.copy(p3); put(tone(by)); }
      // A smaller one beside it, outside.
      const [sx, sz, s] = [a[0] + ox * 0.28, a[1] + oz * 0.28, high * 0.45];
      for (let j = 0; j < 3; j++) {
        const corner = (to: THREE.Vector3, m: number) => to.set(sx + Math.cos(m * 2.094 + i) * 0.13 * left, 0, sz + Math.sin(m * 2.094 + i) * 0.13 * left);
        corner(v, j + 1); corner(u, j); w.set(sx + ox * s * 0.4, s, sz + oz * s * 0.4); put(tone(j * 0.25));
      }
    });
    const shape = plateMesh.geometry;
    const fill = (id: string, from: number[]) => { const a = shape.getAttribute(id) as THREE.BufferAttribute; (a.array as Float32Array).set(from); a.needsUpdate = true; };
    fill('position', spots);
    fill('normal', normals);
    fill('color', tones);
    shape.setDrawRange(0, spots.length / 3);
  };
  const room = always + (plates.reduce((sum, q) => sum + q.ring.length * 3, 0) + rim.length * 7) * 9;
  const plateShape = new THREE.BufferGeometry();
  for (const id of ['position', 'normal', 'color']) plateShape.setAttribute(id, new THREE.BufferAttribute(new Float32Array(room), 3));
  const plateMesh = k.mesh(plateShape, k.skin('#ffffff', { vertexColors: true, side: THREE.DoubleSide }));
  plateMesh.frustumCulled = false;

  // ---- the cracks outside, and the seams between the plates ----
  // The picture: all colors one after the other; it slides, slowly.
  const hues = new Uint8Array(Array.from({ length: 64 }, (_, i) => { const h = rainbow(i / 64, 0.6).convertLinearToSRGB(); return [h.r * 255, h.g * 255, h.b * 255, 255].map(Math.round); }).flat());
  const colors = k.keep(new THREE.DataTexture(hues, 64, 1));
  colors.colorSpace = THREE.SRGBColorSpace;
  colors.wrapS = THREE.RepeatWrapping;
  colors.magFilter = colors.minFilter = THREE.LinearFilter;
  colors.needsUpdate = true;
  const seams = [...lines.values()].flatMap(({ a, b, of }) => {
    const [ra, rb] = [off(a), off(b)];
    const outside = !of.length;
    // Toward the rim there are fewer, and they are thinner.
    if (outside && (Math.max(ra, rb) > 6.9 || chance(Math.round(ra * 77 + rb * 31), 8) < (Math.min(ra, rb) - 3.6) / 3.4)) return [];
    const wide = (r: number) => (outside ? 0.075 * THREE.MathUtils.clamp((6.7 - r) / 2.6, 0.12, 1) : 0.03);
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [px, pz] = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
    return [{ of, outside, r: (ra + rb) / 2, at: [[a[0] + px * wide(ra), a[1] + pz * wide(ra)], [b[0] + px * wide(rb), b[1] + pz * wide(rb)], [b[0] - px * wide(rb), b[1] - pz * wide(rb)], [a[0] - px * wide(ra), a[1] - pz * wide(ra)]] as Flat[], hue: [(a[0] + a[1] * 0.6) * 0.16, (b[0] + b[1] * 0.6) * 0.16] }];
  });
  const crackShape = (dark: boolean) => {
    const of = seams.filter((s) => !dark || s.outside);
    const shape = new THREE.BufferGeometry();
    const six = [0, 2, 1, 0, 3, 2];
    shape.setAttribute('position', new THREE.Float32BufferAttribute(of.flatMap((s) => six.flatMap((i) => [s.at[i]![0], SEAM, s.at[i]![1]])), 3));
    shape.setAttribute('uv', new THREE.Float32BufferAttribute(of.flatMap((s) => six.flatMap((i) => [s.hue[i === 0 || i === 3 ? 0 : 1]!, 0.5])), 2));
    shape.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(of.length * 24).fill(1), 4));
    return shape;
  };
  const lay = { side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 } as const;
  const dark = k.mesh(crackShape(true), k.keep(new THREE.MeshBasicMaterial({ color: '#46525f', ...lay })));
  const bright = k.mesh(crackShape(false), k.keep(new THREE.MeshBasicMaterial({ map: colors, vertexColors: true, ...lay })));
  dark.renderOrder = bright.renderOrder = UNDER;

  const shine = (now: number) => {
    const a = bright.geometry.getAttribute('color') as THREE.BufferAttribute;
    seams.forEach((s, i) => {
      // Outside, the light runs along the cracks from the hole to the rim; inside, a seam is there with its two plates.
      const is = s.outside ? THREE.MathUtils.smoothstep(now * 1.6 - (s.r - 4) * 0.16, 0, 0.2) : s.of.length === 1 ? THREE.MathUtils.smoothstep(now, 0.05, 0.25) : Math.min(...s.of.map((j) => grown[j]!)) ** 6;
      const calm = 1 - THREE.MathUtils.smoothstep(now, 0.8, 1) * (s.outside ? 0.6 : 0.3);
      for (let j = 0; j < 6; j++) a.setW(i * 6 + j, is * calm);
    });
    a.needsUpdate = true;
  };
  const closed = fade(TAKES, (now) => {
    build(now);
    shine(now);
    hole.visible = now < 1;
    bright.visible = now > 0;
    dark.visible = now < 1;
    dark.material.opacity = 0.85 * (1 - now);
  });
  return {
    object: k.object,
    state(is) { closed.to(is === 'heals' || is === 'whole' ? 1 : 0); },
    frame(second, moving) { closed.frame(second, moving); if (moving) colors.offset.x = -(second * 0.03) % 1; },
    dispose: k.dispose,
  };
};
