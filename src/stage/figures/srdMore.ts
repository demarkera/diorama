/**
 * The monsters of the D&D rules (SRD) that had no body of their own and stood as a person. A body goes into `SRD_MORE` under
 * its creature name; who it is, by the name on the map, into `SRD_KINDS`. Nothing outside this file has to change.
 */
import type { Look, Rgb } from '../looks.js';
import type { Weapon } from '../people.js';
import type { Kit } from './kit.js';
import type { Stance } from './person.js';

export type SrdBuild = (kit: Kit, stance: Stance, accent: Rgb, weapon?: Weapon, held?: Pick<Look, 'blade' | 'grip'>) => void;

export const SRD_MORE = {
  // 'reef-shark': (kit, stance) => { kit.as('hide', () => kit.ball([96, 108, 122], [0, 30, 0], [34, 12, 10])); },
} satisfies Record<string, SrdBuild>;
export type SrdMoreName = keyof typeof SRD_MORE;

/**
 * Words of a name on the map, in English and in Portuguese, then the creature and how high it is for its token. Without a
 * fourth value only a picture that many kinds share counts (bestiary.ts); with one, only a picture that it fits.
 */
export const SRD_KINDS: [words: string, creature: SrdMoreName, tall: number, art?: RegExp][] = [
  // ['reef shark|tubarão de recife', 'reef-shark', 0.9],
];
/** How far off the ground, in squares. */
export const SRD_ALOFT: Partial<Record<SrdMoreName, number>> = {};
/** Without hands: they use a thing as they cast a spell. */
export const SRD_HANDLESS: ReadonlySet<string> = new Set<SrdMoreName>([]);
