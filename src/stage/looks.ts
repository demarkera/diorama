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

export interface Look {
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
