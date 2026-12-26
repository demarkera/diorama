import { expect, it } from 'vitest';
import type { Thing } from '../src/core/scenery.js';
import { BUILDS } from '../src/stage/figures/built.js';
import { Kit } from '../src/stage/figures/kit.js';
import { shapesOf } from '../src/stage/sceneryArt.js';

it('a thing of three kinds has three figures, or one for all of them: no two of three the same', () => {
  const two: string[] = [];
  for (const [thing, build] of Object.entries(BUILDS)) {
    const made = Array.from({ length: shapesOf(thing as Thing) }, (_, kind) => {
      const kit = new Kit();
      build(kit, kind);
      const { figure } = kit.shapes();
      return [figure.getAttribute('position').array.join(), figure.getAttribute('color').array.join()].join('|');
    });
    if (![1, made.length].includes(new Set(made).size)) two.push(thing);
  }
  expect(two).toEqual([]);
}, 30_000);
