import { describe, expect, it } from 'vitest';
import { BESTIARY } from '../src/stage/bestiary.js';
import { CREATURES, type Creature3d, type Somebody } from '../src/stage/figures/index.js';
import { WEAPONS } from '../src/stage/people.js';
import { ACCENT, build, EVERY_HERO, FREE, MOMENTS, nameOf, over } from './edges.js';

const cutOf = (all: [string, Somebody | Creature3d][]) => all.flatMap(([name, who]) => MOMENTS.flatMap((act) => {
  const by = over(build(who, act), false);
  return by > FREE ? [`${name}, ${nameOf(act)}: ${by.toFixed(1)}`] : [];
}));

describe('nobody is cut by the edge of the photo in an attack', () => {
  it('heroes', () => expect(cutOf(EVERY_HERO).join('\n')).toBe(''), 120_000);
  it('creatures', () => expect(cutOf(CREATURES.map((creature) => [creature, { creature, accent: ACCENT }])).join('\n')).toBe(''), 120_000);
  it('enemies', () => expect(cutOf(Object.entries(BESTIARY).map(([name, c]) => [name, c.who(ACCENT)])).join('\n')).toBe(''), 120_000);
  it.each([false, true])('a hero who takes any weapon, with a shield: %s', (shield) => {
    const [, who] = EVERY_HERO[0]!;
    expect(cutOf(WEAPONS.map((weapon) => [weapon, { ...who, weapon, shield }])).join('\n')).toBe('');
  }, 120_000);
});
