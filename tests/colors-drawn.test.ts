import { beforeAll, expect, it } from 'vitest';
import { PARTS, type Colors } from '../src/core/colors.js';
import type { Large } from '../src/core/large.js';
import type { Thing } from '../src/core/scenery.js';

/** A canvas that only keeps its colors, each with how much of it was drawn. */
interface Canvas { ink: Map<string, number>; width: number; height: number; getContext(): unknown; toDataURL(): string }
const canvas = (): Canvas => {
  const ink = new Map<string, number>();
  const add = (color: string, much: number) => ink.set(color, (ink.get(color) ?? 0) + much);
  let fill = '';
  const data = (w: number, h: number) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) });
  const does: Record<string, unknown> = {
    fillRect: (_x: number, _y: number, w: number, h: number) => add(fill, w * h),
    drawImage: (from: Canvas) => { for (const [color, much] of from.ink) add(color, much); },
    getImageData: (_x: number, _y: number, w: number, h: number) => data(w, h),
    createImageData: data,
  };
  const ctx = new Proxy(does, {
    get: (_, key) => does[key as string] ?? (() => ({ addColorStop() {} })),
    set: (_, key, value) => { if (key === 'fillStyle') fill = value; return true; },
  });
  return { ink, width: 0, height: 0, getContext: () => ctx, toDataURL: () => [...ink].sort().join(' ') };
};
const inkOf = (...pictures: unknown[]) => (pictures as Canvas[]).map((c) => [...c.ink].sort().join(' ')).join('|');

type Views = Record<'above' | 'front' | 'sides' | 'built', string | null>;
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
  viewsOf = (what, colors) => {
    const dye = dyeOf(what, colors);
    if (what in LARGES) {
      const { boxes, boards = [], roofs = [] } = LARGES[what as Large];
      const sides = [...boxes.map((b) => sidePicture(b.side, dye)), ...boards.map((b) => boardPicture(b.picture, dye)), ...roofs.map((r) => roofPicture(r.picture, dye))];
      return { above: inkOf(largeAbove(what as Large, 0, false, dye)), front: null, sides: inkOf(...sides), built: null };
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
    for (const v of views) if (own[v] !== null && !one.includes(v) && !(what === 'openPortcullis' && v === 'above')) wrong.push(`${what}: ${v} has no first color`);
    if (two && !two.length) wrong.push(`${what}: no second color`);
    else if (two && own.built !== null && !two.includes('built')) wrong.push(`${what}: no second color in 3D`);
    if (JSON.stringify(viewsOf(what, null)) !== JSON.stringify(own)) wrong.push(`${what}: its own colors changed`);
  }
  expect(wrong).toEqual([]);
});
