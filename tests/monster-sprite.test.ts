import { describe, expect, it } from 'vitest';
import { bodyOf, spriteKeys, spriteKind, startsAs } from '../src/core/monsterSprite.js';

describe('which sprite a monster wears', () => {
  it('goes by its name: every goblin the same, whatever its number', () => {
    expect(['Goblin', 'Goblin 12', ' goblin  3 '].map((n) => spriteKeys(n))).toEqual([['goblin'], ['goblin'], ['goblin']]);
    expect(spriteKind('Goblin Boss 2')).toBe('Goblin Boss');
    expect(spriteKeys('Snaga')).toEqual(['snaga']);
  });

  it("a druid's bear has its own before the bears' own", () => {
    for (const name of ['Brown Bear by Robin', 'Brown Bear by Robin 2', 'Brown Bear 2 by Robin']) expect(spriteKeys(name), name).toEqual(['brown bear by robin', 'brown bear']);
  });

  it('starts as its kind stands today: a bat in the air, a wolf low, an ogre on two legs', () => {
    expect(['Giant bat', 'Wolf 2', 'Ogre'].map((n) => startsAs(n))).toEqual([{ stands: 'hover', build: 'normal' }, { stands: 'ground', build: 'low' }, { stands: 'ground', build: 'normal' }]);
    // The film draws these by their type.
    expect(['Satyr 2', 'Earth Elemental', 'Air Elemental', 'Homunculus'].map((n) => startsAs(n).stands)).toEqual(['ground', 'ground', 'hover', 'hover']);
    expect([bodyOf('Seraph', 'celestial'), bodyOf('Badger', 'beast'), bodyOf('Seraph')]).toEqual(['flying', 'four', 'two']);
  });
});
