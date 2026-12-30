/**
 * Small 3D figures, put together from simple parts and photographed from eight sides: the pictures are what the scene shows.
 * A figure looks along x, its right hand is on the side of z, and it stands on y = 0; a person is about 94 high.
 */
import * as THREE from 'three';
import { finish } from '../people.js';
import type { Dye } from '../dye.js';
import type { Rgb } from '../looks.js';
import { softwareOnly } from '../device.js';
import { settings } from '../settings.js';
import { photoStudio, SHARP, STUFF, stuffOf, type Stuff } from './photo.js';
import type { Act } from './motions.js';
import type { ArmUsed } from './reach.js';

export type V = [number, number, number];

/** A photo, in dots: with room round the figure for a raised blade. `HIGH` is what counts as the figure's height. */
export const [PHOTO_W, PHOTO_H, HIGH] = [224, 158, 104];
/** So much of a photo is below the middle of the square they stand on. */
export const under = (lying: boolean) => (lying ? 52 : 14);

/** The simple parts, round with so many sides. */
function partsOf(sphere: THREE.SphereGeometry, sides: number) {
  const tubes = new Map<string, THREE.CylinderGeometry>();
  return {
    sphere,
    cone: new THREE.ConeGeometry(1, 1, sides),
    /** As wide as 1 below and as `top` above. */
    tube(top: number): THREE.CylinderGeometry {
      const key = top.toFixed(1);
      if (!tubes.has(key)) tubes.set(key, new THREE.CylinderGeometry(Number(key), 1, 1, sides));
      return tubes.get(key)!;
    },
  };
}
/** Used again for each part: a new one for each was work for the memory's cleaner. */
const [PLACE, LEAN, MOVE, GROW] = [new THREE.Matrix4(), new THREE.Matrix3(), new THREE.Vector3(), new THREE.Vector3()];
const [WAY, TURN, SPIN, STILL] = [new THREE.Vector3(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
/** For the photo of a figure: the light follows the round shape, so more sides are not seen, only waited for. */
const SMOOTH = partsOf(new THREE.SphereGeometry(1, 24, 16), 24);
/** Things with all their light are seen smaller than figures, and a tree is hundreds of balls: half as many points are built twice as fast. */
const MIDDLE = partsOf(new THREE.SphereGeometry(1, 14, 10), 12);
/** For the people who are a part of a thing: they are a few dots wide there, and each is hundreds of balls. A ball takes the points that its width needs. */
const [CROWD, TINY, LITTLE] = [partsOf(MIDDLE.sphere, 8), new THREE.SphereGeometry(1, 8, 6), new THREE.SphereGeometry(1, 11, 8)];
/** Enough for large things, which are photographed in fewer dots. */
const FINE = partsOf(new THREE.SphereGeometry(1, 14, 10), 10);
/** Enough for a shadow: a tree is a hundred leaves. */
const COARSE = partsOf(new THREE.SphereGeometry(1, 7, 5), 6);
const cube = new THREE.BoxGeometry(1, 1, 1);
const UP = new THREE.Vector3(0, 1, 0);
const vec = (p: V) => new THREE.Vector3(...p);
export const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const between = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const unit = (a: V): V => vec(a).normalize().toArray() as V;
export const cross = (a: V, b: V): V => vec(a).cross(vec(b)).normalize().toArray() as V;

/** Numbers that grow, in one block: a tree is two hundred thousand of them, and to push each into a list was most of its time. */
class Numbers<T extends Float32Array | Float64Array | Uint32Array> {
  length = 0;
  constructor(public all: T) {}
  /** Room for so many more; written from `length` on. */
  more(n: number): T {
    if (this.length + n > this.all.length) {
      const grown = new (this.all.constructor as new (size: number) => T)(Math.max(this.all.length * 2, this.length + n));
      grown.set(this.all);
      this.all = grown;
    }
    return this.all;
  }
  get filled(): T {
    return this.all.subarray(0, this.length) as T;
  }
}
const floats = () => new Numbers(new Float32Array(3 * 2048));

export class Kit {
  /** In full: what is worked out from them (a cape, a weapon's reach) is not rounded. */
  private at3 = new Numbers(new Float64Array(3 * 2048));
  get places(): Float64Array {
    return this.at3.filled;
  }
  private normals = floats();
  private colors = floats();
  private parts = floats();
  private corners = new Numbers(new Uint32Array(3 * 4096));
  private own = floats();
  private kind = floats();
  /** What its skin, hair and mail look like: by that a part knows what it is made of. `loose`: it is a person, with armor to guess (photo.ts). */
  known: { skin?: Rgb; hair?: Rgb; mail?: Rgb; loose?: boolean; /** It is a thing that gives light, in this color or with a flame. */ light?: Rgb | true } = {};
  private made: Stuff | null = null;
  /** What each part is made of, in the order they are put; and, for a painted body, what they were without paint. */
  readonly stuffs: number[] = [];
  unpainted: readonly number[] | undefined;
  /** What the parts of `build` are made of, whatever their color says. */
  as(made: Stuff, build: () => void) { const was = this.made; this.made = made; try { build(); } finally { this.made = was; } }
  /** For the photo of a figure: round, and with what its light has to know. */
  readonly smooth: boolean;
  /** Only for a shadow: no fingers. */
  readonly coarse: boolean;
  /** The moment of an attack it is built in; `moved`: somebody asked for it, so each moment is another picture. */
  act: Act | null = null;
  moved = false;
  /** What each arm of a person has to do in it. */
  readonly arms: ArmUsed[] = [];
  moment(): Act | null {
    this.moved ||= this.act !== null;
    return this.act;
  }
  /** Where the next parts stand. */
  at = new THREE.Matrix4();
  private part = 0;

  /** `dye`: what it is painted with; without, it has its own colors. */
  constructor(private round = FINE, readonly dye: Dye | null = null) {
    [this.smooth, this.coarse] = [round === SMOOTH || round === MIDDLE, round === COARSE];
  }
  /** Parts of `build` are small, as fingers are: they need not be as round. */
  small(build: () => void) {
    if (this.round === CROWD) return build();
    const was = this.round;
    this.round = this.smooth ? FINE : COARSE;
    try { build(); } finally { this.round = was; }
  }

  /** Parts of `build` are people on a thing (a statue, a crowd): with all their light, of fewer points. */
  crowd(build: () => void) {
    if (!this.smooth) return this.small(build);
    const was = this.round;
    this.round = CROWD;
    try { build(); } finally { this.round = was; }
  }

  private by: ((c: Rgb) => Rgb) | null = null;
  /** Parts of `build` with each color changed. */
  recolored(by: ((c: Rgb) => Rgb) | null, build: () => void) {
    if (!by) return build();
    const was = this.by;
    this.by = by;
    try { build(); } finally { this.by = was; }
  }
  /** What the body of a creature is painted with: all but what is `kept`. */
  body: ((c: Rgb) => Rgb) | null = null;
  protected keeps = false;
  /** Parts of `build` keep their colors when its body is painted: what it holds, its eyes, teeth and claws. */
  kept(build: () => void) {
    const was = this.keeps;
    this.keeps = true;
    try { build(); } finally { this.keeps = was; }
  }
  /** What comes from here on is a thing of its own: a line goes round it. */
  next(): this {
    this.part++;
    return this;
  }
  /** Parts of `build` in a place and a turn of their own. */
  within(m: THREE.Matrix4, build: () => void) {
    const was = this.at;
    this.at = was.clone().multiply(m);
    build();
    this.at = was;
  }
  put(shape: THREE.BufferGeometry, own: Rgb, at: V, size: V, turn = STILL) {
    // What it is made of is told by `own`, its color before any paint: a chair painted yellow has no gold on it.
    const given = this.by ? this.by(own) : own;
    const drawn = this.body && !this.keeps ? this.body(given) : given;
    const color = this.dye ? this.dye.rgb(drawn) : drawn;
    const place = PLACE.compose(MOVE.set(...at), turn, GROW.set(...size)).premultiply(this.at);
    const lean = LEAN.getNormalMatrix(place).elements;
    const m = place.elements;
    const [points, normals, index] = [shape.getAttribute('position').array, shape.getAttribute('normal').array, shape.getIndex()];
    const first = this.at3.length / 3;
    const [red, green, blue] = [color[0] / 255, color[1] / 255, color[2] / 255];
    const part = (((this.part * 37) % 251) + 4) / 255;
    const what = this.smooth ? (this.made ? STUFF[this.made] : this.unpainted?.[this.stuffs.length] ?? stuffOf(own, this.known)) : 0;
    this.stuffs.push(what);
    // The grain of wood runs along the longest side of its part: its own place is turned so that this one is up.
    const long = this.made !== 'wood' ? 1 : size[0] > size[1] && size[0] >= size[2] ? 0 : size[2] > size[1] ? 2 : 1;
    const [one, other] = [long === 0 ? 1 : 0, long === 2 ? 1 : 2];
    const seed = first * 0.013;
    // Ten thousands of points for each figure: written out, without an object for each.
    const n = points.length;
    const [places, turned, painted, parted] = [this.at3.more(n), this.normals.more(n), this.colors.more(n), this.parts.more(n)];
    const [owned, kinds] = this.smooth ? [this.own.more(n), this.kind.more(n)] : [undefined, undefined];
    const [m0, m1, m2, , m4, m5, m6, , m8, m9, m10, , m12, m13, m14] = m as unknown as number[];
    const [l0, l1, l2, l3, l4, l5, l6, l7, l8] = lean as unknown as number[];
    const [sx, sy, sz] = size;
    let j = this.at3.length;
    for (let i = 0; i < n; i += 3, j += 3) {
      const x = points[i]!, y = points[i + 1]!, z = points[i + 2]!;
      const nx = normals[i]!, ny = normals[i + 1]!, nz = normals[i + 2]!;
      places[j] = m0! * x + m4! * y + m8! * z + m12!;
      places[j + 1] = m1! * x + m5! * y + m9! * z + m13!;
      places[j + 2] = m2! * x + m6! * y + m10! * z + m14!;
      const p = l0! * nx + l3! * ny + l6! * nz, q = l1! * nx + l4! * ny + l7! * nz, r = l2! * nx + l5! * ny + l8! * nz;
      const length = Math.sqrt(p * p + q * q + r * r) || 1;
      turned[j] = p / length; turned[j + 1] = q / length; turned[j + 2] = r / length;
      painted[j] = red; painted[j + 1] = green; painted[j + 2] = blue;
      parted[j] = part;
      if (owned) {
        const px = x * sx, py = y * sy, pz = z * sz;
        owned[j] = (one === 0 ? px : py) + seed;
        owned[j + 1] = (long === 0 ? px : long === 1 ? py : pz) + at[1];
        owned[j + 2] = other === 1 ? py : pz;
        kinds![j] = part; kinds![j + 1] = what; kinds![j + 2] = seed;
      }
    }
    for (const list of [this.at3, this.normals, this.colors, this.parts]) list.length += n;
    if (this.smooth) { this.own.length += n; this.kind.length += n; }
    const count = index ? index.count : n / 3;
    const corners = this.corners.more(count);
    const from = index?.array;
    for (let i = 0, k = this.corners.length; i < count; i++, k++) corners[k] = first + (from ? from[i]! : i);
    this.corners.length += count;
  }
  /** All of it as one shape, twice: in its colours, and each part in a colour of its own. One shape is drawn much faster than a hundred. */
  shapes(): { figure: THREE.BufferGeometry; parts: THREE.BufferGeometry } {
    const [figure, parts] = [new THREE.BufferGeometry(), new THREE.BufferGeometry()];
    const copy = (list: Numbers<Float32Array> | Numbers<Float64Array>) => new THREE.BufferAttribute(new Float32Array(list.filled), 3);
    const places = copy(this.at3);
    const corners = new THREE.BufferAttribute(this.corners.filled.slice(), 1);
    for (const g of [figure, parts]) g.setAttribute('position', places).setIndex(corners);
    figure.setAttribute('normal', copy(this.normals));
    figure.setAttribute('color', copy(this.colors));
    parts.setAttribute('color', copy(this.parts));
    if (this.smooth) figure.setAttribute('own', copy(this.own)).setAttribute('kind', copy(this.kind));
    return { figure, parts };
  }
  ball(c: Rgb, at: V, r: number | V) {
    const size: V = typeof r === 'number' ? [r, r, r] : r;
    let shape = this.round.sphere;
    if (this.round === CROWD) {
      const wide = Math.max(Math.abs(size[0]), Math.abs(size[1]), Math.abs(size[2])) * this.at.getMaxScaleOnAxis();
      shape = wide < 3 ? TINY : wide < 8 ? LITTLE : shape;
    }
    this.put(shape, c, at, size);
  }
  box(c: Rgb, at: V, size: V, turn: V = [0, 0, 0]) {
    this.put(cube, c, at, size, new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)));
  }
  /** How far back (to -x) what is built so far comes at each height, within `near` of each place across: what a cape has to hang over. */
  behind(heights: readonly number[], across: readonly number[], near: number): number[][] {
    const inverse = this.at.clone().invert().elements;
    const own = new Float64Array(this.places.length);
    const places = this.places, corners = this.corners.filled;
    for (let i = 0; i < own.length; i += 3) for (let k = 0; k < 3; k++) own[i + k] = inverse[k]! * places[i]! + inverse[k + 4]! * places[i + 1]! + inverse[k + 8]! * places[i + 2]! + inverse[k + 12]!;
    const most = heights.map(() => across.map(() => Infinity));
    // Most edges are far from all the heights and places asked for: they are left at once, or a crowd takes long.
    const lowest = Math.min(...heights), highest = Math.max(...heights);
    const left = Math.min(...across) - near, right = Math.max(...across) + near;
    for (let i = 0; i < corners.length; i++) {
      const a = corners[i]! * 3, b = corners[i % 3 === 2 ? i - 2 : i + 1]! * 3;
      const low = own[a + 1]! < own[b + 1]! ? a : b, high = low === a ? b : a;
      const y0 = own[low + 1]!, y1 = own[high + 1]!;
      if (y1 < lowest || y0 > highest) continue;
      const z0 = own[low + 2]!, z1 = own[high + 2]!;
      if ((z0 < left && z1 < left) || (z0 > right && z1 > right)) continue;
      for (let n = 0; n < heights.length; n++) {
        const y = heights[n]!;
        if (y0 > y || y1 < y) continue;
        const t = (y - y0) / (y1 - y0 || 1);
        const x = own[low]! + (own[high]! - own[low]!) * t, z = z0 + (z1 - z0) * t;
        for (let k = 0; k < across.length; k++) if (x < most[n]![k]! && Math.abs(z - across[k]!) <= near) most[n]![k] = x;
      }
    }
    return most;
  }
  /** How far it goes to a side, up and down from the middle of its square, for who looks at it from `pitch` above and goes round it. */
  extent(pitch: number): { out: number; over: number; under: number } {
    const [up, off] = [Math.cos(pitch), Math.sin(pitch)];
    const most = { out: 0, over: 0, under: 0 };
    const places = this.places;
    // Each point of a body: written out, without `hypot` and a list for each.
    for (let i = 0; i < places.length; i += 3) {
      const x = places[i]!, y = places[i + 1]!, z = places[i + 2]!;
      const out = Math.sqrt(x * x + z * z), over = y * up + out * off, below = out * off - y * up;
      if (out > most.out) most.out = out;
      if (over > most.over) most.over = over;
      if (below > most.under) most.under = below;
    }
    return most;
  }
  /** From a to b, `r1` wide at a and `r2` at b; `flat` squeezes it along x, after `spin` round itself. */
  limb(c: Rgb, a: V, b: V, r1: number, r2: number, flat = 1, spin = 0) {
    const way = WAY.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const long = way.length() || 0.01;
    const turn = TURN.setFromUnitVectors(UP, way.normalize());
    if (spin) turn.multiply(SPIN.setFromAxisAngle(UP, spin));
    this.put(this.round.tube(r2 / Math.max(r1, 0.01)), c, between(a, b, 0.5), [r1 * flat, long, r1], turn);
  }
  bone(c: Rgb, a: V, b: V, r1: number, r2: number) {
    this.limb(c, a, b, r1, r2);
    this.ball(c, a, r1);
    this.ball(c, b, r2);
  }
  /** Pointed at b. */
  spike(c: Rgb, a: V, b: V, r: number, flat = 1) {
    const way = WAY.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const long = way.length() || 0.01;
    this.put(this.round.cone, c, between(a, b, 0.5), [r, long, r * flat], TURN.setFromUnitVectors(UP, way.normalize()));
  }
  /** Along these points, one after the other. */
  rod(c: Rgb, points: V[], r: number) {
    for (let i = 1; i < points.length; i++) this.limb(c, points[i - 1]!, points[i]!, r, r);
  }
  /** Round and bent, along these points: `r1` wide at the first, `r2` at the last. */
  pipe(c: Rgb, points: V[], r1: number, r2: number) {
    const r = (i: number) => r1 + ((r2 - r1) * i) / (points.length - 1);
    points.forEach((p, i) => {
      this.ball(c, p, r(i));
      if (i) this.limb(c, points[i - 1]!, p, r(i - 1), r(i));
    });
  }
  /** A cloth over a grid of points, row by row. */
  sheet(c: Rgb, given: V[][]) {
    const rows = this.smooth ? finer(given) : given;
    const [cols, at] = [rows[0]!.length, [] as number[]];
    for (let r = 0; r < rows.length - 1; r++) for (let k = 0; k < cols - 1; k++) {
      const i = r * cols + k;
      at.push(i, i + 1, i + cols, i + 1, i + cols + 1, i + cols);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(rows.flat(2), 3));
    g.setIndex(at);
    g.computeVertexNormals();
    this.put(g, c, [0, 0, 0], [1, 1, 1]);
  }
  /** A flat outline, `deep` thick. It lies in the plane of `up` and `across`, from `at` on. */
  plate(c: Rgb, outline: [across: number, up: number][], at: V, up: V, across: V, deep: number) {
    const slope = this.smooth ? Math.min(0.9, deep * 0.4) : 0;
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([a, b]) => new THREE.Vector2(a, b))), slope ? { depth: Math.max(0.05, deep - slope * 2), bevelEnabled: true, bevelThickness: slope, bevelSize: slope, bevelOffset: -slope, bevelSegments: 1 } : { depth: deep, bevelEnabled: false });
    g.translate(0, 0, -(slope ? Math.max(0.05, deep - slope * 2) : deep) / 2);
    const [x, y] = [vec(across).normalize(), vec(up).normalize()];
    this.put(g, c, at, [1, 1, 1], new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))));
  }
}

/** The same cloth with more points, bent softly between those it had. */
function finer(rows: V[][]): V[][] {
  const along = (line: V[], n: number): V[] => {
    if (line.length < 3) return line.length < 2 ? line : Array.from({ length: n + 1 }, (_, k) => between(line[0]!, line[1]!, k / n));
    const [a, b] = [line[0]!, line.at(-1)!];
    const shut = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.01;
    const curve = new THREE.CatmullRomCurve3((shut ? line.slice(0, -1) : line).map(vec), shut, 'catmullrom', 0.5);
    return Array.from({ length: (line.length - 1) * n + 1 }, (_, k) => curve.getPoint(Math.min(1, k / ((line.length - 1) * n))).toArray() as V);
  };
  const wide = rows.map((r) => along(r, 4));
  const cols = wide[0]!.map((_, i) => along(wide.map((r) => r[i]!), 4));
  return cols[0]!.map((_, r) => cols.map((col) => col[r]!));
}

/** The joint between a and b, two bones of `l1` and `l2`, bent towards `pole`; and the end, as far as it gets. */
export function joint(a: V, b: V, l1: number, l2: number, pole: V): [joint: V, end: V] {
  const [from, way] = [vec(a), vec(b).sub(vec(a))];
  const long = Math.min(way.length(), l1 + l2 - 0.05);
  way.normalize();
  const k = (l1 * l1 - l2 * l2 + long * long) / (2 * long || 1);
  const off = vec(pole);
  off.addScaledVector(way, -off.dot(way)).normalize();
  return [
    from.clone().addScaledVector(way, k).addScaledVector(off, Math.sqrt(Math.max(0, l1 * l1 - k * k))).toArray() as V,
    from.clone().addScaledVector(way, long).toArray() as V,
  ];
}

/** How far from above it is seen: a little, as at the table; who lies on the floor from higher up, or there would only be their edge. */
const [STANDING, LYING] = [0.2, 0.75];

/** Colours as they are written, not as light: what comes out is what was asked for. */
const plain = (c: Rgb) => new THREE.Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.LinearSRGBColorSpace);

/** What a photo shows: its size in dots, how much of it is below the middle of the square, how wide a dot is, and from how far above. */
export interface Frame { w: number; h: number; under: number; dot: number; pitch: number }
export const figureFrame = (lying: boolean): Frame => ({ w: PHOTO_W, h: PHOTO_H, under: under(lying), dot: 100 / HIGH, pitch: lying ? LYING : STANDING });

/**
 * When the browser takes a drawing context away, the pictures that are kept may be empty too: each who keeps some lets
 * them go, and takes them anew when they are asked for. Gives back what ends the listening.
 */
export function onPhotosLost(forget: () => void): () => void {
  forgetting.add(forget);
  return () => { forgetting.delete(forget); };
}
const forgetting = new Set<() => void>();
const forgetAll = () => forgetting.forEach((forget) => forget());

function studio() {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
  renderer.domElement.addEventListener('webglcontextlost', forgetAll);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(1);
  renderer.setClearColor(0, 0);
  renderer.autoClear = false;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, 0, -400, 400);
  const scene = new THREE.Scene();
  const light = new THREE.DirectionalLight(plain([255, 242, 220]), 2.1);
  scene.add(new THREE.AmbientLight(plain([255, 255, 255]), 1.75), light, light.target);
  const [coloured, lined] = [new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })];
  const mesh = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>();
  mesh.frustumCulled = false;
  scene.add(mesh);
  const lost = () => renderer.getContext().isContextLost();
  return {
    lost,
    close: () => renderer.dispose(),
    /** Beside each other, one from each of these sides, an empty dot round each. All of it is taken and read at once: that is what costs time. */
    shoot(kit: Kit, sides: readonly number[], { w, h, under, dot: k, pitch }: Frame): HTMLCanvasElement | null {
      const wide = w * sides.length;
      const { width, height } = renderer.domElement;
      if (width < wide || height < h * 2) renderer.setSize(Math.max(width, wide), Math.max(height, h * 2), false);
      [camera.left, camera.right, camera.top, camera.bottom] = [(-w / 2) * k, (w / 2) * k, (h - under) * k, -under * k];
      camera.updateProjectionMatrix();
      const { figure, parts } = kit.shapes();
      renderer.clear();
      sides.forEach((side, i) => {
        const turn = (side / 8) * Math.PI * 2;
        const from = new THREE.Vector3(Math.cos(turn) * Math.cos(pitch), Math.sin(pitch), Math.sin(turn) * Math.cos(pitch));
        camera.position.copy(from).multiplyScalar(100);
        camera.lookAt(0, 0, 0);
        camera.updateMatrixWorld();
        light.position.copy(from).multiplyScalar(0.9).addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), 0.8).add(new THREE.Vector3(0, 1.1, 0));
        // Twice, the second time over the first and each part in a colour of its own: a line goes where one meets the other.
        for (const [at, shape, material] of [[0, figure, coloured], [h, parts, lined]] as const) {
          [mesh.geometry, mesh.material] = [shape, material as THREE.Material];
          renderer.setViewport(i * w, at, w, h);
          renderer.render(scene, camera);
        }
      });
      figure.dispose();
      parts.dispose();
      const gl = renderer.getContext();
      const dots = new Uint8Array(wide * h * 2 * 4);
      gl.readPixels(0, 0, wide, h * 2, gl.RGBA, gl.UNSIGNED_BYTE, dots);
      // A browser may take the drawing context away at any time: then this is no photo.
      if (lost()) return null;
      const all = Object.assign(document.createElement('canvas'), { width: wide, height: h });
      sides.forEach((_, i) => {
        const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
        const ctx = c.getContext('2d', { willReadFrequently: true })!;
        const photo = ctx.createImageData(w, h);
        const d = photo.data;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          // The first row is the lowest there.
          const from = ((h - 1 - y) * wide + i * w + x) * 4;
          if (!dots[from + 3]) continue;
          const [part, right, below] = [from, from + 4, from - wide * 4].map((o) => (o < 0 ? 0 : dots[o + h * wide * 4]!));
          const lit = (x < w - 1 && right && right !== part) || (y < h - 1 && below && below !== part) ? 0.52 : 1;
          const to = (y * w + x) * 4;
          for (let q = 0; q < 3; q++) d[to + q] = dots[from + q]! * lit;
          d[to + 3] = 255;
        }
        ctx.putImageData(photo, 0, 0);
        all.getContext('2d', { willReadFrequently: true })!.drawImage(finish(c, 0.45), i * w, 0);
      });
      return all;
    },
  };
}

let open: ReturnType<typeof studio> | undefined;
function take(kit: Kit, sides: readonly number[], frame: Frame): HTMLCanvasElement | null {
  try {
    if (open?.lost()) {
      open.close();
      open = undefined;
    }
    return (open ??= studio()).shoot(kit, sides, frame);
  } catch {
    return null;
  }
}
let bright: ReturnType<typeof photoStudio> | undefined;
/** The last bodies that were built for the sharp studio, by name: who turns shows another side of the same one, and to build it is most of the work. */
const lately = new Map<string, Kit>();
const LATELY = 4;
function smoothly(build: (kit: Kit) => void, name: string | undefined): Kit {
  const kit = (name && lately.get(name)) || built(build, new Kit(SMOOTH));
  if (!name) return kit;
  lately.delete(name);
  lately.set(name, kit);
  if (lately.size > LATELY) lately.delete(lately.keys().next().value!);
  return kit;
}
function sharpStudio() {
  if (bright?.lost()) {
    bright.close();
    [bright, warmed] = [undefined, undefined];
  }
  // Asked once: null stays null.
  if (bright === undefined) bright = photoStudio(forgetAll);
  return bright;
}
/** Photos with all their light beside each other, `SHARP` times the dots of their frame; null where the browser can't. */
function sharply(kit: () => Kit, sides: readonly number[], frame: Frame | ((kit: Kit) => Frame), thing = false): HTMLCanvasElement | null {
  try {
    const studio = sharpStudio();
    if (!studio) return null;
    const body = kit();
    return studio.shoot(body, sides, typeof frame === 'function' ? frame(body) : frame, thing);
  } catch {
    return null;
  }
}
let warmed: { done: boolean; when: Promise<void> } | undefined;
/**
 * Whether a photo can be taken without the page standing still for it. The first time it is asked, the light of the sharp
 * studio is made beside the page's work; without that studio there is nothing to wait for.
 */
export function photosReady(): boolean {
  if (plainly()) return true;
  try {
    const studio = sharpStudio();
    if (!studio) return true;
    if (!warmed) {
      const made = { done: false, when: Promise.resolve() };
      warmed = made;
      // A card that gives no answer (its context was taken away) keeps nobody waiting for ever.
      const late = new Promise<void>((done) => setTimeout(done, 5000));
      made.when = Promise.race([studio.warm().catch(() => {}), late]).then(() => { made.done = true; });
    }
    return warmed.done;
  } catch {
    return true;
  }
}
/** For who can wait: done as soon as a photo can be taken without the page standing still for it. */
export const photosMade = (): Promise<void> => (photosReady() ? Promise.resolve() : warmed!.when);
let slow: boolean | undefined;
/** Without a graphics card a photo with all its light takes ten times as long: there the plain studio takes them. */
export const plainly = () => settings.photos === 'plain' || (settings.photos !== 'sharp' && (slow ??= asked()));
/** A browser that can't even say what draws has no card to count on. */
function asked(): boolean {
  try { return softwareOnly(); } catch { return true; }
}
/** What the parts of a thing are made of without paint, by its name: asked once, and not again for each color of it. */
const bared = new Map<string, readonly number[]>();
/** `name`: of the thing and its shape, the same for each color of it. */
export const built = (build: (kit: Kit) => void, kit = new Kit(), name?: string) => {
  // Some bodies take the chosen color for their coat or clothes themselves: what they are made of is asked of one without paint.
  const painted = kit.smooth && !!kit.dye && Object.keys(kit.dye.worn).length > 0;
  if (painted && !(kit.unpainted = name ? bared.get(name) : undefined)) {
    const bare = new Kit(MIDDLE);
    bare.known = { ...kit.known };
    build(bare);
    kit.unpainted = bare.stuffs;
  }
  build(kit);
  if (name && kit.smooth) bared.set(name, painted ? kit.unpainted! : kit.stuffs);
  return kit;
};
/** What it is made of in the sharp studio, and of how many points each: for tests, which have no graphics card. */
export function stuffsOf(build: (kit: Kit) => void, dye: Dye | null = null): Partial<Record<Stuff, number>> {
  const kind = (built(build, new Kit(SMOOTH, dye)) as unknown as { kind: Numbers<Float32Array> }).kind.filled;
  const all: Partial<Record<Stuff, number>> = {};
  for (let i = 1; i < kind.length; i += 3) {
    const stuff = (Object.keys(STUFF) as Stuff[]).find((s) => STUFF[s] === kind[i])!;
    all[stuff] = (all[stuff] ?? 0) + 1;
  }
  return all;
}
/**
 * A picture that is seen at any size: smooth where the photos are sharp, or the small dots of a photo and of a ground show
 * as blocks. Without a graphics card everything stays as it was.
 */
export function filtered<T extends THREE.Texture>(t: T): T {
  if (plainly()) return t;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  return t;
}
/** The shape itself, only good for its shadow. */
export function shadowOf(build: (kit: Kit) => void): THREE.BufferGeometry {
  const { figure } = built(build, new Kit(COARSE)).shapes();
  return figure.deleteAttribute('normal').deleteAttribute('color');
}
/** What is built, seen from one of eight sides: 0 from the front, then round by its right hand, 4 from behind. Null where the browser can't. `name`: only one body has it. */
export const photograph = (build: (kit: Kit) => void, side: number, lying = false, name?: string): HTMLCanvasElement | null => (plainly() ? null : sharply(() => smoothly(build, name), [side], figureFrame(lying))) ?? take(built(build), [side], figureFrame(lying));
/** The frame that holds what is built from all sides, `dot` wide a dot, with `room` dots to each edge. */
function around(kit: Kit, dot: number, pitch: number, room: number): Frame {
  const { out, over, under } = kit.extent(pitch);
  const low = Math.ceil(under / dot) + room;
  return { w: Math.ceil((out * 2) / dot) + room * 2, h: Math.ceil(over / dot) + room + low, under: low, dot, pitch };
}
/** So many dots of room round a sharp frame: seen small, its sides and its edges must not run into each other. */
const ROOM = 2;
/** A dot of a sharp frame is so much wider than one of a plain frame: all the sharp photos of a map take no more than five times the memory. */
const WIDER = 8 / 7;
/**
 * These sides beside each other, each as large as any side needs to be: `dot` wide a dot of the frame, from `pitch` above.
 * `dots`: of the picture to one of the frame, `SHARP` in the sharp studio and 1 in the plain one.
 */
export function photographRound(build: (kit: Kit) => void, dot: number, pitch: number, sides: readonly number[], dye: Dye | null = null, name?: string): { picture: HTMLCanvasElement; frame: Frame; dots: number } | null {
  if (!plainly()) {
    let frame: Frame | undefined;
    const picture = sharply(() => built(build, new Kit(MIDDLE, dye), name), sides, (body) => (frame = around(body, dot * WIDER, pitch, ROOM)), true);
    if (picture) return { picture, frame: frame!, dots: SHARP };
  }
  const kit = built(build, new Kit(FINE, dye));
  const frame = around(kit, dot, pitch, 2);
  const picture = take(kit, sides, frame);
  return picture && { picture, frame, dots: 1 };
}

/** `n` + 1 points of the bend from a to d that b and c pull at. */
export const bend = (n: number, a: V, b: V, c: V, d: V): V[] =>
  new THREE.CubicBezierCurve3(vec(a), vec(b), vec(c), vec(d)).getPoints(n).map((p) => p.toArray() as V);
