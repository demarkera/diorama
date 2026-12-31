/** A sprite as if it were of ash: grey, solid and dull, with the grain of what is only heaped up, and an edge that crumbles. */
import type { Figure } from './figures/index.js';
import { inOther, type Sprite } from './sprites.js';

const [LOW, HIGH] = [[34, 32, 35], [206, 200, 190]] as const;
/** The same chance for the same dot, whatever is drawn. */
const any = (x: number, y: number, n: number) => { let h = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ Math.imul(n + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Soft chance: lumps `wide` dots across. */
const lumps = (x: number, y: number, wide: number, n: number) => {
  const [fx, fy] = [x / wide, y / wide];
  const [ix, iy] = [Math.floor(fx), Math.floor(fy)];
  const [u, v] = [fx - ix, fy - iy];
  const row = (j: number) => any(ix, iy + j, n) * (1 - u) + any(ix + 1, iy + j, n) * u;
  return row(0) * (1 - v) + row(1) * v;
};

function ashen(from: HTMLCanvasElement): HTMLCanvasElement {
  const { width, height } = from;
  const c = Object.assign(document.createElement('canvas'), { width, height });
  const pen = c.getContext('2d', { willReadFrequently: true })!;
  pen.drawImage(from, 0, 0);
  const photo = pen.getImageData(0, 0, width, height);
  const { data } = photo;
  // A photo with all its light has twice the dots of a plain one: the grains are as large in both.
  const k = Math.max(1, width / 224);
  const solid = new Uint8Array(width * height);
  for (let i = 0; i < solid.length; i++) solid[i] = data[i * 4 + 3]! > 90 ? 1 : 0;
  const there = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && solid[y * width + x] === 1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4;
    const [gx, gy] = [Math.floor(x / k), Math.floor(y / k)];
    if (!solid[y * width + x]) { data[i + 3] = 0; continue; }
    // How near its edge is, looked for in four ways.
    const bite = (0.4 + lumps(gx, gy, 5, 1) * 2.6) * k;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !there(Math.round(x + a! * bite), Math.round(y + b! * bite)));
    if (edge && lumps(gx, gy, 3, 2) + any(gx, gy, 3) * 0.5 > 0.72) { data[i + 3] = 0; continue; }
    // Between dark and pale more is told apart: without colors the shape has only that.
    const by = ((data[i]! * 0.3 + data[i + 1]! * 0.59 + data[i + 2]! * 0.11) / 255) ** 0.72;
    const grain = (any(gx, gy, 4) - 0.5) * 0.13 + (lumps(gx, gy, 9, 5) - 0.5) * 0.16;
    const lit = Math.max(0, Math.min(1, 0.06 + by * 0.96 + grain - (edge ? 0.14 : 0)));
    for (let n = 0; n < 3; n++) data[i + n] = Math.round(LOW[n]! + (HIGH[n]! - LOW[n]!) * lit);
    data[i + 3] = 255;
  }
  pen.putImageData(photo, 0, 0);
  return c;
}

export function ofAsh(drawn: Sprite): Sprite {
  const known = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
  const ash = <T extends HTMLCanvasElement | null>(from: T): T => {
    if (!from) return from;
    const made = known.get(from) ?? ashen(from);
    known.set(from, made);
    return made as T;
  };
  const all = <K extends string>(of: Partial<Record<K, HTMLCanvasElement>>) => Object.fromEntries(Object.entries(of).map(([name, c]) => [name, ash(c as HTMLCanvasElement)]));
  const { sides, posed } = drawn;
  return inOther({
    ...drawn, face: ash(drawn.face), frames: all(drawn.frames) as Sprite['frames'], magic: all(drawn.magic), ...(sides && { sides: sides.map(ash) }), ...(posed && { posed: (frame, side) => ash(posed(frame, side)) }),
  }, (of: Figure) => ({ ...of, photo: (does, side) => ash(of.photo(does, side)), face: () => ash(of.face()), portrait: () => ash(of.portrait()) }));
}
