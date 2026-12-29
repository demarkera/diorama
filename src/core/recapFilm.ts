/**
 * The film of a fight (recap.ts): which beats get how long, and what stands where at any second of it. Pure and
 * without memory: the same second always gives the same picture, so it can be dragged back and forth, and saved.
 */
import { weaponOfStrike } from './weaponNames.js';
import { tokenCells, type Cell } from './cells.js';
import { UPRIGHT, type Actor, type Beat, type Bearing, type Hurt, type Recap } from './story.js';

export interface Shot {
  /** Null: the title at the start, the result at the end. */
  beat: Beat | null;
  kind: 'title' | 'beat' | 'last-blow' | 'end';
  start: number;
  seconds: number;
}

export interface Film {
  recap: Recap;
  shots: Shot[];
  seconds: number;
  /** Everybody before each shot. */
  before: Map<string, Standing>[];
  after: Map<string, Standing>;
}

export interface Standing extends Cell, Bearing {
  here: boolean;
  health: number | null;
  /** Down or dead. */
  out: boolean;
  /** On the floor: out, or by a condition (`flat`). */
  lying: boolean;
  dead: boolean;
  /** Their last blow of this fight with a weapon: it is still in the hand. None yet: what they came with. */
  struck?: Struck;
}
export type Struck = Pick<Extract<Beat, { kind: 'strike' }>, 'label' | 'style' | 'weapon'>;
/** Puts somebody how they are now, on the floor or on their feet. */
export function stand<T extends Standing>(s: T, now: Partial<Standing>): T {
  Object.assign(s, now);
  s.lying = s.out || s.flat;
  return s;
}
const after = (h: Hurt): Partial<Standing> => ({ health: h.health, out: h.down || h.dead, dead: h.dead });

export type Pose = 'idle' | 'walk' | 'windup' | 'strike' | 'cast' | 'hurt' | 'dodge' | 'fall' | 'rise' | 'lying';

export interface OnStage extends Standing {
  id: string;
  pose: Pose;
  /** How far into the pose, 0 to 1. */
  part: number;
  /** Fading in or out, 0 to 1. */
  shown: number;
  /** The way they walk, when no beat says it (liveScene.ts). */
  toward?: Cell;
  /** The way they look while nothing happens, where the table keeps it (facing.ts). */
  looks?: Cell;
}

export interface Scene {
  shot: Shot;
  index: number;
  /** How far into the shot, 0 to 1. */
  part: number;
  actors: OnStage[];
}

/** When in its shot a blow lands. */
export const LANDS = 0.42;

/** A long fight gets a longer film, up to four minutes. */
export const secondsFor = (rounds: number) => Math.min(240, 90 + rounds * 15);
const TITLE = 4.5;
const END = 7;

const steps = (path: Cell[]) => path.slice(1).reduce((n, c, i) => n + Math.hypot(c.x - path[i]!.x, c.y - path[i]!.y), 0);
const falls = (b: Beat) => 'hurts' in b && b.hurts.some((h) => h.down || h.dead || h.up);

export function secondsOf(b: Beat): number {
  switch (b.kind) {
    case 'round': return 1.8;
    case 'scene': return 1.6;
    case 'enter': return 1.5;
    case 'leave': return 0.7;
    case 'shift': return 2.6;
    case 'move': return Math.min(1.8, 0.5 + steps(b.path) * 0.12);
    case 'strike': return (b.outcome === 'miss' || b.outcome === 'dodged' ? 1.4 : b.outcome === 'hit' ? 1.9 : 1.2) + (b.crit ? 0.7 : 0) + (falls(b) ? 1.1 : 0);
    case 'cast': return 2.4 + (b.hurts.length > 1 ? 0.5 : 0) + (falls(b) ? 1 : 0);
    case 'hurt': return falls(b) ? 2 : 1;
    case 'condition': return b.bearing ? 1.6 : 1.1;
    case 'height': return 0;
  }
}

/** What stays when the film gets too long: the higher the later it goes. Falls are never cut. */
function weightOf(b: Beat): number {
  if (falls(b)) return Infinity;
  switch (b.kind) {
    case 'leave': case 'height': return 0;
    case 'condition': return b.bearing && !b.gone ? 5 : 2;
    case 'move': return 1;
    case 'hurt': return 3;
    case 'strike': return b.crit ? 50 : b.outcome === 'hit' ? 10 + (b.damage ?? 0) / 10 : 4;
    case 'cast': return 20 + (b.damage ?? 0) / 10;
    case 'round': return 30;
    case 'enter': return 40;
    case 'scene': return 45;
    case 'shift': return 60;
  }
}

export function filmOf(recap: Recap, { maxSeconds = secondsFor(recap.result.rounds), quiet = [] }: { maxSeconds?: number; /** Conditions that end without a word. */ quiet?: readonly string[] } = {}): Film {
  const { beats, result } = recap;
  const finale = result.lastBlow ? beats.findLastIndex((b) => 'hurts' in b && b.hurts.some((h) => h.dead && h.who === result.lastBlow!.target)) : -1;
  const long = beats.map((b, i) => (i === finale ? 6 : secondsOf(b)));
  // That a condition ends is no news of the fallen, nor when the end of the fight clears it. It still counts for how they stand.
  const then = new Map<string, Standing>(recap.cast.map((a) => [a.id, standing(a)]));
  const kept: boolean[] = beats.map((b) => {
    const news = b.kind !== 'height' && !(b.kind === 'condition' && b.gone && then.get(b.who)?.out);
    apply(then, b);
    return news;
  });
  const cleared = (b: Beat | undefined) => b?.kind === 'height' || (b?.kind === 'condition' && !!b.gone && quiet.includes(b.condition));
  for (let i = beats.length - 1; cleared(beats[i]); i--) kept[i] = false;
  let total = TITLE + END + long.reduce((a, b, i) => a + (kept[i] ? b : 0), 0);
  // The least important go first, spread over the fight and not all from one end.
  const order = beats.map((b, i) => ({ i, weight: i === finale ? Infinity : weightOf(b), spread: (i * 0.618034) % 1 })).sort((a, b) => a.weight - b.weight || a.spread - b.spread);
  for (const { i, weight } of order) {
    if (total <= maxSeconds || weight === Infinity) break;
    if (!kept[i]) continue;
    kept[i] = false;
    total -= long[i]!;
  }
  const speed = Math.min(1, maxSeconds / total);

  const now = new Map<string, Standing>(recap.cast.map((a) => [a.id, standing(a)]));
  const copy = () => new Map([...now].map(([id, s]) => [id, { ...s }]));
  const shots: Shot[] = [];
  const before: Film['before'] = [];
  let at = 0;
  const add = (beat: Beat | null, kind: Shot['kind'], seconds: number) => {
    shots.push({ beat, kind, start: at, seconds: seconds * speed });
    before.push(copy());
    at += seconds * speed;
  };
  add(null, 'title', TITLE);
  beats.forEach((b, i) => {
    // A scene is there at once, as the players find it.
    if (b.kind === 'scene') apply(now, b);
    if (kept[i]) add(b, i === finale ? 'last-blow' : 'beat', long[i]!);
    if (b.kind !== 'scene') apply(now, b);
  });
  add(null, 'end', END);
  return { recap, shots, seconds: at, before, after: copy() };
}

const standing = (a: Actor): Standing => stand({ x: a.start?.x ?? 0, y: a.start?.y ?? 0, here: a.start !== null, health: a.health, out: a.down || a.dead, lying: false, dead: a.dead, ...UPRIGHT }, a.bearing ?? {});

/** After this blow they hold what it was struck with. With a fist or a spell that is what they had. */
export function hold(s: { struck?: Struck }, blow: Struck) {
  const { label, style, weapon } = blow;
  if (weaponOfStrike(blow) !== 'none') s.struck = { label, style, ...(weapon && { weapon }) };
}
function apply(now: Map<string, Standing>, b: Beat) {
  const who = 'who' in b ? now.get(b.who) : undefined;
  if (who && b.kind === 'enter') stand(who, { ...b.at, here: true, ...(b.bearing ?? UPRIGHT) });
  if (who && (b.kind === 'condition' || b.kind === 'height') && b.bearing) stand(who, b.bearing);
  if (who && b.kind === 'strike') hold(who, b);
  if (who && b.kind === 'leave') who.here = false;
  if (who && b.kind === 'shift') {
    who.here = false;
    stand(now.get(b.into)!, { ...b.at, here: true, out: false, dead: false, ...(b.bearing ?? UPRIGHT) });
  }
  if (who && b.kind === 'move') Object.assign(who, b.path.at(-1));
  if (b.kind === 'scene') for (const [id, s] of now) {
    const is = b.there[id];
    stand(s, is ? { x: is.x, y: is.y, here: true, health: is.health, out: is.down || is.dead, dead: is.dead, ...(is.bearing ?? UPRIGHT) } : { here: false });
  }
  if ('hurts' in b) for (const h of b.hurts) {
    const s = now.get(h.who);
    if (s) stand(s, after(h));
  }
}

/** A point along a walk. */
function along(path: Cell[], part: number): Cell {
  let left = steps(path) * part;
  for (let i = 1; i < path.length; i++) {
    const [a, b] = [path[i - 1]!, path[i]!];
    const long = Math.hypot(b.x - a.x, b.y - a.y);
    if (left <= long && long > 0) return { x: a.x + ((b.x - a.x) * left) / long, y: a.y + ((b.y - a.y) * left) / long };
    left -= long;
  }
  return path.at(-1)!;
}

const within = (v: number, from: number, to: number) => Math.min(1, Math.max(0, (v - from) / (to - from)));

/** Which shot a second falls in, and how far into it, 0 to 1. */
export function placeAt(film: Film, second: number): { index: number; part: number } {
  const t = Math.min(Math.max(0, second), film.seconds);
  const index = Math.max(0, film.shots.findLastIndex((s) => s.start <= t));
  const shot = film.shots[index]!;
  return { index, part: shot.seconds > 0 ? Math.min(1, (t - shot.start) / shot.seconds) : 1 };
}

export function sceneAt(film: Film, second: number): Scene {
  const { index, part } = placeAt(film, second);
  return sceneOf(film, index, part);
}

/** A moment of one shot; `part` 1 is its end, not the next one's beginning. */
export function sceneOf(film: { shots: readonly Shot[]; before: readonly ReadonlyMap<string, Standing>[] }, index: number, part: number): Scene {
  const shot = film.shots[index]!;
  const b = shot.beat;
  const actors: OnStage[] = [];
  for (const [id, s] of film.before[index]!) {
    const a: OnStage = { ...s, id, pose: s.lying ? 'lying' : 'idle', part: 0, shown: s.here ? 1 : 0 };
    if (b && 'who' in b && b.who === id) {
      if (b.kind === 'move') Object.assign(a, along(b.path, part), s.lying ? {} : { pose: 'walk', part });
      if (b.kind === 'enter') {
        stand(a, { ...b.at, here: true, ...(b.bearing ?? UPRIGHT) });
        Object.assign(a, { pose: a.lying ? 'lying' : 'idle', shown: within(part, 0, 0.6) });
      }
      if (b.kind === 'condition' && b.bearing) {
        const [falling, going] = [s.out || b.bearing.flat, within(part, 0.1, 0.6)];
        if (going < 1 && falling !== s.lying) Object.assign(a, { pose: falling ? 'fall' : 'rise', part: going, lying: false }, falling ? {} : { high: b.bearing.high });
        else if (going >= 1) Object.assign(stand(a, b.bearing), { pose: falling ? 'lying' : 'idle' });
      }
      if (b.kind === 'leave') a.shown = 1 - part;
      if (b.kind === 'shift') Object.assign(a, s.lying || part < LANDS ? { pose: s.lying ? 'lying' : 'cast', part: within(part, 0, LANDS) } : {}, { shown: part < LANDS ? 1 : 0 });
      if (b.kind === 'strike') hold(a, b);
      if (!s.lying && b.kind === 'strike') Object.assign(a, part < LANDS - 0.08 ? { pose: 'windup', part: within(part, 0, LANDS - 0.08) } : part < 0.7 ? { pose: 'strike', part: within(part, LANDS - 0.08, 0.7) } : {});
      if (!s.lying && b.kind === 'cast' && part < 0.75) Object.assign(a, { pose: 'cast', part: within(part, 0, 0.75) });
    }
    if (b?.kind === 'shift' && b.into === id && part >= LANDS) Object.assign(stand(a, { ...b.at, here: true, out: false, dead: false, ...(b.bearing ?? UPRIGHT) }), { shown: 1, pose: 'cast', part: within(part, LANDS, 0.85) }, a.lying ? { pose: 'lying' } : part > 0.85 ? { pose: 'idle' } : {});
    if (b && 'hurts' in b && part >= LANDS) {
      const h = b.hurts.find((x) => x.who === id);
      if (h) {
        a.health = h.health;
        const falling = h.down || h.dead;
        if (falling && !s.lying) Object.assign(a, { pose: 'fall', part: within(part, LANDS, LANDS + 0.25), lying: part >= LANDS + 0.25, out: part >= LANDS + 0.25, dead: h.dead });
        // Asleep already: they stay as they lie, for good or not.
        else if (falling) Object.assign(a, { out: true, dead: h.dead });
        else if (h.up) Object.assign(a, { out: false }, s.flat ? {} : { pose: 'rise', part: within(part, LANDS, LANDS + 0.3), lying: false });
        else if (!s.lying && part < 0.75 && !(b.kind === 'cast' && b.style === 'heal') && !(b.kind === 'hurt' && b.healed)) Object.assign(a, { pose: 'hurt', part: within(part, LANDS, 0.75) });
      }
    }
    if (b?.kind === 'strike' && b.target === id && !s.lying && (b.outcome === 'miss' || b.outcome === 'dodged') && part > LANDS - 0.1 && part < 0.8) Object.assign(a, { pose: 'dodge', part: within(part, LANDS - 0.1, 0.8) });
    actors.push(a);
  }
  return { shot, index, part, actors };
}

/** The middle of who stands at this cell. */
export function middle(at: Cell, size: Actor['size']): Cell {
  const half = tokenCells(size) / 2;
  return { x: at.x + half, y: at.y + half };
}
