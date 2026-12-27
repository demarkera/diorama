/** The people of a town as scenery: who wears what, and their pictures from the front, 40 dots a square, and from above, 32. In 3D: figures/folk.ts. */
import type { Thing } from '../core/scenery.js';
import type { Look } from './looks.js';
import { css, rgbOf, shade } from './people.js';
import { dot, DOTS, line, oval, WOOD, worn, type Ctx } from './pens.js';

export type Hat = 'none' | 'cap' | 'straw' | 'kettle' | 'beret' | 'coif' | 'wide' | 'tricorn' | 'kerchief' | 'toque' | 'bowl' | 'feelers' | 'helmet' | 'nightcap';
export type Tool = 'spear' | 'scales' | 'ledger' | 'sun' | 'none' | 'basket' | 'ball' | 'pitchfork' | 'hammer' | 'mug' | 'lute' | 'lasso' | 'star' | 'pick' | 'spyglass' | 'ladle' | 'accordion' | 'rod' | 'lantern' | 'lampPole' | 'papers' | 'brush' | 'candle';
export interface Folk {
  cloth: string;
  /** Trim, hat, shield. */
  accent: string;
  skin: string;
  hair: Look['hair'];
  hairColor: string;
  beard: Look['beard'];
  /** To the ground. */
  robe: boolean;
  hat: Hat;
  tool: Tool;
  apron?: string;
  wide?: true;
  /** Painted, for who has no trim to see: the straw hat, the apron, the ledger, the sun. */
  painted?: string;
  glasses?: true;
  /** What they wear in 3D, if not what the town wears. */
  outfit?: Look['outfit'];
}
/** With the colors they were painted with: the clothes, and the trim. */
export const dressed = (f: Folk, { primary, secondary }: { primary?: string; secondary?: string }): Folk => ({ ...f, ...(primary && { cloth: primary }), ...(secondary && { accent: secondary, painted: secondary, ...(f.apron && { apron: secondary }) }) });
type Three<T> = readonly [T, T, T];
const [FAIR, TAN, BROWN, DARK] = ['#e8bd98', '#d09a6c', '#a06d47', '#6f4a32'];
const [BLACK, CHESTNUT, STRAW, GREY, RED] = ['#2b211c', '#6b4326', '#c79a4e', '#a8a49c', '#9a4a24'];
/** Everybody in three kinds: the square says which, so that a crowd is no row of twins. */
const kinds = (all: Pick<Folk, 'robe' | 'hat' | 'tool' | 'apron' | 'wide' | 'glasses' | 'painted' | 'outfit'>, cloth: Three<string>, accent: Three<string>, skin: Three<string>, hair: Three<readonly [Look['hair'], string, Look['beard']?]>): Three<Folk> =>
  [0, 1, 2].map((k) => ({ ...all, cloth: cloth[k]!, accent: accent[k]!, skin: skin[k]!, hair: hair[k]![0], hairColor: hair[k]![1], beard: hair[k]![2] ?? 'none' })) as unknown as Three<Folk>;

export const FOLK = {
  // One uniform: a guard is known from afar.
  guard: kinds({ robe: false, hat: 'kettle', tool: 'spear' }, ['#5d6f8c', '#5d6f8c', '#5d6f8c'], ['#2f5da8', '#2f5da8', '#2f5da8'], [FAIR, BROWN, TAN], [['short', CHESTNUT, 'short'], ['long', BLACK], ['short', BLACK]]),
  merchant: kinds({ robe: false, hat: 'beret', tool: 'scales', wide: true }, ['#8c2f3f', '#2f6b5e', '#a8702a'], ['#e0b04a', '#d9c07a', '#7a2f4a'], [TAN, FAIR, DARK], [['short', BLACK, 'short'], ['long', RED], ['short', GREY, 'long']]),
  clerk: kinds({ robe: true, hat: 'none', tool: 'ledger', glasses: true }, ['#3f4a5c', '#4a4038', '#3c5248'], ['#c9b98a', '#b8a070', '#d0c6a0'], [FAIR, TAN, BROWN], [['bald', GREY, 'short'], ['long', CHESTNUT], ['short', BLACK]]),
  priest: kinds({ robe: true, hat: 'none', tool: 'sun' }, ['#ece4d0', '#e6dcc4', '#f0eadc'], ['#d4a64a', '#b8863a', '#c23b3b'], [TAN, DARK, FAIR], [['bald', GREY, 'long'], ['short', BLACK], ['long', STRAW]]),
  townsman: kinds({ robe: false, hat: 'cap', tool: 'none' }, ['#7a6440', '#4f6a7c', '#6a7a48'], ['#5a3f2a', '#8a4436', '#3f4a5c'], [FAIR, BROWN, TAN], [['short', CHESTNUT, 'short'], ['short', BLACK], ['short', STRAW]]),
  townswoman: kinds({ robe: true, hat: 'coif', tool: 'basket' }, ['#9c5a4a', '#4f7a78', '#7a5a88'], ['#eadfc8', '#e6d8b8', '#efe6d4'], [TAN, FAIR, BROWN], [['long', CHESTNUT], ['long', STRAW], ['long', BLACK]]),
  child: kinds({ robe: false, hat: 'none', tool: 'ball' }, ['#c2803a', '#4a7ab0', '#6f9a4a'], ['#c23b3b', '#e0b04a', '#3f6fb0'], [FAIR, TAN, DARK], [['short', RED], ['long', CHESTNUT], ['short', BLACK]]),
  farmer: kinds({ robe: false, hat: 'straw', tool: 'pitchfork' }, ['#8a7a4c', '#7a5638', '#5f7a5a'], ['#6b4a2c', '#4f6a4a', '#8a5a3a'], [TAN, FAIR, BROWN], [['short', GREY, 'short'], ['long', STRAW], ['short', BLACK]]),
  blacksmith: kinds({ robe: false, hat: 'none', tool: 'hammer', apron: '#6a4630', wide: true }, ['#8c8478', '#74503c', '#5c6470'], ['#4a3222', '#4a3222', '#4a3222'], [TAN, DARK, FAIR], [['bald', CHESTNUT, 'long'], ['short', BLACK, 'short'], ['long', RED]]),
  innkeeper: kinds({ robe: false, hat: 'none', tool: 'mug', apron: '#ece6d6', wide: true }, ['#7c4a34', '#46705a', '#8a6a3a'], ['#c9b98a', '#c9b98a', '#c9b98a'], [FAIR, TAN, BROWN], [['bald', RED, 'short'], ['long', CHESTNUT], ['short', BLACK, 'short']]),
  noble: kinds({ robe: true, hat: 'beret', tool: 'none' }, ['#5b3a86', '#8a2438', '#1f5a70'], ['#e6c35a', '#ecd48a', '#e0e0e8'], [FAIR, BROWN, TAN], [['short', BLACK, 'short'], ['long', BLACK], ['long', STRAW]]),
  minstrel: kinds({ robe: false, hat: 'beret', tool: 'lute' }, ['#3f8a5a', '#b0502e', '#a83a68'], ['#e0b04a', '#2f6a8a', '#e6d06a'], [TAN, FAIR, DARK], [['long', CHESTNUT], ['long', RED], ['short', BLACK, 'short']]),
  bartender: kinds({ robe: false, hat: 'none', tool: 'mug', apron: '#2c2d34', outfit: 'vest' }, ['#5a5e6c', '#7a3350', '#34556a'], ['#c9a13b', '#c9a13b', '#c9a13b'], [BROWN, FAIR, TAN], [['short', BLACK, 'short'], ['long', '#4a86c8'], ['bald', BLACK, 'long']]),
  scientist: kinds({ robe: true, hat: 'none', tool: 'ledger', glasses: true, painted: '#2a6f9c' }, ['#eceae4', '#e4e8ea', '#eceae4'], ['#5fb2c8', '#7ac0a0', '#8a9cc8'], [FAIR, DARK, TAN], [['short', GREY], ['long', BLACK], ['short', CHESTNUT, 'short']]),
  officeWorker: kinds({ robe: false, hat: 'none', tool: 'none', outfit: 'suit' }, ['#3c4560', '#5b4a52', '#4a5a56'], ['#b8434a', '#d9b04a', '#4a8ab8'], [TAN, FAIR, DARK], [['short', BLACK], ['long', CHESTNUT], ['short', GREY, 'short']]),
  cowhand: kinds({ robe: false, hat: 'wide', tool: 'lasso', outfit: 'waistcoat' }, ['#6a4a34', '#4c5f74', '#7a5a2c'], ['#b03a30', '#c9a13b', '#3f7a6a'], [TAN, BROWN, FAIR], [['short', CHESTNUT, 'short'], ['long', BLACK], ['short', STRAW]]),
  sheriff: kinds({ robe: false, hat: 'wide', tool: 'star', outfit: 'duster' }, ['#7c6248', '#4a4e58', '#6a3f34'], ['#8c2f2a', '#2f5d7c', '#c9a13b'], [FAIR, DARK, TAN], [['short', GREY, 'short'], ['long', BLACK], ['short', CHESTNUT, 'short']]),
  prospector: kinds({ robe: false, hat: 'wide', tool: 'pick', outfit: 'waistcoat', wide: true }, ['#8a6a3c', '#66705a', '#84503c'], ['#a8442f', '#b8863a', '#4f6a7c'], [TAN, FAIR, BROWN], [['short', GREY, 'long'], ['bald', RED, 'long'], ['long', BLACK]]),
  sailor: kinds({ robe: false, hat: 'kerchief', tool: 'lasso', outfit: 'sailor' }, ['#4a6484', '#6a4a3a', '#4f6a52'], ['#c0392f', '#2f6f9c', '#d9a53a'], [TAN, DARK, FAIR], [['short', CHESTNUT, 'short'], ['long', BLACK], ['short', STRAW]]),
  seaCaptain: kinds({ robe: false, hat: 'tricorn', tool: 'spyglass', outfit: 'frock' }, ['#2f4680', '#7c2a30', '#2f5f56'], ['#d8b04a', '#e0c060', '#d8b04a'], [FAIR, BROWN, TAN], [['long', GREY, 'long'], ['long', BLACK], ['short', RED, 'short']]),
  shipCook: kinds({ robe: false, hat: 'toque', tool: 'ladle', apron: '#ece6d6', wide: true, outfit: 'sailor' }, ['#5a6f86', '#8a5a3a', '#6a5a7a'], ['#b8433a', '#3f7a6a', '#c9a13b'], [BROWN, FAIR, TAN], [['short', BLACK, 'long'], ['bald', RED, 'short'], ['short', GREY, 'long']]),
  astronaut: kinds({ robe: false, hat: 'bowl', tool: 'none', outfit: 'spacesuit' }, ['#e6e2d6', '#d8843c', '#9ab0c8'], ['#d9762f', '#2f6f9c', '#e0b43c'], [BROWN, FAIR, TAN], [['short', BLACK], ['long', RED], ['short', GREY, 'short']]),
  pilot: kinds({ robe: false, hat: 'none', tool: 'mug', outfit: 'flightsuit' }, ['#5c6b4a', '#6a4434', '#3f4c66'], ['#d9a53a', '#c0392f', '#e0e0e8'], [TAN, DARK, FAIR], [['short', CHESTNUT], ['long', BLACK], ['short', STRAW, 'short']]),
  starTraveler: kinds({ robe: true, hat: 'feelers', tool: 'basket' }, ['#3f5a8a', '#7a3a6a', '#4a6a4a'], ['#e0b43c', '#7ad0c0', '#e08a4a'], ['#7fb86a', '#6fa6d8', '#b48ad0'], [['bald', BLACK], ['bald', BLACK], ['bald', BLACK]]),
  accordionist: kinds({ robe: false, hat: 'straw', tool: 'accordion', outfit: 'checkered' }, ['#a8433a', '#3f6f9c', '#5a7a3a'], ['#c0392f', '#2f6fb0', '#e0a83a'], [BROWN, TAN, DARK], [['short', BLACK, 'short'], ['short', GREY, 'short'], ['long', BLACK]]),
  festivalDancer: kinds({ robe: true, hat: 'straw', tool: 'none' }, ['#d2466a', '#e0a02c', '#3f8f9c'], ['#f0d060', '#c0392f', '#f2e6c8'], [TAN, DARK, FAIR], [['long', BLACK], ['long', BLACK], ['long', CHESTNUT]]),
  foodSeller: kinds({ robe: true, hat: 'kerchief', tool: 'basket', apron: '#e8b84a' }, ['#f0e9da', '#ece2cc', '#f2ecdf'], ['#d8a02c', '#c0392f', '#3f7fb0'], [DARK, BROWN, DARK], [['long', BLACK], ['long', GREY], ['short', BLACK]]),
  riverFisher: kinds({ robe: false, hat: 'straw', tool: 'rod' }, ['#4f7a6a', '#8a6a44', '#5a6f8c'], ['#c9a13b', '#3f7a6a', '#b8433a'], [BROWN, TAN, DARK], [['short', BLACK], ['short', GREY, 'long'], ['long', BLACK]]),
  constable: kinds({ robe: false, hat: 'helmet', tool: 'lantern', outfit: 'overcoat' }, ['#2c3450', '#2c3450', '#2c3450'], ['#b8c0cc', '#b8c0cc', '#b8c0cc'], [FAIR, DARK, TAN], [['short', CHESTNUT, 'short'], ['short', BLACK], ['long', RED]]),
  lamplighter: kinds({ robe: false, hat: 'cap', tool: 'lampPole', outfit: 'waistcoat' }, ['#5a4a3a', '#46505a', '#5a5a40'], ['#8a4436', '#3f5a6a', '#7a6a3a'], [TAN, FAIR, BROWN], [['short', GREY, 'short'], ['short', BLACK], ['long', STRAW]]),
  newsSeller: kinds({ robe: false, hat: 'cap', tool: 'papers', outfit: 'waistcoat' }, ['#6a5a48', '#4a5a4a', '#5c4a5a'], ['#4a4438', '#6a3a30', '#3a4a5a'], [FAIR, BROWN, TAN], [['short', RED], ['long', BLACK], ['short', STRAW]]),
  chimneySweep: kinds({ robe: false, hat: 'cap', tool: 'brush' }, ['#3a3638', '#443c38', '#363a40'], ['#2a282a', '#4a3a30', '#30343c'], [TAN, DARK, FAIR], [['short', BLACK], ['short', BLACK], ['long', CHESTNUT]]),
  // Out of bed and on the way to the river.
  sleepwalker: kinds({ robe: true, hat: 'nightcap', tool: 'candle' }, ['#e8e4da', '#dce4ea', '#f0e4dc'], ['#7a9ac0', '#c08a9a', '#8ab09a'], [FAIR, BROWN, TAN], [['short', GREY, 'long'], ['long', BLACK], ['long', RED]]),
  crossLady: kinds({ robe: true, hat: 'coif', tool: 'basket', glasses: true, wide: true, outfit: 'gown' }, ['#5a3f5e', '#3f4f5e', '#5e4a3a'], ['#eadfc8', '#e6dce6', '#efe6d4'], [FAIR, TAN, DARK], [['long', GREY], ['long', GREY], ['long', GREY]]),
} as const satisfies Partial<Record<Thing, Three<Folk>>>;
export type FolkName = keyof typeof FOLK;
export const FOLK_NAMES = Object.keys(FOLK) as FolkName[];

const tone = (hex: string, by: number) => css(shade(rgbOf(hex), by));
const [IRON, STEEL, GOLD, PAPER, INK] = ['#6f757f', '#b4bcc8', '#d9ab48', '#f0e6cc', '#2a211b'];

// ---------- from the front ----------

function front(ctx: Ctx, w: number, h: number, f: Folk) {
  // A child has a larger head on a smaller body.
  const small = h < 40;
  const [x, head] = [w * 0.47, small ? 6 : 6.4];
  const [chin, hips, half] = [head * 2 + 2, h * (small ? 0.68 : 0.62), f.wide ? 8.5 : 7];
  const [skin, cloth] = [f.skin, f.cloth];
  if (f.hair === 'long') { oval(ctx, tone(f.hairColor, 0.8), x, head + 3, head + 1.6, head + 2); dot(ctx, tone(f.hairColor, 0.8), x - head - 1, head + 3, head * 2 + 2, head + 4); }
  if (f.robe) for (let y = Math.floor(chin); y < h; y++) { const k = (y - chin) / (h - chin); const r = half * (0.86 + k * 0.42); dot(ctx, y > h - 4 ? f.accent : cloth, x - r, y, r * 2, 1); dot(ctx, tone(cloth, 0.72), x + r * 0.45, y, r * 0.55, 1); }
  else {
    for (const s of [-1, 1]) { dot(ctx, tone(cloth, s < 0 ? 0.66 : 0.52), x + (s < 0 ? -half * 0.8 : 1), hips, half * 0.8 - 1, h - hips - 3); dot(ctx, '#4e3626', x + (s < 0 ? -half * 0.8 - 1 : 1), h - 4, half * 0.8, 4); }
    dot(ctx, cloth, x - half, chin, half * 2, hips - chin + 3); dot(ctx, tone(cloth, 0.76), x + half * 0.4, chin, half * 0.6, hips - chin + 3);
    dot(ctx, '#54381f', x - half, hips - 1, half * 2, 2); dot(ctx, GOLD, x - 1, hips - 1, 2, 2);
  }
  dot(ctx, tone(cloth, 1.2), x - half, chin, half * 1.2, 1);
  if (f.robe) dot(ctx, f.accent, x - 1, chin, 3, h - chin - 4);
  if (f.hat === 'kettle') { dot(ctx, f.accent, x - 4, chin + 2, 8, hips - chin + 4); dot(ctx, GOLD, x - 1, chin + 4, 2, 8); dot(ctx, GOLD, x - 3, chin + 6, 6, 2); }
  if (f.apron) { dot(ctx, f.apron, x - half * 0.65, chin + 4, half * 1.3, hips - chin + 9); dot(ctx, tone(f.apron, 0.8), x - half * 0.65, hips, half * 1.3, 1); }
  // Arms, down or to what they hold.
  const [left, right]: [number, number][] = f.tool === 'ledger' ? [[x - 5, hips - 5], [x + 6, hips - 5]] : f.tool === 'lute' ? [[x - 6, hips - 2], [x + 9, chin + 7]] : f.tool === 'none' || f.tool === 'basket' ? [[x - half - 2, hips], [x + half + 2, hips]] : [[x - half - 2, hips], [x + half + 3, hips - 7]];
  for (const [s, to] of [[-1, left!], [1, right!]] as const) { line(ctx, tone(cloth, s < 0 ? 1.08 : 0.8), x + s * half, chin + 3, to[0], to[1] - 1, 5, 4); oval(ctx, skin, to[0], to[1], 2.4, 2.4); }
  // The head.
  oval(ctx, skin, x, head + 2, head, head + 0.6); oval(ctx, tone(skin, 0.86), x + head * 0.6, head + 3, head * 0.4, head * 0.7);
  if (f.hair !== 'bald') { oval(ctx, f.hairColor, x, head - 2, head + 0.6, head * 0.6); dot(ctx, f.hairColor, x - head - 0.5, head - 2, 2, f.hair === 'long' ? head + 4 : 4); dot(ctx, f.hairColor, x + head - 1.5, head - 2, 2, f.hair === 'long' ? head + 4 : 4); }
  if (f.beard !== 'none') { const long = f.beard === 'long' ? 6 : 2; oval(ctx, f.hairColor, x, head * 2 + 0.5, head * 0.72, 3); if (long > 2) line(ctx, f.hairColor, x, head * 2, x, head * 2 + long, 7, 3); }
  for (const s of [-1, 1]) { dot(ctx, '#f6f0e4', x + s * 3 - 1, head + 1, 2, 2); dot(ctx, INK, x + s * 3 - (s < 0 ? 0 : 1), head + 1, 1, 2); }
  if (f.glasses) for (const s of [-1, 1]) { for (const [a, b, c, d] of [[-2, 0, 5, 1], [-2, 4, 5, 1], [-2, 0, 1, 5], [2, 0, 1, 5]] as const) dot(ctx, GOLD, x + s * 3 + a, head + b, c, d); }
  dot(ctx, tone(skin, 0.6), x - 1, head * 2 - 1, 3, 1);
  hatFront(ctx, x, head, f);
  toolFront(ctx, x, chin, hips, h, half, right!, f);
}
/** The straw of a hat, or as it was painted. */
const straw = ({ painted }: Folk, own: string, by: number) => (painted ? tone(painted, by) : own);
function hatFront(ctx: Ctx, x: number, head: number, f: Folk) {
  const { hat, accent } = f;
  const crown = (c: string, wide: number, up: number, y: number) => { oval(ctx, tone(c, 0.8), x, y, wide, up); oval(ctx, c, x - 1, y - 1, wide - 1, up - 1); };
  if (hat === 'cap') { crown(accent, head + 1, 4.5, head - 2.5); dot(ctx, tone(accent, 0.7), x - head - 1, head - 1, head * 2 + 3, 2); }
  if (hat === 'coif') { crown(accent, head + 1.6, 5, head - 2); for (const s of [-1, 1]) dot(ctx, tone(accent, 0.9), x + s * (head + 0.5) - 1, head - 2, 2, 8); }
  if (hat === 'straw') { crown(straw(f, '#d9b45c', 1), head * 0.85, 5, head - 4); oval(ctx, straw(f, '#b08a3a', 0.75), x, head - 1, head + 6, 2.4); oval(ctx, straw(f, '#e2c06c', 1.12), x, head - 2, head + 5.6, 1.8); dot(ctx, '#8a4436', x - head * 0.8, head - 4, head * 1.6, 1); }
  if (hat === 'wide') { crown('#7a5636', head * 0.95, 6, head - 5); dot(ctx, accent, x - head * 0.95, head - 3, head * 1.9, 2); oval(ctx, '#4a3220', x, head - 0.6, head + 6, 2.2); oval(ctx, '#8c6642', x, head - 1.6, head + 5.6, 1.6); }
  if (hat === 'kerchief') { crown(accent, head + 0.8, 4.6, head - 2.6); dot(ctx, tone(accent, 0.7), x - head - 0.6, head - 1.6, head * 2 + 1.4, 2); line(ctx, accent, x - head, head - 1, x - head - 5, head + 4, 3, 1); }
  if (hat === 'tricorn') { crown('#3a3440', head * 0.9, 5, head - 4); for (let k = -head - 5; k <= head + 5; k++) { const up = 5 - Math.abs(k) * 0.42; dot(ctx, '#2c2732', x + k, head - 1.6 - up, 1, up + 1.6); dot(ctx, accent, x + k, head - 2.2 - up, 1, 1); } }
  if (hat === 'bowl') { ctx.globalAlpha = 0.34; oval(ctx, '#b0d8e8', x, head + 1, head + 3.4, head + 3.4); ctx.globalAlpha = 1; for (const [a, b] of [[-head * 0.7, -head * 0.5], [-head * 0.4, -head * 0.8], [-head * 0.85, -head * 0.1]] as const) dot(ctx, '#ffffff', x + a, head + b, 2, 1); dot(ctx, '#9aa1ae', x - head - 1, head * 2 + 1, head * 2 + 2, 2); }
  if (hat === 'feelers') for (const s of [-1, 1]) { line(ctx, tone(f.skin, 0.8), x + s * 3, head - 4, x + s * 6, 2, 1.6); oval(ctx, accent, x + s * 6, 2, 2); }
  if (hat === 'helmet') { crown('#2c3248', head * 0.96, 7, head - 5); dot(ctx, '#1c2030', x - head - 1.6, head - 1.6, head * 2 + 3.4, 2); dot(ctx, STEEL, x - 1, head - 8, 3, 4); dot(ctx, STEEL, x - 1, Math.max(0, head - 13), 2, 2); }
  if (hat === 'nightcap') { crown(accent, head + 0.8, 5, head - 2.6); dot(ctx, '#f0eee8', x - head - 0.6, head - 1.6, head * 2 + 1.4, 2); line(ctx, accent, x + 2, head - 5, x + head + 3, head - 2, 5, 3); line(ctx, accent, x + head + 3, head - 2, x + head + 4, head + 5, 3, 2); oval(ctx, '#ffffff', x + head + 4, head + 7, 2); }
  if (hat === 'toque') { dot(ctx, '#e6e2d6', x - head * 0.9, head - 6, head * 1.8, 5); for (const [d, r] of [[-3.6, 3.4], [0, 4.2], [3.6, 3.4]] as const) oval(ctx, '#f6f3ea', x + d, head - 7, r, 3.2); }
  if (hat === 'kettle') { crown(STEEL, head, 5.4, head - 3); oval(ctx, IRON, x, head - 0.5, head + 3.4, 2); dot(ctx, '#e4eaf2', x - 3, head - 7, 2, 3); }
  if (hat === 'beret') { oval(ctx, tone(accent, 0.75), x + 1, head - 3, head + 2.6, 4); oval(ctx, accent, x, head - 4, head + 2, 3.2); line(ctx, '#f0ead8', x + head - 1, head - 4, x + head + 5, head - 8, 3, 1); }
}
function toolFront(ctx: Ctx, x: number, chin: number, hips: number, h: number, half: number, [hx, hy]: [number, number], { tool, accent, painted, cloth }: Folk) {
  switch (tool) {
    case 'spear':
      line(ctx, WOOD[3]!, hx, h - 1, hx, 5, 2); line(ctx, STEEL, hx, 9, hx, 0, 5, 1); oval(ctx, WOOD[0]!, hx, hy, 1.6);
      for (let k = 0; k < 15; k++) { const r = 6.5 * (1 - Math.max(0, k - 7) / 9); dot(ctx, STEEL, x - half - 3 - r, hips - 10 + k, r * 2, 1); dot(ctx, accent, x - half - 2 - r, hips - 9 + k * 0.86, r * 2 - 2, 1); }
      dot(ctx, GOLD, x - half - 4, hips - 7, 2, 9); dot(ctx, GOLD, x - half - 7, hips - 5, 8, 2);
      break;
    case 'scales':
      dot(ctx, GOLD, hx - 6, hy - 1, 12, 1); for (const s of [-1, 1]) { line(ctx, GOLD, hx + s * 5, hy, hx + s * 5, hy + 6, 1); oval(ctx, GOLD, hx + s * 5, hy + 7, 2.8, 1.6); }
      oval(ctx, '#7a5230', x - half * 0.6, hips + 3, 3, 3.6); dot(ctx, GOLD, x - half * 0.6 - 1, hips, 2, 1);
      break;
    case 'ledger':
      dot(ctx, painted ?? '#7a2f2a', x - 7, hips - 10, 14, 8); dot(ctx, PAPER, x - 6, hips - 11, 6, 7); dot(ctx, PAPER, x + 1, hips - 11, 5, 7); for (let k = 0; k < 3; k++) for (const at of [-5, 2]) dot(ctx, '#8a7a64', x + at, hips - 9 + k * 2, 4, 1);
      line(ctx, '#f6f2ea', x + 5, hips - 6, x + 10, hips - 16, 1, 3);
      break;
    case 'sun':
      line(ctx, '#a8803a', hx, h - 1, hx, 8, 2); oval(ctx, tone(accent, 0.8), hx, 6, 5); oval(ctx, '#ffe08a', hx, 6, 3); for (let k = 0; k < 8; k++) dot(ctx, GOLD, hx + Math.cos(k * 0.785) * 5.5 - 0.5, 6 + Math.sin(k * 0.785) * 5.5 - 0.5, 1, 1);
      break;
    case 'basket':
      for (let k = 0; k < 8; k++) dot(ctx, k % 2 ? '#a87c42' : '#c89a56', x + half - 1, hips - 1 + k, 10, 1); for (const [k, c] of ['#c23b3b', '#e0b04a', '#7a9a45'].entries()) oval(ctx, c, x + half + 1 + k * 3, hips - 2, 2);
      break;
    case 'ball': oval(ctx, tone(accent, 0.75), hx + 1, hy - 2, 4.2); oval(ctx, accent, hx + 0.5, hy - 2.5, 3.4); dot(ctx, '#ffffff', hx - 1, hy - 5, 1, 1); break;
    case 'pitchfork':
      line(ctx, WOOD[3]!, hx, h - 1, hx, 10, 2); dot(ctx, IRON, hx - 4, 9, 9, 2); for (const s of [-4, 0, 4]) dot(ctx, STEEL, hx + s, 1, 1, 9);
      break;
    case 'hammer': line(ctx, WOOD[3]!, hx, hy + 4, hx, hy - 9, 2); dot(ctx, IRON, hx - 5, hy - 13, 11, 6); dot(ctx, STEEL, hx - 5, hy - 13, 11, 1); break;
    case 'mug': dot(ctx, WOOD[4]!, hx - 3, hy - 6, 7, 8); dot(ctx, WOOD[1]!, hx - 3, hy - 3, 7, 1); dot(ctx, WOOD[2]!, hx + 4, hy - 4, 2, 4); dot(ctx, '#fbf6e6', hx - 4, hy - 8, 9, 3); break;
    case 'lute': line(ctx, WOOD[1]!, x - 2, hips - 3, x + 12, chin + 4, 3); line(ctx, WOOD[2]!, x + 11, chin + 5, x + 15, chin + 5, 3, 2); oval(ctx, '#7a4a22', x - 4, hips - 2, 7, 5.6); oval(ctx, '#cf9a55', x - 4, hips - 2.5, 6, 4.6); oval(ctx, INK, x - 3, hips - 3, 1.6); break;
    case 'lasso': for (const [r, c] of [[5.4, '#8a6a3a'], [4.4, '#d0ae74'], [2.6, '#8a6a3a']] as const) oval(ctx, c, hx + 1, hy + 4, r * 0.72, r); oval(ctx, tone(cloth, 0.6), hx + 1, hy + 4, 1.3, 2); break;
    case 'star': dot(ctx, GOLD, x - half * 0.7, chin + 5, 5, 2); dot(ctx, GOLD, x - half * 0.7 + 1, chin + 3, 3, 6); dot(ctx, '#ffe9a8', x - half * 0.7 + 2, chin + 5, 1, 2); break;
    case 'spyglass': line(ctx, '#8c6a20', hx - 1, hy + 1, hx + 9, hy - 6, 5); line(ctx, GOLD, hx - 1, hy, hx + 9, hy - 7, 3, 4); dot(ctx, '#ecd07a', hx + 3, hy - 5, 2, 4); break;
    case 'accordion': for (let k = 0; k < 5; k++) dot(ctx, k % 2 ? tone(accent, 0.7) : accent, hx - 13 + k * 2.4, hy - 4, 2.4, 9); for (const x of [-16, -1]) { dot(ctx, INK, hx + x, hy - 5, 3, 11); dot(ctx, PAPER, hx + x + 1, hy - 4, 1, 9); } break;
    case 'rod': line(ctx, WOOD[3]!, hx - 1, hy + 4, hx + 8, hy - 24, 1.6, 1); line(ctx, PAPER, hx + 8, hy - 24, hx + 10, hy - 6, 0.7); oval(ctx, STEEL, hx + 10, hy - 3, 1.8, 3.4); break;
    case 'lantern': dot(ctx, IRON, hx - 1, hy - 1, 3, 2); dot(ctx, IRON, hx - 4, hy + 1, 9, 10); dot(ctx, '#ffd878', hx - 2, hy + 3, 5, 6); dot(ctx, '#fff6cc', hx - 1, hy + 4, 2, 3); break;
    case 'lampPole': line(ctx, WOOD[3]!, hx, hy + 14, hx, hy - 16, 2, 1.4); dot(ctx, IRON, hx - 1, hy - 19, 3, 4); oval(ctx, '#f8a83c', hx + 0.5, hy - 21, 2.2, 3); oval(ctx, '#ffe9a0', hx + 0.5, hy - 20, 1.1, 1.6); break;
    case 'papers': dot(ctx, PAPER, hx - 5, hy - 9, 10, 12); dot(ctx, tone(PAPER, 0.8), hx - 5, hy - 3, 10, 1); dot(ctx, INK, hx - 4, hy - 8, 8, 2); for (const y of [-5, -1, 1]) dot(ctx, '#8a7a64', hx - 4, hy + y, 8, 1); break;
    case 'brush': line(ctx, WOOD[3]!, hx, hy + 14, hx, hy - 14, 1.6); for (let k = 0; k < 9; k++) { const t = (k / 9) * Math.PI * 2; line(ctx, INK, hx, hy - 14, hx + Math.cos(t) * 5.4, hy - 14 + Math.sin(t) * 5.4, 1.4, 1); } oval(ctx, IRON, hx, hy - 14, 1.8); break;
    case 'candle': dot(ctx, GOLD, hx - 4, hy - 2, 9, 2); dot(ctx, PAPER, hx - 1, hy - 9, 3, 7); oval(ctx, '#f8a83c', hx + 0.5, hy - 12, 1.6, 2.6); break;
    case 'ladle': line(ctx, IRON, hx, hy + 2, hx, hy - 9, 1.6); oval(ctx, IRON, hx + 1, hy - 11, 4, 3); oval(ctx, STEEL, hx + 1, hy - 12, 3.4, 2); break;
    case 'pick': line(ctx, WOOD[3]!, hx, hy + 9, hx, hy - 12, 2); line(ctx, IRON, hx - 7, hy - 9, hx, hy - 13, 2, 3); line(ctx, STEEL, hx, hy - 13, hx + 7, hy - 9, 3, 2); break;
    case 'none': break;
  }
}

type Fronts = Partial<Record<Thing, { wide: number; draw(ctx: Ctx, w: number, h: number, seed: number): void }>>;
export const FOLK_FRONTS: Fronts = Object.fromEntries(FOLK_NAMES.map((name) => [name, { wide: name === 'child' ? 0.7 : 0.95, draw: (ctx: Ctx, w: number, h: number, seed: number) => front(ctx, w, h, dressed(FOLK[name][seed % 3]!, worn())) }]));

// ---------- from above ----------

/** Looking south: shoulders, two hands before them, the head or the hat, and what they hold. */
function above(ctx: Ctx, f: Folk, small: boolean) {
  const m = DOTS / 2;
  const k = small ? 0.7 : 1;
  const [wide, deep] = [(f.wide ? 10 : 9) * k, (f.robe ? 6.4 : 5) * k];
  const at = (x: number, y: number) => [m + x * k, m + y * k] as const;
  oval(ctx, tone(f.cloth, 0.7), m, m, wide, deep); oval(ctx, f.cloth, m - 0.5, m - 0.6, wide - 1, deep - 1);
  for (const s of [-1, 1]) { const [x0, y0] = at(s * 7.4, 1); const [x1, y1] = at(s * (f.tool === 'ledger' ? 3.4 : 7), 7); line(ctx, tone(f.cloth, s < 0 ? 1.1 : 0.84), x0, y0, x1, y1, 4 * k, 3 * k); oval(ctx, f.skin, x1, y1 + 1, 1.8 * k); }
  if (f.apron) dot(ctx, f.apron, m - 4 * k, m + 3 * k, 8 * k, 3 * k);
  const [hx, hy] = at(-7, 8);
  switch (f.tool) {
    case 'spear': { const [sx, sy] = at(8, 7); dot(ctx, STEEL, sx - 5, sy, 10, 3); dot(ctx, f.accent, sx - 4, sy + 1, 8, 1); line(ctx, WOOD[3]!, hx, hy - 3, hx, hy + 1, 3); oval(ctx, STEEL, hx, hy, 1.8); break; }
    case 'scales': dot(ctx, GOLD, hx - 5, hy + 1, 10, 1); for (const s of [-1, 1]) oval(ctx, GOLD, hx + s * 5, hy + 1, 2.6); break;
    case 'ledger': dot(ctx, f.painted ?? '#7a2f2a', m - 6, m + 6, 12, 7); dot(ctx, PAPER, m - 5, m + 6, 5, 6); dot(ctx, PAPER, m + 1, m + 6, 4, 6); for (let i = 0; i < 2; i++) for (const x of [-4, 2]) dot(ctx, '#8a7a64', m + x, m + 8 + i * 2, 3, 1); break;
    case 'sun': oval(ctx, f.painted ?? GOLD, hx, hy, 3.6); oval(ctx, '#ffe08a', hx, hy, 2); break;
    case 'basket': { const [bx, by] = at(9.5, 5); oval(ctx, '#8a6432', bx, by, 4.6); oval(ctx, '#c89a56', bx, by, 3.8); for (const [dx, dy, c] of [[-1, -1, '#c23b3b'], [1.4, 0, '#e0b04a'], [-0.6, 1.6, '#7a9a45']] as const) oval(ctx, c, bx + dx, by + dy, 1.5); break; }
    case 'ball': oval(ctx, f.accent, hx, hy + 1, 2.8); dot(ctx, '#ffffff', hx - 1, hy, 1, 1); break;
    case 'pitchfork': line(ctx, WOOD[3]!, hx, hy - 9, hx, hy, 2); dot(ctx, IRON, hx - 3, hy, 7, 1); for (const s of [-3, 0, 3]) dot(ctx, STEEL, hx + s, hy, 1, 5); break;
    case 'hammer': line(ctx, WOOD[3]!, hx, hy - 2, hx, hy + 3, 2); dot(ctx, IRON, hx - 4, hy + 2, 8, 4); dot(ctx, STEEL, hx - 4, hy + 2, 8, 1); break;
    case 'mug': oval(ctx, WOOD[1]!, hx, hy + 1, 3); oval(ctx, '#fbf6e6', hx, hy + 1, 2); break;
    case 'lute': line(ctx, WOOD[1]!, m - 2, m + 7, m + 13, m + 4, 3, 2); oval(ctx, '#7a4a22', m - 4, m + 7.5, 5.6, 4); oval(ctx, '#cf9a55', m - 4, m + 7.5, 4.6, 3); oval(ctx, INK, m - 3, m + 7.5, 1.2); break;
    case 'lasso': oval(ctx, '#8a6a3a', hx, hy + 1, 4.6); oval(ctx, '#d0ae74', hx, hy + 1, 3.7); oval(ctx, '#8a6a3a', hx, hy + 1, 2.4); oval(ctx, '#d0ae74', hx, hy + 1, 1.2); break;
    case 'star': dot(ctx, GOLD, m + 3, m + 4, 3, 3); dot(ctx, '#ffe9a8', m + 4, m + 5, 1, 1); break;
    case 'spyglass': line(ctx, '#8c6a20', hx, hy - 1, hx, hy + 6, 4); line(ctx, GOLD, hx, hy - 1, hx, hy + 6, 2.4); break;
    case 'accordion': dot(ctx, INK, m - 8, hy - 1, 16, 4); for (let k = 0; k < 5; k++) dot(ctx, k % 2 ? tone(f.accent, 0.7) : f.accent, m - 5 + k * 2, hy - 1, 2, 4); break;
    case 'rod': line(ctx, WOOD[3]!, hx, hy - 2, hx + 3, hy + 12, 1.6, 1); oval(ctx, STEEL, hx + 3, hy + 12, 1.6, 2.6); break;
    case 'lantern': dot(ctx, IRON, hx - 3, hy - 2, 7, 7); dot(ctx, '#ffd878', hx - 2, hy + 3, 5, 2); break;
    case 'lampPole': line(ctx, WOOD[3]!, hx, hy - 3, hx + 2, hy + 6, 2, 1.4); oval(ctx, '#f8a83c', hx + 2, hy + 7, 2); break;
    case 'papers': dot(ctx, PAPER, hx - 4, hy - 2, 9, 7); dot(ctx, INK, hx - 3, hy - 1, 7, 1); dot(ctx, '#8a7a64', hx - 3, hy + 2, 7, 1); break;
    case 'brush': for (let k = 0; k < 9; k++) { const t = (k / 9) * Math.PI * 2; line(ctx, INK, hx, hy + 1, hx + Math.cos(t) * 5.6, hy + 1 + Math.sin(t) * 5.6, 1.4, 1); } oval(ctx, IRON, hx, hy + 1, 1.6); break;
    case 'candle': oval(ctx, GOLD, hx, hy + 1, 3.6); oval(ctx, PAPER, hx, hy + 1, 1.6); oval(ctx, '#f8a83c', hx, hy + 1, 0.9); break;
    case 'ladle': line(ctx, IRON, hx, hy - 3, hx, hy + 1, 1.6); oval(ctx, IRON, hx, hy + 3, 3); oval(ctx, STEEL, hx, hy + 3, 2); break;
    case 'pick': line(ctx, WOOD[3]!, hx, hy - 3, hx, hy + 5, 2); line(ctx, STEEL, hx - 6, hy + 2, hx + 6, hy + 2, 2, 3); break;
    case 'none': break;
  }
  const r = small ? 3.8 : 4.6;
  if (f.hair === 'long') oval(ctx, tone(f.hairColor, 0.8), m, m - 2, r + 0.8, r + 1);
  // The face, seen under the brow.
  oval(ctx, f.skin, m, m + 1.4, r - 0.6, r - 0.4);
  if (f.hair !== 'bald') { oval(ctx, tone(f.hairColor, 0.85), m, m - 0.6, r, r - 0.4); oval(ctx, f.hairColor, m - 0.6, m - 1.2, r - 1.4, r - 1.8); } else oval(ctx, tone(f.skin, 1.2), m - 1, m - 0.6, r - 2, r - 2.4);
  switch (f.hat) {
    case 'cap': oval(ctx, tone(f.accent, 0.8), m, m - 0.4, r + 0.4); oval(ctx, f.accent, m - 0.6, m - 1, r - 1); dot(ctx, tone(f.accent, 0.7), m - 3, m + 3, 6, 2); break;
    case 'coif': oval(ctx, tone(f.accent, 0.85), m, m - 0.8, r + 0.4); oval(ctx, f.accent, m - 0.6, m - 1.4, r - 1); break;
    case 'straw': oval(ctx, straw(f, '#a8822f', 0.75), m, m, 8); oval(ctx, straw(f, '#dcb85e', 1), m - 0.4, m - 0.4, 7.2); oval(ctx, '#8a4436', m, m, 4.6); oval(ctx, straw(f, '#e8cb7e', 1.15), m - 0.4, m - 0.6, 3.8); break;
    case 'wide': oval(ctx, '#5e4229', m, m - 0.6, 7.4, 6); oval(ctx, '#8c6642', m - 0.4, m - 1, 6.6, 5.2); oval(ctx, f.accent, m, m - 1, 4.2, 4.4); oval(ctx, '#a8814f', m, m - 1.4, 3.4, 3.8); dot(ctx, '#6b4a2c', m - 1, m - 4, 2, 4); break;
    case 'kerchief': oval(ctx, tone(f.accent, 0.75), m, m - 0.6, r + 0.5); oval(ctx, f.accent, m - 0.5, m - 1.2, r - 0.8); line(ctx, tone(f.accent, 0.85), m + 1, m - 5, m + 4, m - 9, 3, 1); break;
    case 'tricorn': for (const [c, k] of [[f.accent, 1], ['#2c2732', 0.86]] as const) for (let i = 0; i < 12; i++) { const y = -5 * k + i * k; const half = 7.6 * k * (1 - i / 14); dot(ctx, c, m - half, m + y, half * 2, 1.4); } oval(ctx, '#4a4252', m, m - 1.4, 3.4); break;
    case 'bowl': ctx.globalAlpha = 0.4; oval(ctx, '#b0d8e8', m, m - 0.6, r + 2.4); ctx.globalAlpha = 1; line(ctx, '#ffffff', m - 3, m - 4, m - 5, m - 1, 1.4); break;
    case 'feelers': for (const s of [-1, 1]) { line(ctx, tone(f.skin, 0.8), m + s * 2, m, m + s * 5, m + 3, 1.6); oval(ctx, f.accent, m + s * 5, m + 3.6, 2); } break;
    case 'helmet': oval(ctx, '#1c2030', m, m, 6.6); oval(ctx, '#2c3248', m - 0.4, m - 0.6, 5.4); oval(ctx, '#48506c', m - 1.4, m - 1.8, 2); oval(ctx, STEEL, m, m - 0.4, 1.3); dot(ctx, STEEL, m - 1, m + 4, 3, 2); break;
    case 'nightcap': oval(ctx, tone(f.accent, 0.8), m, m - 0.6, r + 0.5); oval(ctx, f.accent, m - 0.5, m - 1.2, r - 0.8); line(ctx, f.accent, m + 1, m - 2, m + 7, m - 7, 4, 2); oval(ctx, '#ffffff', m + 8, m - 8, 1.9); break;
    case 'toque': oval(ctx, '#cfcabb', m, m - 0.6, r + 1.4); for (const [x, y] of [[-2.4, -2.4], [2.4, -2.4], [0, 1.6], [0, -1]] as const) oval(ctx, '#f6f3ea', m + x, m + y - 0.6, 2.8); break;
    case 'kettle': oval(ctx, IRON, m, m, 6.4); oval(ctx, '#9aa2ae', m, m, 5.6); oval(ctx, STEEL, m - 0.6, m - 0.8, 3.8); oval(ctx, '#e4eaf2', m - 1.4, m - 1.6, 1.4); break;
    case 'beret': oval(ctx, tone(f.accent, 0.75), m + 0.6, m, 6); oval(ctx, f.accent, m, m - 0.6, 4.8); line(ctx, '#f0ead8', m + 3, m - 1, m + 7, m - 6, 2, 1); break;
    case 'none': break;
  }
}
export const FOLK_ABOVES: Partial<Record<Thing, (ctx: Ctx, shape: number) => void>> = Object.fromEntries(FOLK_NAMES.map((name) => [name, (ctx: Ctx, shape: number) => above(ctx, dressed(FOLK[name][shape % 3]!, worn()), name === 'child')]));
