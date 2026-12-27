/** The larger pieces of an old city at night, as taleLarges.ts has those of a small town. */
import type { Board, Roof } from '../core/large.js';
import type { Pen } from './largeArt.js';
import { chance, dot, line, oval, WOOD, type Ctx } from './pens.js';

type Tones = readonly [string, string, string];
const SOOT: Tones = ['#2f2a2c', '#4c413f', '#63534d'];
const SLATE: Tones = ['#262a33', '#3b414d', '#565e6c'];
const LIME: Tones = ['#8d8478', '#cfc6b4', '#ece4d2'];
const BLACK: Tones = ['#15151b', '#26262f', '#454552'];
const RED: Tones = ['#6e1a20', '#a62a30', '#cc4c48'];
const GOLD: Tones = ['#a37c1e', '#e0b43c', '#f4d878'];
const DARK: Tones = [WOOD[0]!, WOOD[1]!, WOOD[3]!];
const OAK: Tones = [WOOD[0]!, WOOD[2]!, WOOD[4]!];
const BONE: Tones = ['#8f8468', '#cfc4a4', '#efe7cc'];
const COPPER: Tones = ['#7a4222', '#b8683a', '#e09a62'];
const IRON: Tones = ['#33363f', '#5a5f6c', '#8b919c'];
const VELVET: Tones = ['#452a5c', '#6a4488', '#9068ae'];
const HIDE: Tones = ['#3a2c4c', '#5e4472', '#80609a'];

const plate = (ctx: Ctx, [dark, plain, light]: Tones, x: number, y: number, w: number, h: number) => { dot(ctx, plain, x, y, w, h); dot(ctx, light, x, y, w, 1); dot(ctx, light, x, y, 1, h); dot(ctx, dark, x, y + h - 1, w, 1); dot(ctx, dark, x + w - 1, y, 1, h); };
const wheelOf = (ctx: Ctx, r: number, tone: Tones) => { for (const [k, c] of [[0, BLACK[0]], [1.5, tone[1]], [3, tone[0]]] as const) oval(ctx, c, r, r, r - k); ctx.save(); ctx.globalCompositeOperation = 'destination-out'; oval(ctx, '#000', r, r, r - 4); ctx.restore(); for (let k = 0; k < 6; k++) { const [a, b] = [Math.cos((k * Math.PI) / 6) * (r - 2), Math.sin((k * Math.PI) / 6) * (r - 2)]; line(ctx, tone[1], r - a, r - b, r + a, r + b, 1.4); } oval(ctx, tone[0], r, r, 3); oval(ctx, GOLD[1], r, r, 1.8); };

type NightLarge = 'terraceFront' | 'hansomCab' | 'carousel' | 'curtainedBed' | 'sleepingEye' | 'dinosaurBones' | 'stormMachine';
export const NIGHT_DRAW: Record<NightLarge, (pen: Pen, raised: boolean) => void> = {
  terraceFront({ fill, shade, slab }) {
    shade(0.04, 0.1, 2.92, 0.86); slab(SOOT, 0.02, 0.03, 2.96, 0.3); slab(SLATE, 0.06, 0.05, 2.88, 0.22); for (let x = 0.2; x < 2.9; x += 0.18) fill(SLATE[0], x, 0.06, 0.02, 0.2); for (const x of [0.2, 2.5]) { slab(COPPER, x, 0.07, 0.3, 0.16); fill(BLACK[0], x + 0.06, 0.11, 0.07, 0.07); fill(BLACK[0], x + 0.17, 0.11, 0.07, 0.07); }
    slab(LIME, 1.08, 0.32, 0.84, 0.6); fill(LIME[0], 1.08, 0.6, 0.84, 0.03); for (const x of [0.06, 1.96]) { slab(IRON, x, 0.84, 0.98, 0.06); for (let k = 0; k < 8; k++) fill(IRON[2], x + 0.06 + k * 0.12, 0.83, 0.03, 0.08); }
  },
  hansomCab({ fill, shade, slab, round }, raised) {
    // Two shafts for the horse, a box for two, and the driver high at the back.
    shade(0.3, 0.9, 1.4, 1.9); for (const x of [0.6, 1.3]) slab(DARK, x, 0.04, 0.08, 1.1); slab(DARK, 0.5, 1, 1, 0.4); slab(BLACK, 0.42, 1.3, 1.16, 1.1); slab(OAK, 0.7, 2.42, 0.6, 0.36);
    if (raised) return;
    slab(BLACK, 0.38, 1.24, 1.24, 1.2); slab(['#1c1c24', '#33333f', '#565666'], 0.48, 1.34, 1.04, 0.98); fill(GOLD[1], 0.48, 1.34, 1.04, 0.03); fill(GOLD[1], 0.48, 2.3, 1.04, 0.03); for (const x of [0.16, 1.7]) { slab(DARK, x, 1.3, 0.14, 1.1); fill(GOLD[1], x + 0.03, 1.8, 0.08, 0.08); } for (const x of [0.34, 1.6]) { round(GOLD[0], x, 1.24, 0.1); round(GOLD[2], x, 1.24, 0.06); } slab(RED, 0.74, 2.5, 0.52, 0.24);
  },
  carousel({ fill, shade, slab, round }, raised) {
    shade(0.1, 0.1, 2.8, 2.8); for (const [x, y, w, h] of [[0.35, 0.1, 2.3, 2.8], [0.1, 0.35, 2.8, 2.3]] as const) slab(RED, x, y, w, h); for (const [r, tone] of [[1.42, RED[0]], [1.38, RED[1]], [1.28, GOLD[1]], [1.24, OAK[1]]] as const) round(tone, 1.5, 1.5, r); for (let k = 0; k < 16; k++) { const t = (k / 16) * Math.PI * 2; for (let r = 0.3; r < 1.24; r += 0.05) round(OAK[0], 1.5 + Math.cos(t) * r, 1.5 + Math.sin(t) * r, 0.014); } round(GOLD[0], 1.5, 1.5, 0.34); round(RED[1], 1.5, 1.5, 0.28);
    if (raised) return;
    shade(0.1, 0.1, 2.8, 2.8); for (let k = 0; k < 16; k++) for (let j = 0; j < 3; j++) { const t = ((k + j / 3) / 16) * Math.PI * 2; for (let r = 0.06; r < 1.4; r += 0.05) round(k % 2 ? LIME[2] : RED[1], 1.5 + Math.cos(t) * r, 1.5 + Math.sin(t) * r, 0.03 + r * 0.075); }
    for (let k = 0; k < 16; k++) { const t = (k / 16) * Math.PI * 2; round(GOLD[0], 1.5 + Math.cos(t) * 1.4, 1.5 + Math.sin(t) * 1.4, 0.07); round(GOLD[2], 1.5 + Math.cos(t) * 1.4, 1.5 + Math.sin(t) * 1.4, 0.045); } round(GOLD[0], 1.5, 1.5, 0.16); round(GOLD[2], 1.48, 1.48, 0.1);
  },
  curtainedBed({ fill, shade, slab }, raised) {
    shade(0.08, 0.06, 1.84, 1.88); slab(DARK, 0.08, 0.06, 1.84, 1.88); slab(LIME, 0.16, 0.16, 1.68, 1.7); slab(RED, 0.14, 0.76, 1.72, 1.12); slab(LIME, 0.14, 0.68, 1.72, 0.13); for (let k = 0; k < 4; k++) fill(RED[0], 0.36 + k * 0.36, 0.92, 0.03, 0.94); for (const x of [0.28, 1.06]) slab(['#b8ae98', '#f2ecdc', '#ffffff'], x, 0.24, 0.66, 0.36);
    if (raised) return;
    slab(VELVET, 0.04, 0.03, 1.92, 0.7); for (let x = 0.14; x < 1.9; x += 0.14) fill(VELVET[0], x, 0.05, 0.03, 0.64); fill(GOLD[1], 0.04, 0.69, 1.92, 0.05); for (const x of [0.08, 1.8]) slab(DARK, x, 1.8, 0.12, 0.12);
  },
  sleepingEye({ shade, round }) {
    // Something very large lies under the floor, and one of its eyes is here. It is nearly shut.
    shade(0.2, 0.2, 2.6, 2.6); for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; round(HIDE[0], 1.5 + Math.cos(t) * 1.2, 1.5 + Math.sin(t) * 1.02, 0.28); round(HIDE[k % 2 ? 1 : 0], 1.48 + Math.cos(t) * 1.18, 1.47 + Math.sin(t) * 1, 0.22); }
    for (let k = -20; k <= 20; k++) { const q = k / 20; const half = Math.sqrt(1 - q * q) * 0.78; for (let y = -half; y <= half; y += 0.05) round(Math.abs(y) < half * 0.42 ? '#e8d27a' : HIDE[1], 1.5 + q * 1.16, 1.5 + y, 0.055); }
    for (let k = -12; k <= 12; k++) { const q = k / 12; round(Math.abs(q) < 0.62 ? '#d09a34' : '#e8d27a', 1.5 + q * 0.5, 1.5, 0.08 + Math.sqrt(1 - q * q) * 0.22); } for (let y = -0.28; y <= 0.28; y += 0.03) round('#17121c', 1.5, 1.5 + y, 0.1 - Math.abs(y) * 0.2); round('#fff8dc', 1.38, 1.36, 0.05);
    for (const s of [-1, 1]) for (let k = -20; k <= 20; k++) { const q = k / 20; round(HIDE[2], 1.5 + q * 1.16, 1.5 + s * Math.sqrt(1 - q * q) * 0.38, 0.035); }
  },
  dinosaurBones({ fill, shade, slab, round }, raised) {
    shade(0.1, 0.06, 1.8, 3.9); slab(DARK, 0.1, 0.06, 1.8, 3.88); slab(OAK, 0.18, 0.14, 1.64, 3.72); slab(GOLD, 0.8, 3.8, 0.4, 0.1);
    if (raised) return;
    for (let k = 0; k < 22; k++) { const y = 0.95 + k * 0.13; round(BONE[0], 1, y, 0.09 - k * 0.0024); round(BONE[2], 0.99, y - 0.01, 0.06 - k * 0.0018); } for (let k = 0; k < 7; k++) { const [y, half] = [1.3 + k * 0.17, 0.5 - Math.abs(k - 2.4) * 0.07]; fill(BONE[1], 1 - half, y, half * 2, 0.05); fill(BONE[2], 1 - half, y, half * 2, 0.015); }
    slab(BONE, 0.72, 0.12, 0.56, 0.78); slab(BONE, 0.8, 0.08, 0.4, 0.2); for (const x of [0.78, 1.12]) { round('#2a2420', x + 0.05, 0.62, 0.07); fill(BONE[2], x, 0.16, 0.05, 0.3); } for (const x of [0.46, 1.4]) slab(BONE, x, 2.3, 0.14, 0.4);
  },
  stormMachine({ fill, shade, slab, round }, raised) {
    shade(0.1, 0.1, 1.8, 1.8); slab(IRON, 0.1, 0.1, 1.8, 1.8); slab(['#4a4e5a', '#767c8a', '#9aa0ac'], 0.24, 0.24, 1.52, 1.52); for (const x of [0.16, 1.76]) for (const y of [0.16, 1.76]) round(GOLD[1], x + 0.04, y + 0.04, 0.05); slab(COPPER, 0.3, 1.5, 0.5, 0.2); slab(BLACK, 1.2, 1.5, 0.5, 0.2); for (const [k, c] of ['#e0503c', '#e8c040', '#6cc46a'].entries()) round(c, 1.3 + k * 0.15, 1.6, 0.04);
    if (raised) return;
    for (const [r, tone] of [[0.62, COPPER[0]], [0.58, COPPER[1]], [0.5, COPPER[0]], [0.47, COPPER[2]], [0.38, COPPER[1]]] as const) round(tone, 1, 0.92, r); for (const [r, tone] of [[0.3, IRON[0]], [0.27, IRON[2]], [0.16, '#d6e6ff']] as const) round(tone, 1, 0.92, r);
    for (const [x, y] of [[0.3, 0.3], [1.74, 0.4], [1.6, 1.5], [0.36, 1.44]] as const) for (let t = 0; t <= 1; t += 0.05) round(t % 0.2 < 0.1 ? '#b8d4ff' : '#eef6ff', 1 + (x - 1) * t + Math.sin(t * 19) * 0.05, 0.92 + (y - 0.92) * t + Math.cos(t * 17) * 0.05, 0.024);
  },
};

type NightBoard = Extract<Board['picture'], 'terraceWall' | 'terraceBack' | 'terraceEnd' | 'cabSide' | 'cabBack' | 'cabApron' | 'cabWheel' | 'rideHorses' | 'rideTrim' | 'rideMast' | 'bedDrapes' | 'bedPost' | 'eyelid' | 'boneSide' | 'boneJaw' | 'boneHoop' | 'cabShaft' | 'rideGable' | 'stormCoil'>;
/** Two floors, one lit window, and a black door with a knocker. */
const terrace = (front: boolean) => (ctx: Ctx) => {
  dot(ctx, SOOT[0], 0, 6, 90, 99);
  for (let row = 0; row < 18; row++) for (let k = -1; k < 12; k++) dot(ctx, [SOOT[1], '#544743', '#40373a'][Math.floor(chance(row, k + 2, 131) * 3)]!, k * 8 + (row % 2) * 4, 8 + row * 5.4, 7, 4.6);
  plate(ctx, LIME, 0, 5, 90, 5); dot(ctx, LIME[0], 0, 51, 90, 3); for (const x of [6, 74]) { plate(ctx, COPPER, x + 1, 0, 4, 6); plate(ctx, COPPER, x + 6, 1, 4, 5); }
  const window = (x: number, y: number, h: number, lit: boolean) => { plate(ctx, LIME, x - 2, y - 3, 18, 3); plate(ctx, LIME, x - 2, y + h, 18, 3); dot(ctx, LIME[2], x, y, 14, h); dot(ctx, lit ? '#eab85a' : '#22303c', x + 1, y + 1, 12, h - 2); if (!lit) { dot(ctx, '#3c5060', x + 2, y + 2, 4, h - 6); } else dot(ctx, '#f8dc92', x + 2, y + 2, 5, 6); dot(ctx, LIME[2], x + 6, y, 1.6, h); dot(ctx, LIME[2], x, y + h / 2 - 1, 14, 1.6); };
  window(8, 20, 24, false); window(38, 20, 24, !front); window(68, 20, 24, false); window(8, 62, 26, front); window(68, 62, 26, false);
  if (!front) { window(38, 62, 26, false); return; }
  plate(ctx, LIME, 33, 56, 24, 4); plate(ctx, LIME, 33, 60, 4, 45); plate(ctx, LIME, 53, 60, 4, 45); dot(ctx, '#e8b85a', 38, 60, 14, 6); for (const x of [42, 47]) dot(ctx, LIME[2], x, 60, 1, 6); plate(ctx, BLACK, 37, 67, 16, 38);
  for (const y of [78, 90]) for (const x of [39, 46]) { dot(ctx, BLACK[2], x, y, 5, 9); dot(ctx, BLACK[0], x + 1, y + 1, 4, 8); } oval(ctx, GOLD[0], 45, 74, 2.4); oval(ctx, GOLD[2], 44.6, 73.6, 1.4); oval(ctx, GOLD[1], 51, 88, 1.4);
};
export const NIGHT_BOARDS: Record<NightBoard, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  terraceWall: { w: 90, h: 105, draw: terrace(true) },
  terraceBack: { w: 90, h: 105, draw: terrace(false) },
  terraceEnd: { w: 8, h: 98, draw(ctx) { plate(ctx, SOOT, 0, 0, 8, 98); for (let y = 4; y < 98; y += 5) dot(ctx, SOOT[0], 0, y, 8, 1); plate(ctx, LIME, 0, 0, 8, 4); } },
  cabSide: { w: 36, h: 45, draw(ctx) { plate(ctx, BLACK, 2, 0, 32, 4); plate(ctx, BLACK, 4, 4, 28, 34); dot(ctx, GOLD[1], 6, 26, 24, 1); dot(ctx, GOLD[1], 6, 35, 24, 1); dot(ctx, '#e8c878', 11, 8, 14, 14); dot(ctx, '#f8e4a8', 12, 9, 5, 6); dot(ctx, BLACK[1], 17, 8, 1, 14); plate(ctx, RED, 6, 28, 24, 6); plate(ctx, GOLD, 1, 12, 4, 8); dot(ctx, '#fff2c0', 2, 14, 2, 4); } },
  cabBack: { w: 35, h: 45, draw(ctx) { plate(ctx, BLACK, 0, 0, 35, 40); dot(ctx, '#e8c878', 12, 8, 11, 7); dot(ctx, GOLD[1], 2, 22, 31, 1); plate(ctx, DARK, 11, 24, 13, 5); dot(ctx, IRON[2], 16, 29, 2, 14); } },
  // Two small doors over the knees, and the lamp light on them.
  cabApron: { w: 35, h: 45, draw(ctx) { plate(ctx, BLACK, 0, 0, 35, 5); dot(ctx, BLACK[1], 0, 5, 3, 35); dot(ctx, BLACK[1], 32, 5, 3, 35); dot(ctx, '#5a2028', 3, 5, 29, 19); dot(ctx, '#7c3038', 5, 9, 25, 14); for (const x of [2, 18]) { plate(ctx, BLACK, x, 23, 15, 16); dot(ctx, GOLD[1], x + 2, 25, 11, 1); } } },
  cabWheel: { w: 36, h: 36, draw(ctx) { wheelOf(ctx, 18, RED); } },
  // Three painted horses on their poles, each in the middle of a jump.
  rideHorses: { w: 78, h: 48, draw(ctx) { for (const [k, [x, y]] of ([[13, 24], [39, 16], [65, 26]] as const).entries()) {
    dot(ctx, GOLD[0], x, 0, 2, 48); dot(ctx, GOLD[2], x, 0, 1, 48); const body = ['#f0ece4', '#3a3440', '#c89058'][k]!; const mane = ['#d2526a', '#e0b43c', '#f0e6d0'][k]!;
    oval(ctx, body, x, y, 9, 4.6); line(ctx, body, x - 6, y - 2, x - 11, y - 9, 4.6, 3); line(ctx, body, x - 11, y - 9, x - 15, y - 6, 3.6, 2.4); line(ctx, mane, x - 5, y - 5, x - 9, y - 11, 2.4); dot(ctx, k === 1 ? '#fff' : '#201a20', x - 12, y - 9, 1, 1); for (const [a, b] of [[-6, -12], [-3, -8], [5, 10], [7, 14]] as const) line(ctx, body, x + a, y + 3, x + b, y + 11, 2.2, 1.6); line(ctx, mane, x + 8, y - 1, x + 13, y + 5, 2.6, 1); dot(ctx, RED[1], x - 3, y - 5, 7, 4); dot(ctx, GOLD[2], x - 3, y - 2, 7, 1);
  } } },
  rideTrim: { w: 84, h: 15, draw(ctx) { plate(ctx, RED, 0, 0, 84, 10); for (let x = 0; x < 84; x += 12) { oval(ctx, x % 24 ? LIME[2] : RED[1], x + 6, 10, 5.6, 4.6); oval(ctx, GOLD[0], x + 6, 5, 3.4); oval(ctx, '#fff2b8', x + 6, 5, 2.2); } dot(ctx, GOLD[1], 0, 0, 84, 1); } },
  rideMast: { w: 24, h: 60, draw(ctx) { plate(ctx, RED, 0, 0, 24, 60); for (const y of [2, 28, 55]) plate(ctx, GOLD, 0, y, 24, 3); for (const y of [7, 33]) { plate(ctx, GOLD, 4, y, 16, 19); dot(ctx, '#a8c8d4', 6, y + 2, 12, 15); line(ctx, '#e2f0f4', 8, y + 12, 14, y + 4, 1.4); } } },
  bedDrapes: { w: 57, h: 60, draw(ctx) { for (let x = 0; x < 57; x += 4) { dot(ctx, VELVET[x % 8 ? 0 : 1], x, 6, 4, 54); dot(ctx, VELVET[2], x + 1, 6, 1, 54); } plate(ctx, DARK, 16, 34, 25, 26); oval(ctx, GOLD[1], 28, 40, 4); oval(ctx, DARK[1], 28, 40, 2.8); plate(ctx, VELVET, 0, 0, 57, 9); for (let x = 3; x < 57; x += 6) oval(ctx, GOLD[1], x, 9, 1.8); } },
  bedPost: { w: 4, h: 60, draw(ctx) { plate(ctx, DARK, 0, 0, 4, 60); for (const y of [0, 14, 40]) plate(ctx, GOLD, 0, y, 4, 2); } },
  eyelid: { w: 78, h: 15, draw(ctx) { for (let x = 0; x < 78; x++) { const q = (x - 39) / 39; const top = 15 - Math.sqrt(1 - q * q) * 14; dot(ctx, HIDE[1], x, top, 1, 15 - top); dot(ctx, HIDE[2], x, top, 1, 2); if (x % 9 === 4) dot(ctx, HIDE[0], x, top + 3, 1, 12); } for (let x = 10; x < 70; x += 11) oval(ctx, HIDE[0], x, 12, 2.4, 1.4); } },
  // From the side: a long tail, a cage of ribs, two silly arms, and all those teeth.
  boneSide: { w: 114, h: 75, draw(ctx) {
    const spine: [number, number][] = [[31, 20], [40, 27], [52, 30], [66, 33], [80, 37], [94, 44], [108, 54]]; for (let k = 1; k < spine.length; k++) { const [a, b] = [spine[k - 1]!, spine[k]!]; const r = 5 - k * 0.55; line(ctx, BONE[0], ...a, ...b, r + 1.4, r + 0.8); line(ctx, BONE[2], ...a, ...b, r - 0.8, r - 1.4); for (let t = 0; t < 1; t += 0.25) dot(ctx, BONE[0], a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4, 1.4, 7 - k * 0.5); }
    for (let k = 0; k < 7; k++) { const [x, y, long] = [41 + k * 4.2, 28 + k * 0.9, 17 - Math.abs(k - 2.5) * 2]; line(ctx, BONE[0], x, y, x - 3, y + long, 2.2, 1.6); line(ctx, BONE[2], x, y, x - 3, y + long, 1, 0.8); }
    for (const [dx, tone] of [[7, BONE[0]], [0, BONE[1]]] as const) { line(ctx, tone, 72 + dx, 36, 63 + dx, 50, 5, 4); line(ctx, tone, 63 + dx, 50, 71 + dx, 63, 4, 3); line(ctx, tone, 71 + dx, 63, 64 + dx, 72, 3, 3); line(ctx, tone, 64 + dx, 73, 55 + dx, 74, 3, 2); } line(ctx, BONE[1], 40, 36, 34, 42, 2.4, 1.8); line(ctx, BONE[1], 34, 42, 31, 39, 1.8, 1.2);
    // The head has a hat: somebody could not leave it.
    plate(ctx, BONE, 8, 11, 25, 10); plate(ctx, BONE, 5, 14, 12, 7); line(ctx, BONE[1], 31, 22, 9, 29, 4.6, 3.4); oval(ctx, '#241e1a', 25, 15, 2.8); oval(ctx, '#241e1a', 10, 15, 1.3); for (let x = 7; x < 28; x += 3) { dot(ctx, '#fffbe8', x, 21, 1.6, 3); dot(ctx, '#fffbe8', x + 1.5, 28 - (x - 7) * 0.24 - 3, 1.4, 2.4); } dot(ctx, BLACK[1], 15, 9, 17, 2); dot(ctx, BLACK[1], 18, 0, 11, 9); dot(ctx, RED[1], 18, 7, 11, 2);
    for (const x of [44, 82]) { dot(ctx, IRON[1], x, 36, 1.4, 39); }
  } },
  boneJaw: { w: 30, h: 75, draw(ctx) { plate(ctx, BONE, 4, 11, 22, 11); for (const x of [6, 19]) { oval(ctx, '#241e1a', x + 2.5, 15, 2.6); } plate(ctx, BONE, 6, 26, 18, 4); for (let x = 6; x < 24; x += 3) { dot(ctx, '#fffbe8', x, 22, 1.8, 3); dot(ctx, '#fffbe8', x, 24.4, 1.8, 2); } dot(ctx, BLACK[1], 6, 9, 18, 2); dot(ctx, BLACK[1], 9, 0, 12, 9); dot(ctx, RED[1], 9, 7, 12, 2); } },
  boneHoop: { w: 24, h: 24, draw(ctx) { oval(ctx, BONE[0], 12, 12, 11, 12); oval(ctx, BONE[2], 11.6, 11.6, 10, 11); ctx.save(); ctx.globalCompositeOperation = 'destination-out'; oval(ctx, '#000', 12, 12.6, 8.6, 9.6); dot(ctx, '#000', 8, 18, 8, 6); ctx.restore(); } },
  cabShaft: { w: 36, h: 9, draw(ctx) { line(ctx, DARK[0], 0, 4, 36, 6, 3); line(ctx, DARK[2], 0, 3.4, 36, 5.4, 1.4); dot(ctx, GOLD[1], 0, 2, 2, 4); } },
  rideGable: { w: 84, h: 22, draw(ctx) { for (let x = 0; x < 84; x++) { const top = 22 * (Math.abs(x - 41.5) / 42); dot(ctx, Math.floor(x / 8.4) % 2 ? LIME[2] : RED[1], x, top, 1, 22 - top); dot(ctx, GOLD[1], x, top, 1, 1.6); } } },
  stormCoil: { w: 54, h: 87, draw(ctx) {
    for (let k = 0; k < 14; k++) { const half = 15 - k * 0.6; plate(ctx, k % 2 ? COPPER : [COPPER[0], COPPER[0], COPPER[1]], 27 - half, 80 - k * 4, half * 2, 4); } plate(ctx, IRON, 9, 82, 36, 5); plate(ctx, IRON, 24, 18, 6, 9); for (const [r, c] of [[12, IRON[0]], [11, IRON[1]], [6, IRON[2]]] as const) oval(ctx, c, 27, 15, r, r * 0.72); oval(ctx, '#e6f0ff', 24, 11, 3, 2);
    const flash = (...p: [number, number][]) => { for (let k = 1; k < p.length; k++) line(ctx, '#8ab4ff', ...p[k - 1]!, ...p[k]!, 2.6); for (let k = 1; k < p.length; k++) line(ctx, '#f2f8ff', ...p[k - 1]!, ...p[k]!, 1.1); }; flash([17, 13], [10, 18], [12, 24], [3, 33], [5, 40], [1, 48]); flash([37, 12], [44, 16], [42, 23], [50, 30], [48, 39], [53, 45]); flash([30, 6], [36, 3], [40, 5], [47, 1]); flash([22, 6], [16, 4], [12, 6], [5, 1]);
  } },
};

type NightRoof = Extract<Roof['picture'], 'slateTiles' | 'stripedTop' | 'velvetTop' | 'cabTop'>;
export const NIGHT_ROOFS: Record<NightRoof, { w: number; h: number; draw(ctx: Ctx, w: number, h: number): void }> = {
  slateTiles: { w: 90, h: 12, draw(ctx) { for (let row = 0; row < 3; row++) for (let k = -1; k < 13; k++) plate(ctx, [SLATE[0], chance(k + 1, row, 132) > 0.6 ? '#454b58' : SLATE[1], SLATE[2]], k * 7 + (row % 2) * 3, row * 4, 7, 4); } },
  stripedTop: { w: 90, h: 45, draw(ctx) { for (let k = 0; k < 10; k++) for (let y = 0; y < 45; y++) { dot(ctx, k % 2 ? LIME[2] : RED[1], k * 9, y, 9, 1); } dot(ctx, GOLD[1], 0, 42, 90, 3); } },
  velvetTop: { w: 57, h: 21, draw(ctx) { for (let x = 0; x < 57; x += 4) { dot(ctx, VELVET[x % 8 ? 1 : 2], x, 0, 4, 21); } dot(ctx, GOLD[1], 0, 18, 57, 2); } },
  cabTop: { w: 37, h: 36, draw(ctx) { plate(ctx, ['#1c1c24', '#33333f', '#565666'], 0, 0, 37, 36); dot(ctx, GOLD[1], 2, 2, 33, 1); dot(ctx, GOLD[1], 2, 33, 33, 1); plate(ctx, BLACK, 14, 24, 9, 6); } },
};
