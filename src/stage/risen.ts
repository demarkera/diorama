/**
 * What shows that somebody is in a second stage, whoever it is: 8 % higher, and a ring of teeth on the ground, long and short ones, so that it is
 * known without its color. `seams`: the lines between the parts of an armor glow, as if there were a light in it.
 */
import type { Sprite } from './sprites.js';
import { rgbOf } from './people.js';
import { dotsOf } from './figures/painted.js';
import { repainted } from './repaint.js';

/** So many dots of a plain photo are under the middle of the square. */
const UNDER = 14;
const DARK = '#0c0c12';

function ringed(from: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const { width, height, canvas, pen, there, k } = dotsOf(from);
  const [cx, cy] = [width / 2, height - UNDER * k];
  // As wide as what stands on the ground.
  let foot = 0;
  for (let y = Math.round(cy - 20 * k); y < height; y++) for (let x = 0; x < width; x++) if (there(x, y)) foot = Math.max(foot, Math.abs(x - cx));
  const out = Math.min(62 * k, Math.max(33 * k, foot + 7 * k));
  const up = Math.min(12 * k, out * 0.27);
  // What of a photo is under the ground is not seen: the ring lies behind that line, and its teeth stand up.
  const middle = cy - up + k;
  const on = (a: number, high = 0): [number, number] => [cx + Math.cos(a) * out, middle + Math.sin(a) * up - high];
  const teeth = 12;
  const half = (front: boolean) => {
    pen.globalCompositeOperation = front ? 'source-over' : 'destination-over';
    const [a, b] = front ? [0, Math.PI] : [Math.PI, Math.PI * 2];
    const line = (wide: number, c: string) => { pen.beginPath(); pen.ellipse(cx, middle, out, up, 0, a, b); pen.lineWidth = wide * k; pen.strokeStyle = c; pen.stroke(); };
    const tooth = (c: string, more: number) => {
      pen.fillStyle = c;
      for (let n = 0; n < teeth; n++) {
        const t = a + ((n + 0.5) / teeth) * Math.PI;
        const w = (0.27 + more * 0.12) * (Math.PI / teeth);
        const high = ((n % 2 ? 6 : 11) + more * 1.6) * k;
        pen.beginPath(); pen.moveTo(...on(t - w)); pen.lineTo(...on(t, high)); pen.lineTo(...on(t + w)); pen.closePath(); pen.fill();
      }
    };
    // Behind the body the last is the lowest.
    const paint = [() => { line(4, DARK); tooth(DARK, 1); }, () => { line(2, color); tooth(color, 0); }];
    for (const p of front ? paint : paint.reverse()) p();
  };
  half(false); half(true);
  pen.globalCompositeOperation = 'source-over';
  return canvas;
}
export const risen = (drawn: Sprite, color: string): Sprite => { const s = repainted(drawn, (c, lying) => (lying ? c : ringed(c, color)), (c) => c); return { ...s, tall: s.tall * 1.08 }; };

function lined(from: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const { width, height, canvas, pen, photo, data, solid, k } = dotsOf(from);
  const bright = new Float32Array(width * height);
  for (let n = 0; n < bright.length; n++) bright[n] = data[n * 4]! * 0.3 + data[n * 4 + 1]! * 0.59 + data[n * 4 + 2]! * 0.11;
  // A line is much darker than what is on both sides of it: across, up or aslant.
  const far = Math.round(1.8 * k);
  const seam = new Float32Array(width * height);
  for (let y = far; y < height - far; y++) for (let x = far; x < width - far; x++) {
    const n = y * width + x;
    if (!solid[n]) continue;
    for (const step of [1, width, width + 1, width - 1]) {
      const [p, q] = [n - step * far, n + step * far];
      if (!solid[p] || !solid[q]) continue;
      const least = Math.min(bright[p]!, bright[q]!);
      if (least > 26 && bright[n]! < least * 0.58) { seam[n] = 1; break; }
    }
  }
  const gold = rgbOf(color);
  for (let y = far; y < height - far; y++) for (let x = far; x < width - far; x++) {
    const n = y * width + x;
    if (!solid[n]) continue;
    let by = seam[n]!;
    if (!by) { let near = 0; for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) near += seam[n + a + b * width]!; by = Math.min(0.4, near * (0.13 / k)); }
    if (by) for (let c = 0; c < 3; c++) data[n * 4 + c] = Math.round(data[n * 4 + c]! * (1 - by) + gold[c]! * by);
  }
  pen.putImageData(photo, 0, 0);
  return canvas;
}
export const seamsOf = (drawn: Sprite, color: string): Sprite => repainted(drawn, (c) => lined(c, color));
