import { expect, it } from 'vitest';
import { creatureArt } from '../src/core/art.js';
import { kinOf } from '../src/stage/bestiary.js';

it('a toad and a frog of D&D have a body of their own, each its own', () => {
  const body = (name: string) => kinOf(creatureArt(name, 'beast')!, name, [0, 0, 0])?.who.creature;
  expect(['Giant Toad', 'Giant Frog'].map(body)).toEqual(['toad', 'frog']);
});
