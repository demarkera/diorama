/**
 * A fight to go through by hand (recapFilm.ts): what each shot says, as the table's log would, and the steps that
 * "next" and "back" take. Pure; it knows only what the story does.
 */
import type { Actor, Beat, Hurt, Recap } from './story.js';
import type { Film, Shot } from './recapFilm.js';

export interface Entry {
  /** Which shot it tells of. */
  index: number;
  kind: 'round' | 'action' | 'end';
  /** Who did it, for their colour; a hero's beast is itself. */
  who: string | null;
  title: string;
  detail: string;
  /** Somebody fell in it. */
  falls: boolean;
}

export interface Step {
  /** Its shots, first and last: a round's title goes with what comes after it, a band that appears comes at once. */
  first: number;
  last: number;
}

const list = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);
const sentence = (parts: (string | false | null | undefined)[]) => parts.filter(Boolean).map((p) => `${(p as string)[0]!.toUpperCase()}${(p as string).slice(1)}.`).join(' ');

function entryOf(b: Beat, name: (id: string | null) => string): { title: string; detail: string } {
  const became = (hurts: Hurt[]) => {
    const [fell, up] = [hurts.filter((h) => h.down || h.dead), hurts.filter((h) => h.up)].map((some) => some.map((h) => name(h.who))) as [string[], string[]];
    return [fell.length > 0 && `${list(fell)} ${fell.length > 1 ? 'fall' : 'falls'}`, up.length > 0 && `${list(up)} ${up.length > 1 ? 'are' : 'is'} back up`];
  };
  const towards = (id: string | null, others: Hurt[] = []) => (others.length > 1 ? ` → ${list(others.map((h) => name(h.who)))}` : id && name(id) ? ` → ${name(id)}` : '');
  switch (b.kind) {
    case 'round': return { title: `Round ${b.round}`, detail: '' };
    case 'scene': return { title: 'Back at this place', detail: '' };
    case 'enter': return { title: `${name(b.who)} appears`, detail: '' };
    case 'leave': return { title: `${name(b.who)} is out of sight`, detail: '' };
    case 'move': return { title: `${name(b.who)} moves`, detail: '' };
    case 'shift': return b.back ? { title: `${name(b.into)} is back in their own shape`, detail: '' } : { title: `${name(b.who)} changes shape`, detail: sentence([name(b.into)]) };
    // It has no moment of its own (see filmOf).
    case 'height': return { title: '', detail: '' };
    case 'condition': return { title: `${name(b.who)}: ${b.gone ? 'no longer ' : ''}${b.condition}`, detail: '' };
    case 'strike': {
      const landed = b.outcome === 'miss' ? 'miss' : b.outcome === 'dodged' ? 'dodged' : [b.crit ? 'critical hit' : b.outcome === 'hit' && 'hit', b.part && `in the ${b.part}`, b.damage !== null && `${b.damage} damage`].filter(Boolean).join(', ');
      return { title: `${name(b.who)}: ${b.label || 'Attack'}${towards(b.target)}`, detail: sentence([landed, ...became(b.hurts)]) };
    }
    case 'cast':
      return { title: `${name(b.who)}: ${b.name}${b.target === b.who ? '' : towards(b.target ?? b.hurts[0]?.who ?? null, b.hurts)}`, detail: sentence([b.area?.size, b.damage !== null && `${b.damage} ${b.style === 'heal' ? 'healing' : 'damage'}`, ...became(b.hurts)]) };
    case 'hurt': {
      const said = became(b.hurts).filter(Boolean) as string[];
      return { title: said.length ? list(said) : `${list(b.hurts.map((h) => name(h.who)))} ${b.healed ? 'feels better' : 'is hurt'}`, detail: '' };
    }
  }
}

/** How it ended, in a word. */
export const endOf = (won: Recap['result']['won']) => (won === true ? 'Victory' : won === false ? 'The party has fallen' : 'The fight is over');

/** One line for each shot, but for the title. */
export function entriesOf({ recap, shots }: Film): Entry[] {
  const names = new Map<string, Actor>(recap.cast.map((a) => [a.id, a]));
  const name = (id: string | null) => (id && names.get(id)?.name) || '';
  return shots.flatMap(({ beat: b, kind }, index): Entry[] => {
    if (kind === 'title') return [];
    if (!b) return [{ index, kind: 'end', who: null, title: endOf(recap.result.won), detail: '', falls: false }];
    return [{ index, kind: b.kind === 'round' ? 'round' : 'action', who: 'who' in b ? b.who : null, falls: 'hurts' in b && b.hurts.some((h) => h.down || h.dead), ...entryOf(b, name) }];
  });
}

/** The entries under the round they are of, for reading them. How it ended is no action: endOf says it. */
export function roundsOf(entries: readonly Entry[]): { title: string; entries: Entry[] }[] {
  // A round gone back to, and begun again, is one.
  const rounds = new Map<string, Entry[]>();
  let title = 'Round 1';
  for (const e of entries) {
    if (e.kind === 'round') title = e.title;
    if (e.kind === 'action') rounds.set(title, [...(rounds.get(title) ?? []), e]);
  }
  return [...rounds].map(([title, entries]) => ({ title, entries }));
}

export function stepsOf({ shots }: Film): Step[] {
  const steps: Step[] = [];
  shots.forEach(({ beat: b }, i) => {
    const before = shots[i - 1]?.beat;
    const goesOn = before && (before.kind === 'round' || ((b?.kind === 'enter' || b?.kind === 'leave') && before.kind === b.kind));
    if (goesOn) steps.at(-1)!.last = i;
    else steps.push({ first: i, last: i });
  });
  return steps;
}

/** How far into its shot a step comes to rest: all has happened, and its number is still over the head. */
export function restOf({ beat: b, kind }: Shot): number {
  if (kind === 'title') return 0.5;
  switch (b?.kind) {
    case 'strike': case 'cast': case 'hurt': return 0.82;
    case 'round': case 'condition': return 0.6;
    case 'shift': return 0.9;
    default: return 1;
  }
}

/** Where a replay is: a shot, and how far into it, 0 to 1. Not a second: the end of a shot is the next one's beginning. */
export interface Playhead {
  index: number;
  part: number;
}

export const stepAt = (steps: Step[], index: number) => Math.max(0, steps.findIndex((s) => index <= s.last));
const restAt = (film: Film, step: Step): Playhead => ({ index: step.last, part: restOf(film.shots[step.last]!) });

/** What "next" plays: the rest of an action that was stopped halfway, else the one after it. Null at the end. */
export function nextStep(film: Film, steps: Step[], at: Playhead, running: boolean): { from: Playhead; until: Playhead } | null {
  const now = stepAt(steps, at.index);
  const rest = restAt(film, steps[now]!);
  const halfway = !running && (at.index < rest.index || at.part < rest.part - 1e-6);
  if (halfway) return { from: at, until: rest };
  const step = steps[now + 1];
  return step ? { from: { index: step.first, part: 0 }, until: restAt(film, step) } : null;
}

/** "Back": the action before, as it ended. */
export const backStep = (film: Film, steps: Step[], at: Playhead): Playhead => restAt(film, steps[Math.max(0, stepAt(steps, at.index) - 1)]!);

/** One action from its beginning, for who picks it in the list. */
export const playStep = (film: Film, steps: Step[], index: number): { from: Playhead; until: Playhead } => ({ from: { index, part: 0 }, until: restAt(film, steps[stepAt(steps, index)]!) });

/** So many seconds on, but no further than `until` (the end). */
export function runOn(film: Film, at: Playhead, seconds: number, until: Playhead = { index: film.shots.length - 1, part: 1 }): { at: Playhead; over: boolean } {
  let { index, part } = at;
  for (let left = seconds; ; ) {
    if (index > until.index) return { at, over: true };
    const long = film.shots[index]!.seconds;
    const need = ((index === until.index ? until.part : 1) - part) * long;
    if (left < need) return { at: { index, part: part + left / long }, over: false };
    if (index === until.index) return { at: need < 0 ? { index, part } : until, over: true };
    left -= Math.max(0, need);
    index++;
    part = 0;
  }
}
