/** What the engine is told: who is there, and what happens. Whoever makes one (recap.ts) decides what may be in it. */
import type { Colors } from './colors.js';
import type { Weapon } from './weaponNames.js';
import type { Area } from './area.js';
import type { Cell, TokenSize } from './cells.js';

/** How a figure stands or lies (bearing.ts). */
export interface Bearing {
  flat: boolean;
  held: 'still' | 'stone' | null;
  /** How many feet over the ground they are; whoever lies is on it. */
  high: number;
}
export const UPRIGHT: Bearing = { flat: false, held: null, high: 0 };
export const sameBearing = (a: Bearing, b: Bearing) => a.flat === b.flat && a.held === b.held && a.high === b.high;

/** What a blow looks like. */
export type Style =
  | 'slash' | 'pierce' | 'blunt' | 'claw' | 'arrow' | 'throw' | 'fire' | 'cold' | 'lightning' | 'acid' | 'poison'
  | 'radiant' | 'necrotic' | 'force' | 'psychic' | 'thunder' | 'magic' | 'heal';

export interface Hurt {
  who: string;
  /** Afterwards, in quarters; null when the players may not see it. */
  health: number | null;
  down: boolean;
  dead: boolean;
  /** Back on their feet. */
  up: boolean;
}

export type Beat =
  | { kind: 'round'; round: number }
  /** The players come back to this map: who is there now, and how they are. Everyone else is not. */
  | { kind: 'scene'; there: Record<string, Cell & { health: number | null; down: boolean; dead: boolean; bearing?: Bearing }> }
  | { kind: 'enter'; who: string; at: Cell; bearing?: Bearing }
  | { kind: 'leave'; who: string }
  /** A druid becomes a beast (`back`: themselves again): one token went as the other came. */
  | { kind: 'shift'; who: string; into: string; at: Cell; back: boolean; bearing?: Bearing }
  | { kind: 'move'; who: string; path: Cell[] }
  | { kind: 'strike'; who: string; target: string | null; label: string; /** What kind of weapon it is, where the app knows it: a greataxe may be called "Fury". */ weapon?: Weapon; style: Style; outcome: 'hit' | 'miss' | 'dodged' | null; crit: boolean; damage: number | null; part: string | null; hurts: Hurt[] }
  | { kind: 'cast'; who: string; target: string | null; name: string; style: Style; damage: number | null; hurts: Hurt[]; area?: Area }
  /** Someone's health changed and the log doesn't say by what. */
  | { kind: 'hurt'; healed: boolean; hurts: Hurt[] }
  /** `gone`: it is over. `bearing`: how they stand or lie from now on, if that is another way. */
  | { kind: 'condition'; who: string; condition: string; gone?: true; bearing?: Bearing }
  /** They are higher or lower from now on. Nothing is shown of it by itself. */
  | { kind: 'height'; who: string; bearing: Bearing };

export interface Actor {
  id: string;
  name: string;
  size: TokenSize;
  color: string;
  imageUrl: string;
  /** What a monster was painted with; without, its own. */
  colors?: Colors | null;
  art: string | null;
  hero: boolean;
  /** What a monster is called, without its number: "Goblin", "Brown Bear by Robin". By this name it finds its sprite (monsterSprite.ts). */
  kind?: string;
  /** The hero whose shape or summons this is ("Brown Bear by Robin"). */
  by: string | null;
  /** A player runs it, whatever its name. */
  played?: true;
  /** Null: they come in later. */
  start: Cell | null;
  /** At the start, in quarters; null when the players may not see it. */
  health: number | null;
  down: boolean;
  dead: boolean;
  /** At the start, by their conditions; not said of who stands as anybody does. */
  bearing?: Bearing;
}

/** On the heroes' side: a hero, their summons or other shape, or whatever else a player runs. */
export const withHeroes = (a: Pick<Actor, 'hero' | 'by' | 'played'>): boolean => a.hero || a.by !== null || a.played === true;

export interface Recap {
  cast: Actor[];
  beats: Beat[];
  result: {
    rounds: number;
    /** Every enemy fell and a hero still stands; false: every hero fell; null: it ended some other way. */
    won: boolean | null;
    lastBlow: { who: string; target: string; label: string } | null;
    dealt: Record<string, number>;
    felled: Record<string, number>;
    /** Heroes who went down at some point, in order. */
    downed: string[];
  };
}
