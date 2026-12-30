import { beforeAll, expect, it } from 'vitest';
import { PARTS, type Colors } from '../src/core/colors.js';
import type { Large } from '../src/core/large.js';
import type { Thing } from '../src/core/scenery.js';

/** A canvas that only keeps its colors, each with how much of it was drawn. */
interface Canvas { ink: Map<string, number>; width: number; height: number; getContext(): unknown; toDataURL(): string }
const canvas = (): Canvas => {
  const ink = new Map<string, number>();
  // A fade is no color of its own.
  const add = (color: string, much: number) => { if (typeof color === 'string') ink.set(color, (ink.get(color) ?? 0) + much); };
  let fill = '';
  let line = '';
  // The box round the path: enough to say how much of a color there is.
  let path: [number, number][] = [];
  const to = (x: number, y: number) => { path.push([x, y]); };
  const box = (x: number, y: number, w: number, h: number) => { to(x, y); to(x + w, y + h); };
  const painted = (color: string) => {
    const [xs, ys] = [path.map(([x]) => x), path.map(([, y]) => y)];
    if (path.length) add(color, Math.max(1, Math.max(...xs) - Math.min(...xs)) * Math.max(1, Math.max(...ys) - Math.min(...ys)));
  };
  const data = (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
  const does: Record<string, unknown> = {
    fillRect: (_x: number, _y: number, w: number, h: number) => add(fill, w * h),
    drawImage: (from: Canvas) => { for (const [color, much] of from.ink) add(color, much); },
    getImageData: (_x: number, _y: number, w: number, h: number) => data(w, h),
    createImageData: data,
    beginPath: () => { path = []; },
    moveTo: to,
    lineTo: to,
    rect: box,
    roundRect: box,
    ellipse: (x: number, y: number, rx: number, ry: number) => box(x - rx, y - ry, rx * 2, ry * 2),
    fill: () => painted(fill),
    stroke: () => painted(line),
  };
  const ctx = new Proxy(does, {
    get: (_, key) => does[key as string] ?? (() => ({ addColorStop() {} })),
    set: (_, key, value) => { if (key === 'fillStyle') fill = value; if (key === 'strokeStyle') line = value; return true; },
  });
  return { ink, width: 0, height: 0, getContext: () => ctx, toDataURL: () => [...ink].sort().join(' ') };
};
const inkOf = (...pictures: unknown[]) => (pictures as Canvas[]).map((c) => [...c.ink].sort().join(' ')).join('|');

/** `parts`: the picture that the round and thick parts of a larger piece are made of; a chosen second color is on some of them. */
type Views = Record<'above' | 'front' | 'sides' | 'built' | 'parts', string | null>;
let dyed: (what: Thing | Large, colors: Colors, color: string) => string;
let viewsOf: (what: Thing | Large, colors: Colors | null) => Views;
beforeAll(async () => {
  Object.assign(globalThis, { document: { createElement: canvas } });
  const { changeScenery, THINGS } = await import('../src/core/scenery.js');
  const { LARGES } = await import('../src/core/large.js');
  const { drawScenery, frontOf, sidePicture } = await import('../src/stage/sceneryArt.js');
  const { boardPicture, largeAbove, roofPicture } = await import('../src/stage/largeArt.js');
  const { dyeOf } = await import('../src/stage/dye.js');
  const { BUILDS } = await import('../src/stage/figures/built.js');
  const { Kit } = await import('../src/stage/figures/kit.js');
  dyed = (what, colors, color) => dyeOf(what, colors)!.css(color);
  viewsOf = (what, colors) => {
    const dye = dyeOf(what, colors);
    if (what in LARGES) {
      const { boxes, boards = [], roofs = [] } = LARGES[what as Large];
      const skin = roofs.find((r) => r.make);
      const sides = [...boxes.map((b) => sidePicture(b.side, dye)), ...boards.map((b) => boardPicture(b.picture, dye)), ...roofs.map((r) => roofPicture(r.picture, dye))];
      return { above: inkOf(largeAbove(what as Large, 0, false, dye)), front: null, sides: sides.length ? inkOf(...sides) : null, built: null, parts: skin ? inkOf(roofPicture(skin.picture, dye)) : null };
    }
    const thing = what as Thing;
    const { side } = THINGS[thing].stands as { side?: Parameters<typeof sidePicture>[0] };
    const [map, build, front] = [canvas(), BUILDS[thing], frontOf(thing, 0, colors)];
    drawScenery(map.getContext() as never, changeScenery(null, 1, 1, { do: 'put', thing, rect: { x: 0, y: 0, w: 1, h: 1 }, ...(colors && { colors }) })!, { cols: 1, rows: 1 }, { x: 0, y: 0, w: 1, h: 1 }, 32);
    const kit = new Kit(undefined, dye);
    build?.(kit, 0);
    return {
      above: inkOf(map), front: front && inkOf(front.picture), sides: side ? inkOf(sidePicture(side, dye)) : null,
      built: build ? kit.shapes().figure.getAttribute('color').array.join() : null,
      parts: null,
    };
  };
});

it('a color that is chosen for a part is seen, and the piece without colors is as it was', () => {
  const wrong: string[] = [];
  for (const [what, [, second]] of Object.entries(PARTS) as [Thing | Large, (typeof PARTS)[Thing]][]) {
    const own = viewsOf(what, null);
    const views = Object.keys(own) as (keyof Views)[];
    const changed = (colors: Colors) => { const now = viewsOf(what, colors); return views.filter((v) => own[v] !== null && now[v] !== own[v]); };
    const [one, two] = [changed({ primary: 'pink' }), second ? changed({ secondary: 'pink' }) : null];
    // The bars of an open portcullis are up: from above there is only the way.
    for (const v of views) if (v !== 'parts' && own[v] !== null && !one.includes(v) && !(what === 'openPortcullis' && v === 'above')) wrong.push(`${what}: ${v} has no first color`);
    if (two && !two.length) wrong.push(`${what}: no second color`);
    else if (two && ((own.built !== null && !two.includes('built')) || (own.parts !== null && !two.includes('parts')))) wrong.push(`${what}: no second color in 3D`);
    if (JSON.stringify(viewsOf(what, null)) !== JSON.stringify(own)) wrong.push(`${what}: its own colors changed`);
  }
  expect(wrong).toEqual([]);
}, 120_000);

it('a color for one part leaves the other as it is, and no color changes a flame', () => {
  const wrong: string[] = [];
  const [ONE, TWO]: Colors[] = [{ primary: 'pink' }, { secondary: 'pink' }];
  for (const [what, [first, second]] of Object.entries(PARTS) as [Thing | Large, (typeof PARTS)[Thing]][]) {
    if (!second) continue;
    const { above, front, sides, built } = viewsOf(what, null);
    // What is worn is not found by its color, but by who wears it.
    if (!first.of.includes('worn')) for (const color of new Set([above, front, sides].flatMap((v) => v?.match(/#[0-9a-f]{6}|rgb\([^)]*\)/g) ?? []))) {
      if (dyed(what, ONE, color) !== color && dyed(what, TWO, color) !== color) wrong.push(`${what}: ${color} is of both parts`);
    }
    // An animal's ears and tail go with its coat until they have a color of their own.
    if (!built || first.name === 'Coat') continue;
    const [own, one, two] = [built, viewsOf(what, ONE).built!, viewsOf(what, TWO).built!].map((v) => v.split(','));
    if (own!.some((v, i) => one![i] !== v && two![i] !== v)) wrong.push(`${what}: in 3D something is of both parts`);
  }
  expect(wrong).toEqual([]);
  for (const lit of ['campfire', 'hearth', 'torch', 'candles'] as const) for (const flame of ['#ffb52e', '#ff8a2a']) expect(dyed(lit, { primary: 'blue', secondary: 'blue' }, flame), lit).toBe(flame);
}, 120_000);
