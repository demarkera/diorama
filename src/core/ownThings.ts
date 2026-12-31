/**
 * Pictures a game master uploads to build with (the Build tool): a statue, a table, a rug. They are theirs, for all their
 * games. On the map each is a larger piece, whose letter says its number and size (large.ts); how it stands and its
 * picture are asked of the server, which tells players only of those they see.
 */
import { ownOf, pieceOf, type Turn } from './large.js';
import { partsHigh, partsProblem, type OwnPart } from './ownParts.js';
import type { Scenery } from './scenery.js';

/** In 3D: on the floor, or upright and so many squares high. */
export const OWN_STANDS = {
  lies: { name: 'Lies', high: 0 },
  low: { name: 'Low', high: 0.6 },
  person: { name: 'Person', high: 1.2 },
  tall: { name: 'Tall', high: 1.9 },
  wall: { name: 'Wall', high: 2.6 },
} as const;
export type OwnStands = keyof typeof OWN_STANDS;
export const OWN_STANDS_KEYS = Object.keys(OWN_STANDS) as [OwnStands, ...OwnStands[]];

export interface OwnThing {
  number: number;
  name: string;
  w: number;
  h: number;
  stands: OwnStands;
  /** Of its picture. */
  url: string;
  /** What it is made of: solid in 3D then, and its picture (seen from above, so `stands` is `lies`) only for the flat map. Bad ones are as none. */
  parts?: readonly OwnPart[];
}
/** What a map needs of one, by its number. The name isn't in it: "Statue of the traitor" would tell. */
export type OwnShown = Pick<OwnThing, 'stands' | 'url' | 'parts'>;
export type OwnByNumber = Readonly<Record<number, OwnShown>>;

/** Its parts where the 3D view builds it of them; null where it shows its picture. `w` and `h`: its size, as `ownOf` says it. */
export const goodParts = ({ parts }: Pick<OwnShown, 'parts'>, w: number, h: number): readonly OwnPart[] | null => (parts && !partsProblem(parts, w, h) ? parts : null);
/** How high it is in 3D, in squares: for an app that picks a piece by its picture, or gives cover by it. */
export function ownHigh(shown: Pick<OwnShown, 'stands' | 'parts'>, w: number, h: number): number {
  const parts = goodParts(shown, w, h);
  return parts ? partsHigh(parts) : OWN_STANDS[shown.stands].high;
}

/**
 * How far its picture is turned on the flat map. What stands on one square faces whoever looks and doesn't turn; what is
 * wider goes along its squares, and is never on its head.
 */
export const quartersOf = (stands: OwnStands, w: number, h: number, turn: Turn): number => (stands === 'lies' ? turn : w === 1 && h === 1 ? 0 : turn % 2);

/** The numbers of those that are on a map. */
export function ownNumbersIn(s: Scenery | null): number[] {
  const found = new Set<number>();
  for (const c of new Set(s?.large)) {
    const own = c === '.' ? null : ownOf(pieceOf(c)?.piece ?? 'bed');
    if (own) found.add(own.number);
  }
  return [...found].sort((a, b) => a - b);
}
