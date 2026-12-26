import { type BufferAttribute, Mesh, Scene } from 'three';
import { beforeAll, expect, it } from 'vitest';
import type { Large } from '../src/core/large.js';

/** Enough of a page to put pictures on. */
const canvas = () => {
  const ctx = new Proxy({}, { get: (_, key) => (key === 'getImageData' || key === 'createImageData' ? (...of: number[]) => { const [w, h] = of.slice(-2) as [number, number]; return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; } : () => ({ addColorStop() {} })), set: () => true });
  return { width: 0, height: 0, getContext: () => ctx, toDataURL: () => '' };
};
let acrossOf: (piece: Large) => string[];
beforeAll(async () => {
  Object.assign(globalThis, { document: { createElement: canvas } });
  const { flatRelief, withScenery } = await import('../src/core/mapRelief.js');
  const { changeScenery } = await import('../src/core/scenery.js');
  const { largeSize } = await import('../src/core/large.js');
  const { sceneryOnStage } = await import('../src/stage/scenery3d.js');
  acrossOf = (piece) => {
    const { w, h } = largeSize(piece, 0);
    const scenery = changeScenery(null, w, h, { do: 'large', piece, turn: 0, rect: { x: 0, y: 0, w, h } })!;
    const world = new Scene();
    sceneryOnStage(world).set(scenery, w, h, withScenery(flatRelief(w, h), { cols: w, scenery }));
    const seen = new Set<string>();
    world.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const uv = o.geometry.getAttribute('uv') as BufferAttribute;
      for (let i = 0; i < uv.count; i += 6) { const us = [0, 1, 2, 3, 4, 5].map((k) => uv.getX(i + k)); seen.add([Math.min(...us), Math.max(...us)].map((u) => u.toFixed(2)).join('-')); }
    });
    return [...seen].sort();
  };
});

it('a billboard is one picture over its three squares; the rail of a bridge begins again on each', () => {
  expect(acrossOf('billboard')).toEqual(['0.00-0.33', '0.00-1.00', '0.33-0.67', '0.67-1.00']); // Its posts are whole.
  expect(acrossOf('woodBridge')).not.toContain('0.33-0.67');
});
