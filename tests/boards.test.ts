import { type BufferAttribute, Mesh, type MeshLambertMaterial, Scene } from 'three';
import { beforeAll, expect, it } from 'vitest';
import type { Large } from '../src/core/large.js';

/** Enough of a page to put pictures on. */
const canvas = () => {
  const ctx = new Proxy({}, { get: (_, key) => (key === 'getImageData' || key === 'createImageData' ? (...of: number[]) => { const [w, h] = of.slice(-2) as [number, number]; return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; } : () => ({ addColorStop() {} })), set: () => true });
  return { width: 0, height: 0, getContext: () => ctx, toDataURL: () => '' };
};
let acrossOf: (piece: Large) => string[];
let roofsOf: typeof import('../src/core/large.js').roofsOf;
/** How far from the middle of their square the nearest corner of a pair of swing doors is. */
let ids: readonly Large[];
let gapOf: (standing: ReadonlySet<string>) => number;
/** How high every corner of what stands of a piece is, on a map of its size and `margin` squares round it. `feet`: how high its own squares are; `fog`: they are under it. */
let heightsOf: (piece: Large, margin: number, set: { feet?: number; fog?: boolean }) => number[];
beforeAll(async () => {
  Object.assign(globalThis, { document: { createElement: canvas } });
  const { flatRelief, groundFor, withScenery } = await import('../src/core/mapRelief.js');
  const { changeScenery } = await import('../src/core/scenery.js');
  const { LARGE_IDS } = await import('../src/core/large.js');
  ids = LARGE_IDS;
  const { largeSize, roofsOf: facesOf } = await import('../src/core/large.js');
  roofsOf = facesOf;
  const { sceneryOnStage } = await import('../src/stage/scenery3d.js');
  const { roofPicture } = await import('../src/stage/largeArt.js');
  acrossOf = (piece) => {
    const { w, h } = largeSize(piece, 0);
    const scenery = changeScenery(null, w, h, { do: 'large', piece, turn: 0, rect: { x: 0, y: 0, w, h } })!;
    const world = new Scene();
    sceneryOnStage(world).set(scenery, w, h, withScenery(flatRelief(w, h), { cols: w, scenery }));
    const seen = new Set<string>();
    world.traverse((o) => {
      // The round and thick parts have a picture of their own, all on one canvas: only the flat pictures are measured.
      if (!(o instanceof Mesh) || (o.material as MeshLambertMaterial).map?.image === roofPicture(`skin ${piece}`, undefined)) return;
      const uv = o.geometry.getAttribute('uv') as BufferAttribute;
      for (let i = 0; i < uv.count; i += 6) { const us = [0, 1, 2, 3, 4, 5].map((k) => uv.getX(i + k)); seen.add([Math.min(...us), Math.max(...us)].map((u) => u.toFixed(2)).join('-')); }
    });
    return [...seen].sort();
  };
  heightsOf = (piece, margin, { feet, fog }) => {
    const size = largeSize(piece, 0);
    const [cols, rows] = [size.w + margin * 2, size.h + margin * 2];
    const rect = { x: margin, y: margin, ...size };
    const raised = feet ? changeScenery(null, cols, rows, { do: 'height', feet, rect }) : null;
    const scenery = changeScenery(raised, cols, rows, { do: 'large', piece, turn: 0, rect })!;
    const under = Array.from({ length: cols * rows }, (_, i) => (i % cols >= margin && i % cols < margin + size.w && Math.floor(i / cols) >= margin && Math.floor(i / cols) < margin + size.h ? '0' : '1')).join('');
    const ground = withScenery(flatRelief(cols, rows), { cols, scenery });
    const world = new Scene();
    sceneryOnStage(world).set(scenery, cols, rows, fog ? groundFor(ground, { cols, fog: under, sees: false, trodden: new Set() }) : ground);
    const found: number[] = [];
    world.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const at = o.geometry.getAttribute('position') as BufferAttribute;
      for (let i = 0; i < at.count; i++) found.push(Math.round(at.getY(i) * 1000) / 1000);
    });
    return found.sort((a, b) => a - b);
  };
  gapOf = (standing) => {
    const put = (thing: 'plankWall' | 'swingDoors', x: number) => ({ do: 'put', thing, rect: { x, y: 0, w: 1, h: 1 } }) as const;
    const scenery = [put('plankWall', 0), put('swingDoors', 1), put('plankWall', 2)].reduce<ReturnType<typeof changeScenery>>((s, c) => changeScenery(s, 3, 1, c), null)!;
    const world = new Scene();
    sceneryOnStage(world).set(scenery, 3, 1, withScenery(flatRelief(3, 1), { cols: 3, scenery, standing }));
    let near = Infinity;
    world.traverse((o) => {
      if (!(o instanceof Mesh)) return;
      const at = o.geometry.getAttribute('position') as BufferAttribute;
      for (let i = 0; i < at.count; i++) if (at.getY(i) > 0.1 && at.getX(i) > 1.05 && at.getX(i) < 1.95) near = Math.min(near, Math.hypot(at.getX(i) - 1.5, at.getZ(i) - 0.5));
    });
    return near;
  };
});

it('a billboard is one picture over its three squares; the rail of a bridge begins again on each', () => {
  expect(acrossOf('billboard')).toEqual(['0.00-0.33', '0.33-0.67', '0.67-1.00']); // Its posts are round parts now.
  // Its rails are round parts: cut at each square, or the fog would hide or show the whole of them.
  for (const piece of ['woodBridge', 'stoneBridge', 'ropeBridge', 'gangplank'] as const) for (const { corners } of roofsOf(piece, 0)) expect(Math.max(...corners.map((c) => c[1])) - Math.min(...corners.map((c) => c[1]))).toBeLessThan(1.3);
});

it('swing doors meet in the middle of their square, and leave it to whoever stands there', () => {
  expect(gapOf(new Set())).toBeCloseTo(0);
  expect(gapOf(new Set(['1,0']))).toBeGreaterThan(0.35);
});

// A part may stand out over the edge of its piece: it is still part of the piece, not of the square next to it.
it('a piece on a height stands there with all of its parts, in the middle of a map and at its edge', () => {
  const down = ids.flatMap((piece) => [0, 2].flatMap((margin) => {
    const [low, high] = [heightsOf(piece, margin, {}), heightsOf(piece, margin, { feet: 10 })];
    const off = high.filter((y, i) => Math.abs(y - low[i]! - 2) > 0.005).length + Math.abs(high.length - low.length);
    return off ? [`${piece}, ${margin ? 'in a map' : 'at its edge'}: ${off}`] : [];
  }));
  expect(down).toEqual([]);
}, 120_000);

it('nothing is seen of a piece whose squares are all under the fog', () => {
  const seen = ids.flatMap((piece) => [0, 2].flatMap((margin) => { const n = heightsOf(piece, margin, { fog: true }).length; return n ? [`${piece}: ${n / 6} faces`] : []; }));
  expect(seen).toEqual([]);
}, 120_000);
