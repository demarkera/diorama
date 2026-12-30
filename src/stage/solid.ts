/**
 * Small solid things painted flat, from the front and from above: of the same parts that figures/ photographs in 3D, so
 * that nobody has to draw them three times. Without the 3D library: a page with only the flat map does not load it.
 */
import type { Rgb } from './looks.js';
import { css } from './people.js';
import { paintedBy, type Ctx } from './pens.js';
import type { Stuff } from './figures/photo.js';

export type V = [number, number, number];
/** The parts that figures/kit.ts has too: a square of the map is 100 wide, the front looks along x, and it stands on y = 0. */
export interface Shaper {
  /** What comes from here on is a thing of its own: a line goes round it. */
  next(): this;
  /** What the parts of `build` are made of in the sharp photo (figures/photo.ts); the flat map only builds them. */
  as(made: Stuff, build: () => void): void;
  ball(c: Rgb, at: V, r: number | V): void;
  box(c: Rgb, at: V, size: V, turn?: V): void;
  limb(c: Rgb, a: V, b: V, r1: number, r2: number): void;
  spike(c: Rgb, a: V, b: V, r: number): void;
  rod(c: Rgb, points: V[], r: number): void;
  plate(c: Rgb, outline: [across: number, up: number][], at: V, up: V, across: V, deep: number): void;
}
export type Solid = (kit: Shaper, kind: number) => void;

const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dotOf = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => { const long = Math.hypot(...a) || 1; return [a[0] / long, a[1] / long, a[2] / long]; };
/** Round x, then y, then z, each round what the ones before made of it: as the 3D library has it. */
const turnedBy = ([x, y, z]: V, [rx, ry, rz]: V): V => {
  [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
  [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), z * Math.cos(ry) - x * Math.sin(ry)];
  [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
  return [x, y, z];
};

/** Where a point is in the picture: to the right, down, and how near to who looks. */
type View = (p: V) => V;
interface Face { at: [V, V, V]; way: V; color: Rgb; part: number }
/** So many sides has what is round; what is only a dot or two wide needs few. */
const roundOf = (r: number) => (r > 6 ? 12 : 6);

class Flat implements Shaper {
  readonly faces: Face[] = [];
  private part = 0;
  next() { this.part++; return this; }
  as(_made: Stuff, build: () => void) { build(); }
  private face(color: Rgb, way: V, ...at: V[]) { for (let i = 2; i < at.length; i++) this.faces.push({ at: [at[0]!, at[i - 1]!, at[i]!], way, color, part: this.part }); }
  ball(c: Rgb, at: V, r: number | V) {
    const [rx, ry, rz] = typeof r === 'number' ? [r, r, r] : r;
    const n = roundOf(Math.max(rx, ry, rz));
    const m = (n * 2) / 3;
    const on = (i: number, j: number): V => { const [t, h] = [(i / n) * Math.PI * 2, (j / m) * Math.PI]; return [Math.cos(t) * Math.sin(h), Math.cos(h), Math.sin(t) * Math.sin(h)]; };
    const put = (u: V): V => [at[0] + u[0] * rx, at[1] + u[1] * ry, at[2] + u[2] * rz];
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const u = on(i + 0.5, j + 0.5);
      this.face(c, unit([u[0] / rx, u[1] / ry, u[2] / rz]), put(on(i, j)), put(on(i + 1, j)), put(on(i + 1, j + 1)), put(on(i, j + 1)));
    }
  }
  box(c: Rgb, at: V, [w, h, d]: V, turn: V = [0, 0, 0]) {
    for (let axis = 0; axis < 3; axis++) for (const s of [1, -1]) {
      const [way, a, b]: V[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      way![axis] = s; a![(axis + 1) % 3] = 1; b![(axis + 2) % 3] = 1;
      const corner = (i: number, j: number) => { const p = add(add(way!, a!, i), b!, j); return add(at, turnedBy([(p[0] * w) / 2, (p[1] * h) / 2, (p[2] * d) / 2], turn)); };
      this.face(c, turnedBy(way!, turn), corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1));
    }
  }
  limb(c: Rgb, a: V, b: V, r1: number, r2: number) {
    const along = unit(add(b, a, -1));
    const out = unit(cross(along, Math.abs(along[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
    const side = cross(along, out);
    const n = roundOf(Math.max(r1, r2));
    const on = (k: number): V => { const t = (k / n) * Math.PI * 2; return add(add([0, 0, 0], out, Math.cos(t)), side, Math.sin(t)); };
    for (let k = 0; k < n; k++) this.face(c, on(k + 0.5), add(a, on(k), r1), add(a, on(k + 1), r1), add(b, on(k + 1), r2), add(b, on(k), r2));
    for (const [at, r, s] of [[a, r1, -1], [b, r2, 1]] as const) if (r) this.face(c, add([0, 0, 0], along, s), ...Array.from({ length: n }, (_, k) => add(at, on(k), r)));
  }
  spike(c: Rgb, a: V, b: V, r: number) { this.limb(c, a, b, r, 0); }
  rod(c: Rgb, points: V[], r: number) { for (let i = 1; i < points.length; i++) this.limb(c, points[i - 1]!, points[i]!, r, r); }
  /** Its outline goes round one middle: no deep notches. */
  plate(c: Rgb, outline: [number, number][], at: V, up: V, across: V, deep: number) {
    const [x, y] = [unit(across), unit(up)];
    const z = cross(x, y);
    const on = ([a, b]: readonly [number, number], s: number) => add(add(add(at, x, a), y, b), z, (s * deep) / 2);
    const n = outline.length;
    const middle = [outline.reduce((sum, p) => sum + p[0], 0) / n, outline.reduce((sum, p) => sum + p[1], 0) / n] as const;
    outline.forEach((p, i) => {
      const q = outline[(i + 1) % n]!;
      for (const s of [1, -1]) this.face(c, add([0, 0, 0], z, s), on(middle, s), on(p, s), on(q, s));
      const edge = unit(add(add([0, 0, 0], x, q[1] - p[1]), y, p[0] - q[0]));
      this.face(c, edge, on(p, 1), on(q, 1), on(q, -1), on(p, -1));
    });
  }
}

/** So many looks at each dot, both ways: a thin rod is there too. */
const FINE = 2;
/** Its dots, `w` by `h` with the first at `x0`, `y0`. */
function paint(ctx: Ctx, faces: readonly Face[], view: View, light: V, x0: number, y0: number, w: number, h: number) {
  const dye = paintedBy();
  const [wide, high] = [w * FINE, h * FINE];
  const [near, seen] = [new Float32Array(wide * high).fill(-Infinity), new Int32Array(wide * high).fill(-1)];
  // What is flat to the light is as it was written, what is turned away darker.
  const colors = faces.map(({ way, color }) => {
    const toUs = view(way)[2] < 0 ? -1 : 1;
    const lit = 0.66 + 0.42 * Math.max(0, dotOf(way, light) * toUs);
    return (dye ? dye.rgb(color) : color).map((v) => Math.min(255, Math.round(v * lit))) as Rgb;
  });
  faces.forEach((f, n) => {
    const [a, b, c] = f.at.map((p) => { const [x, y, z] = view(p); return [(x - x0) * FINE, (y - y0) * FINE, z]; }) as [V, V, V];
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 1e-6) return;
    for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); y < Math.min(high, Math.max(a[1], b[1], c[1])); y++) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); x < Math.min(wide, Math.max(a[0], b[0], c[0])); x++) {
      const [px, py] = [x + 0.5, y + 0.5];
      const u = ((px - a[0]) * (c[1] - a[1]) - (py - a[1]) * (c[0] - a[0])) / area;
      const v = ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])) / area;
      if (u < 0 || v < 0 || u + v > 1) continue;
      const z = a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v;
      if (z > near[y * wide + x]!) { near[y * wide + x] = z; seen[y * wide + x] = n; }
    }
  });
  const dots = new Int32Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let best = -Infinity;
    for (let k = 0; k < FINE * FINE; k++) { const i = (y * FINE + Math.floor(k / FINE)) * wide + x * FINE + (k % FINE); if (seen[i]! >= 0 && near[i]! > best) { best = near[i]!; dots[y * w + x] = seen[i]!; } }
  }
  const partAt = (x: number, y: number) => (x < w && y < h && dots[y * w + x]! >= 0 ? faces[dots[y * w + x]!]!.part : -1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = dots[y * w + x]!;
    if (n < 0) continue;
    // A line where one part meets the other.
    const line = [partAt(x + 1, y), partAt(x, y + 1)].some((p) => p >= 0 && p !== faces[n]!.part);
    ctx.fillStyle = css(line ? (colors[n]!.map((v) => Math.round(v * 0.68)) as Rgb) : colors[n]!);
    ctx.fillRect(x0 + x, y0 + y, 1, 1);
  }
}
const facesOf = (build: Solid, kind: number) => { const kit = new Flat(); build(kit, kind); return kit.faces; };
const most = (faces: readonly Face[], of: (p: V) => number) => faces.reduce((m, f) => Math.max(m, ...f.at.map(of)), -Infinity);

/** So wide it is from the front, in squares. */
export const widthOf = (build: Solid, kinds: number) => Math.max(...Array.from({ length: kinds }, (_, kind) => most(facesOf(build, kind), (p) => Math.abs(p[2])))) / 50 + 0.05;
/** From the front, a little from above, on its foot in the middle of a picture. */
export function paintFront(ctx: Ctx, w: number, h: number, build: Solid, kind: number) {
  const faces = facesOf(build, kind);
  const [cos, sin] = [Math.cos(0.2), Math.sin(0.2)];
  const up = ([x, y]: V) => y * cos - x * sin;
  const [top, foot] = [most(faces, up), most(faces, (p) => -up(p))];
  const k = Math.min(0.4, (h - 2) / (top + foot), (w - 1) / 2 / most(faces, (p) => Math.abs(p[2])));
  paint(ctx, faces, (p) => [w / 2 - p[2] * k, h - 1 - (up(p) + foot) * k, (p[0] * cos + p[1] * sin) * k], unit([0.7, 0.8, 0.5]), 0, 0, w, h);
}
/** From above, the front below, on a square of so many dots: high things lean back a little, or there would only be their top. */
export function paintAbove(ctx: Ctx, dots: number, build: Solid, kind: number) {
  const faces = facesOf(build, kind);
  const [k, tall] = [dots / 100, most(faces, (p) => p[1])];
  const lean = Math.min(0.4, 34 / tall);
  paint(ctx, faces, ([x, y, z]) => [dots / 2 - z * k, dots / 2 + (x - (y - tall / 2) * lean) * k, y + lean * x], unit([-0.35, 1, 0.45]), -dots, -dots, dots * 3, dots * 3);
}
