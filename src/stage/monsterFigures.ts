/** Monsters on two legs, each with limbs, a stoop and a head of its own: turned to the right, as everyone (people.ts). */
import type { Look, Rgb } from './looks.js';
import { behindHead, blend, BONE, bowArm, canvasOf, DARK, drawWeapon, elbowOf, farGrip, finish, flatOf, GOLD, isBow, isCrossbow, isShot, penOf, shade, STEEL, stringHand, swingOf, tools, W, type Ctx, type Point, type Weapon } from './people.js';
import type { Frame } from './sprites.js';

type Tools = ReturnType<typeof tools>;
/** Where the painters of a body find it. */
interface At { hip: [number, number]; neck: [number, number]; frame: Frame; accent: Rgb }

export interface Figure {
  skin: Rgb;
  /** In pixels of a frame 104 high; the head comes on top. */
  leg: number; torso: number; arm: number;
  /** Half as wide as: a limb, the shoulders, the waist. */
  limb: number; shoulders: number; waist: number;
  /** How far the shoulders hang forward of the hips. */
  stoop: number;
  headSize: number;
  head(t: Tools, hurt: boolean, ctx: Ctx, frame: Frame): void;
  /** Over the bare body; `behind` before all of it. */
  dress?(t: Tools, at: At): void;
  behind?(t: Tools, at: At, ctx: Ctx): void;
  weapon?: Weapon;
  claws?: true;
  feet?: 'claws' | 'hooves' | 'boots';
  /** Bones, with air between them. */
  bones?: true;
  sleeves?: Rgb;
}

const FLOOR = 102;

export function drawFigure(f: Figure, frame: Frame, accent: Rgb, theirs: Weapon = f.weapon ?? 'none', colors: Pick<Look, 'blade' | 'grip'> = {}): HTMLCanvasElement {
  const weapon = flatOf(theirs);
  const c = canvasOf();
  const ctx = penOf(c);
  const t = tools(ctx);
  const { box, shape, blob } = t;
  const { skin, limb } = f;
  const heavy = weapon === 'greataxe' || weapon === 'club';
  const shoots = isShot(weapon);
  const lean = { idle: 0, step1: 2, step2: 2, windup: heavy || shoots ? 0 : -6, strike: shoots ? -1 : 10, cast: -2, hurt: -9 }[frame];
  const bob = frame === 'step1' || frame === 'step2' ? 1 : frame === 'strike' && !shoots ? -3 : 0;
  const cx = W / 2 - 4 - f.stoop / 2;
  const hip: [number, number] = [cx + lean * 0.3, FLOOR - f.leg - bob];
  const neck: [number, number] = [cx + lean + f.stoop, hip[1] - f.torso + (frame === 'strike' && !shoots ? 4 : 0)];
  const at: At = { hip, neck, frame, accent };

  /** A limb of two parts through three points. */
  const limbOf = (a: [number, number], b: [number, number], e: [number, number], col: Rgb, thick: number) => {
    const part = (p: [number, number], q: [number, number], from: number, to: number, k: Rgb) => {
      const long = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const [nx, ny] = [-(q[1] - p[1]) / long, (q[0] - p[0]) / long];
      shape(k, p[0] + nx * from, p[1] + ny * from, q[0] + nx * to, q[1] + ny * to, q[0] - nx * to, q[1] - ny * to, p[0] - nx * from, p[1] - ny * from);
    };
    if (f.bones) {
      part(a, b, 1.8, 1.8, col); part(b, e, 1.8, 1.6, shade(col, 0.92));
      for (const [x, y] of [a, b, e]) blob(col, x, y, 3, 3);
      return;
    }
    blob(col, a[0], a[1], thick * 1.15, thick * 1.15);
    part(a, b, thick * 1.1, thick * 0.85, col);
    blob(col, b[0], b[1], thick * 0.88, thick * 0.88);
    part(b, e, thick * 0.92, thick * 0.66, shade(col, 0.94));
  };

  f.behind?.(t, at, ctx);

  // Legs, the far one darker.
  const wide = 0.5 + f.leg / 60;
  const stance = ({ idle: [-8, 9], step1: [-15, 13], step2: [10, -8], windup: [-11, 10], strike: shoots ? [-11, 10] : [-17, 18], cast: [-8, 9], hurt: [-12, 6] } as Record<Frame, [number, number]>)[frame].map((v) => v * wide);
  const leg = (from: number, foot: number, lift: number, col: Rgb) => {
    const end: [number, number] = [cx + foot, FLOOR - 4 - lift];
    const top: [number, number] = [hip[0] + from, hip[1]];
    const bend = f.feet === 'hooves' ? 1 : 5;
    limbOf(top, [(top[0] + end[0]) / 2 + bend, (top[1] + end[1]) / 2], end, col, limb * 1.12);
    const y = FLOOR - lift;
    if (f.feet === 'hooves') shape([58, 44, 40], end[0] - limb * 0.8, y - 7, end[0] + limb * 0.8, y - 7, end[0] + limb * 1.3, y, end[0] - limb, y);
    else if (f.feet === 'boots') { shape([62, 43, 32], end[0] - 5, y - 9, end[0] + 5, y - 9, end[0] + 10, y - 3, end[0] + 10, y, end[0] - 6, y); box(end[0] - 5, y - 10, 10, 3, [92, 66, 46]); }
    else {
      const long = f.bones ? 9 : limb * 2;
      shape(shade(col, 0.9), end[0] - limb * 0.9, y - (f.bones ? 3 : 6), end[0] + limb * 0.8, y - (f.bones ? 3 : 6), end[0] + long, y - 2, end[0] + long, y, end[0] - limb * 0.9, y);
      if (f.feet === 'claws') for (const k of [0, 4, 8]) shape([236, 228, 206], end[0] + long - 6 + k - 2, y - 3, end[0] + long - 6 + k + 3, y, end[0] + long - 6 + k - 2, y);
    }
  };
  const away = shade(f.sleeves && f.feet === 'boots' ? f.sleeves : skin, 0.66);
  leg(-f.waist * 0.45, stance[0]!, frame === 'step2' ? 4 : 0, away);
  leg(f.waist * 0.45, stance[1]!, frame === 'step1' ? 4 : 0, f.sleeves && f.feet === 'boots' ? f.sleeves : skin);

  /** Upper arm and forearm, 0 hangs down, below 0 is forward. */
  const reach = (from: Point, upper: number, fore: number): { elbow: Point; hand: Point } => {
    const elbow: Point = [from[0] - Math.sin(upper) * f.arm, from[1] + Math.cos(upper) * f.arm];
    return { elbow, hand: [elbow[0] - Math.sin(fore) * f.arm, elbow[1] + Math.cos(fore) * f.arm] };
  };
  const arm = (from: Point, { elbow, hand }: { elbow: Point; hand: Point }, col: Rgb) => {
    const fore = Math.atan2(elbow[0] - hand[0], hand[1] - elbow[1]);
    if (f.sleeves) { limbOf(from, elbow, hand, blend(f.sleeves, col, 0.12), limb * 1.1); } else limbOf(from, elbow, hand, col, limb);
    blob(f.bones ? BONE : col, hand[0], hand[1], f.bones ? 3 : limb * 1.05, f.bones ? 3 : limb * 1.05);
    if (f.claws) for (const k of [-0.7, 0, 0.7]) {
      const [dx, dy] = [-Math.sin(fore + k), Math.cos(fore + k)];
      shape([240, 232, 210], hand[0] + dx * limb * 0.6 - dy * 2, hand[1] + dy * limb * 0.6 + dx * 2, hand[0] + dx * (limb + 8), hand[1] + dy * (limb + 8), hand[0] + dx * limb * 0.6 + dy * 2, hand[1] + dy * limb * 0.6 - dx * 2);
    }
  };
  const free = weapon === 'none';
  // What the near hand holds; a bow is in the far one, and a long weapon in both.
  const from: Point = [neck[0] - f.shoulders * 0.75, neck[1] + 7];
  const far: Point = [neck[0] + f.shoulders * 0.7, neck[1] + 6];
  const { arm: front, turn } = swingOf(weapon, frame);
  const held = reach(from, front + 0.15, front - 0.2);
  const grip = farGrip(weapon, frame, held.hand, turn, far, f.arm * 2);
  const bow = isBow(weapon) ? reach(far, bowArm(frame) + 0.15, bowArm(frame) - 0.05) : null;
  const string = bow && stringHand(frame, bow.hand, neck[0] + 3);
  const [bu, bf] = { idle: free ? [-0.25, -0.75] : [0.05, -0.4], step1: [0.55, 0.1], step2: [-0.6, -1], windup: free ? [-1.8, -2.4] : [-0.8, -1.2], strike: free ? [-1.55, -1.3] : [0.6, 0.2], cast: [-1.8, -2.3], hurt: [-0.7, -1.7] }[frame] as [number, number];
  const behind = bow ? !string : behindHead(weapon, frame);
  if (behind) drawWeapon(ctx, weapon, ...(bow ?? held).hand, turn, undefined, colors);
  arm(far, bow ?? (grip ? elbowOf(far, grip, f.arm) : reach(far, bu, bf)), shade(skin, 0.64));

  // Body.
  if (f.bones) {
    for (let k = 0; k <= 6; k++) { const q = k / 6; box(neck[0] + (hip[0] - neck[0]) * q - 2, neck[1] + (hip[1] - neck[1]) * q - 1, 4, 4, k % 2 ? shade(skin, 0.8) : skin); }
    ctx.strokeStyle = `rgb(${skin.join()})`; ctx.lineWidth = 2.6;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(neck[0] + 1 + (hip[0] - neck[0]) * k * 0.13, neck[1] + 6 + k * 5, f.shoulders - k * 1.2, 3, 0, 0, 7); ctx.stroke(); }
    blob(skin, hip[0], hip[1], f.waist, 4); box(neck[0] - f.shoulders, neck[1] + 1, f.shoulders * 2, 3, skin);
  } else {
    const [s, w] = [f.shoulders, f.waist];
    blob(skin, neck[0] - s * 0.5, neck[1] + 6, s * 0.62, 7); blob(skin, neck[0] + s * 0.5, neck[1] + 6, s * 0.55, 7);
    shape(skin, neck[0] - s, neck[1] + 5, neck[0] - s * 0.4, neck[1] - 1, neck[0] + s * 0.5, neck[1] - 1, neck[0] + s, neck[1] + 6, hip[0] + w, hip[1] - f.torso * 0.25, hip[0] + w * 0.9, hip[1] + 4, hip[0] - w * 0.9, hip[1] + 4, hip[0] - w, hip[1] - f.torso * 0.25);
    shape(shade(skin, 0.74), neck[0] - s, neck[1] + 5, neck[0] - s * 0.45, neck[1] + 1, hip[0] - w * 0.4, hip[1] + 4, hip[0] - w * 0.9, hip[1] + 4, hip[0] - w, hip[1] - f.torso * 0.25);
  }
  f.dress?.(t, at);

  ctx.save();
  ctx.translate(neck[0] + 1 + f.stoop * 0.25, neck[1] + 3);
  ctx.scale(f.headSize, f.headSize);
  ctx.rotate({ idle: 0, step1: 0.03, step2: -0.03, windup: -0.12, strike: 0.12, cast: -0.2, hurt: -0.3 }[frame]);
  f.head(t, frame === 'hurt', ctx, frame);
  ctx.restore();

  if (free) {
    const [u, l] = { idle: [0.1, -0.5], step1: [-0.6, -1.1], step2: [0.5, 0], windup: [2, 2.7], strike: [-1.35, -1.6], cast: [-2, -2.6], hurt: [0.9, 0.4] }[frame] as [number, number];
    arm(from, reach(from, u, l), shade(skin, 1.06));
  } else if (bow && string) {
    const [bx, by] = bow.hand;
    drawWeapon(ctx, weapon, bx, by, turn, frame === 'windup' ? [string[0] - bx, string[1] - by] : undefined, colors);
    blob(shade(skin, 0.64), bx, by, limb, limb);
    arm(from, { elbow: [string[0] - f.arm * 1.6, string[1] + 2], hand: string }, shade(skin, 1.06));
  } else {
    if (!behind) drawWeapon(ctx, weapon, ...held.hand, turn, undefined, colors);
    if (isCrossbow(weapon) && grip) blob(shade(skin, 0.8), grip[0], grip[1] + 2, limb * 0.9, limb * 0.8);
    arm(from, held, shade(skin, 1.06));
  }
  return finish(c);
}

const eyes = ({ box }: Tools, hurt: boolean, y: number, col: Rgb, a = 1, b = 9, big = 4) => {
  if (hurt) { box(a, y + 1, big + 1, 1, DARK); box(b, y + 1, big, 1, DARK); return; }
  box(a, y, big + 1, big, col); box(b, y, big, big, col);
  box(a + big - 1, y + 1, 2, big - 1, DARK); box(b + big - 2, y + 1, 2, big - 1, DARK);
};
const teeth = ({ shape }: Tools, y: number, down: boolean, ...xs: number[]) => { for (const x of xs) shape([246, 240, 222], x, y, x + 3, y, x + 1.5, y + (down ? 4 : -4)); };
const LEATHER: Rgb = [108, 74, 46];

/** A cloth about the hips, over a belt. */
const loincloth = (col: Rgb) => ({ box, shape }: Tools, { hip: [x, y] }: At, w: number) => {
  shape(col, x - w, y - 4, x + w, y - 4, x + w * 0.8, y + 12, x + w * 0.35, y + 9, x, y + 15, x - w * 0.4, y + 9, x - w * 0.85, y + 12);
  shape(shade(col, 0.72), x - w, y - 4, x - w * 0.3, y - 4, x - w * 0.4, y + 9, x - w * 0.85, y + 12);
  box(x - w, y - 6, w * 2, 4, [70, 46, 30]);
};

const goblinHead = (skin: Rgb) => (t: Tools, hurt: boolean) => {
  const { box, shape, blob } = t;
  // Ears wider than the shoulders, a long nose, a grin.
  shape(shade(skin, 0.7), 7, -20, 27, -29, 24, -18, 10, -11);
  shape(skin, -8, -20, -31, -31, -27, -18, -8, -9); shape([206, 120, 104], -10, -18, -26, -27, -23, -19, -10, -12);
  blob(skin, 0, -18, 15, 13); shape(skin, -10, -14, 14, -14, 9, -2, 1, 1, -7, -4);
  blob(shade(skin, 1.2), 3, -27, 8, 3);
  shape(shade(skin, 0.5), -2, -23, 6, -20, 6, -18, -2, -20); shape(shade(skin, 0.5), 15, -23, 8, -20, 8, -18, 14, -20);
  eyes(t, hurt, -19, [255, 220, 70], 0, 9);
  shape(shade(skin, 1.12), 6, -17, 11, -17, 21, -10, 19, -7, 8, -9);
  if (hurt) box(1, -6, 9, 4, [80, 20, 26]); else { box(-3, -6, 14, 3, [80, 20, 26]); teeth(t, -6, true, -2, 3, 8); }
};
const orcHead = (skin: Rgb, tusk = 7) => (t: Tools, hurt: boolean) => {
  const { box, shape, blob } = t;
  shape(skin, -8, -18, -20, -22, -14, -12, -7, -10);
  blob(skin, 0, -20, 13, 13); shape(skin, -11, -20, 14, -20, 17, -8, 12, 1, 0, 2, -9, -5);
  shape(shade(skin, 0.7), -11, -18, -5, -18, -3, 1, -9, -5);
  shape(shade(skin, 0.6), -2, -24, 14, -23, 15, -19, -2, -19);
  eyes(t, hurt, -20, [250, 210, 90], 1, 9);
  blob(shade(skin, 0.86), 9, -12, 4, 3); box(7, -12, 2, 2, DARK); box(11, -12, 2, 2, DARK);
  box(1, -6, 13, 3, [70, 20, 24]);
  shape([246, 240, 222], 0, -4, 5, -4, 3, -4 - tusk); shape([246, 240, 222], 11, -4, 16, -4, 15, -4 - tusk);
};

const GOBLIN: Rgb = [112, 156, 62];
const ORC: Rgb = [104, 134, 84];
const OGRE: Rgb = [196, 152, 104];
const TROLL: Rgb = [92, 128, 122];
const BULL: Rgb = [122, 80, 54];
const ROT: Rgb = [138, 156, 112];
const PALE: Rgb = [186, 188, 172];
const HAG: Rgb = [130, 150, 104];

/** By their picture; the number is how high against a man. */
export const FIGURES: Record<string, [tall: number, figure: Figure]> = {
  skeleton: [1, {
    skin: BONE, bones: true, leg: 34, torso: 28, arm: 13, limb: 4, shoulders: 12, waist: 7, stoop: 2, headSize: 0.98, weapon: 'sword',
    head: (t, hurt) => {
      const { box, blob, shape } = t;
      blob(BONE, 0, -20, 13, 12); shape(BONE, -3, -14, 13, -14, 11, -3, 1, -2);
      blob(shade(BONE, 0.7), -9, -17, 4, 7);
      blob(DARK, 3, -19, 4, 4.5); blob(DARK, 11, -19, 3, 4); if (!hurt) { box(3, -20, 2, 2, [120, 220, 255]); box(11, -20, 2, 2, [120, 220, 255]); }
      shape(DARK, 7, -14, 9, -14, 8, -11); for (const x of [1, 4, 7, 10]) box(x, -8, 1, 5, DARK); box(0, -8, 12, 1, shade(BONE, 0.6));
    },
    dress: ({ shape, box }, { hip: [x, y], neck, accent }) => { shape(shade(accent, 0.6), x - 9, y - 2, x + 9, y - 2, x + 6, y + 13, x + 2, y + 8, x - 3, y + 15, x - 8, y + 9); box(x - 9, y - 4, 18, 4, LEATHER); shape([116, 104, 96], neck[0] - 16, neck[1] + 1, neck[0] - 6, neck[1] - 3, neck[0] - 4, neck[1] + 6, neck[0] - 15, neck[1] + 9); },
  }],
  'shambling-zombie': [1, {
    skin: ROT, leg: 33, torso: 29, arm: 13, limb: 5, shoulders: 13, waist: 10, stoop: 6, headSize: 1,
    head: (t, hurt) => {
      const { box, shape, blob } = t;
      blob(ROT, 0, -20, 13, 13); shape(ROT, -10, -19, 13, -19, 12, -6, 6, 1, -1, 0, -8, -7);
      shape(shade(ROT, 0.72), -11, -19, -5, -18, -2, 0, -8, -7);
      shape([64, 56, 46], -13, -16, -14, -27, -7, -34, -1, -31, 3, -35, 6, -30, 0, -27, -6, -24, -9, -15);
      blob([176, 92, 84], 9, -28, 5, 3); box(7, -29, 4, 1, [226, 200, 180]);
      blob(shade(ROT, 0.55), 3, -18, 4, 3.5); blob(shade(ROT, 0.55), 11, -18, 3, 3.5);
      if (hurt) { box(1, -18, 5, 1, DARK); box(9, -18, 4, 1, DARK); } else { box(2, -19, 4, 3, [238, 236, 200]); box(10, -19, 3, 3, [238, 236, 200]); box(3, -18, 1, 1, DARK); }
      shape([70, 22, 26], 1, -9, 12, -9, 9, -1, 3, -2); teeth(t, -9, true, 3, 8);
    },
    dress: ({ shape, box, blob }, { hip: [x, y], neck: [nx, ny] }) => {
      const rag: Rgb = [92, 88, 104];
      shape(rag, nx - 13, ny + 3, nx - 5, ny - 1, nx + 3, ny + 9, nx + 9, ny + 1, nx + 13, ny + 6, x + 9, y - 8, x + 11, y + 4, x + 5, y - 1, x, y + 6, x - 5, y, x - 10, y + 5, x - 9, y - 8);
      shape(shade(rag, 0.7), nx - 13, ny + 3, nx - 8, ny + 1, x - 4, y, x - 10, y + 5, x - 9, y - 8);
      blob([128, 44, 44], nx + 3, ny + 17, 4, 3); for (const k of [0, 3, 6]) box(nx - 1, ny + 12 + k, 9, 1, [214, 206, 180]);
      box(x - 9, y + 2, 18, 9, [84, 66, 48]);
    },
  }],
  'fanged-skull': [0.95, {
    skin: PALE, leg: 30, torso: 28, arm: 16, limb: 3.9, shoulders: 11, waist: 6, stoop: 14, headSize: 1, claws: true, feet: 'claws',
    head: (t, hurt) => {
      const { box, shape, blob } = t;
      shape(PALE, -7, -18, -23, -27, -16, -13, -6, -9); shape(shade(PALE, 0.6), -8, -17, -18, -23, -14, -14);
      blob(PALE, 0, -20, 12, 13); shape(PALE, -8, -18, 14, -18, 17, -8, 11, 2, 1, 1, -6, -6);
      shape(shade(PALE, 0.72), -10, -19, -5, -18, -2, 0, -6, -6);
      blob([70, 40, 52], 3, -18, 4.5, 4); blob([70, 40, 52], 11, -18, 3.5, 4);
      if (hurt) { box(1, -18, 5, 1, DARK); box(10, -18, 3, 1, DARK); } else { box(3, -19, 3, 3, [255, 70, 50]); box(11, -19, 2, 3, [255, 70, 50]); }
      box(9, -13, 2, 2, DARK); box(12, -13, 2, 2, DARK);
      shape([84, 18, 28], 0, -9, 16, -9, 11, 0, 3, 0); teeth(t, -9, true, 1, 5, 9, 13); teeth(t, 0, false, 4, 8); shape([206, 70, 86], 6, -3, 12, -3, 15, 4, 11, 3);
    },
    dress: (t, at) => { const { box } = t; const [nx, ny] = at.neck; const x = at.hip[0]; for (let k = 0; k < 4; k++) box(nx - 5 + (x - nx) * k * 0.16, ny + 9 + k * 4, 10, 1, shade(PALE, 0.6)); loincloth([94, 70, 60])(t, at, 7); },
  }],
  'goblin-head': [0.66, {
    skin: GOBLIN, leg: 25, torso: 25, arm: 12, limb: 4.6, shoulders: 11, waist: 9, stoop: 4, headSize: 1.3, weapon: 'dagger', feet: 'claws',
    head: goblinHead(GOBLIN),
    dress: ({ shape, box }, { hip: [x, y], neck: [nx, ny], accent }) => {
      shape(LEATHER, nx - 10, ny + 2, nx + 10, ny + 2, x + 9, y + 3, x - 9, y + 3); shape(shade(LEATHER, 0.7), nx - 10, ny + 2, nx - 5, ny + 2, x - 4, y + 3, x - 9, y + 3);
      shape(shade(LEATHER, 0.86), x - 9, y, x + 9, y, x + 8, y + 9, x + 3, y + 6, x - 2, y + 10, x - 8, y + 7);
      box(x - 9, y - 2, 18, 3, [64, 42, 28]); box(x + 1, y - 2, 4, 3, GOLD); shape(accent, nx - 9, ny, nx + 10, ny, nx + 6, ny + 5, nx - 5, ny + 5);
    },
  }],
  goblin: [0.72, {
    skin: [126, 162, 74], leg: 21, torso: 25, arm: 12, limb: 4.4, shoulders: 11, waist: 10, stoop: 6, headSize: 1.2, weapon: 'crook', feet: 'claws',
    head: (t, hurt) => {
      const { box, shape, blob } = t;
      for (const [x, c, y] of [[-14, [208, 74, 58], -40], [-7, [240, 232, 214], -44], [1, [70, 140, 170], -46], [8, [208, 74, 58], -43]] as [number, Rgb, number][]) { shape(c, x / 2 - 2, -26, x - 2, y, x + 4, y + 3, x / 2 + 4, -26); }
      goblinHead([126, 162, 74])(t, hurt);
      box(-13, -29, 27, 4, LEATHER); blob(BONE, 1, -28, 4, 4); box(-1, -29, 2, 2, DARK); box(2, -29, 2, 2, DARK);
      box(-1, -14, 4, 2, [236, 236, 236]); box(10, -14, 4, 2, [236, 236, 236]);
    },
    dress: ({ shape, box, blob }, { hip: [x, y], neck: [nx, ny], accent }) => {
      const robe: Rgb = [122, 84, 62];
      shape(robe, nx - 10, ny + 1, nx + 10, ny + 1, x + 11, y + 14, x + 5, y + 11, x, y + 16, x - 6, y + 11, x - 12, y + 14); shape(shade(robe, 0.7), nx - 10, ny + 1, nx - 5, ny + 1, x - 5, y + 11, x - 12, y + 14);
      box(x - 9, y - 2, 19, 3, accent); for (let k = 0; k < 6; k++) blob(k % 2 ? BONE : [208, 74, 58], nx - 8 + k * 3.6, ny + 5 + Math.sin(k / 1.6) * 5, 2, 2);
    },
  }],
  'orc-head': [1.12, {
    skin: ORC, leg: 31, torso: 30, arm: 14, limb: 6.2, shoulders: 17, waist: 11, stoop: 4, headSize: 0.94, weapon: 'greataxe', feet: 'boots',
    head: (t, hurt) => { const { shape } = t; orcHead(ORC)(t, hurt); shape([34, 28, 30], -9, -26, -13, -35, -4, -43, 5, -38, 6, -31, -2, -31); shape([34, 28, 30], -11, -33, -23, -26, -21, -10, -14, -24); shape([176, 48, 42], -16, -27, -21, -22, -17, -20, -13, -26); },
    dress: ({ shape, box, blob }, { hip: [x, y], neck: [nx, ny], accent }) => {
      strap(shape, nx, ny, x, y); shape(LEATHER, x - 12, y - 5, x + 12, y - 5, x + 11, y + 12, x + 3, y + 8, x - 3, y + 13, x - 12, y + 9); shape(accent, x - 3, y - 2, x + 7, y - 2, x + 5, y + 16, x + 1, y + 12, x - 2, y + 16);
      box(x - 12, y - 6, 24, 4, [60, 40, 28]); box(x, y - 6, 5, 4, GOLD);
      blob([88, 78, 72], nx - 13, ny + 4, 9, 7); for (const k of [-18, -12, -7]) shape(BONE, nx + k - 2, ny - 1, nx + k + 3, ny - 1, nx + k - 1, ny - 9);
    },
  }],
  ogre: [1.55, {
    skin: OGRE, leg: 27, torso: 38, arm: 17, limb: 8, shoulders: 21, waist: 20, stoop: 6, headSize: 0.82, weapon: 'club',
    head: (t, hurt) => {
      const { box, shape, blob } = t;
      shape(OGRE, -8, -18, -17, -21, -12, -12, -7, -10);
      blob(OGRE, 0, -19, 13, 12); shape(OGRE, -12, -18, 15, -18, 18, -5, 11, 4, -2, 4, -11, -4); shape(shade(OGRE, 0.72), -12, -18, -6, -18, -3, 4, -11, -4);
      shape(shade(OGRE, 0.58), -2, -23, 14, -22, 15, -18, -2, -18); eyes(t, hurt, -19, [250, 244, 224], 1, 9, 3);
      blob(shade(OGRE, 1.14), 9, -12, 5, 4); box(-1, -5, 17, 4, [92, 28, 30]); teeth(t, -1, false, 0, 11); teeth(t, -5, true, 5);
      shape([70, 48, 32], -4, -30, -1, -41, 3, -31); shape([70, 48, 32], -11, -26, -6, -32, 3, -31, -4, -27);
    },
    dress: (t, at) => {
      const { shape, blob, box } = t; const [x, y] = at.hip; const [nx, ny] = at.neck;
      blob(OGRE, x + 5, y - 11, 21, 17); blob(shade(OGRE, 1.16), x + 9, y - 14, 13, 10); box(x + 11, y - 7, 2, 3, shade(OGRE, 0.5));
      const hide: Rgb = [116, 82, 56];
      shape(hide, nx - 21, ny + 3, nx - 8, ny - 3, nx + 6, ny + 14, x + 21, y - 4, x + 12, y - 2, nx - 6, ny + 16); shape(shade(hide, 1.25), nx - 10, ny - 2, nx - 5, ny, x + 19, y - 5, x + 14, y - 4);
      shape(hide, x - 20, y - 2, x + 22, y - 2, x + 18, y + 14, x + 9, y + 9, x + 1, y + 16, x - 7, y + 9, x - 17, y + 14); box(x - 20, y - 4, 42, 5, [60, 40, 28]); shape(at.accent, x - 2, y - 4, x + 8, y - 4, x + 6, y + 8, x, y + 8);
    },
  }],
  troll: [1.6, {
    skin: TROLL, leg: 31, torso: 34, arm: 20, limb: 6, shoulders: 17, waist: 11, stoop: 17, headSize: 0.86, claws: true, feet: 'claws',
    head: (t, hurt, _ctx, frame) => {
      const { box, shape, blob } = t;
      const [lit, dim] = [shade(TROLL, 1.2), shade(TROLL, 0.68)];
      shape(TROLL, -7, -18, -25, -24, -19, -12, -6, -9);
      blob(TROLL, 0, -20, 12, 13); shape(TROLL, -10, -18, 15, -17, 20, -5, 12, 4, 0, 3, -8, -5); shape(dim, -10, -18, -5, -18, -1, 3, -8, -5);
      shape(shade(TROLL, 0.5), -2, -24, 14, -22, 15, -18, -2, -19); eyes(t, hurt, -20, [255, 170, 50], 1, 9, 3);
      shape(lit, 7, -20, 12, -20, 27, -9, 26, -4, 17, -6, 8, -10); box(22, -6, 2, 2, DARK);
      const open = frame === 'strike' || frame === 'windup' || frame === 'cast';
      box(2, -3, 15, open ? 6 : 3, [84, 20, 28]); teeth(t, open ? 3 : 0, false, 3, 12); teeth(t, -3, true, 7);
      for (const [x, y] of [[-12, -34], [-6, -40], [1, -42], [-17, -26]] as const) shape([62, 84, 62], x / 2 - 4, -26, x, y, x / 2 + 5, -28);
    },
    dress: (t, at) => { const { blob, shape } = t; const [nx, ny] = at.neck; const [x, y] = at.hip; for (const [k, r] of [[0, 4], [9, 3], [18, 3]] as const) blob(shade(TROLL, 0.62), nx - 13 + (x - nx) * k * 0.02, ny + 5 + k, r, r * 0.8); shape(shade(TROLL, 1.22), nx - 2, ny + 8, nx + 13, ny + 8, x + 8, y - 6, x - 1, y - 6); loincloth([96, 74, 58])(t, at, 12); },
  }],
  minotaur: [1.5, {
    skin: BULL, leg: 31, torso: 31, arm: 15, limb: 6.8, shoulders: 20, waist: 11, stoop: 6, headSize: 0.86, weapon: 'greataxe', feet: 'hooves',
    head: (t, hurt) => {
      const { box, shape, blob } = t;
      const [lit, dim] = [shade(BULL, 1.25), shade(BULL, 0.66)];
      shape([228, 216, 188], 6, -27, 18, -31, 24, -42, 27, -30, 19, -23, 9, -21); shape(shade([228, 216, 188], 0.7), 6, -24, 18, -26, 27, -30, 19, -23, 9, -21);
      shape(dim, -8, -21, -20, -19, -13, -13, -6, -14);
      blob(BULL, 0, -20, 12, 13); shape(BULL, -8, -26, 11, -26, 24, -11, 23, -1, 12, 3, -3, 1, -9, -8); shape(dim, -9, -19, -4, -18, 0, 2, -3, 1, -9, -8);
      shape(lit, 14, -13, 24, -11, 24, -2, 14, 1); blob(DARK, 21, -8, 2.5, 2); box(13, -2, 10, 1, DARK);
      blob(GOLD, 23, -4, 3.5, 4); blob([150, 100, 70], 23, -5, 1.8, 2);
      shape([246, 236, 208], -3, -27, -16, -30, -23, -43, -27, -29, -18, -21, -5, -20); shape(shade([246, 236, 208], 0.72), -4, -23, -18, -25, -27, -29, -18, -21, -5, -20);
      shape([62, 40, 30], -9, -28, -4, -36, 2, -32, 8, -36, 11, -25, 4, -24, -3, -25);
      shape(shade(BULL, 0.45), 4, -23, 13, -19, 12, -17, 3, -19); if (hurt) box(6, -17, 5, 1, DARK); else { box(6, -19, 5, 4, [255, 80, 50]); box(9, -18, 2, 3, DARK); }
    },
    behind: ({ shape }, { hip: [x, y], frame }, ctx) => { ctx.strokeStyle = `rgb(${shade(BULL, 0.7).map(Math.round).join()})`; ctx.lineWidth = 4; const s = frame === 'strike' ? -10 : 0; ctx.beginPath(); ctx.moveTo(x - 7, y + 2); ctx.quadraticCurveTo(x - 25 + s, y + 2, x - 26 + s, y + 18); ctx.stroke(); shape([62, 40, 30], x - 31 + s, y + 14, x - 22 + s, y + 14, x - 27 + s, y + 29); },
    dress: ({ shape, box, blob }, { hip: [x, y], neck: [nx, ny], accent }) => {
      blob(shade(BULL, 1.16), nx + 8, ny + 12, 9, 6); blob(shade(BULL, 1.1), nx - 6, ny + 12, 8, 6); for (const k of [0, 5]) box(x - 4, y - 14 + k, 11, 1, shade(BULL, 0.62));
      shape(LEATHER, x - 13, y - 5, x + 13, y - 5, x + 12, y + 10, x + 4, y + 7, x - 4, y + 12, x - 12, y + 8); shape(accent, x - 3, y - 3, x + 8, y - 3, x + 6, y + 18, x + 2, y + 13, x - 2, y + 18);
      box(x - 13, y - 7, 26, 5, [60, 40, 28]); blob(GOLD, x + 2, y - 5, 4, 4); strap(shape, nx, ny, x, y); blob(STEEL, nx - 15, ny + 4, 9, 7); shape(shade(STEEL, 1.2), nx - 17, ny - 2, nx - 11, ny - 2, nx - 17, ny - 10);
    },
  }],
  'witch-face': [1.02, {
    skin: HAG, leg: 29, torso: 27, arm: 15, limb: 4, shoulders: 11, waist: 9, stoop: 15, headSize: 1.02, claws: true, sleeves: [62, 74, 58],
    head: (t, hurt) => {
      const { box, shape, blob } = t;
      const hair: Rgb = [176, 184, 160];
      shape(shade(hair, 0.6), -8, -30, -19, -18, -23, 4, -15, 1, -13, 9, -7, 1, -3, 5, 0, -10);
      blob(HAG, 0, -20, 12, 13); shape(HAG, -9, -18, 13, -18, 12, -8, 16, 2, 9, 2, 0, 0, -7, -6); shape(shade(HAG, 0.7), -9, -18, -4, -18, 0, 0, -7, -6);
      shape(shade(HAG, 0.5), -1, -24, 6, -21, 6, -19, -1, -21); shape(shade(HAG, 0.5), 14, -24, 8, -21, 8, -19, 14, -21);
      eyes(t, hurt, -20, [240, 236, 120], 0, 9, 3);
      shape(shade(HAG, 1.18), 6, -18, 11, -18, 23, -9, 19, -8, 17, -4, 8, -9); blob([110, 74, 64], 15, -11, 2, 2);
      if (hurt) box(3, -5, 8, 4, [70, 20, 30]); else { box(0, -5, 12, 2, [70, 20, 30]); teeth(t, -5, true, 3, 9); }
      shape(hair, -10, -14, -15, -24, -11, -34, -2, -38, 7, -36, 13, -28, 12, -22, 6, -29, -1, -28, -5, -20, -9, -2, -16, 10, -14, -4);
      shape([96, 136, 66], -8, -33, 2, -38, -1, -31); blob([200, 120, 160], 4, -35, 3, 3); shape(hair, 12, -26, 18, -16, 16, -4, 13, -16);
    },
    dress: ({ shape, box, blob }, { hip: [x, y], neck: [nx, ny], frame }) => {
      const rag: Rgb = [70, 84, 62];
      const sway = frame === 'strike' ? -8 : frame === 'step1' ? -4 : 0;
      shape(rag, nx - 12, ny + 2, nx + 10, ny + 1, x + 10, y - 4, x + 15, y + 25, x + 9, y + 20, x + 4, y + 28, x - 2, y + 21, x - 8 + sway, y + 28, x - 13 + sway, y + 21, x - 18 + sway, y + 25, x - 10, y - 4);
      shape(shade(rag, 0.66), nx - 12, ny + 2, nx - 6, ny + 2, x - 4, y - 3, x - 8 + sway, y + 28, x - 13 + sway, y + 21, x - 18 + sway, y + 25, x - 10, y - 4);
      shape([96, 136, 66], nx - 13, ny + 1, nx + 9, ny, nx + 5, ny + 9, nx, ny + 5, nx - 4, ny + 11, nx - 9, ny + 6); box(x - 9, y - 5, 19, 3, [98, 76, 50]); blob(BONE, x + 5, y - 1, 3, 3); shape([96, 136, 66], x + 6, y + 4, x + 10, y + 4, x + 9, y + 17);
    },
  }],
};

function strap(shape: Tools['shape'], nx: number, ny: number, x: number, y: number) {
  shape([74, 50, 34], nx - 14, ny + 4, nx - 8, ny + 1, x + 11, y - 9, x + 8, y - 4);
}
