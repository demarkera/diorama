import { describe, expect, it } from 'vitest';
import { ownLook } from '../src/core/fronts.js';
import { boardsOf, LARGE_IDS, LARGES, largeSize, roofsOf, type Large } from '../src/core/large.js';
import { flatRelief, withScenery } from '../src/core/mapRelief.js';
import { changeScenery, type Scenery, type SceneryChange, type Thing } from '../src/core/scenery.js';

/** A cart's bed leans against its box: it is not over it. */
const LEANS = ['cartBed'];

/** How high each piece was in 0.23.0, by what apps read of it: they pick a piece by its picture and give cover by it. */
const HIGH_BEFORE: Partial<Record<Large, number>> = { bed: 0.8, bench: 0.3, stage: 0.4, wideStairs: 0.8, woodBridge: 0.75, wagon: 0.8, bunkBed: 0.92, stoneBridge: 0.75, marketStall: 1.85, carriage: 0.97, brokenCart: 0.7, fishingBoat: 2.7, pew: 0.7, organ: 2.5, crane: 2.8, gangplank: 0, tent: 1.62, coffin: 0.4, car: 0.87, airTaxi: 0.95, dumpster: 0.9, noodleStall: 1.95, billboard: 2.8, skylight: 0.3, locomotive: 2.2, railCar: 1.74, waterTower: 2.85, coveredWagon: 1.63, windPump: 3.3, trainTrack: 0, sailMast: 4.4, lighthouse: 4.9, wreck: 1.5, ropeBridge: 0.8, raft: 2.1, palmHut: 2.6, starship: 1.26, crashedShip: 1.5, moonHut: 1.9, moonRover: 1.62, landingPad: 0.12, bigDish: 3, bandstand: 2.72, chapelFront: 3.5, stiltHouse: 2.7, giantTree: 4.2, oxCart: 1.25, riverBoat: 1.85, pillowBed: 1.25, terraceFront: 3.5, hansomCab: 1.76, carousel: 2.95, curtainedBed: 2, sleepingEye: 0.5, dinosaurBones: 2.7, stormMachine: 3.3 };

type Point = readonly [number, number, number];
/** Whether the way from `from` along `way` goes through the triangle. */
function meets(from: Point, way: Point, a: Point, b: Point, c: Point): boolean {
  const sub = (p: Point, q: Point): Point => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const dot = (p: Point, q: Point) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  const cross = (p: Point, q: Point): Point => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const [one, two] = [sub(b, a), sub(c, a)];
  const h = cross(way, two);
  const det = dot(one, h);
  if (Math.abs(det) < 1e-9) return false;
  const s = sub(from, a);
  const u = dot(s, h) / det;
  if (u < 0 || u > 1) return false;
  const q = cross(s, one);
  const v = dot(way, q) / det;
  return v >= 0 && u + v <= 1 && dot(two, q) / det > 0.001;
}
/** The faces of what is round, thick or sloping of a piece, but for what one looks through between its spokes. */
function facesOf(id: Large, spokes = false): Point[][] {
  const solid = LARGES[id].roofs?.find((r) => r.make)?.make!().filter((f) => spokes || !f.skin.startsWith('spokes ')).map((f) => f.at) ?? [];
  return [...solid, ...roofsOf(id, 0).filter((r) => !r.picture.startsWith('skin ')).map((r) => r.corners)];
}
/** Of 16 sides, from as high as the camera looks: from how many a third or more of who stands on this square is seen. */
function sidesThatSee(faces: readonly Point[][], x: number, y: number, floor: number): number {
  return Array.from({ length: 16 }, (_, k) => {
    const turn = ((k + 0.5) / 16) * Math.PI * 2;
    const way: Point = [Math.cos(turn), Math.sin(turn), 0.6];
    const points = [-0.15, 0, 0.15].flatMap((across) => [0.3, 0.55, 0.8, 1.05, 1.3].map((up): Point => [x - Math.sin(turn) * across, y + Math.cos(turn) * across, floor + up]));
    const seen = points.filter((from) => !faces.some(([a, b, c, d]) => meets(from, way, a!, b!, c!) || meets(from, way, a!, c!, d!)));
    return seen.length * 3 >= points.length ? 1 : 0;
  }).reduce<number>((sum, one) => sum + one, 0);
}

describe('a larger piece', () => {
  it('lets who stands on each of its squares be seen from half of the sides or more', () => {
    // The lighthouse has been a tower round its middle square since it was built; the cab of the locomotive hid more in 0.23.0.
    const hidden = LARGE_IDS.filter((id) => id !== 'lighthouse').flatMap((id) => {
      const { w, h, boxes } = LARGES[id];
      const faces = facesOf(id);
      return Array.from({ length: w * h }, (_, i) => [(i % w) + 0.5, Math.floor(i / w) + 0.5] as const).flatMap(([x, y]) => {
        const floor = Math.max(0, ...boxes.filter((b) => b.x <= x && b.x + b.w >= x && b.y <= y && b.y + b.h >= y).map((b) => b.z));
        const sides = sidesThatSee(faces, x, y, floor);
        return sides < 8 && !(id === 'locomotive' && y === 3.5 && sides >= 4) ? [`${id} at ${x},${y}: ${sides} of 16`] : [];
      });
    });
    expect(hidden).toEqual([]);
  }, 60_000);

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
    const through = LARGE_IDS.flatMap((id) => (LARGES[id].roofs ?? []).filter((r) => !r.make && !LEANS.includes(r.picture)).flatMap((r) => LARGES[id].boxes.flatMap((b) => {
      const [x0, x1, y0, y1] = [Math.max(r.x, b.x), Math.min(r.x + r.w, b.x + b.w), Math.max(r.y, b.y), Math.min(r.y + r.h, b.y + b.h)];
      if (x1 - x0 < 0.05 || y1 - y0 < 0.05) return [];
      const low = Math.min(...[y0, y1].map((y) => r.from + ((r.to - r.from) * (y - r.y)) / r.h));
      return b.z > low + 0.02 ? [`${id}: a box of ${b.z} under ${r.picture} at ${low.toFixed(2)}`] : [];
    })));
    expect(through).toEqual([]);
  });

  // Meant to be seen: the box of the carriage stands under its flat sides; the others are a part of a wreck or of a load.
  const SHOWN: Large[] = ['carriage', 'brokenCart', 'wreck', 'moonRover', 'oxCart'];
  // The box of a part that is round or thick is inside it, or it stands out of it as a torn black block.
  it('has no box that comes through its round and thick parts', () => {
    const through = LARGE_IDS.filter((id) => !SHOWN.includes(id)).flatMap((id) => {
      const faces = facesOf(id, true);
      return LARGES[id].boxes.flatMap((b, n) => {
        // Over 25 places of its top: how high the highest face over each is.
        const tops = Array.from({ length: 25 }, (_, i) => [b.x + b.w * (0.1 + (i % 5) * 0.2), b.y + b.h * (0.1 + Math.floor(i / 5) * 0.2)] as const);
        const bare = tops.filter(([x, y]) => {
          const hit = (from: number) => faces.some(([p, q, r, s]) => meets([x, y, from], [0, 0, 1], p!, q!, r!) || meets([x, y, from], [0, 0, 1], p!, r!, s!));
          return hit(-3) && !hit(b.z - 0.03);
        });
        return bare.length ? [`${id}: box ${n} of ${b.z} at ${bare.length} of 25 places`] : [];
      });
    });
    expect(through).toEqual([]);
  });

  // What stands out over the edge covers the token beside it.
  it('keeps to its squares, the way it is turned: nothing stands out more than 0.1', () => {
    const out = LARGE_IDS.flatMap((id) => ([0, 1, 2, 3] as const).flatMap((turn) => {
      const { w, h } = largeSize(id, turn);
      const at = [...boardsOf(id, turn).flatMap((b) => [[b.x0, b.y0], [b.x1, b.y1]]), ...roofsOf(id, turn).flatMap((r) => r.corners)];
      const worst = Math.max(...at.map(([x, y]) => Math.max(-x!, -y!, x! - w, y! - h)));
      return worst > 0.1 ? [`${id} turned ${turn}: ${worst.toFixed(3)}`] : [];
    }));
    expect(out).toEqual([]);
  });

  it('has an awning that slopes down over the counter, whichever way the stall is turned', () => {
    // The lower edge is the buyer's side: down, left, up, right.
    for (const [stall, awning] of [['marketStall', 'awning'], ['noodleStall', 'redAwning']] as const) {
      const lowest = ([0, 1, 2, 3] as const).map((turn) => {
        const all = roofsOf(stall, turn).filter((r) => r.picture === awning).flatMap((r) => r.corners);
        const low = all.filter((c) => c[2] === Math.min(...all.map((x) => x[2])));
        return [Math.min(...low.map((c) => c[0])), Math.max(...low.map((c) => c[0])), Math.min(...low.map((c) => c[1])), Math.max(...low.map((c) => c[1]))];
      });
      expect(lowest, stall).toEqual([[0, 3, 2, 2], [0, 0, 0, 3], [0, 3, 0, 0], [2, 2, 0, 3]]);
    }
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
