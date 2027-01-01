/**
 * What the things of the glass city are made of: milk-white glass in flat faces, with a line on each edge. It sleeps white; when it wakes,
 * light goes up in it from its foot and each edge has all colors. One mesh and one material for a thing: the light is a picture that slides
 * over it. The stage cuts it away before the party like a wall, and it lies under the veil of a quiet place.
 */
import * as THREE from 'three';
import { fade } from './fade.js';
import { chance } from '../glow.js';
import { UNDER } from '../stillVeil.js';

/** A full color of the rainbow; `at` goes round once from 0 to 1. */
export const rainbow = (at: number, light = 0.6) => new THREE.Color().setHSL(((at % 1) + 1) % 1, 0.9, light);

/** The picture, from below: two waves of light, the front that climbs, and nothing. A thing is as high as one wave. */
const [WAVE, FRONT, SOFT] = [0.3, 0.66, 0.06];
const LIT = FRONT - SOFT - WAVE;
const [WIDE, TALL] = [32, 256];
/** The left half is for faces, the right one for edges, one hue beside the other. */
const FACE = 0.25;
const edgeAt = (hue: number) => 0.53 + (((hue % 1) + 1) % 1) * 0.44;

function picture(glows: boolean): THREE.DataTexture {
  const data = new Uint8Array(WIDE * TALL * 4);
  const [c, lit, front] = [new THREE.Color(), new THREE.Color(), new THREE.Color('#fff6dc')];
  for (let y = 0; y < TALL; y++) for (let x = 0; x < WIDE; x++) {
    const [u, v] = [(x + 0.5) / WIDE, (y + 0.5) / TALL];
    const wave = (0.5 + 0.5 * Math.cos((v / WAVE) * Math.PI * 2)) ** 3;
    const awake = 1 - THREE.MathUtils.smoothstep(v, FRONT, FRONT + 0.03);
    const climbs = awake * THREE.MathUtils.smoothstep(v, FRONT - SOFT, FRONT);
    const hue = (u - 0.53) / 0.44 + v / WAVE;
    if (u < 0.5) {
      // Milk is never quite dark in its shade.
      if (glows) c.set('#5c6a76').multiplyScalar(0.9).lerp(lit.copy(rainbow(v / WAVE + 0.1, 0.8)).lerp(front, 0.55).multiplyScalar(0.2 + wave * 0.5), awake).lerp(front, climbs * 0.9);
      else c.set('#ffffff').lerp(rainbow(v / WAVE, 0.9), awake * 0.8);
    } else if (glows) c.set('#000000').lerp(lit.copy(rainbow(hue)).multiplyScalar(0.5 + wave * 0.4), awake).lerp(front, climbs * 0.8);
    else c.set('#8ea7bb').lerp(rainbow(hue, 0.56), awake);
    c.convertLinearToSRGB();
    data.set([c.r * 255, c.g * 255, c.b * 255, 255].map(Math.round), (y * WIDE + x) * 4);
  }
  const map = new THREE.DataTexture(data, WIDE, TALL);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}
/** The two pictures are made once for a page and are small; each thing slides a copy of its own, which has the same dots. */
let pictures: [THREE.DataTexture, THREE.DataTexture] | null = null;

const [LOW, PURE] = [new THREE.Color('#a9bfd0'), new THREE.Color('#ffffff')];
const SUN = new THREE.Vector3(-0.42, 0.6, 0.62).normalize();
type P = THREE.Vector3;
export const at = (x: number, y: number, z: number): P => new THREE.Vector3(x, y, z);

/** Collects faces and edges. `high`: how far the light climbs in it, in squares. `clear`: how much one sees through its top, 0 to 1. */
export class Glass {
  private readonly places: number[] = [];
  private readonly normals: number[] = [];
  private readonly colors: number[] = [];
  private readonly spots: number[] = [];
  constructor(private readonly high: number, private readonly clear = 0.3) {}
  get triangles() { return this.places.length / 9; }

  private push(v: P, n: P, c: THREE.Color, u: number) {
    const up = THREE.MathUtils.clamp(v.y / this.high, 0, 1);
    this.places.push(v.x, v.y, v.z);
    this.normals.push(n.x, n.y, n.z);
    this.colors.push(c.r, c.g, c.b, 1 - THREE.MathUtils.smoothstep(up, 0.25, 1) * this.clear);
    this.spots.push(u, up * WAVE);
  }
  /** A flat face, its corners against the clock as one looks at it. Each has a tone of its own, colder at its foot. */
  face(...v: P[]): this {
    const n = v[1]!.clone().sub(v[0]!).cross(v[2]!.clone().sub(v[0]!)).normalize();
    const own = 0.45 + THREE.MathUtils.clamp(n.dot(SUN) * 0.5 + 0.1, -0.22, 0.5) + (chance(this.places.length, 5) - 0.5) * 0.3;
    const c = new THREE.Color();
    for (let i = 1; i < v.length - 1; i++) for (const p of [v[0]!, v[i]!, v[i + 1]!]) this.push(p, n, c.copy(LOW).lerp(PURE, THREE.MathUtils.clamp(own + (p.y / this.high) * 0.25, 0, 1)), FACE);
    return this;
  }
  /** A line on the edge from `a` to `b`: a strip on each of the two faces that meet there, which look to `n1` and `n2`. */
  edge(a: P, b: P, n1: P, n2: P, wide: number, hue = chance(this.places.length, 9)): this {
    const way = b.clone().sub(a).normalize();
    const out = n1.clone().add(n2).normalize().multiplyScalar(0.006 + wide * 0.12);
    const side = way.clone().cross(n1.clone().add(n2)).normalize();
    for (const [n, s] of [[n1, side], [n2, side.clone().negate()]] as const) {
      const over = s.clone().addScaledVector(n, -s.dot(n)).normalize().multiplyScalar(wide);
      const [p, q] = [a.clone().add(out), b.clone().add(out)];
      const [r, t] = [q.clone().add(over), p.clone().add(over)];
      const right = q.clone().sub(p).cross(r.clone().sub(p)).dot(n) > 0;
      for (const v of right ? [p, q, r, p, r, t] : [p, r, q, p, t, r]) this.push(v, n, PURE, edgeAt(hue));
    }
    return this;
  }
  /**
   * A stalk of glass with flat sides through these rings, from below: `[height, half its width]`; the last one with a width of 0 is a point.
   * `lean`: how far its top is off its foot. `lines`: how wide the line on its edges is (on a stalk of 4 sides on each second one); 0: none.
   */
  stalk(foot: P, rings: [number, number][], { sides = 6, lean = [0, 0], lines = 0.04, seed = 0, rough = 0.16 }: { sides?: number; lean?: [number, number]; lines?: number; seed?: number; rough?: number } = {}): this {
    const tall = rings.at(-1)![0];
    const turn = chance(seed, 41) * Math.PI;
    const spot = (r: number, i: number) => {
      const [y, wide] = rings[r]!;
      const a = turn + (((i % sides) + (chance(i % sides, seed + 3) - 0.5) * 0.3) / sides) * Math.PI * 2;
      const by = wide * (1 + (chance((i % sides) * 7 + r, seed) - 0.5) * rough);
      return at(foot.x + Math.cos(a) * by + lean[0] * (y / tall) ** 1.4, foot.y + y, foot.z - Math.sin(a) * by + lean[1] * (y / tall) ** 1.4);
    };
    const normal = (r: number, i: number) => { const a = spot(r, i); return spot(r, i + 1).sub(a).cross(spot(r + 1, i).sub(a)).normalize(); };
    for (let i = 0; i < sides; i++) for (let r = 0; r + 1 < rings.length; r++) {
      const [a, b, c, d] = [spot(r, i), spot(r, i + 1), spot(r + 1, i + 1), spot(r + 1, i)];
      if (rings[r + 1]![1] === 0) this.face(a, b, d);
      else if (rings[r]![1] === 0) this.face(a, c, d);
      else this.face(a, b, c, d);
      if (lines && rings[r]![1] > 0 && (sides > 4 || i % 2 === 0)) this.edge(a, d, normal(r, i), normal(r, (i + sides - 1) % sides), lines * (0.55 + Math.min(1, rings[r]![1]) * 0.45), i / sides + seed * 0.13);
    }
    return this;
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

/** The skin for what `Glass` makes, and its light. `rises`: seconds until it is lit to the top; `round`: seconds of one wave after that. */
export function milkGlass(color: string, { rises = 4, round = 7 }: { rises?: number; round?: number } = {}) {
  const own = (t: THREE.DataTexture) => { const copy = t.clone(); copy.needsUpdate = true; return copy; };
  pictures ??= [picture(false), picture(true)];
  const [map, emissiveMap] = [own(pictures[0]), own(pictures[1])];
  const material = new THREE.MeshLambertMaterial({ color, map, emissiveMap, emissive: '#ffffff', vertexColors: true, transparent: true });
  let [up, since]: [number, number | null] = [0, null];
  const slide = (to: number) => { map.offset.y = emissiveMap.offset.y = to; };
  const climb = fade(rises, (now) => { up = now; since = null; slide(FRONT + SOFT - now * (FRONT + SOFT - LIT)); });
  return {
    material,
    /** 0 to 1: how far the light has gone up. */
    get up() { return up; },
    wake(is: boolean) { climb.to(is ? 1 : 0); },
    frame(second: number, moving: boolean) {
      climb.frame(second, moving);
      if (up < 1 || !moving) return;
      since ??= second;
      slide(LIT - (((second - since) / round) % 1) * WAVE);
    },
    /** So it lies under the veil, and the figures are drawn over it. */
    under<T extends THREE.Object3D>(o: T): T { o.renderOrder = UNDER; return o; },
    dispose() { material.dispose(); map.dispose(); emissiveMap.dispose(); },
  };
}
