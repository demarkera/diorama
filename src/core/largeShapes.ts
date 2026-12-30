/**
 * What a larger piece has that is round or thick, for the 3D view: flat faces with four corners, which large.ts turns
 * with the piece. Each face is at most a square long, since a part of a piece may be under the fog. The pictures they are
 * made of are drawn in stage/largeSkins.ts, all of a piece's on one canvas, so that it is one call to draw them.
 *
 * A skin is named by what it is and its color, as `plank #875f36`.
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
        // A `round` or `gloss` picture goes once round a ring, so that its light stays where it is.
        this.quad(skin, low[k]!, low[n]!, high[n]!, high[k]!, /^(round|gloss) /.test(skin) ? [k / low.length, 0, (k + 1) / low.length, 1] : undefined);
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
    // The boards and the grain of a slender part run along it.
    const long = Math.max(w, h);
    if (top.startsWith('grain ') && w > h * 2.5) top = top.replace('grain', 'grainFlat');
    else if (top.startsWith('plank ') && h > w * 2.5) top = top.replace('plank', 'plankUp');
    else if (top.startsWith('plankUp ') && w > h * 2.5) top = top.replace('plankUp', 'plank');
    if (skin.startsWith('grain ') && long > (z1 - z0) * 1.5) skin = skin.replace('grain', 'grainFlat');
    if (z1 - b > z0 + 0.001) this.loft(skin, [this.ring(x - b, y - b, w + b * 2, h + b * 2, z0), out]);
    this.loft(skin, [out, this.ring(x, y, w, h, z1 + 0.006)]);
    this.top(top, x, y, w, h, z1 + 0.006);
  }

  /** Painted and metal things that are round take a picture that has its light on one side of them. */
  private gloss(skin: string, n: number) {
    return n >= 6 ? skin.replace(/^(paint|panel|metal|iron) /, 'gloss ') : skin;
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
    this.loft(this.gloss(skin, n), Array.from({ length: parts + 1 }, (_, i) => ringAt(i / parts)));
    if (ends !== null) { if (r > 0.02) this.lid(ends, ringAt(0).reverse()); if (s > 0.02) this.lid(ends, ringAt(1)); }
  }

  /** Upright round things: from each height to the next so wide. */
  turned(skin: string, x: number, y: number, profile: readonly (readonly [z: number, r: number])[], n = 8, lid: string | null = skin, ry = 1) {
    const rings = profile.map(([z, r]): Point[] => Array.from({ length: n }, (_, i) => { const t = -((i + 0.5) / n) * Math.PI * 2; return [x + Math.cos(t) * r, y + Math.sin(t) * r * ry, z]; }));
    this.loft(this.gloss(skin, n), rings);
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
    this.loft(this.gloss(skin, n), rings);
  }

  /**
   * A wheel that stands, its axle across the map (`axis` 'x') or down it: two faces with what is between the spokes seen
   * through, a tread round them and a hub.
   */
  wheel(x: number, y: number, z: number, r: number, axis: 'x' | 'y', thick: number, face: string, tread: string, hub: string, n = 12) {
    const at = (along: number, out: number, up: number): Point => (axis === 'x' ? [x + out, y + along, z + up] : [x + along, y + out, z + up]);
    // Narrower than the room it takes: a tyre is a thin iron band.
    const half = thick * 0.34;
    for (const s of [-1, 1]) this.quad(face, at(-r * s, half * s, -r), at(r * s, half * s, -r), at(r * s, half * s, r), at(-r * s, half * s, r), [0, 0, 1, 1]);
    const rings = [-1, 1].map((s) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return at(Math.cos(t) * r * 0.99, half * s, Math.sin(t) * r * 0.99); }));
    this.loft(tread, rings);
    this.tube(hub, at(0, -thick, 0), at(0, thick, 0), r * 0.17, r * 0.17, 6);
  }
}

// The colors are those of the pictures of the pieces: by them a part is painted (stage/dye.ts).
export const WOOD = ['#3b2716', '#54381f', '#6d4a29', '#875f36', '#a27646'] as const;
export const GREYS = ['#45433f', '#5d5a55', '#76726b', '#918c83', '#aca69b', '#c6c0b4'] as const;
export const PLANK = `plank ${WOOD[3]}`;
export const PLANK_UP = `plankUp ${WOOD[2]}`;
export const BEAM = `grain ${WOOD[2]}`;
export const DARKWOOD = `grain ${WOOD[1]}`;
export const END = `end ${WOOD[4]}`;
export const TYRE = 'iron #2b2e35';
export const WHEEL = `spokes ${WOOD[3]} #30343c`;

/** Stones or boards of so long laid in a row up to `end`, the first of them cut short by `off`. */
export function laid(end: number, long: number, off: number): [number, number][] {
  const all: [number, number][] = [];
  for (let at = -off; at < end - 0.05; at += long) all.push([Math.max(0, at), Math.min(end, at + long)]);
  return all;
}

/** A cloth full of wind or a curtain in folds, with its picture once over all of it: from `at(0, 0)` below on one side to `at(1, 1)` above on the other. */
export function cloth(s: Shape, skin: string, at: (along: number, up: number) => Point, along = 6, up = 4) {
  for (let j = 0; j < up; j++) for (let i = 0; i < along; i++) {
    const [u0, v0, u1, v1] = [i / along, j / up, (i + 1) / along, (j + 1) / up];
    s.quad(skin, at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1), [u0, v0, u1, v1]);
  }
}

/**
 * The hull of a boat round the line `rim` of its side, seen from above: a belly that stands out, a strake of another
 * color under its rail, and the rail. `high`: how high its side is at a place along it.
 */
export function hull(s: Shape, rim: readonly (readonly [number, number])[], high: (y: number) => number, wood: string, strake: string, rail: string) {
  const [cx, cy] = [rim.reduce((a, p) => a + p[0], 0) / rim.length, rim.reduce((a, p) => a + p[1], 0) / rim.length];
  const at = (out: number, up: (y: number) => number): Point[] => rim.map(([x, y]) => {
    const d = Math.hypot(x - cx, (y - cy) * 0.4) || 1;
    return [x + ((x - cx) / d) * out, y + (((y - cy) * 0.4) / d) * out, up(y)];
  });
  const rings = [at(0, () => 0), at(0.09, (y) => high(y) * 0.3), at(0.11, (y) => high(y) * 0.66)];
  s.loft(wood, rings);
  s.loft(strake, [rings[2]!, at(0.06, high)]);
  const top = at(0.04, high);
  top.forEach((p, i) => s.tube(rail, p, top[(i + 1) % top.length]!, 0.05, 0.05, 6, null));
  // What is seen of it from inside.
  s.loft(wood, [at(-0.02, high), at(-0.02, (y) => Math.max(0, high(y) - 0.2))]);
}
