/**
 * One crystal as large as a house, in the color given. For 4 by 4 squares (then it is 6 high); less makes it lower. States:
 * shut (without a word), 'crack' (a dark line, red behind it, and a slow pull of dust), 'planks' (boards of light lie over
 * the line), 'seam' (a small line), 'clear' (from the inside, like breath that leaves a glass). It covers its squares up to a
 * height of 2.6, so walls may stand under all of them. A `crystal-figure` on the same squares is seen in its face.
 */
import * as THREE from 'three';
import { paintedSkin, Parts, realLight, type How } from './parts.js';
import { chance } from '../glow.js';
import { kit, tintOf, type Builder } from './model.js';

const BOARDS = 41;
const WHITE = new THREE.Color('#ffffff');
/** Up to here it is solid: under it is the block of the map. */
const SOLID = 2.7;

export const bigCrystal: Builder = (p) => {
  const k = kit();
  const [wide, deep] = [p.w > 1 ? p.w : 4, p.h > 1 ? p.h : 4];
  const high = 6 * Math.min(1, Math.max(wide, deep) / 4 + 0.1);
  const base = new THREE.Color(tintOf(p.color, '#c49a62'));
  // Light goes through it: its color is fuller than that of a stone. White and grey stay so.
  const { h, s, l } = base.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
  base.setHSL(h, Math.min(Math.max(s, 0.9), s * 1.7), l * 0.94, THREE.SRGBColorSpace);
  const mixed = (to: string, by: number) => `#${base.clone().lerp(new THREE.Color(to), by).getHexString()}`;
  const [deepTone, dark, light, edge] = [mixed('#1c0c08', 0.78), mixed('#2a1410', 0.55), mixed('#fff0c8', 0.22), mixed('#fff8e8', 0.55)];
  const parts = new Parts();
  const glass: How = {
    line: 0.022, foot: 0.3,
    alpha: (y) => 1 - THREE.MathUtils.smoothstep(y, SOLID, high) * 0.42,
  };

  /**
   * A prism with chamfered corners and a slanted tip, of many small faces. It keeps its width up to its shoulders, for the
   * block under it. `flat`: which of its eight faces stays one plane.
   */
  const spire = (x: number, z: number, rx: number, rz: number, tall: number, lean: [number, number], cut: number, seed: number, flat = -1) => {
    const corners: [number, number][] = [[1, -1 + cut], [1, 1 - cut], [1 - cut, 1], [-1 + cut, 1], [-1, 1 - cut], [-1, -1 + cut], [-1 + cut, -1], [1 - cut, -1]];
    const still = (i: number) => i === flat || i === (flat + 1) % 8;
    const at = (i: number, y: number, ring: number) => {
      const by = still(i) ? 1 : 1 + chance(i, seed + ring) * 0.09;
      return new THREE.Vector3(x + corners[i]![0] * rx * by + lean[0] * (y / tall), y, z + corners[i]![1] * rz * by + lean[1] * (y / tall));
    };
    const shoulder = (i: number) => tall * (still(i) ? 0.72 : 0.56 + chance(i, seed) * 0.22);
    const tip = new THREE.Vector3(x + lean[0] + rx * 0.16, tall, z + lean[1] - rz * 0.14);
    const ring = (i: number, n: number) => at(i % 8, n === 0 ? 0 : n === 3 ? shoulder(i % 8) : shoulder(i % 8) * (n * 0.3 + (chance(i % 8, seed + 20 + n) - 0.5) * 0.26), n);
    const spots: number[] = [];
    const face = (...v: THREE.Vector3[]) => { for (const o of v) spots.push(o.x, o.y, o.z); };
    for (let i = 0; i < 8; i++) {
      for (let n = 0; n < 3; n++) {
        const [a, b, c, d] = [ring(i, n), ring(i, n + 1), ring(i + 1, n + 1), ring(i + 1, n)];
        if ((i + n) % 2) face(a, b, c, a, c, d); else face(a, b, d, b, c, d);
      }
      face(ring(i, 3), tip, ring(i + 1, 3));
    }
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
    const tones = [0.1, 0.62, 0.34, 0.8, 0.22, 0.5];
    const [low, up] = [new THREE.Color(deepTone), new THREE.Color(light)];
    parts.put(shape, light, [0, 0, 0], {
      ...glass, foot: 0,
      // Each face has a tone of its own; all are deep brown at the ground and light at the top.
      paint: (v, n) => {
        const own = tones[Math.floor(chance(n, seed) * 6)]!;
        const by = THREE.MathUtils.clamp((v.y / tall) * 0.6 + own * 0.66 - 0.1, 0, 1);
        return `#${low.clone().lerp(base, Math.min(1, by * 1.9)).lerp(up, Math.max(0, by - 0.42)).getHexString()}`;
      },
    });
    // Its edges catch the light.
    for (let i = 0; i < 8; i++) {
      const bright = (a: THREE.Vector3, b: THREE.Vector3, r: number, r2: number) => parts.bar(edge, a.toArray(), b.toArray(), r, r2, 4, { line: 0, foot: 0.35, alpha: glass.alpha! });
      if (rx > 1) for (let n = 0; n < 3; n++) bright(ring(i, n), ring(i, n + 1), 0.012 + n * 0.007, 0.019 + n * 0.007);
      else if (i % 2) bright(ring(i, 1), ring(i, 3), 0.008, 0.02);
      bright(ring(i, 3), tip, rx > 1 ? 0.03 : 0.018, 0.008);
      if (rx > 1) bright(ring(i, 3), ring(i + 1, 3), 0.022, 0.022);
    }
  };
  const [hx, hz] = [wide / 2, deep / 2];
  spire(0, 0, hx * 1.02, hz * 1.02, high, [0, 0], 0.4, 3, 2);
  // Smaller ones close the corners, and a few stand before it.
  [[-1, 1, 4.55], [1, 1, 3.9], [-1, -1, 5.1], [1, -1, 4.7]].forEach(([sx, sz, tall], i) => spire(sx! * hx * 0.82, sz! * hz * 0.82, hx * 0.27, hz * 0.27, tall! * (high / 6), [sx! * 0.22, sz! * 0.18], 0.55, 7 + i));
  [[-0.52, 1.02, 1.3, 0.12], [0.62, 1.04, 0.95, 0.1], [1.05, 0.25, 1.5, 0.12], [-1.05, -0.3, 1.15, 0.12], [0.3, -1.04, 1.4, 0.12]].forEach(([x, z, tall, r], i) => spire(x! * hx, z! * hz, r! * hx, r! * hz, tall!, [x! * 0.25, z! * 0.25], 0.45, 17 + i));
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + chance(i, 3) * 0.2;
    const far = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    parts.ball(i % 3 ? '#6e5a4a' : dark, 0.13 + chance(i, 5) * 0.16, [Math.cos(a) * hx * far * 1.03, 0.03, Math.sin(a) * hz * far * 1.03], 0, { grain: 'stone', turn: [i, i * 3, 0] });
  }
  const skin = k.keep(paintedSkin({ transparent: true, emissive: base, emissiveIntensity: 0.16 }));
  const body = parts.geometry();
  k.mesh(body, skin.material);

  // ---- what is on its face: the crack, or the boards that shut it ----
  // The middle of the south face, which is one plane.
  const top = 0.7 * high;
  const face = (x: number, y: number, out: number) => new THREE.Vector3(x, y, hz * 1.02 + out);
  const STEPS = 15;
  const way = Array.from({ length: STEPS }, (_, i) => ({ x: (chance(i, 61) - 0.5) * 0.42 + Math.sin(i * 0.55 + 0.6) * 0.3, y: 0.08 + (i / (STEPS - 1)) * (top - 0.2), wide: Math.sin(((i + 0.2) / (STEPS - 0.6)) * Math.PI) ** 1.3 }));
  const crack = (size: number, tall: number) => {
    const [spots, tones]: [number[], number[]] = [[], []];
    const strip = (by: number, out: number, color: string, tail = 0) => {
      const c = new THREE.Color(color);
      const row = way.map((w, i) => {
        const y = 0.12 + (w.y - 0.12) * tall;
        const half = (side: number) => (Math.max(0, w.wide) * by * (0.35 + chance(i, 62 + side) * 1.1) * size + tail);
        const x = w.x * (0.4 + size * 0.6);
        return [face(x - half(0), y, out), face(x + half(7), y + 0.06 * size, out)] as const;
      });
      for (let i = 1; i < row.length; i++) {
        const [[a, b], [d, e]] = [row[i - 1]!, row[i]!];
        for (const v of [a, b, e, a, e, d]) { spots.push(v.x, v.y, v.z); tones.push(c.r, c.g, c.b); }
      }
    };
    strip(0.34, 0.012, '#3a1410', 0.03);
    strip(0.3, 0.02, '#060203', 0.008);
    strip(0.17, 0.028, '#380508');
    strip(0.05, 0.036, '#a01a12');
    // Branches.
    for (let i = 1; i < STEPS - 1; i += 1) {
      const w = way[i]!;
      const s = i % 2 ? 1 : -1;
      const [a, y] = [w.x * (0.4 + size * 0.6), 0.12 + (w.y - 0.12) * tall];
      const long = (0.25 + chance(i, 63) ** 2 * 0.8) * size;
      const c = new THREE.Color('#10040a');
      for (const v of s > 0 ? [face(a, y - 0.03, 0.016), face(a + long, y + 0.3 * size, 0.016), face(a, y + 0.03, 0.016)] : [face(a, y - 0.05, 0.016), face(a, y + 0.05, 0.016), face(a - long, y + 0.3 * size, 0.016)]) { spots.push(v.x, v.y, v.z); tones.push(c.r, c.g, c.b); }
    }
    const g = k.keep(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(tones, 3));
    return g;
  };
  const boards = () => {
    const over = new Parts();
    for (let i = 0; i < BOARDS; i++) {
      // Eight to a layer of the crack's height; the last ones across.
      const cross = i >= 36;
      const y = cross ? 0.75 + (i - 36) * 0.72 : 0.22 + (i / 36) * (top - 0.4);
      const long = cross ? 2 : 1.25 + chance(i, 51) * 0.55;
      const at = face((chance(i, 52) - 0.5) * 0.35, y, 0.06 + (i % 3) * 0.035 + (cross ? 0.09 : 0));
      over.box(chance(i, 54) < 0.4 ? '#fff0c4' : chance(i, 54) < 0.75 ? '#f0cf7c' : '#d9a94e', [Math.min(long, wide * 0.6), 0.115, 0.035], [at.x, at.y - 0.055, at.z], { turn: [-0.05, 0, cross ? (i % 2 ? 0.75 : -0.75) : (chance(i, 53) - 0.5) * 0.22], foot: 0.2, line: 0.012 });
    }
    return k.keep(over.geometry());
  };
  const shapes: Record<string, THREE.BufferGeometry> = {};
  const sign = k.keep(new THREE.MeshBasicMaterial({ vertexColors: true }));
  const mark = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(body, sign);
  mark.visible = false;
  k.object.add(mark);
  // The pull: dust that goes into it.
  const many = 36;
  const dust = k.keep(new THREE.InstancedMesh(k.keep(new THREE.TetrahedronGeometry(0.045)), k.keep(new THREE.MeshBasicMaterial({ color: '#d8402a' })), many));
  dust.frustumCulled = false;
  dust.visible = false;
  k.object.add(dust);
  const spot = new THREE.Object3D();
  const pull = (second: number) => {
    for (let i = 0; i < many; i++) {
      const t = (second * (0.16 + chance(i, 81) * 0.1) + chance(i, 82)) % 1;
      const near = (1 - t) ** 1.6;
      const to = way[3 + (i % 9)]!;
      const from = new THREE.Vector3((chance(i, 83) - 0.5) * 4.4, 0.3 + chance(i, 84) * 3.4, 1.3 + chance(i, 85) * 1.8);
      spot.position.copy(face(to.x, to.y, 0.03)).add(new THREE.Vector3((from.x - to.x) * near, (from.y - to.y) * near, from.z * near));
      spot.rotation.set(second * 2 + i, i, 0);
      spot.scale.set(1, 1, 1).multiplyScalar(0.35 + near * 0.9);
      spot.updateMatrix();
      dust.setMatrixAt(i, spot.matrix);
    }
    dust.instanceMatrix.needsUpdate = true;
  };
  const lamp = realLight('#ff3a20', 9);
  if (lamp) {
    lamp.light.position.set(0, 1.9, hz + 1);
    k.object.add(lamp.light);
  }

  // ---- how clear it is: the solid part goes toward white, what is above it lets the light through ----
  const color = body.getAttribute('color') as THREE.BufferAttribute;
  const was = Float32Array.from(color.array);
  const spots = body.getAttribute('position');
  let [clear, wanted] = [0, 0];
  let is: string | undefined;
  let started = false;
  let last = 0;
  const shine = () => {
    const pale = WHITE.clone().lerp(base, 0.24);
    for (let i = 0; i < color.count; i++) {
      const j = i * 4;
      const lum = was[j]! + was[j + 1]! + was[j + 2]!;
      // The clear part spreads from the middle of its height.
      const by = lum < 0.09 ? clear * 0.2 : THREE.MathUtils.clamp(clear * 1.9 - Math.abs(spots.getY(i) - high * 0.35) / high, 0, 1) * 0.72;
      color.setXYZW(i, was[j]! + (pale.r - was[j]!) * by, was[j + 1]! + (pale.g - was[j + 1]!) * by, was[j + 2]! + (pale.b - was[j + 2]!) * by, was[j + 3]! * (1 - (was[j + 3]! < 0.999 ? by * 0.45 : 0)));
    }
    color.needsUpdate = true;
  };
  const breathe = (second: number) => {
    const slow = 0.5 + Math.sin(second * 1.3) * 0.5;
    skin.material.emissiveIntensity = 0.16 + clear * 0.1;
    skin.material.emissive.copy(base).lerp(WHITE, clear * 0.5);
    sign.color.setScalar(is === 'crack' ? 0.75 + slow * 0.55 : is === 'planks' ? 0.94 + slow * 0.12 : 0.7);
    if (lamp) lamp.light.intensity = is === 'crack' ? 2.5 + slow * 3 : 0;
  };
  return {
    object: k.object,
    state(now) {
      is = now;
      mark.visible = is === 'crack' || is === 'seam' || is === 'planks';
      if (mark.visible) mark.geometry = shapes[is!] ??= is === 'planks' ? boards() : is === 'seam' ? crack(0.3, 0.34) : crack(1, 1);
      dust.visible = is === 'crack';
      if (dust.visible) pull(0);
      wanted = is === 'clear' ? 1 : 0;
      // Clear from the start: nobody saw it change.
      if (!started && clear !== wanted) { clear = wanted; shine(); }
      breathe(0);
    },
    frame(second, moving) {
      const by = Math.min(0.1, Math.max(0, second - last));
      last = second;
      started = true;
      if (clear !== wanted) {
        clear = moving ? THREE.MathUtils.clamp(clear + Math.sign(wanted - clear) * by * 0.4, 0, 1) : wanted;
        shine();
      }
      if (!moving) return;
      if (dust.visible) pull(second);
      breathe(second);
    },
    dispose() { lamp?.dispose(); k.dispose(); },
  };
};
