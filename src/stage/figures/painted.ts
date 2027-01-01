/** What is done to a photo of a figure and not to its body: dots of it read and written, a shadow, a light. Some bodies are always so (`PAINTED`). */
/** Dots of a photo, read and written as one block. `k`: a photo with all its light has twice the dots of a plain one. */
export function dotsOf(from: HTMLCanvasElement) {
  const { width, height } = from;
  const canvas = Object.assign(document.createElement('canvas'), { width, height });
  const pen = canvas.getContext('2d', { willReadFrequently: true })!;
  pen.drawImage(from, 0, 0);
  const photo = pen.getImageData(0, 0, width, height);
  const { data } = photo;
  const solid = new Uint8Array(width * height);
  for (let i = 0; i < solid.length; i++) solid[i] = data[i * 4 + 3]! > 90 ? 1 : 0;
  const there = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height && solid[y * width + x] === 1;
  return { width, height, canvas, pen, photo, data, solid, there, k: Math.max(1, Math.round(width / 224)) };
}

const [BLACK, RIM, WHITE, EYE] = [[7, 7, 11], [104, 108, 118], [236, 240, 246], [232, 238, 240]] as const;
/** The same chance for the same place of the edge, in lumps of some dots. */
const gap = (x: number, y: number) => Math.sin(x * 0.11 + Math.sin(y * 0.07) * 2.4) + Math.sin(y * 0.16 - x * 0.05 + 1.3) > 0.55;

/**
 * As if it were a hole in the picture: black, no scales and no folds, and a thin grey rim. Only its eyes are left, two pale lights in
 * the dark. `broken`: the rim is white and wide, and has gaps.
 */
export function shadowed(from: HTMLCanvasElement, broken = false): HTMLCanvasElement {
  const { width, height, canvas, pen, photo, data, solid, there, k } = dotsOf(from);
  const wide = broken ? k * 2 : k;
  const ways = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]] as const;
  const lights: [x: number, y: number][] = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const n = y * width + x;
    const i = n * 4;
    if (!solid[n]) { data[i + 3] = 0; continue; }
    const [r, g, b] = [data[i]!, data[i + 1]!, data[i + 2]!];
    // Loud and warm: an eye of a beast. Horn and teeth are paler, or not as loud.
    if (r > 195 && g > 90 && r - b > 105) lights.push([x, y]);
    const rim = ways.some(([a, c]) => !there(Math.round(x + a * wide), Math.round(y + c * wide))) && !(broken && gap(x / k, y / k));
    // A little of what it was, so that a wing before the body is still a wing.
    const was = ((r * 0.3 + g * 0.59 + b * 0.11) / 255) * 22;
    for (let q = 0; q < 3; q++) data[i + q] = rim ? (broken ? WHITE : RIM)[q]! : BLACK[q]! + was;
    data[i + 3] = 255;
  }
  // Larger than they were, with a little light round them: they have to be seen from far.
  const [core, far] = [0.8 * k, 4.6 * k];
  const lit = new Map<number, number>();
  for (const [ex, ey] of lights) for (let y = Math.ceil(ey - far); y <= ey + far; y++) for (let x = Math.ceil(ex - far); x <= ex + far; x++) {
    const off = Math.hypot(x - ex, y - ey);
    if (off > far || !there(x, y)) continue;
    const by = off <= core ? 1 : 0.42 * (1 - (off - core) / (far - core)) ** 2;
    if (by > (lit.get(y * width + x) ?? 0)) lit.set(y * width + x, by);
  }
  for (const [n, by] of lit) for (let q = 0; q < 3; q++) data[n * 4 + q] = Math.round(data[n * 4 + q]! * (1 - by) + EYE[q]! * by);
  pen.putImageData(photo, 0, 0);
  return canvas;
}

/** Its shadows are light too, and one sees a little through it. The smaller `by`, the lighter. */
function shining(from: HTMLCanvasElement, by: number): HTMLCanvasElement {
  const { canvas, pen, photo, data } = dotsOf(from);
  for (let i = 0; i < data.length; i += 4) { if (!data[i + 3]) continue; for (let n = 0; n < 3; n++) data[i + n] = Math.round(255 * (0.16 + 0.84 * (data[i + n]! / 255) ** by)); data[i + 3] = Math.min(data[i + 3]!, 228); }
  pen.putImageData(photo, 0, 0);
  return canvas;
}

/** By the name of the body. */
export const PAINTED: Readonly<Record<string, ((from: HTMLCanvasElement) => HTMLCanvasElement) | undefined>> = {
  'night-dragon': (c) => shadowed(c), 'hiding-night-dragon': (c) => shadowed(c), 'torn-night-dragon': (c) => shadowed(c, true),
  'many-faces': (c) => shining(c, 0.62), 'crown-of-faces': (c) => shining(c, 0.95),
};
