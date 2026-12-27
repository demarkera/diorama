import { expect, it } from 'vitest';
import type { Thing } from '../src/core/scenery.js';
import { THINGS } from '../src/core/scenery.js';
import { joinsOf } from '../src/stage/sceneryArt.js';

/** A row of things on a map one square high: what the one in the middle joins at its left and right. */
const between = (left: Thing, middle: Thing, right: Thing) =>
  joinsOf({ things: [left, middle, right].map((t) => THINGS[t].letter).join(''), ground: '...' }, 3, 1, 0, middle).slice(0, 2);

it('a fence, a rail and a track go on where the next one stands, and a fence ends at a wall', () => {
  for (const t of ['fence', 'ironFence', 'shipRail', 'rails', 'chainFence', 'railing', 'barCounter', 'hitchingRail', 'plankWall', 'hullWall', 'bambooWall', 'shipWall', 'paintedWall', 'mudWall', 'sootWall', 'paperWall'] as const) expect(between(t, t, t), t).toEqual([true, true]);
  expect(between('wall', 'ironFence', 'tombstone')).toEqual([true, false]);
  expect(between('wall', 'rails', 'ironFence')).toEqual([false, false]);
  expect(between('steelWall', 'railing', 'crate')).toEqual([true, false]);
  // Horses are tied to it on the street: it does not grow into the house.
  expect(between('plankWall', 'hitchingRail', 'waterTrough')).toEqual([false, false]);
  expect(between('wall', 'plankWall', 'swingDoors')).toEqual([true, true]);
});
