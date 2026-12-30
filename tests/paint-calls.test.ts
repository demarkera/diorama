import { beforeAll, beforeEach, expect, it } from 'vitest';
import type { Scenery } from '../src/core/scenery.js';

/** A canvas that paints nothing and writes down what is asked of it. */
interface Canvas { width: number; height: number; getContext(): unknown }
interface Drawn { wide: number; to: number; smooth: boolean }
let drawn: Drawn[];
let strokes: (number[] | null)[];
let reads: number;
const canvas = (): Canvas => {
  let clip: number[] | null = null;
  let path: number[] | null = null;
  const kept: [number[] | null, boolean][] = [];
  const data = (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
  const ctx: Record<string, unknown> = new Proxy({
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'low',
    fillStyle: '',
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    getImageData: (_x: number, _y: number, w: number, h: number) => { reads++; return data(w, h); },
    createImageData: data,
    save: () => { kept.push([clip, ctx.imageSmoothingEnabled as boolean]); },
    restore: () => { const [c, smooth] = kept.pop()!; clip = c; ctx.imageSmoothingEnabled = smooth; },
    beginPath: () => { path = null; },
    rect: (...box: number[]) => { path = box; },
    clip: () => { clip = path; },
    stroke: () => { strokes.push(clip); },
    // Of a part of the picture (nine numbers) or of the whole of it.
    drawImage: (from: Canvas, ...at: number[]) => drawn.push({ wide: at.length === 8 ? at[2]! : from.width, to: at.length === 8 ? at[6]! : at[2] ?? from.width, smooth: ctx.imageSmoothingEnabled as boolean }),
  } as Record<string, unknown>, { get: (of, key) => (key in of ? of[key as string] : () => ({ addColorStop() {} })) });
  return { width: 0, height: 0, getContext: () => ctx };
};

let paint: (scenery: Scenery, cols: number, raised?: boolean) => void;
let build: (cols: number, ...strokes: object[]) => Scenery;
beforeAll(async () => {
  Object.assign(globalThis, { document: { createElement: canvas } });
  const { changeScenery } = await import('../src/core/scenery.js');
  const { drawScenery } = await import('../src/stage/sceneryArt.js');
  build = (cols, ...all) => all.reduce<Scenery | null>((s, c) => changeScenery(s, cols, 1, c as never), null)!;
  paint = (scenery, cols, raised = false) => drawScenery(canvas().getContext() as never, scenery, { cols, rows: 1 }, { x: 0, y: 0, w: cols, h: 1 }, 32, { raised });
});
beforeEach(() => { [drawn, strokes, reads] = [[], [], 0]; });

it('draws what is painted smooth with smoothing, also on a map of 32 dots', () => {
  paint(build(1, { do: 'put', thing: 'crate', rect: { x: 0, y: 0, w: 1, h: 1 } }), 1);
  // Three squares of 64 dots on three of 32: without smoothing each second dot is left out, and thin lines break.
  const smaller = drawn.filter((d) => d.to < d.wide);
  expect(smaller.length).toBeGreaterThan(0);
  expect(smaller.every((d) => d.smooth)).toBe(true);
  expect(drawn.at(-1)).toMatchObject({ to: 96, smooth: true });
});

it('makes its pictures small once: painting again only copies them dot for dot', () => {
  const map = build(4, { do: 'ground', ground: 'grass', rect: { x: 0, y: 0, w: 2, h: 1 } }, { do: 'ground', ground: 'water', rect: { x: 2, y: 0, w: 2, h: 1 } }, { do: 'put', thing: 'crate', rect: { x: 0, y: 0, w: 1, h: 1 } });
  paint(map, 4);
  drawn = [];
  paint(map, 4);
  expect(drawn.length).toBeGreaterThan(4);
  expect(drawn.filter((d) => d.wide !== d.to && d.wide > 32)).toEqual([]);
});

it('keeps the shade of an edge inside its square, so that parts of a map fit together', () => {
  paint(build(2, { do: 'ground', ground: 'grass', rect: { x: 0, y: 0, w: 1, h: 1 } }, { do: 'ground', ground: 'water', rect: { x: 1, y: 0, w: 1, h: 1 } }), 2);
  // The grass goes over the water.
  expect(strokes).toContainEqual([32, 0, 32, 32]);
  expect(strokes).not.toContain(null);
});

it('does not paint the picture from the front of what stands up, for its shade on the ground', () => {
  paint(build(1, { do: 'put', thing: 'pine', rect: { x: 0, y: 0, w: 1, h: 1 } }), 1, true);
  // The outline of such a picture is read dot for dot; the shade is not.
  expect(reads).toBe(0);
});
