/** Beasts, spirits and a dragon, each drawn on its own: turned to the right, and lying in a pose of their own when they fall. */
import type { Creature } from './bestiary.js';
import type { Rgb } from './looks.js';
import { canvasOf, DARK, finish, penOf, shade, tools, W, type Ctx } from './people.js';
import type { Shown } from './sprites.js';

type Tools = ReturnType<typeof tools>;
const FLOOR = 102;
const by = <T,>(frame: Shown, of: Partial<Record<Shown, T>> & { idle: T }): T => of[frame] ?? of.idle;
const teeth = ({ shape }: Tools, y: number, down: boolean, ...xs: number[]) => { for (const x of xs) shape([248, 243, 226], x, y, x + 3, y, x + 1.5, y + (down ? 5 : -5)); };
const line = (ctx: Ctx, col: Rgb, width: number, ...p: number[]) => {
  ctx.strokeStyle = `rgb(${col.map(Math.round).join()})`;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i]!, p[i + 1]!);
  ctx.stroke();
};
/** An eye: shut when it hurts, crossed out on the floor. */
const eye = (t: Tools, frame: Shown, x: number, y: number, col: Rgb, size = 4) => {
  if (frame === 'hurt') t.box(x - 1, y + 1, size + 2, 1.5, DARK);
  else if (frame === 'down') { for (const k of [0, 1, 2, 3]) { t.box(x + k, y + k, 1.4, 1.4, DARK); t.box(x + 3 - k, y + k, 1.4, 1.4, DARK); } }
  else { t.box(x, y, size, size, col); t.box(x + size - 2, y, 2, size, DARK); }
};

/** Made on a canvas with its own pen, hard pixels last. */
const drawn = (paint: (t: Tools, ctx: Ctx, frame: Shown) => void) => (frame: Shown): HTMLCanvasElement => {
  const c = canvasOf();
  const ctx = penOf(c);
  paint(tools(ctx), ctx, frame);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return finish(c);
};

interface FourLegs {
  fur: Rgb;
  /** Rump to shoulders, and how high the back is. */
  long: number; back: number;
  rump: number; chest: number;
  legs: number; paw: Rgb | null;
  /** From the shoulders to the middle of the head. */
  neck: [number, number];
  thick: number;
  /** Middle of the head at (0, 0). */
  head(t: Tools, frame: Shown, open: boolean): void;
  tail(ctx: Ctx, t: Tools, x: number, y: number, sway: number): void;
  coat?(t: Tools, x: number, y: number): void;
}

const onFours = (b: FourLegs) => drawn((t, ctx, frame) => {
  const { shape, blob } = t;
  const { fur } = b;
  const [lit, dim, dark] = [shade(fur, 1.18), shade(fur, 0.74), shade(fur, 0.52)];
  const down = frame === 'down';
  const open = frame === 'windup' || frame === 'strike' || frame === 'cast';
  const x0 = W / 2 - b.long / 2 - 8 + by(frame, { idle: 0, windup: 5, strike: 5, hurt: -3, down: -8 });
  const x1 = x0 + b.long;
  const y0 = down ? FLOOR - b.rump * 0.8 : FLOOR - b.back + b.rump;
  const y1 = down ? FLOOR - b.chest * 0.75 : FLOOR - b.back + b.chest - 2;
  if (!down) {
    ctx.translate(x0, FLOOR);
    ctx.rotate(by(frame, { idle: 0, step1: 0.015, step2: -0.015, windup: -0.3, strike: -0.06, cast: -0.08, hurt: 0.05 }));
    ctx.translate(-x0, -FLOOR);
  }
  const step = by(frame, { idle: 0, step1: 8, step2: -8, strike: 9 });
  const leg = (x: number, y: number, reach: number, col: Rgb, hind: boolean) => {
    const w = b.legs;
    if (down) {
      // Out to the side, on the floor.
      const to = hind ? -1 : 1;
      shape(col, x - w, FLOOR - w * 2.4, x + w, FLOOR - w * 2.4, x + to * (18 + w) + reach, FLOOR - w * 1.5, x + to * (24 + w) + reach, FLOOR, x + to * 10 + reach, FLOOR, x - to * w, FLOOR - 1);
      return;
    }
    const foot = x + reach + (hind ? -2 : 1);
    const mid = (y + FLOOR) / 2 + 2;
    const knee = x + reach * 0.35 + (hind ? -5 : 2);
    blob(col, x, y - 1, w * 1.9, w * 1.9);
    shape(col, x - w * 1.6, y - 1, x + w * 1.6, y - 1, knee + w * 0.85, mid, knee - w * 0.95, mid);
    shape(shade(col, 0.9), knee - w * 0.95, mid - 1, knee + w * 0.85, mid - 1, foot + w * 0.7, FLOOR - 3, foot - w * 0.7, FLOOR - 3);
    shape(shade(col, 0.8), foot - w * 0.8, FLOOR - 5, foot + w * 0.7, FLOOR - 5, foot + w * 0.8 + 5, FLOOR - 1, foot + w * 0.8 + 5, FLOOR, foot - w * 0.9, FLOOR);
    if (b.paw) for (const k of [0, 3, 6]) shape(b.paw, foot + w * 0.8 + k - 2, FLOOR - 3, foot + w * 0.8 + k + 2, FLOOR, foot + w * 0.8 + k - 2, FLOOR);
  };
  const up = frame === 'windup' ? 12 : frame === 'strike' ? 14 : 0;
  b.tail(ctx, t, x0 - b.rump * 0.8, y0 - b.rump * 0.3, down ? 12 : step / 2 + (frame === 'strike' ? -4 : 0));
  leg(x0 + 5, y0 + b.rump * 0.4, down ? 8 : step, dark, true);
  leg(x1 + 3, y1 + b.chest * 0.4, down ? -2 : -step + up, dark, false);
  // Rump, belly, chest, then the neck up to the head.
  blob(dim, x0, y0, b.rump, b.rump);
  shape(fur, x0, y0 - b.rump, x1, y1 - b.chest, x1 + 2, y1 + b.chest * 0.85, x0, y0 + b.rump * 0.8);
  shape(dim, x0, y0 + b.rump * 0.35, x1, y1 + b.chest * 0.4, x1, y1 + b.chest * 0.85, x0, y0 + b.rump * 0.8);
  blob(fur, x0 + 2, y0 - 1, b.rump, b.rump * 0.95);
  blob(fur, x1, y1, b.chest, b.chest);
  shape(lit, x0 - b.rump * 0.4, y0 - b.rump * 0.8, x0 + 4, y0 - b.rump, x1 + 2, y1 - b.chest, x1 - 4, y1 - b.chest + 5, x0 + 4, y0 - b.rump + 4);
  const [hx, hy] = down ? [x1 + b.chest + b.thick, FLOOR - b.thick * 0.95] : [x1 + b.neck[0] + by(frame, { idle: 0, strike: 5, cast: -5, hurt: -4 }), y1 + b.neck[1] + by(frame, { idle: 0, windup: 7, strike: 5, cast: -7, hurt: 6 })];
  const [dx, dy] = [hx - x1, hy - y1];
  const l = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [(-dy / l) * b.thick, (dx / l) * b.thick];
  shape(fur, x1 - nx * 1.4, y1 - ny * 1.3, hx - nx * 0.8, hy - ny * 0.8, hx + nx * 0.8, hy + ny * 0.8, x1 + nx * 1.2, y1 + ny * 1.2);
  if (!down) b.coat?.(t, (x0 + x1) / 2, (y0 + y1) / 2 - (b.rump + b.chest) / 2);
  leg(x0 + 1, y0 + b.rump * 0.35, down ? 0 : -step, fur, true);
  leg(x1 - 3, y1 + b.chest * 0.35, down ? 4 : step + up * 1.3, fur, false);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(by(frame, { idle: 0, windup: 0.12, strike: 0.12, cast: -0.45, hurt: 0.3, down: 0.12 }));
  b.head(t, frame, open);
  ctx.restore();
});

/** A tuft for every few pixels of the back. */
const bristles = (col: Rgb, n: number, long: number, high: number) => ({ shape }: Tools, x: number, y: number) => {
  for (let k = 0; k < n; k++) { const px = x - long / 2 + (k * long) / (n - 1); shape(k % 2 ? col : shade(col, 0.75), px - 4, y + 5, px + 5, y + 5, px - 4, y - high * (0.7 + 0.3 * Math.sin(k * 1.7))); }
};

const RAT: Rgb = [126, 106, 90];
const WOLF: Rgb = [126, 130, 142];
const BOAR: Rgb = [112, 78, 56];
const BEAR: Rgb = [104, 74, 52];

const rat = onFours({
  fur: RAT, long: 40, back: 45, rump: 21, chest: 16, legs: 4.6, paw: [226, 170, 160], neck: [19, -3], thick: 10,
  head(t, frame, open) {
    const { shape, blob } = t;
    blob(shade(RAT, 0.6), 0, -12, 8, 8);
    shape(RAT, -12, -9, 6, -11, 27, 1, 26, 6, 6, 10, -11, 9); blob(RAT, -3, 0, 12, 11); shape(shade(RAT, 1.25), 0, -10, 8, -9, 26, 0, 12, -2);
    if (open) { shape([104, 24, 32], 8, 5, 25, 4, 18, 14, 8, 12); shape(shade(RAT, 0.8), 4, 11, 19, 13, 9, 16); teeth(t, 4, true, 19, 22); teeth(t, 13, false, 15); } else teeth(t, 5, true, 20, 22);
    blob([232, 150, 146], 27, 2, 3, 3); blob(RAT, -5, -13, 9, 9); blob([222, 152, 144], -4, -12, 5.5, 6);
    eye(t, frame, 6, -5, [220, 40, 40], 4);
    for (const k of [0, 4]) t.box(12, 2 + k, 9, 1, [220, 214, 204]);
  },
  tail(ctx, _t, x, y, sway) { ctx.strokeStyle = 'rgb(214,146,138)'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 6, y + 8); ctx.bezierCurveTo(x - 16, y + 24, x - 18, y - 16 + sway, x - 27, y + 4 - sway); ctx.stroke(); },
});

const wolf = onFours({
  fur: WOLF, long: 47, back: 66, rump: 14, chest: 18, legs: 5, paw: [226, 220, 206], neck: [20, -18], thick: 10,
  head(t, frame, open) {
    const { shape, blob, box } = t;
    shape(shade(WOLF, 0.55), -2, -9, 0, -24, 8, -10);
    blob(WOLF, 0, 0, 12, 11); shape(shade(WOLF, 1.3), -8, 4, 5, 2, 7, 11, -4, 14);
    if (open) {
      shape(WOLF, 4, -8, 27, -5, 28, 0, 6, 3); shape([112, 24, 34], 6, 2, 26, 0, 20, 11, 7, 9); shape(shade(WOLF, 1.2), 4, 8, 21, 10, 19, 14, 4, 13);
      teeth(t, 0, true, 23, 18, 13); teeth(t, 10, false, 17, 12);
    } else { shape(WOLF, 4, -8, 27, -3, 28, 4, 20, 8, 4, 8); shape(shade(WOLF, 1.3), 8, 3, 26, 3, 19, 8, 6, 8); box(10, 3, 16, 1, DARK); teeth(t, 3, true, 21); }
    blob(DARK, 27, -2, 3, 2.6);
    shape(WOLF, -9, -6, -8, -25, 3, -9); shape([92, 74, 80], -6, -10, -6, -19, 0, -10);
    shape(shade(WOLF, 0.5), 2, -8, 13, -4, 12, -2, 2, -5); eye(t, frame, 6, -5, [255, 204, 70], 4);
  },
  tail(_ctx, { shape }, x, y, sway) { shape(shade(WOLF, 0.8), x + 8, y - 6, x - 10, y - 4 + sway, x - 26, y + 12 + sway, x - 32, y + 26 + sway, x - 16, y + 23 + sway, x - 3, y + 12, x + 8, y + 8); shape([228, 228, 230], x - 25, y + 18 + sway, x - 32, y + 26 + sway, x - 19, y + 24 + sway); },
  coat: (t, x, y) => {
    bristles(shade(WOLF, 0.7), 11, 62, 5)(t, x + 4, y + 1);
    // The thick fur of neck and chest.
    for (let k = 0; k < 5; k++) t.shape(shade(WOLF, k % 2 ? 1.22 : 1.1), x + 26 + k * 5, y + 4 - k * 2, x + 38 + k * 4, y + 6 - k * 2, x + 31 + k * 3, y + 34 - k * 3);
  },
});

const boar = onFours({
  fur: BOAR, long: 42, back: 58, rump: 18, chest: 23, legs: 5.2, paw: null, neck: [25, 4], thick: 15,
  head(t, frame, open) {
    const { shape, blob, box } = t;
    shape(shade(BOAR, 0.5), -2, -11, 4, -24, 10, -10);
    blob(BOAR, -2, 0, 15, 14); shape(BOAR, 2, -12, 24, -1, 24, 11, 4, 14); shape(shade(BOAR, 1.25), 2, -12, 24, -1, 14, -1, 3, -6);
    blob([206, 142, 126], 25, 5, 5, 7); box(24, 1, 2, 3, DARK); box(24, 7, 2, 3, DARK);
    if (open) { shape([104, 24, 30], 8, 10, 22, 10, 16, 18, 8, 17); shape(shade(BOAR, 0.8), 4, 15, 18, 17, 6, 20); } else box(8, 11, 14, 1.5, DARK);
    for (const [k, c] of [[-5, [206, 196, 166]], [0, [248, 243, 226]]] as [number, Rgb][]) shape(c, 12 + k, 13, 18 + k, 12, 24 + k, 2, 26 + k, -8, 19 + k, 0);
    shape(BOAR, -10, -8, -9, -24, 1, -10); shape([170, 112, 100], -7, -11, -7, -19, -1, -11);
    shape(shade(BOAR, 0.45), 2, -8, 12, -4, 11, -1, 2, -4); eye(t, frame, 5, -4, [255, 130, 60], 4);
  },
  tail(ctx, _t, x, y, sway) { line(ctx, shade(BOAR, 0.7), 3.5, x + 6, y, x - 5, y - 4 + sway, x - 9, y + 4 + sway, x - 14, y - 1 + sway); },
  coat: (t, x, y) => bristles([64, 44, 36], 12, 66, 11)(t, x + 10, y + 1),
});

const bear = onFours({
  fur: BEAR, long: 46, back: 73, rump: 23, chest: 27, legs: 8, paw: [236, 226, 204], neck: [30, -6], thick: 17,
  head(t, frame, open) {
    const { shape, blob, box } = t;
    const muzzle = shade(BEAR, 1.45);
    blob(shade(BEAR, 0.6), 5, -13, 6, 6);
    blob(BEAR, 0, 0, 17, 15); blob(shade(BEAR, 1.2), 3, -9, 10, 5);
    if (open) { shape(muzzle, 7, -5, 24, -3, 27, 3, 8, 4); shape([112, 24, 32], 8, 3, 25, 2, 21, 13, 9, 13); shape(shade(muzzle, 0.8), 7, 11, 21, 12, 18, 17, 7, 16); teeth(t, 2, true, 11, 16, 22); teeth(t, 13, false, 12, 18); }
    else { shape(muzzle, 7, -5, 23, -3, 27, 3, 22, 10, 7, 10); box(11, 5, 13, 1.5, DARK); }
    blob(DARK, 25, -1, 4, 3); blob(BEAR, -9, -14, 7, 7); blob(shade(BEAR, 0.5), -8, -13, 4, 4);
    shape(shade(BEAR, 0.5), 2, -9, 13, -6, 13, -3, 3, -6); eye(t, frame, 6, -5, open ? [255, 170, 60] : [236, 214, 170], 4);
  },
  tail(_ctx, { blob }, x, y) { blob(shade(BEAR, 0.7), x + 1, y, 6, 6); },
  coat: (t, x, y) => bristles(shade(BEAR, 1.1), 12, 74, 5)(t, x + 4, y + 2),
});

const bat = drawn((t, ctx, frame) => {
  const { shape, blob, box } = t;
  const fur: Rgb = [98, 78, 104];
  const web: Rgb = [70, 46, 66];
  const down = frame === 'down';
  const cx = W / 2 + by(frame, { idle: 0, windup: -6, strike: 9, hurt: -5 });
  const cy = down ? 90 : by(frame, { idle: 52, step1: 48, step2: 55, windup: 44, strike: 62, cast: 50, hurt: 54 });
  /** 1 raised, -1 beaten down. */
  const up = by(frame, { idle: 0.45, step1: 1, step2: -0.75, windup: 1, strike: -0.4, cast: 0.8, hurt: -0.9, down: -0.18 });
  for (const d of [-1, 1]) {
    const at = (x: number, y: number): [number, number] => [cx + d * x, cy + y];
    const [sh, wrist, tip] = [at(6, -5), at(30, -8 - up * 26), at(66, 4 - up * 24)];
    const col = d < 0 ? shade(web, 0.8) : web;
    shape(col, ...sh, ...wrist, ...tip, ...at(57, 18 - up * 10), ...at(50, 11 - up * 13), ...at(42, 24 - up * 6), ...at(34, 14 - up * 8), ...at(25, 25 - up * 2), ...at(18, 13), ...at(8, 14));
    line(ctx, d < 0 ? shade(fur, 0.8) : fur, 3.4, ...sh, ...wrist, ...tip);
    line(ctx, shade(fur, 0.85), 2, ...wrist, ...at(42, 24 - up * 6)); line(ctx, shade(fur, 0.85), 2, ...wrist, ...at(25, 25 - up * 2)); shape([232, 222, 200], wrist[0] - 2, wrist[1], wrist[0] + 2, wrist[1], wrist[0], wrist[1] - 7);
  }
  blob(fur, cx, cy + 4, 11, 14); blob(shade(fur, 1.3), cx + 2, cy + 7, 6, 8);
  if (!down) for (const k of [-5, 4]) { line(ctx, shade(fur, 0.6), 2.5, cx + k, cy + 16, cx + k + 1, cy + 22); shape([232, 222, 200], cx + k - 2, cy + 21, cx + k + 4, cy + 21, cx + k + 3, cy + 26); }
  const [hx, hy] = [cx + 3, cy - 12];
  shape(fur, hx - 11, hy - 3, hx - 13, hy - 24, hx - 1, hy - 9); shape(fur, hx + 2, hy - 9, hx + 12, hy - 24, hx + 12, hy - 3); shape([196, 128, 132], hx - 9, hy - 7, hx - 10, hy - 18, hx - 3, hy - 9); shape([196, 128, 132], hx + 5, hy - 9, hx + 10, hy - 18, hx + 10, hy - 7);
  blob(fur, hx, hy, 12, 10.5); blob(shade(fur, 1.35), hx + 3, hy + 3, 6, 5); blob(DARK, hx + 4, hy + 1, 2.4, 1.8);
  eye(t, frame, hx - 5, hy - 5, [255, 80, 60], 4); eye(t, frame, hx + 6, hy - 5, [255, 80, 60], 4);
  const open = frame === 'strike' || frame === 'windup' || frame === 'cast';
  box(hx - 3, hy + 5, 13, open ? 6 : 2, [96, 20, 30]); teeth(t, hy + 5, true, hx - 2, hx + 6);
});

const spider = drawn((t, ctx, frame) => {
  const { shape, blob, box } = t;
  const hide: Rgb = [84, 62, 70];
  const mark: Rgb = [206, 62, 50];
  const down = frame === 'down';
  const lean = by(frame, { idle: 0, windup: -9, strike: 13, hurt: -7 });
  const cx = W / 2 - 2 + lean;
  const cy = by(frame, { idle: 68, step1: 67, step2: 69, windup: 62, strike: 70, cast: 62, hurt: 76, down: 90 });
  const step = by(frame, { idle: 0, step1: 5, step2: -5 });
  const leg = (from: number, knee: [number, number], foot: [number, number], col: Rgb) => { line(ctx, col, 5, cx + from, cy, ...knee); line(ctx, shade(col, 0.85), 3.4, ...knee, ...foot); blob(shade(mark, 0.9), knee[0], knee[1], 2.6, 2.6); };
  const rear = frame === 'windup' || frame === 'cast' ? 1 : 0;
  const legs = (col: Rgb, far: number) => {
    if (down) { for (const [k, x] of [-34, -14, 10, 30].entries()) leg(x / 4 + 4, [cx + x + far, cy - 26 + (k % 2) * 4], [cx + x * 0.45 + far + 3, cy - 16], col); return; }
    for (const [k, [kx, ky, fx]] of ([[-34, -30, -58], [-16, -36, -30], [22, -36, 34], [38, -28, 60]] as const).entries()) {
      const s = (k % 2 ? step : -step) * (far ? -1 : 1);
      if (k === 3 && (rear || frame === 'strike')) leg(10, [cx + 34 + far, cy - (rear ? 38 : 22)], rear ? [cx + 54 + far, cy - 50 + far] : [cx + 60 + far, cy - 2 + far], col);
      else leg(k < 2 ? 0 : 9, [cx + kx + far + s * 0.5 - lean * 0.4, cy + ky + Math.abs(far) * 0.6], [cx + fx + far + s - lean, FLOOR - Math.abs(far) * 0.7], col);
    }
  };
  legs(shade(hide, 0.62), 7);
  blob(hide, cx - 24, cy - (down ? -1 : 9), 25, down ? 12 : 20); blob(shade(hide, 1.25), cx - 22, cy - (down ? 4 : 19), 15, down ? 4 : 7);
  shape(mark, cx - 32, cy - (down ? 6 : 20), cx - 18, cy - (down ? 6 : 20), cx - 25, cy - (down ? 0 : 10)); shape(mark, cx - 25, cy - (down ? 1 : 11), cx - 18, cy + (down ? 5 : 0), cx - 32, cy + (down ? 5 : 0));
  blob(hide, cx + 8, cy, 15, down ? 10 : 12); blob(shade(hide, 1.2), cx + 10, cy - 7, 9, 3.5);
  legs(hide, 0);
  const [hx, hy] = [cx + 21, cy + 1];
  blob(shade(hide, 1.1), hx, hy, 10, 9);
  const open = frame === 'strike' || rear;
  for (const k of [2, 8]) { shape([54, 36, 42], hx + k - 3, hy + 5, hx + k + 3, hy + 5, hx + k + (open ? 6 : 2), hy + 12, hx + k, hy + 11); shape([240, 232, 206], hx + k + (open ? 2 : -1), hy + 11, hx + k + (open ? 7 : 3), hy + 11, hx + k + (open ? 8 : 1), hy + 19); }
  if (frame === 'hurt' || down) { for (const k of [-3, 3, 7]) box(hx + k, hy - 3, 4, 1.4, DARK); } else for (const [x, y, s] of [[-3, -5, 4], [3, -4, 5], [-1, 1, 3], [5, 2, 3], [0, -9, 2.5], [5, -8, 2.5]] as const) { box(hx + x, hy + y, s, s, [255, 90, 60]); box(hx + x + s - 1.5, hy + y, 1.5, 1.5, [255, 230, 200]); }
});

const snake = drawn((t, ctx, frame) => {
  const { shape, blob, box } = t;
  const skin: Rgb = [92, 140, 74];
  const belly: Rgb = [222, 208, 140];
  const down = frame === 'down';
  const cx = W / 2 - 14;
  const sway = by(frame, { idle: 0, step1: 5, step2: -5 });
  const tube = (width: number, col: Rgb, draw: () => void) => { for (const [w, c] of [[width, col], [width * 0.45, shade(col, 1.18)]] as [number, Rgb][]) { ctx.strokeStyle = `rgb(${c.map(Math.round).join()})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); draw(); ctx.stroke(); } };
  if (down) {
    tube(13, skin, () => { ctx.moveTo(cx - 48, 97); ctx.bezierCurveTo(cx - 30, 76, cx - 12, 108, cx + 8, 90); ctx.bezierCurveTo(cx + 24, 76, cx + 34, 100, cx + 54, 95); });
    for (let k = 0; k < 9; k++) blob(shade(skin, 0.5), cx - 36 + k * 10, 90 + Math.sin(k * 1.2) * 4, 3, 2.4);
  } else {
    // Two coils, the tail out behind, the neck up in an S.
    tube(9, shade(skin, 0.82), () => { ctx.moveTo(cx - 52 + sway, 97 - Math.abs(sway) * 0.4); ctx.quadraticCurveTo(cx - 34, 86 - sway, cx - 18, 96); });
    for (const [y, rx, k] of [[93, 34, 0.8], [81, 27, 1]] as const) { blob(shade(skin, k * 0.7), cx + 2, y + 2, rx, 9); blob(shade(skin, k), cx + 2, y - 1, rx, 8); for (let n = 0; n < 6; n++) blob(shade(skin, 0.5), cx - rx + 10 + n * (rx / 3), y - 2, 3.4, 2.4); }
  }
  const [hx, hy] = down ? [cx + 68, 93] : by<[number, number]>(frame, { idle: [cx + 30, 34], step1: [cx + 34, 36], step2: [cx + 27, 33], windup: [cx + 8, 26], strike: [cx + 74, 58], cast: [cx + 24, 24], hurt: [cx + 12, 46] });
  if (!down) {
    const neck = () => { ctx.moveTo(cx + 2, 76); ctx.bezierCurveTo(cx - 30, 56, hx - 34, hy + 8, hx - 4, hy + 2); };
    tube(17, skin, neck); ctx.strokeStyle = `rgb(${belly.join()})`; ctx.lineWidth = 5; ctx.save(); ctx.translate(4, 5); ctx.beginPath(); neck(); ctx.stroke(); ctx.restore();
    // The hood of a cobra.
    blob(shade(skin, 0.86), hx - 9, hy + 10, 12, 16, 0.4); blob(belly, hx - 5, hy + 12, 6, 12, 0.4); for (const k of [0, 5, 10]) box(hx - 9, hy + 6 + k, 9, 1.4, shade(belly, 0.7));
  }
  const open = frame === 'strike' || frame === 'windup' || frame === 'cast';
  shape(skin, hx - 12, hy - 6, hx + 2, hy - 11, hx + 20, hy - 4, hx + 21, hy + 1, hx - 8, hy + 5); shape(shade(skin, 1.25), hx - 8, hy - 7, hx + 2, hy - 11, hx + 19, hy - 4, hx + 4, hy - 5);
  if (open) { shape([126, 30, 42], hx - 4, hy + 2, hx + 20, hy, hx + 12, hy + 14, hx - 2, hy + 11); shape(belly, hx - 8, hy + 5, hx + 13, hy + 13, hx + 9, hy + 17, hx - 7, hy + 11); teeth(t, hy, true, hx + 14, hx + 10); }
  else { shape(belly, hx - 8, hy + 4, hx + 20, hy + 1, hx + 14, hy + 6, hx - 4, hy + 8); if (!down) { box(hx + 20, hy + 1, 8, 1.6, [214, 50, 60]); box(hx + 27, hy - 1, 4, 1.6, [214, 50, 60]); box(hx + 27, hy + 3, 4, 1.6, [214, 50, 60]); } }
  eye(t, frame, hx + 5, hy - 6, [255, 214, 60], 4);
});

/** Cloth that hangs in the air and ends in rags: a ghost's or a wraith's. */
const spirit = (robe: Rgb, dark: boolean) => drawn((t, ctx, frame) => {
  const { shape, blob, box } = t;
  const [lit, dim] = [shade(robe, 1.3), shade(robe, 0.68)];
  if (frame === 'down') {
    // What is left of it: the empty cloth.
    const cx = W / 2;
    shape(dim, cx - 48, FLOOR, cx - 36, 90, cx - 14, 84, cx + 6, 88, cx + 26, 82, cx + 44, 92, cx + 52, FLOOR); shape(robe, cx - 38, FLOOR, cx - 24, 92, cx - 4, 90, cx + 14, 93, cx + 30, 88, cx + 40, FLOOR);
    blob(dark ? [20, 16, 26] : shade(robe, 0.45), cx + 26, 93, 9, 6); for (const k of [20, 28]) box(cx + k, 92, 4, 1.4, dark ? [150, 40, 44] : DARK);
    return;
  }
  const lean = by(frame, { idle: 0, step1: 5, step2: 5, windup: -8, strike: 15, cast: -2, hurt: -11 });
  const cx = W / 2 - 4;
  const wave = by(frame, { idle: 0, step1: 5, step2: -4, strike: -8, hurt: 6, windup: 3 });
  const [sx, sy] = [cx + lean, 42];
  const arm = (x: number, y: number, tx: number, ty: number, col: Rgb) => {
    shape(col, x - 5, y - 4, x + 5, y - 3, tx + 5, ty - 4, tx + 4, ty + 15, tx - 2, ty + 7, tx - 6, ty + 13, tx - 7, ty);
    const bone: Rgb = dark ? [210, 206, 190] : shade(robe, 1.45);
    blob(bone, tx + 4, ty, 4, 4); for (const k of [-4, 0, 4]) line(ctx, bone, 2.2, tx + 6, ty + k * 0.6, tx + 15, ty + k * 1.3 + 1);
  };
  const [far, near] = by<[number[], number[]]>(frame, { idle: [[24, 16], [10, 24]], step1: [[27, 14], [13, 22]], step2: [[24, 19], [8, 26]], windup: [[18, -20], [-22, -20]], strike: [[40, 4], [36, 14]], cast: [[24, -20], [-18, -18]], hurt: [[24, 6], [-18, 16]] });
  arm(sx + 8, sy + 6, sx + far[0]!, sy + far[1]!, dim);
  // Body: shoulders to rags.
  const rag = (k: number, y: number) => cx - 24 + k * 9 + wave * ((y - 60) / 40) - lean * 0.4;
  shape(robe, sx - 14, sy + 2, sx - 4, sy - 4, sx + 9, sy - 4, sx + 15, sy + 3, cx + 14, 70, rag(5, 90), 88, rag(4.5, 92), 99, rag(4, 84), 86, rag(3.2, 96), 101, rag(2.6, 86), 88, rag(1.8, 96), 100, rag(1.2, 84), 86, rag(0.2, 94), 97, rag(0.6, 80), 80, cx - 12, 66);
  shape(dim, sx - 14, sy + 2, sx - 7, sy, cx - 5, 68, rag(1.8, 96), 100, rag(1.2, 84), 86, rag(0.2, 94), 97, rag(0.6, 80), 80, cx - 12, 66);
  shape(dim, sx + 2, sy + 8, sx + 5, sy + 8, rag(3.4, 90), 92, rag(2.9, 86), 86);
  if (dark) { box(sx - 11, 62, 24, 4, [78, 66, 58]); for (const k of [0, 5, 10]) blob([150, 146, 150], sx + 6 + k * 0.4, 67 + k, 2.4, 2.4); }
  // Head: a hood with nothing in it but eyes, or a face that wails.
  const [hx, hy] = [sx + 2 + lean * 0.35, 26];
  if (dark) {
    shape(robe, hx - 15, hy + 18, hx - 18, hy - 2, hx - 10, hy - 18, hx + 3, hy - 23, hx + 14, hy - 14, hx + 17, hy + 1, hx + 9, hy + 18); shape(lit, hx - 2, hy - 21, hx + 4, hy - 22, hx + 14, hy - 14, hx + 9, hy - 14);
    shape([16, 12, 20], hx - 5, hy + 12, hx - 7, hy - 2, hx, hy - 13, hx + 10, hy - 12, hx + 14, hy, hx + 7, hy + 13);
    if (frame === 'hurt') { box(hx - 2, hy, 5, 1.5, [255, 70, 60]); box(hx + 7, hy, 4, 1.5, [255, 70, 60]); } else { shape([255, 70, 60], hx - 3, hy - 4, hx + 4, hy - 1, hx + 3, hy + 2, hx - 2, hy + 1); shape([255, 70, 60], hx + 13, hy - 4, hx + 7, hy - 1, hx + 8, hy + 2, hx + 12, hy + 1); }
  } else {
    const hair = shade(robe, 0.86);
    shape(hair, hx - 8, hy - 14, hx - 22 + wave, hy - 4, hx - 26 + wave, hy + 16, hx - 16 + wave, hy + 9, hx - 13, hy + 22, hx - 5, hy + 10);
    blob(robe, hx, hy - 2, 13, 14); shape(robe, hx - 9, hy + 2, hx + 12, hy + 2, hx + 7, hy + 15, hx, hy + 16); shape(lit, hx + 5, hy - 14, hx + 12, hy - 7, hx + 12, hy + 2, hx + 9, hy - 6);
    shape(hair, hx - 13, hy + 2, hx - 13, hy - 12, hx - 3, hy - 18, hx + 8, hy - 15, hx + 12, hy - 8, hx + 2, hy - 11, hx - 7, hy - 6);
    if (frame === 'hurt') { box(hx - 1, hy - 1, 5, 1.6, DARK); box(hx + 7, hy - 1, 4, 1.6, DARK); } else { blob([28, 40, 58], hx + 1.5, hy - 1, 3.4, 4); blob([28, 40, 58], hx + 9, hy - 1, 2.8, 4); box(hx + 1, hy - 1, 2, 2, [230, 255, 255]); box(hx + 8.5, hy - 1, 2, 2, [230, 255, 255]); }
    blob([28, 40, 58], hx + 5, hy + 9, 2.8, frame === 'idle' ? 2.6 : 5);
  }
  arm(sx - 8, sy + 7, sx + near[0]!, sy + near[1]!, shade(robe, 1.08));
});

const harpy = drawn((t, ctx, frame) => {
  const { shape, blob, box } = t;
  const skin: Rgb = [218, 170, 136];
  const wing: Rgb = [134, 92, 66];
  const down = frame === 'down';
  if (down) { ctx.translate(W / 2 + 2, FLOOR - 13); ctx.rotate(-Math.PI / 2 + 0.06); ctx.translate(-W / 2, -58); }
  const lean = by(frame, { idle: 0, step1: 3, step2: 3, windup: -5, strike: 5, hurt: -4 });
  const cx = W / 2 + lean;
  const up = by(frame, { idle: 0.4, step1: 1, step2: -0.6, windup: 1, strike: 0.75, cast: 0.9, hurt: -0.7, down: 0 });
  const feathers = (d: number, col: Rgb) => {
    const [sx, sy] = [cx + d * 7, 40];
    const span = down ? 0.55 : 1;
    const elbow: [number, number] = [sx + d * 20 * span, sy - 4 - up * 17];
    const tip: [number, number] = [sx + d * 45 * span, sy + 2 - up * 28];
    for (let k = 0; k < 9; k++) {
      const q = k / 8;
      const [ax, ay] = q < 0.4 ? [sx + (elbow[0] - sx) * (q / 0.4), sy + (elbow[1] - sy) * (q / 0.4)] : [elbow[0] + (tip[0] - elbow[0]) * ((q - 0.4) / 0.6), elbow[1] + (tip[1] - elbow[1]) * ((q - 0.4) / 0.6)];
      const long = 23 + Math.sin(q * 2.6) * 11;
      shape(k % 2 ? col : shade(col, 0.78), ax - 5, ay - 2, ax + 5, ay - 2, ax + d * (5 + q * 9) + 3, ay + long, ax + d * (5 + q * 9) - 3, ay + long + 2);
    }
    for (let k = 0; k < 7; k++) { const q = k / 6; const [ax, ay] = q < 0.4 ? [sx + (elbow[0] - sx) * (q / 0.4), sy + (elbow[1] - sy) * (q / 0.4)] : [elbow[0] + (tip[0] - elbow[0]) * ((q - 0.4) / 0.6), elbow[1] + (tip[1] - elbow[1]) * ((q - 0.4) / 0.6)]; blob(shade(col, 1.25), ax, ay + 3, 5.5, 6.5); }
  };
  feathers(-1, shade(wing, 0.8));
  feathers(1, wing);
  // Bird's legs, talons first when it strikes.
  const out = frame === 'strike' ? 1 : 0;
  for (const [k, c] of [[-5, shade(wing, 0.72)], [5, wing]] as [number, Rgb][]) {
    const foot: [number, number] = out ? [cx + 30 + k * 1.2, 82 + k] : [cx + k * 1.5 + by(frame, { idle: 0, step1: -6, step2: -8, hurt: 5 }), 95];
    shape(c, cx + k - 7, 66, cx + k + 7, 66, (cx + k + foot[0]) / 2 + 4, 83, (cx + k + foot[0]) / 2 - 4, 84);
    line(ctx, [214, 168, 70], 3.4, (cx + k + foot[0]) / 2, 82, ...foot); for (const n of [-5, 0, 5]) line(ctx, [60, 48, 44], 2.4, ...foot, foot[0] + (out ? 9 : n + 2), foot[1] + (out ? n : 5));
  }
  shape(shade(wing, 0.7), cx - 6, 66, cx - 22, 88, cx - 12, 86, cx - 8, 92, cx + 1, 72);
  // Body.
  shape(skin, cx - 9, 40, cx + 9, 40, cx + 7, 58, cx + 9, 70, cx - 9, 70, cx - 6, 57); shape(shade(skin, 0.76), cx - 9, 40, cx - 4, 40, cx - 2, 70, cx - 9, 70, cx - 6, 57);
  // Down of feathers for a dress.
  for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) blob((r + k) % 2 ? shade(wing, 1.3) : shade(wing, 1.05), cx - 8 + k * 4.2, 45 + r * 7, 3.8, 5);
  const [hx, hy] = [cx + 3 + lean * 0.2, 25];
  const hair: Rgb = [54, 44, 66];
  shape(hair, hx - 6, hy - 14, hx - 20, hy - 6, hx - 25, hy + 12, hx - 17, hy + 8, hx - 15, hy + 20, hx - 6, hy + 10);
  blob(skin, hx, hy - 1, 11, 12); shape(skin, hx - 7, hy + 2, hx + 10, hy + 2, hx + 6, hy + 13, hx, hy + 13);
  shape(hair, hx - 12, hy + 5, hx - 14, hy - 9, hx - 6, hy - 18, hx - 9, hy - 25, hx + 1, hy - 18, hx + 4, hy - 23, hx + 8, hy - 14, hx + 12, hy - 6, hx + 3, hy - 9, hx - 5, hy - 4);
  shape(shade(hair, 0.7), hx, hy - 6, hx + 5, hy - 4, hx, hy - 4); shape(shade(hair, 0.7), hx + 11, hy - 6, hx + 7, hy - 4, hx + 11, hy - 4);
  eye(t, frame, hx, hy - 3, [255, 210, 70], 4); eye(t, frame, hx + 7, hy - 3, [255, 210, 70], 4);
  const sings = frame === 'cast' || frame === 'strike' || frame === 'windup';
  if (sings) { blob([112, 24, 36], hx + 5, hy + 7, 4, 4.5); teeth(t, hy + 4, true, hx + 2, hx + 6); } else box(hx + 2, hy + 6, 7, 2, [150, 50, 56]);
});

const dragon = drawn((t, ctx, frame) => {
  const { shape, blob, box } = t;
  const hide: Rgb = [178, 52, 42];
  const belly: Rgb = [226, 176, 96];
  const [lit, dim, dark] = [shade(hide, 1.2), shade(hide, 0.7), shade(hide, 0.46)];
  const horn: Rgb = [232, 220, 190];
  const down = frame === 'down';
  const step = by(frame, { idle: 0, step1: 6, step2: -6 });
  const x = W / 2 - 13 + by(frame, { idle: 0, windup: 2, strike: 4, hurt: -2, down: -4 });
  const y = down ? 86 : by(frame, { idle: 66, step1: 65, step2: 67, windup: 62, strike: 68, hurt: 69 });
  const up = by(frame, { idle: 0.55, step1: 0.75, step2: 0.35, windup: 1, strike: 0.7, cast: 0.95, hurt: 0.05, down: -0.55 });
  const wing = (px: number, col: Rgb, web: Rgb) => {
    const s: [number, number] = [px, y - 12];
    const wrist: [number, number] = [px - 16, y - 26 - up * 24];
    const tips: [number, number][] = [[px - 52, y - 14 - up * 30], [px - 50, y + 2 - up * 14], [px - 34, y + 6 - up * 6]];
    shape(web, ...s, ...wrist, ...tips[0]!, px - 44, y - 6 - up * 22, ...tips[1]!, px - 36, y - 2 - up * 10, ...tips[2]!, px - 16, y);
    line(ctx, col, 4.5, ...s, ...wrist); for (const tip of tips) line(ctx, col, 2.8, ...wrist, ...tip);
    shape(horn, wrist[0] - 3, wrist[1], wrist[0] + 3, wrist[1], wrist[0] + 2, wrist[1] - 8);
  };
  // Tail, with a blade at its end.
  const tail = (w: number, col: Rgb) => { ctx.strokeStyle = `rgb(${col.map(Math.round).join()})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 16, y + 6); ctx.bezierCurveTo(x - 34, y + 26, x - 46, FLOOR - 2, x - 56, down ? 97 : 84 - step); ctx.stroke(); };
  tail(11, dim); tail(6, hide); shape(dark, x - 52, (down ? 97 : 84 - step) + 4, x - 66, (down ? 92 : 74 - step), x - 54, (down ? 97 : 84 - step) - 6);
  wing(x + 14, dark, shade(hide, 0.36));
  const leg = (px: number, reach: number, col: Rgb, hind: boolean) => {
    if (down) { shape(col, px - 7, 90, px + 8, 90, px + 24, 96, px + 26, FLOOR, px - 4, FLOOR); return; }
    const foot = px + reach;
    shape(col, px - 8, y + 2, px + 9, y + 2, px + (hind ? -1 : 6) + reach / 2, 88, px - (hind ? 9 : 4) + reach / 2, 88); shape(shade(col, 0.88), px - (hind ? 9 : 4) + reach / 2, 86, px + (hind ? -1 : 6) + reach / 2, 86, foot + 4, 98, foot - 4, 98);
    shape(col, foot - 5, 95, foot + 5, 95, foot + 11, 100, foot + 11, FLOOR, foot - 6, FLOOR); for (const k of [2, 6, 10]) shape(horn, foot + k - 2, 99, foot + k + 3, FLOOR, foot + k - 2, FLOOR);
  };
  const claw = frame === 'windup' ? 14 : frame === 'strike' ? 18 : 0;
  leg(x - 8, step, dark, true); leg(x + 26, -step + claw, dark, false);
  // Body and belly plates.
  blob(hide, x - 10, y, 18, 17); blob(hide, x + 8, y - 1, 23, 17); blob(hide, x + 24, y - 3, 15, 17);
  blob(belly, x + 10, y + 11, 24, 6); for (let k = 0; k < 7; k++) box(x - 10 + k * 7, y + 7, 1.6, 9, shade(belly, 0.72)); blob(lit, x + 6, y - 13, 22, 4);
  // Neck: a curve up to the head.
  const [hx, hy] = down ? [x + 58, 94] : by<[number, number]>(frame, { idle: [x + 48, 30], step1: [x + 50, 32], step2: [x + 47, 29], windup: [x + 34, 26], strike: [x + 57, 50], cast: [x + 52, 28], hurt: [x + 36, 40] });
  const neck = (w: number, col: Rgb, ox = 0, oy = 0) => { ctx.strokeStyle = `rgb(${col.map(Math.round).join()})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 26 + ox, y - 6 + oy); ctx.bezierCurveTo(x + 46 + ox, y - 12 + oy, hx - 24 + ox, hy + 16 + oy, hx - 4 + ox, hy + 2 + oy); ctx.stroke(); };
  neck(17, hide); neck(6, belly, 4, 5);
  for (let k = 0; k < 6; k++) { const px = x - 22 + k * 9; const py = y - 13 - Math.sin((k + 1) / 2.4) * 5; shape(dark, px - 4, py + 4, px + 5, py + 4, px - 3, py - 6); }
  wing(x + 6, hide, shade(hide, 0.56));
  leg(x - 14, -step, hide, true); leg(x + 20, step + claw * 1.3, shade(hide, 1.05), false);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(by(frame, { idle: 0, windup: -0.2, strike: 0.2, cast: -0.05, hurt: 0.3, down: 0.05 }));
  const open = frame === 'windup' || frame === 'strike' || frame === 'cast';
  shape(shade(horn, 0.75), -2, -9, -20, -17, -27, -13, -8, -4); shape(horn, -5, -7, -22, -10, -30, -4, -10, 1);
  blob(hide, 0, 0, 12, 11); shape(hide, 2, -10, 16, -6, 30, -4, 31, 3, 6, 5); shape(lit, 2, -10, 16, -6, 30, -4, 14, -2);
  if (open) {
    shape([126, 28, 30], 5, 4, 30, 2, 24, 14, 6, 12); shape(dim, 2, 9, 25, 13, 21, 18, 1, 15); teeth(t, 3, true, 27, 22, 17, 12); teeth(t, 14, false, 20, 14);
    if (frame === 'cast') { shape([240, 120, 40], 14, 6, 32, 0, 40, -4, 36, 5, 43, 9, 35, 13, 39, 18, 26, 15); shape([255, 226, 110], 18, 7, 30, 4, 35, 7, 29, 11); }
  } else { shape(dim, 3, 5, 30, 3, 24, 9, 4, 11); teeth(t, 4, true, 25, 19); box(8, 4, 21, 1.4, DARK); }
  blob(DARK, 27, -2, 1.6, 1.4); shape(dark, 3, -8, 15, -4, 14, -2, 4, -5); eye(t, frame, 7, -5, [255, 224, 80], 4); for (const k of [-6, -1]) shape(horn, k - 2, 9, k + 2, 9, k - 4, 16);
  ctx.restore();
});

export const BEASTS: Record<string, Omit<Creature, 'who'>> = {
  rat: { tall: 0.72, lies: true, draw: rat },
  bat: { tall: 0.72, flies: 0.55, lies: true, draw: bat },
  'wolf-head': { tall: 0.85, lies: true, draw: wolf },
  'spider-alt': { tall: 0.85, lies: true, draw: spider },
  boar: { tall: 0.85, lies: true, draw: boar },
  cobra: { tall: 0.85, lies: true, draw: snake },
  'bear-face': { tall: 1.35, lies: true, draw: bear },
  ghost: { tall: 1, flies: 0.2, lies: true, draw: spirit([150, 190, 206], false) },
  'grim-reaper': { tall: 1.15, flies: 0.15, lies: true, draw: spirit([56, 50, 72], true) },
  harpy: { tall: 1.05, flies: 0.5, lies: true, draw: harpy },
  'spiked-dragon-head': { tall: 1.75, lies: true, draw: dragon },
};
