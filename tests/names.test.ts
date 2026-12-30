import { expect, test } from 'vitest';
import { kinOf } from '../src/stage/bestiary.js';

test('a wolf spider stands as a spider, though its picture is the one of a wolf', () => {
  for (const name of ['Giant Wolf Spider', 'Wolf-spider 2', 'Aranha-lobo gigante']) expect([name, kinOf('wolf-head', name, [0, 0, 0])?.who.creature]).toEqual([name, 'spider']);
  // A wolf is a wolf as before.
  expect(kinOf('wolf-head', 'Dire Wolf', [0, 0, 0])?.who.creature).toBe('wolf');
});

test('a guardian is the creature of its picture; a guard with that picture is a person', () => {
  expect(kinOf('snake-tongue', 'Guardian Naga', [0, 0, 0])?.who.creature).toBe('guardian-naga');
  for (const name of ['Image of the serpent', 'Pilgrimage serpent', 'Serpent Strider']) expect([name, kinOf('snake-tongue', name, [0, 0, 0])?.who.creature]).toEqual([name, 'cobra']);
  for (const name of ['Town Guard', 'Snake priestess', 'Guards of the temple', 'Archmage', 'Bodyguard', 'Vanguard', 'Outrider']) expect([name, kinOf('snake-tongue', name, [0, 0, 0])]).toEqual([name, null]);
});
