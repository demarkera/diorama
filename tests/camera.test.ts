import { describe, expect, it } from 'vitest';
import { aboveGround, camOf, eyeOf, following, insideHall, moved, solid, turned, zoomed, type Cam, type Eye } from '../src/stage/viewCamera.js';

const film: Cam = { x: 12, y: 7, z: 0.8, angle: 2.1, far: 5, high: 3.2 };
const hall = { cols: 30, rows: 20 };

describe("the film's camera on uneven ground", () => {
  const sides = Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2);
  const under = (c: Cam, ground: (x: number, y: number) => number) => ground(c.x + Math.cos(c.angle) * c.far, c.y + Math.sin(c.angle) * c.far) - c.high;

  it('in a pit two squares wide it stays in the open and sees who fights there, from every side', () => {
    // 20 ft down, from 10 to 12 both ways.
    const ground = (x: number, y: number) => (x > 10 && x < 12 && y > 10 && y < 12 ? -4 : 0);
    for (const angle of sides) {
      const cam = insideHall({ x: 11, y: 11, z: -3.4, angle, far: 3.3, high: -2.6 }, hall, ground);
      expect(under(cam, ground)).toBeLessThan(0);
      // Nothing of the rim between it and them.
      for (let k = 0; k <= 1; k += 0.05) expect(ground(cam.x + Math.cos(angle) * cam.far * k, cam.y + Math.sin(angle) * cam.far * k)).toBeLessThan(cam.z + (cam.high - cam.z) * k);
    }
  });

  it('a view of the whole hall is never from within a high hill', () => {
    const ground = (x: number) => (x > 14 ? 6 : 0);
    for (const angle of sides) expect(under(aboveGround({ x: 10, y: 10, z: 0.4, angle, far: 9, high: 5 }, ground), ground)).toBeLessThan(0);
  });
});

describe('whoever stands before the camera', () => {
  it("the heroes' side is never see-through; a monster gives way, and is still well seen", () => {
    expect(solid({ ours: true, inTheWay: true, shown: 1 })).toBe(1);
    expect(solid({ ours: false, inTheWay: false, shown: 1 })).toBe(1);
    const monster = solid({ ours: false, inTheWay: true, shown: 1 });
    expect(monster).toBeLessThan(0.9);
    expect(monster).toBeGreaterThan(0.6);
  });

  it('who is hidden, or on the way out, is no fainter for standing there, and no clearer', () => {
    for (const shown of [0, 0.3, 0.5]) for (const ours of [true, false]) expect(solid({ ours, inTheWay: true, shown })).toBe(shown);
  });
});

describe("a watcher's own camera", () => {
  it('takes over where the film was looking from: the picture does not jump', () => {
    const cam = camOf(eyeOf(film));
    for (const k of ['x', 'y', 'z', 'angle', 'far', 'high'] as const) expect(cam[k]).toBeCloseTo(film[k], 6);
  });

  it('never goes under the floor, nor so far or so close that the hall is lost', () => {
    let e: Eye = eyeOf(film);
    for (let i = 0; i < 50; i++) e = zoomed(moved(turned(e, 0.3, -1), 3, 2, hall), 1.4, hall);
    expect(camOf(e).high).toBeGreaterThan(e.z);
    expect(e.far).toBeLessThan(40);
    expect(e.x).toBeGreaterThanOrEqual(0);
    expect(e.x).toBeLessThanOrEqual(hall.cols);
    expect(e.y).toBeGreaterThanOrEqual(0);
    expect(e.y).toBeLessThanOrEqual(hall.rows);
    for (let i = 0; i < 50; i++) e = zoomed(e, 0.6, hall);
    expect(e.far).toBeGreaterThan(1);
  });

  it('dragging the map to the right moves it to the right, from whichever side it is seen', () => {
    for (const turn of [0, 1, 2.5, 4]) {
      const e = { ...eyeOf(film), turn };
      const to = moved(e, 0.1, 0, hall);
      // The right of the picture, for a camera at that side.
      const right = [Math.sin(turn), -Math.cos(turn)];
      expect((to.x - e.x) * right[0]! + (to.y - e.y) * right[1]!).toBeLessThan(0);
    }
  });

  it('following comes to rest on who acts, and keeps the side it was turned to', () => {
    let e = turned(eyeOf(film), 0.4, 0.1);
    const before = e;
    for (let still = false, i = 0; !still && i < 500; i++) ({ eye: e, still } = following(e, { x: 3, y: 15, z: 1 }, 1 / 60));
    expect(e).toEqual({ ...before, x: 3, y: 15, z: 1 });
  });
});
