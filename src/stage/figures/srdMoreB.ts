/** A second file of SRD bodies: srdMore.ts spreads these into its registers. Helpers come from srdKit.ts, never from srdMore.ts. */
import type { SrdBuild } from './srdKit.js';

export const SRD_MORE_B = {} satisfies Record<string, SrdBuild>;
export const SRD_KINDS_B: [words: string, creature: keyof typeof SRD_MORE_B, tall: number, art: RegExp][] = [];
export const SRD_ALOFT_B = {};
export const SRD_HANDLESS_B: (keyof typeof SRD_MORE_B)[] = [];
