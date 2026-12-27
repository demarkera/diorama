import { describe, expect, it } from 'vitest';
import { ownLook } from '../src/core/fronts.js';
import { LARGE_IDS, LARGES } from '../src/core/large.js';
import { flatRelief, withScenery } from '../src/core/mapRelief.js';
import { changeScenery, type Scenery, type SceneryChange, type Thing } from '../src/core/scenery.js';

/** A cart's bed and a cowcatcher lean against their box: they are not over it. */
const LEANS = ['cartBed', 'cowcatcher'];

describe('a larger piece', () => {
  it('has nobody inside it: each of its boxes is lower than a wall, so one stands on it', () => {
    expect(LARGE_IDS.flatMap((id) => LARGES[id].boxes.filter((b) => b.z >= 1).map((b) => `${id} ${b.z}`))).toEqual([]);
  });

  it('hides nobody between two of its walls', () => {
    // The lighthouse has been a tower round its middle square since it was built.
    const hidden = LARGE_IDS.filter((id) => id !== 'lighthouse').flatMap((id) => {
      const { w, h, boards = [] } = LARGES[id];
      const walls = boards.filter((b) => b.low < 0.5 && b.high >= 1.5 && b.y0 === b.y1 && b.x1 - b.x0 >= 0.8);
      return Array.from({ length: w * h }, (_, i) => [(i % w) + 0.5, Math.floor(i / w) + 0.5] as const).flatMap(([x, y]) => {
        const near = walls.filter((b) => b.x0 < x - 0.3 && b.x1 > x + 0.3 && Math.abs(b.y0 - y) < 0.5);
        return near.some((b) => b.y0 < y) && near.some((b) => b.y0 > y) ? [`${id} at ${x},${y}`] : [];
      });
    });
    expect(hidden).toEqual([]);
  });

  it('has no box that comes through its roof', () => {
    const through = LARGE_IDS.flatMap((id) => (LARGES[id].roofs ?? []).filter((r) => !LEANS.includes(r.picture)).flatMap((r) => LARGES[id].boxes.flatMap((b) => {
      const [x0, x1, y0, y1] = [Math.max(r.x, b.x), Math.min(r.x + r.w, b.x + b.w), Math.max(r.y, b.y), Math.min(r.y + r.h, b.y + b.h)];
      if (x1 - x0 < 0.05 || y1 - y0 < 0.05) return [];
      const low = Math.min(...[y0, y1].map((y) => r.from + ((r.to - r.from) * (y - r.y)) / r.h));
      return b.z > low + 0.02 ? [`${id}: a box of ${b.z} under ${r.picture} at ${low.toFixed(2)}`] : [];
    })));
    expect(through).toEqual([]);
  });

  it('that lies on the floor of a pit is down there, not at its edge', () => {
    const [cols, rows] = [7, 7];
    const pit = [{ do: 'height', feet: -10, rect: { x: 2, y: 2, w: 3, h: 3 } }, { do: 'large', piece: 'landingPad', turn: 0, rect: { x: 2, y: 2, w: 3, h: 3 } }] as SceneryChange[];
    const scenery = pit.reduce<Scenery | null>((s, c) => changeScenery(s, cols, rows, c), null);
    expect(withScenery(flatRelief(cols, rows), { cols, scenery }).decks?.size ?? 0).toBe(0);
  });
});

describe('what looks the right way by itself', () => {
  const look = (thing: Thing, ...others: [Thing, number, number][]) => {
    const scenery = [[thing, 2, 2] as const, ...others].reduce<Scenery | null>((s, [t, x, y]) => changeScenery(s, 5, 5, { do: 'put', thing: t, rect: { x, y, w: 1, h: 1 } }), null);
    return ownLook(scenery, 5, 2, 2, thing);
  };
  it.each(['barrier', 'energyFence', 'bunting', 'hangingVines', 'velvetCurtain', 'fairLights', 'footlights', 'redSeats', 'cobwebs'] as const)('a column of %s is one line', (thing) => {
    expect(look(thing, [thing, 2, 1], [thing, 2, 3])).toBe(2);
    expect(look(thing, [thing, 1, 2], [thing, 3, 2])).not.toBe(2);
  });
  it('the captain sits with the face to the console, wherever it is', () => {
    expect([look('captainChair', ['helmConsole', 2, 1]), look('captainChair', ['helmConsole', 3, 2]), look('eggChair', ['roundTable', 1, 2])]).toEqual([0, 2, 6]);
  });
});
