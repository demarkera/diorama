/**
 * What most models are built with: many small parts that become one mesh. Each part is flat-shaded, painted with a little
 * light of its own (dark and cool below), a grain, and a dark line round it, as the figures have.
 */
import * as THREE from 'three';
import { chance } from '../glow.js';

export type V = [number, number, number];
const GRAINS = ['wood', 'stone', 'iron', 'plain'] as const;
export type Grain = (typeof GRAINS)[number];
export interface How {
  turn?: V;
  grain?: Grain;
  /** How wide the dark line round it is; 0: none. */
  line?: number;
  /** How dark its foot is: 0 not at all. */
  foot?: number;
  /** By the height over the floor: 1 is solid. The material has to be transparent. */
  alpha?: (y: number) => number;
  /** Another color for a corner, by where it is; `n`: the how many-th triangle it is of. */
  paint?: (at: THREE.Vector3, n: number) => string;
}

// ---- the grain: one small picture for all models of a page, for as long as one of them is there ----
const [WIDE, BAND] = [128, 32];
let grain: THREE.CanvasTexture | null = null;
let users = 0;
function painted(): THREE.CanvasTexture {
  const c = Object.assign(document.createElement('canvas'), { width: WIDE, height: BAND * GRAINS.length });
  const pen = c.getContext('2d')!;
  pen.fillStyle = '#ffffff';
  pen.fillRect(0, 0, c.width, c.height);
  const dots = (band: number, many: number, wide: number, tall: number, dark: number, seed: number) => {
    for (let i = 0; i < many; i++) {
      pen.fillStyle = chance(i, seed + 3) < 0.7 ? `rgba(20,14,16,${dark * (0.5 + chance(i, seed + 4))})` : `rgba(255,255,255,${dark})`;
      pen.fillRect(Math.floor(chance(i, seed) * WIDE), band * BAND + Math.floor(chance(i, seed + 1) * (BAND - tall)), 1 + Math.floor(chance(i, seed + 2) * wide), tall);
    }
  };
  pen.fillStyle = '#e4dfe2';
  pen.fillRect(0, 0, WIDE, BAND * 3);
  dots(0, 95, 26, 1, 0.16, 11);
  dots(1, 130, 5, 2, 0.13, 21);
  dots(2, 60, 10, 1, 0.1, 31);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.magFilter = THREE.NearestFilter;
  return map;
}

/** The skin of what `Parts` makes. The lines round the parts are in its colors. */
export function paintedSkin(more: THREE.MeshLambertMaterialParameters = {}) {
  users++;
  const material = new THREE.MeshLambertMaterial({ map: (grain ??= painted()), vertexColors: true, ...more });
  return {
    material,
    dispose() {
      material.dispose();
      if (--users === 0) { grain?.dispose(); grain = null; }
    },
  };
}

/**
 * Real light is dear on a phone, so all models of a page together have two: the first that ask get one. It is there
 * from the start and only its power changes, because another number of lights compiles the whole place again.
 */
let lamps = 0;
export function realLight(color: string, reach: number): { light: THREE.PointLight; dispose(): void } | null {
  if (lamps >= 2) return null;
  lamps++;
  const light = new THREE.PointLight(color, 0, reach, 1.3);
  return { light, dispose() { lamps--; light.dispose(); } };
}

const SUN = new THREE.Vector3(-0.42, 0.72, 0.55).normalize();
/** The sun of a stage with shadows is warm already: more of it here makes oak orange. */
const [LIT, SHADE] = [new THREE.Color(1, 1.02, 1.08), new THREE.Color(0.62, 0.66, 0.8)];
const UP = new THREE.Vector3(0, 1, 0);

export class Parts {
  private readonly places: number[] = [];
  private readonly normals: number[] = [];
  private readonly colors: number[] = [];
  private readonly spots: number[] = [];
  private at = new THREE.Matrix4();
  private made = 0;

  get triangles() { return this.places.length / 9; }

  /** What `build` adds stands there, turned so and so large. */
  within(at: V, turn: V, build: () => void, size: number | V = 1): this {
    const was = this.at;
    const by = typeof size === 'number' ? [size, size, size] as const : size;
    this.at = was.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), new THREE.Vector3(...by)));
    build();
    this.at = was;
    return this;
  }

  /** `at`: where the middle of the shape is. */
  put(from: THREE.BufferGeometry, color: string, at: V, { turn = [0, 0, 0], grain: kind = 'plain', line = 0.014, foot = 0.22, alpha, paint }: How = {}): this {
    const shape = from.index ? from.toNonIndexed() : from;
    const own = shape.getAttribute('position');
    const place = this.at.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), new THREE.Vector3(1, 1, 1)));
    const many = own.count;
    const raw = Array.from({ length: many }, (_, i) => new THREE.Vector3().fromBufferAttribute(own, i));
    const box = new THREE.Box3().setFromPoints(raw);
    const size = box.getSize(new THREE.Vector3()).toArray();
    const spots = raw.map((v) => v.clone().applyMatrix4(place));
    const [low, high] = [Math.min(...spots.map((v) => v.y)), Math.max(...spots.map((v) => v.y))];
    const faces: THREE.Vector3[] = [];
    for (let i = 0; i < many; i += 3) faces.push(new THREE.Vector3().subVectors(spots[i + 1]!, spots[i]!).cross(new THREE.Vector3().subVectors(spots[i + 2]!, spots[i]!)).normalize());
    const along = chance(this.made, 71);
    this.made++;
    const base = new THREE.Color();
    const band = GRAINS.length - 1 - GRAINS.indexOf(kind);
    const push = (v: THREE.Vector3, n: THREE.Vector3, c: THREE.Color, u: number, w: number) => {
      this.places.push(v.x, v.y, v.z);
      this.normals.push(n.x, n.y, n.z);
      this.colors.push(c.r, c.g, c.b, alpha ? alpha(v.y) : 1);
      this.spots.push(u, w);
    };
    for (let i = 0; i < many; i++) {
      const n = faces[Math.floor(i / 3)]!;
      const f = Math.floor(i / 3) * 3;
      const flat = new THREE.Vector3().subVectors(raw[f + 1]!, raw[f]!).cross(new THREE.Vector3().subVectors(raw[f + 2]!, raw[f]!)).toArray().map(Math.abs);
      // The grain runs along the longer side of each face.
      const [a, b] = [0, 1, 2].filter((k) => k !== flat.indexOf(Math.max(...flat))).sort((p, q) => size[q]! - size[p]!) as [number, number];
      const [p, min] = [raw[i]!.toArray(), box.min.toArray()];
      const cross = size[b]! ? (p[b]! - min[b]!) / size[b]! : 0;
      base.set(paint?.(spots[i]!, f / 3) ?? color);
      const lit = THREE.MathUtils.smoothstep(n.dot(SUN), -0.55, 0.85);
      base.multiply(SHADE.clone().lerp(LIT, lit));
      if (high - low > 0.08) base.multiplyScalar(1 - foot * (1 - (spots[i]!.y - low) / (high - low)));
      push(spots[i]!, n, base, (p[a]! - min[a]!) / 2 + along, (band + 0.04 + cross * 0.92) / GRAINS.length);
    }
    if (line > 0) {
      // The same shape a little larger and inside out, nearly black: only its edge is seen.
      const near = new Map<string, THREE.Vector3[]>();
      const key = (v: THREE.Vector3) => `${Math.round(v.x * 500)},${Math.round(v.y * 500)},${Math.round(v.z * 500)}`;
      spots.forEach((v, i) => {
        const n = faces[Math.floor(i / 3)]!;
        const all = near.get(key(v)) ?? [];
        if (!all.some((o) => o.dot(n) > 0.995)) all.push(n);
        near.set(key(v), all);
      });
      const out = new Map([...near].map(([k, all]) => {
        const way = all.reduce((sum, n) => sum.add(n), new THREE.Vector3()).normalize();
        return [k, way.multiplyScalar(line / Math.max(0.45, Math.min(...all.map((n) => n.dot(way)))))] as const;
      }));
      base.set(color).multiplyScalar(0.16).add(new THREE.Color(0.006, 0.004, 0.006));
      for (let i = 0; i < many; i += 3) for (const j of [i, i + 2, i + 1]) push(spots[j]!.clone().add(out.get(key(spots[j]!))!), UP, base, 0, 0.5 / GRAINS.length);
    }
    return this;
  }

  /** A block that stands with its foot at `y`. */
  box(color: string, [w, h, d]: V, [x, y, z]: V, how?: How) { return this.put(new THREE.BoxGeometry(w, h, d), color, [x, y + h / 2, z], how); }
  /** A round bar from `a` to `b`, `r` wide there and `r2` here. */
  bar(color: string, a: V, b: V, r: number, r2 = r, sides = 6, how: How = {}) {
    const [from, to] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
    const way = to.clone().sub(from);
    const turn = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, way.clone().normalize()));
    return this.put(new THREE.CylinderGeometry(r2, r, way.length(), sides), color, from.add(to).multiplyScalar(0.5).toArray() as V, { ...how, turn: [turn.x, turn.y, turn.z] });
  }
  ball(color: string, r: number, at: V, detail = 0, how?: How) { return this.put(new THREE.IcosahedronGeometry(r, detail), color, at, how); }
  ring(color: string, r: number, thick: number, at: V, how?: How, sides = 16, round = 5) { return this.put(new THREE.TorusGeometry(r, thick, round, sides), color, at, how); }
  /** An outline in x and y, `deep` along z, the middle of it at `at`. */
  slab(color: string, outline: [number, number][], deep: number, at: V, how?: How) {
    const shape = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y))), { depth: deep, bevelEnabled: false });
    return this.put(shape.translate(0, 0, -deep / 2), color, at, how);
  }

  geometry(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.places, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 4));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.spots, 2));
    return g;
  }
}

/** A glow in the colors of its parts, not touched by any light. The power is `material.emissiveIntensity`. */
export function lightSkin(color: string, more: THREE.MeshLambertMaterialParameters = {}): THREE.MeshLambertMaterial {
  // Lambert and not Basic: the stage cuts only those away between the eye and the party.
  return new THREE.MeshLambertMaterial({ color: '#000000', emissive: color, ...more });
}
