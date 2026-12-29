/**
 * What a larger piece has that is round or thick, for the 3D view: flat faces with four corners, which large.ts turns
 * with the piece. Each face is at most a square long, since a part of a piece may be under the fog. The pictures they are
 * made of are drawn in stage/largeSkins.ts, all of a piece's on one canvas, so that it is one call to draw them.
 *
 * A skin is named by what it is and its color, as `wood #875f36`, or `pic coach` for a picture of an upright board.
 */

/** Across, down the map, and up; in squares of the piece before it is turned. */
export type Point = [number, number, number];
export interface Face { skin: string; at: [Point, Point, Point, Point]; /** Of the skin's picture: left, bottom, right, top. */ uv: [number, number, number, number] }

const mix = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const apart = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Where on its picture a face begins: another for each, and the same every time. */
const shift = (p: Point, k: number) => { const v = Math.sin(p[0] * 12.9 + p[1] * 78.2 + p[2] * 37.7 + k) * 43758.5; return v - Math.floor(v); };

/** Collects the faces of one piece. */
export class Shape {
  readonly faces: Face[] = [];

  /** Four corners: bottom left, bottom right, top right, top left, as the picture lies on them. `uv`: the whole of the picture if said so. */
  quad(skin: string, a: Point, b: Point, c: Point, d: Point, uv?: [number, number, number, number]) {
    if (uv) { this.faces.push({ skin, at: [a, b, c, d], uv }); return; }
    // Cut where it is longer than a square.
    const along = Math.max(1, Math.ceil(Math.max(apart(a, b), apart(d, c)) - 0.01));
    const up = Math.max(1, Math.ceil(Math.max(apart(a, d), apart(b, c)) - 0.01));
    for (let i = 0; i < along; i++) for (let j = 0; j < up; j++) {
      const at = (u: number, v: number) => mix(mix(a, b, u), mix(d, c, u), v);
      const corners: Face['at'] = [at(i / along, j / up), at((i + 1) / along, j / up), at((i + 1) / along, (j + 1) / up), at(i / along, (j + 1) / up)];
      const [w, h] = [Math.min(1, Math.max(apart(corners[0], corners[1]), apart(corners[3], corners[2]))), Math.min(1, Math.max(apart(corners[0], corners[3]), apart(corners[1], corners[2])))];
      const [u, v] = [shift(corners[0], 1) * (1 - w), shift(corners[0], 2) * (1 - h)];
      this.faces.push({ skin, at: corners, uv: [u, v, u + w, v + h] });
    }
  }

  /** Rings of as many points each: what is between two that follow each other. `shut`: the last point of a ring goes on to the first. */
  loft(skin: string, rings: readonly Point[][], shut = true) {
    for (let i = 0; i + 1 < rings.length; i++) {
      const [low, high] = [rings[i]!, rings[i + 1]!];
      for (let k = 0; k < low.length - (shut ? 0 : 1); k++) {
        const n = (k + 1) % low.length;
        this.quad(skin, low[k]!, low[n]!, high[n]!, high[k]!);
      }
    }
  }

  /** What is inside a ring that goes round one middle. */
  lid(skin: string, ring: readonly Point[]) {
    const middle = ring.reduce<Point>((m, p) => [m[0] + p[0] / ring.length, m[1] + p[1] / ring.length, m[2] + p[2] / ring.length], [0, 0, 0]);
    const reach = Math.max(...ring.map((p) => apart(p, middle)));
    ring.forEach((p, k) => {
      const q = ring[(k + 1) % ring.length]!;
      // On the picture it lies as seen along the line it is flattest to.
      const flat = ring.every((r) => Math.abs(r[2] - p[2]) < 0.01);
      const on = (r: Point): [number, number] => {
        const s = 0.5 / Math.max(reach, 0.5);
        return flat ? [0.5 + (r[0] - middle[0]) * s, 0.5 - (r[1] - middle[1]) * s] : [0.5 + Math.hypot(r[0] - middle[0], r[1] - middle[1]) * (r[0] - middle[0] + r[1] - middle[1] < 0 ? -s : s), 0.5 + (r[2] - middle[2]) * s];
      };
      const [u, v] = on(middle);
      // A triangle: two corners of it are one, and its picture is one tone of its middle.
      this.faces.push({ skin, at: [p, q, middle, middle], uv: [u - 0.2, v - 0.2, u + 0.2, v + 0.2] });
    });
  }

  /** A picture lying flat, `z` high: the whole of it where `whole`. */
  top(skin: string, x: number, y: number, w: number, h: number, z: number, whole = false) {
    this.quad(skin, [x, y + h, z], [x + w, y + h, z], [x + w, y, z], [x, y, z], whole ? [0, 0, 1, 1] : undefined);
  }

  /** An upright picture from one place on the ground to another, seen from the side where the first is at the left. */
  wall(skin: string, x0: number, y0: number, x1: number, y1: number, low: number, high: number, whole = false) {
    this.quad(skin, [x0, y0, low], [x1, y1, low], [x1, y1, high], [x0, y0, high], whole ? [0, 0, 1, 1] : undefined);
  }

  /** A ring round a rectangle, at one height; its corners cut by `cut`. */
  ring(x: number, y: number, w: number, h: number, z: number, cut = 0): Point[] {
    const c = Math.min(cut, w / 2, h / 2);
    return c ? [[x, y + h - c, z], [x + c, y + h, z], [x + w - c, y + h, z], [x + w, y + h - c, z], [x + w, y + c, z], [x + w - c, y, z], [x + c, y, z], [x, y + c, z]] : [[x, y + h, z], [x + w, y + h, z], [x + w, y, z], [x, y, z]];
  }

  /**
   * A block with its edges off, over a box of the piece: its sides stand `bevel` out from the box, so that the box is
   * not seen, and slope in to its top. `top`: another picture for the top.
   */
  block(skin: string, x: number, y: number, w: number, h: number, z0: number, z1: number, bevel = 0.03, top = skin) {
    const b = Math.max(0.008, Math.min(bevel, (z1 - z0) / 2));
    const out = this.ring(x - b, y - b, w + b * 2, h + b * 2, z1 - b);
    if (z1 - b > z0 + 0.001) this.loft(skin, [this.ring(x - b, y - b, w + b * 2, h + b * 2, z0), out]);
    this.loft(skin, [out, this.ring(x, y, w, h, z1 + 0.006)]);
    this.top(top, x, y, w, h, z1 + 0.006);
  }

  /** A round bar from a to b, `r` wide at a and `s` at b, `n` sided. `ends`: what closes it; null for nothing. */
  tube(skin: string, a: Point, b: Point, r: number, s = r, n = 8, ends: string | null = skin) {
    const way = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const;
    const long = Math.hypot(...way) || 1;
    const [dx, dy, dz] = [way[0] / long, way[1] / long, way[2] / long];
    // Two lines at right angles to it and to each other.
    const flat = Math.hypot(dx, dy);
    const u: Point = flat < 0.001 ? [1, 0, 0] : [-dy / flat, dx / flat, 0];
    const v: Point = [dy * u[2] - dz * u[1], dz * u[0] - dx * u[2], dx * u[1] - dy * u[0]];
    const ringAt = (k: number): Point[] => {
      const [mid, wide] = [mix(a, b, k), r + (s - r) * k];
      return Array.from({ length: n }, (_, i) => {
        const t = -(i / n) * Math.PI * 2;
        const [cos, sin] = [Math.cos(t) * wide, Math.sin(t) * wide];
        return [mid[0] + u[0] * cos + v[0] * sin, mid[1] + u[1] * cos + v[1] * sin, mid[2] + u[2] * cos + v[2] * sin];
      });
    };
    const parts = Math.max(1, Math.ceil(long - 0.01));
    this.loft(skin, Array.from({ length: parts + 1 }, (_, i) => ringAt(i / parts)));
    if (ends !== null) { if (r > 0.02) this.lid(ends, ringAt(0).reverse()); if (s > 0.02) this.lid(ends, ringAt(1)); }
  }

  /** Upright round things: from each height to the next so wide. */
  turned(skin: string, x: number, y: number, profile: readonly (readonly [z: number, r: number])[], n = 8, lid: string | null = skin, ry = 1) {
    const rings = profile.map(([z, r]): Point[] => Array.from({ length: n }, (_, i) => { const t = -((i + 0.5) / n) * Math.PI * 2; return [x + Math.cos(t) * r, y + Math.sin(t) * r * ry, z]; }));
    this.loft(skin, rings);
    const [last, r] = [rings.at(-1)!, profile.at(-1)![1]];
    if (lid !== null && r > 0.01) this.lid(lid, last);
  }

  /** A round lump: `rx` across, `ry` down the map, `rz` high. `from`: how far below its middle it goes, -1 all the way. */
  lump(skin: string, x: number, y: number, z: number, rx: number, ry: number, rz: number, n = 8, rows = 3, from = -0.6) {
    const low = Math.asin(from);
    const rings = Array.from({ length: rows + 1 }, (_, j): Point[] => {
      const lat = low + ((Math.PI / 2 - low) * j) / rows;
      const k = j === rows ? 0.02 : Math.cos(lat);
      return Array.from({ length: n }, (_, i) => { const t = -((i + 0.5) / n) * Math.PI * 2; return [x + Math.cos(t) * rx * k, y + Math.sin(t) * ry * k, z + Math.sin(lat) * rz]; });
    });
    this.loft(skin, rings);
  }

  /**
   * A wheel that stands, its axle across the map (`axis` 'x') or down it: two faces with what is between the spokes seen
   * through, a tread round them and a hub.
   */
  wheel(x: number, y: number, z: number, r: number, axis: 'x' | 'y', thick: number, face: string, tread: string, hub: string, n = 12) {
    const at = (along: number, out: number, up: number): Point => (axis === 'x' ? [x + out, y + along, z + up] : [x + along, y + out, z + up]);
    for (const s of [-1, 1]) this.quad(face, at(-r * s, (thick / 2) * s, -r), at(r * s, (thick / 2) * s, -r), at(r * s, (thick / 2) * s, r), at(-r * s, (thick / 2) * s, r), [0, 0, 1, 1]);
    const rings = [-1, 1].map((s) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return at(Math.cos(t) * r * 0.99, (thick / 2) * s, Math.sin(t) * r * 0.99); }));
    this.loft(tread, rings);
    this.tube(hub, at(0, -thick, 0), at(0, thick, 0), r * 0.17, r * 0.17, 6);
  }
}
