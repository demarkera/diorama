/**
 * How someone is drawn: a head, an outfit and their colours. Guessed from race and class and from the portrait's
 * colours, and the game master's to change (kept in their browser). Pure, but for that.
 */
import { BEARDS, BUILDS, HAIRS, HEADS, OUTFITS, WEARS, type Guess } from '../core/recapLooks.js';

export type Rgb = [number, number, number];

/** Against a human: how high they stand, how wide the body is, how much of the height is body, how big the head is. */
export const BUILD: Record<(typeof BUILDS)[number], { tall: number; wide: number; body: number; head: number }> = {
  small: { tall: 0.54, wide: 1.02, body: 0.8, head: 1.18 },
  stout: { tall: 0.74, wide: 1.34, body: 0.84, head: 1.14 },
  slim: { tall: 1.02, wide: 0.88, body: 1, head: 0.96 },
  average: { tall: 1, wide: 1, body: 1, head: 1 },
  strong: { tall: 1.1, wide: 1.2, body: 1, head: 1 },
  huge: { tall: 1.24, wide: 1.36, body: 1, head: 1 },
};

/** `wide`: the shoulders; `thick`: hips and legs; `arms`, `neck`: how thick those are; `body`, `head`: how much of the height they are. */
export interface Shape { tall: number; wide: number; thick: number; arms: number; neck: number; body: number; head: number; muscle: number }
const STRENGTH = [
  { tall: 0.98, wide: 0.76, thick: 0.72, arms: 0.66, neck: 0.74, body: 1.05, head: 0.95 },
  { tall: 1, wide: 1, thick: 0.96, arms: 0.96, neck: 1, body: 1, head: 1 },
  { tall: 1.1, wide: 1.26, thick: 1.1, arms: 1.24, neck: 1.3, body: 1.05, head: 0.94 },
  { tall: 1.24, wide: 1.5, thick: 1.24, arms: 1.48, neck: 1.62, body: 1.1, head: 0.88 },
] as const;
export function shapeOf(look: Look): Shape {
  const b = BUILD[look.build];
  const thick = 1 + (b.wide - 1) * 0.75;
  if (look.muscle === undefined) return { ...b, thick, arms: thick, neck: thick, muscle: 1 };
  const s = STRENGTH[look.muscle];
  // Who is short stays short: small people and dwarves.
  if (look.build === 'small') return { ...s, tall: 0.6 + look.muscle * 0.02, body: 0.8, head: 1.16, muscle: look.muscle };
  if (look.build === 'stout') return { ...s, tall: 0.76 + look.muscle * 0.02, wide: s.wide * 1.06, thick: s.thick * 1.1, body: 0.82, head: 1.1, muscle: look.muscle };
  if (look.head === 'elf') return { ...s, tall: 1.06, wide: s.wide * 0.95, body: 1.1, head: 0.92, muscle: look.muscle };
  // A giant's people are large, whatever their scores.
  if (look.build === 'huge') return { ...s, tall: Math.max(1.2, s.tall), wide: s.wide * 1.08, muscle: look.muscle };
  return { ...s, muscle: look.muscle };
}

export interface Look {
  /** From the scores (core/physique.ts). Without it, as wide as `build` says. */
  muscle?: 0 | 1 | 2 | 3;
  build: (typeof BUILDS)[number];
  head: (typeof HEADS)[number];
  wears: (typeof WEARS)[number];
  hair: (typeof HAIRS)[number];
  beard: (typeof BEARDS)[number];
  glasses: boolean;
  outfit: (typeof OUTFITS)[number];
  /** "#rrggbb" */
  skin: string;
  hairColor: string;
  cloth: string;
  /** Of what is in the hand, where they were chosen: its main part, and its grip or its fittings (dye.ts). */
  blade?: string;
  grip?: string;
}

export const hexOf = (c: readonly number[]) => `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;

/** The guess, with the portrait's colours for what it leaves open. */
export function lookOf(guess: Guess, sampled: { cloth?: Rgb; skin?: Rgb; hair?: Rgb } = {}, color = '#8a8f99'): Look {
  // The middle of a portrait may be lamplight, its top a window: only what skin and hair can be is taken from it.
  const skin = sampled.skin && ([sampled.skin[0], Math.max(sampled.skin[1], sampled.skin[0] * 0.66), Math.max(sampled.skin[2], sampled.skin[0] * 0.48)] as Rgb);
  const hair = sampled.hair && sampled.hair[0] >= sampled.hair[1] && sampled.hair[1] >= sampled.hair[2] * 0.9 && !(skin && Math.hypot(...sampled.hair.map((v, i) => v - skin[i]!)) < 70) ? sampled.hair : null;
  return {
    ...guess,
    hair: 'short',
    glasses: false,
    skin: guess.skin ?? (skin ? hexOf(skin) : '#d9a47a'),
    hairColor: guess.hairColor ?? (hair ? hexOf(hair) : '#4a2f20'),
    cloth: sampled.cloth ? hexOf(sampled.cloth) : guess.outfit === 'plate' ? '#8f98a3' : color,
  };
}

const isColor = (v: unknown): v is string => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);

/** Only what still makes sense: the browser's storage may hold anything. */
export function sound(v: unknown): Partial<Look> {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  const lists: Record<string, readonly string[]> = { head: HEADS, wears: WEARS, hair: HAIRS, beard: BEARDS, build: BUILDS, outfit: OUTFITS };
  for (const [key, list] of Object.entries(lists)) if (list.includes(String(o[key]))) out[key] = o[key];
  for (const key of ['skin', 'hairColor', 'cloth', 'blade', 'grip']) if (isColor(o[key])) out[key] = o[key];
  if (typeof o.glasses === 'boolean') out.glasses = o.glasses;
  return out as Partial<Look>;
}
