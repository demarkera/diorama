import { describe, expect, it } from 'vitest';
import { ownLook } from '../src/core/fronts.js';
import { LARGE_IDS, LARGES, type Large } from '../src/core/large.js';
import { flatRelief, withScenery } from '../src/core/mapRelief.js';
import { changeScenery, type Scenery, type SceneryChange, type Thing } from '../src/core/scenery.js';

/** A cart's bed and a cowcatcher lean against their box: they are not over it. */
const LEANS = ['cartBed', 'cowcatcher'];

/** How high each piece was in 0.23.0, by what apps read of it: they pick a piece by its picture and give cover by it. */
const HIGH_BEFORE: Partial<Record<Large, number>> = { bed: 0.8, bench: 0.3, stage: 0.4, wideStairs: 0.8, woodBridge: 0.75, wagon: 0.8, bunkBed: 0.92, stoneBridge: 0.75, marketStall: 1.85, carriage: 0.97, brokenCart: 0.7, fishingBoat: 2.7, pew: 0.7, organ: 2.5, crane: 2.8, gangplank: 0, tent: 1.62, coffin: 0.4, car: 0.87, airTaxi: 0.95, dumpster: 0.9, noodleStall: 1.95, billboard: 2.8, skylight: 0.3, locomotive: 2.2, railCar: 1.74, waterTower: 2.85, coveredWagon: 1.63, windPump: 3.3, trainTrack: 0, sailMast: 4.4, lighthouse: 4.9, wreck: 1.5, ropeBridge: 0.8, raft: 2.1, palmHut: 2.6, starship: 1.26, crashedShip: 1.5, moonHut: 1.9, moonRover: 1.62, landingPad: 0.12, bigDish: 3, bandstand: 2.72, chapelFront: 3.5, stiltHouse: 2.7, giantTree: 4.2, oxCart: 1.25, riverBoat: 1.85, pillowBed: 1.25, terraceFront: 3.5, hansomCab: 1.76, carousel: 2.95, curtainedBed: 2, sleepingEye: 0.5, dinosaurBones: 2.7, stormMachine: 3.3 };

describe('a larger piece', () => {
  it('is no lower than it was, to whoever reads its height from its boards, roofs and boxes', () => {
    const lower = LARGE_IDS.flatMap((id) => {
      const { boxes, boards = [], roofs = [] } = LARGES[id];
      const now = Math.max(0, ...boxes.map((b) => b.z), ...boards.map((b) => b.high), ...roofs.flatMap((r) => [r.from, r.to]));
      return now < (HIGH_BEFORE[id] ?? 0) - 0.001 ? [`${id}: ${now} and was ${HIGH_BEFORE[id]}`] : [];
    });
    expect(lower).toEqual([]);
  });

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
