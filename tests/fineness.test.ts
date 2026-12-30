import { expect, it } from 'vitest';
import { fineness } from '../src/stage/mapPicture.js';

it('a large map takes no more memory than before; a small one is painted finer', () => {
  expect(fineness({ cols: 100, rows: 100 })).toBe(32);
  expect(fineness({ cols: 30, rows: 30 })).toBe(64);
});
