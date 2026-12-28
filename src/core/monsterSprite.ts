/**
 * Sprites of monsters for the 3D fights: a game master has one for a name, and every monster of that name wears it. The
 * name is the one on the map, which the players read too: never that of the stat block behind it.
 */
import { creatureArt } from './art.js';

/** How far off the ground, in squares. */
export const STANDS = { ground: 0, hover: 0.45, high: 1.6 } as const;
/** How high for its size on the map: a wolf is long, not high. */
export const BUILDS = { low: 0.6, normal: 1, tall: 1.35 } as const;
export type Stands = keyof typeof STANDS;
export type Build = keyof typeof BUILDS;
export const STANDS_KEYS = Object.keys(STANDS) as [Stands, ...Stands[]];
export const BUILD_KEYS = Object.keys(BUILDS) as [Build, ...Build[]];

/** One of a game master's own. `picture` changes with every upload. */
export interface MonsterSprite {
  name: string;
  picture: number;
  stands: Stands;
  build: Build;
}

/** "Goblin 2" is a Goblin, and "Wolf 2 by Robin" a "Wolf by Robin". */
export const spriteKind = (name: string): string => name.trim().replace(/\s+/g, ' ').replace(/ \d+(?= by |$)/gi, '');
/** What its sprite is kept under. */
export const spriteKey = (name: string): string => spriteKind(name).toLowerCase();
/** Where to look for one, the first there is: Robin's own wolf, then any wolf. */
export const spriteKeys = (name: string): string[] => [...new Set([spriteKey(name), spriteKey(name).replace(/ by .+$/, '')])];

/** Built-in art (art.ts) of what flies, and of what goes on four legs. */
export const FLYERS = /^(imp|bat|ghost|spectre|harpy|fairy|wyvern|pegasus|barn-owl|angel-wings|magic-swirl)$/;
export const FOUR_LEGS = new Set(['wolf-head', 'bear-head', 'boar', 'lion', 'tiger-head', 'saber-toothed-cat-head', 'horse-head', 'deer-head', 'goat', 'hyena-head', 'elephant-head', 'paw-print', 'unicorn']);
const LOW = new Set(['spider-alt', 'rat', 'snake-tongue', 'scorpion', 'crab', 'frog', 'slime', 'sea-serpent']);

/** Kinds that share a picture with others who fly, or who don't. */
const WALKS = /satyr|dryad|(earth|water|fire) elemental|salamander|xorn/i;
const FLIES = /homunculus|darkmantle|flying sword/i;

export type Body = 'two' | 'four' | 'flying';
/** `type`: "beast", "celestial", where it is known: a monster of the game master's own may have a name that says nothing. */
export function bodyOf(name: string, type = ''): Body {
  const art = creatureArt(name, type) ?? '';
  return (FLYERS.test(art) && !WALKS.test(name)) || FLIES.test(name) ? 'flying' : FOUR_LEGS.has(art) || LOW.has(art) ? 'four' : 'two';
}
/** How a new sprite stands until the game master says otherwise: a bat stays in the air when it gets one. */
export const startsAs = (name: string, body: Body = bodyOf(name)): Pick<MonsterSprite, 'stands' | 'build'> => ({ stands: body === 'flying' ? 'hover' : 'ground', build: body === 'four' ? 'low' : 'normal' });
