import { expect, it } from 'vitest';
import type { Beat } from '../src/core/story.js';
import { BESTIARY } from '../src/stage/bestiary.js';
import { actorOf, ENEMIES, readyNamed } from '../src/stage/critAndRun.js';
import { armsOf } from '../src/stage/sprites.js';

it('each enemy of the book has a body of its own: one without would stand there as a plain person', () => {
  expect(ENEMIES).toHaveLength(31);
  expect(ENEMIES.filter((e) => !BESTIARY[e.art!.replace('enemies/', '')]).map((e) => e.name)).toEqual([]);
  expect(new Set(ENEMIES.map((e) => e.art)).size).toBe(31);
});

it('a hero has their weapon before the first blow; what they strike with later wins, and both hands on it leave none for the shield', () => {
  const tomas = readyNamed('tomas vale')!;
  const actor = actorOf(tomas, 't', { x: 0, y: 0 });
  const blow = (label: string) => ({ kind: 'strike', who: 't', target: 'x', label, style: 'slash', outcome: 'hit', crit: false, hurts: [] }) as unknown as Beat;
  expect(armsOf(actor, [], tomas.arms)).toBe('spear true false');
  expect(armsOf(actor, [blow('Greatsword')], tomas.arms)).toBe('greatsword false false');
  expect(armsOf(actor, [])).toBe('none false false');
});
