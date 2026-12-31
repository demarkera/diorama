import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { flatRelief, overAir } from '../src/core/mapRelief.js';
import { READY_PLACES, sceneryOf } from '../src/core/readyPlaces.js';
import { groundMarks } from '../src/stage/groundMarks.js';
import { RING, stillRing } from '../src/stage/stillRing.js';
import { ties, type Tie } from '../src/stage/ties.js';

const cornersOf = (o: THREE.Object3D) => ((o as THREE.Mesh).geometry.getAttribute('position')?.count ?? 0);

describe('a ring that leaves all still behind it', () => {
  it('comes from the north, and one that stops never comes in', () => {
    const ring = stillRing(20, 20);
    ring.set('passes');
    const at = (second: number) => { ring.frame(second, true); return [ring.behind(10, 1), ring.behind(10, 19)]; };
    expect(at(5)).toEqual([false, false]);
    expect(at(5 + RING.waits + RING.takes / 2)).toEqual([true, false]);
    expect(at(5 + RING.waits + RING.takes)).toEqual([true, true]);
    // What moves by itself there stands from the middle on.
    expect(ring.clock(60)).toBe(5 + RING.waits + RING.takes / 2);
    ring.set('passes');
    expect(at(61)).toEqual([true, true]);
    ring.set(null);
    expect([ring.clock(62), ring.behind(10, 1), ring.object.visible]).toEqual([62, false, false]);
    ring.set('stops');
    at(70);
    expect(at(90)).toEqual([false, false]);
    ring.dispose();
  });
  it('comes from any side, and all at once for somebody who wants less motion', () => {
    const ring = stillRing(20, 20);
    ring.set('passes', 90);
    ring.frame(0, true);
    ring.frame(RING.waits + RING.takes / 2, true);
    expect([ring.behind(19, 10), ring.behind(1, 10)]).toEqual([true, false]);
    ring.frame(RING.waits + 0.1, false);
    expect([ring.behind(19, 10), ring.behind(1, 10)]).toEqual([true, true]);
    ring.dispose();
  });
});

describe('marks on the ground', () => {
  it('are two triangles a square, go out softly, and are gone after that', () => {
    const marks = groundMarks(() => 0);
    expect(marks.object.visible).toBe(false);
    marks.set({ light: [{ x: 1, y: 1 }, { x: 2, y: 1 }], next: [{ x: 5, y: 5 }] });
    marks.frame(0, true);
    expect([marks.object.visible, cornersOf(marks.object)]).toEqual([true, 18]);
    marks.set({ light: [{ x: 1, y: 1 }] });
    // The other two are still there while they fade.
    expect(cornersOf(marks.object)).toBe(18);
    marks.frame(10, true);
    expect(cornersOf(marks.object)).toBe(6);
    marks.set({});
    marks.frame(20, true);
    expect(marks.object.visible).toBe(false);
    marks.dispose();
  });
  it('lie on the ground of their square', () => {
    const marks = groundMarks(({ x }) => x);
    marks.set({ dark: [{ x: 3, y: 0 }] });
    const box = new THREE.Box3().setFromObject(marks.object);
    expect(box.min.y).toBeCloseTo(3, 1);
    expect([box.min.x, box.max.x, box.min.z, box.max.z]).toEqual([3, 4, 0, 1]);
    marks.dispose();
  });
});

describe('ties between two on the map', () => {
  const rope: Tie = { id: 'a', kind: 'rope', from: { x: 1, y: 1, z: 0 }, to: { x: 5, y: 1, z: 0 } };
  it('come, and go out when nobody names them any more', () => {
    const all = ties();
    const drawn = () => { let n = 0; all.object.traverseVisible((o) => { if (o instanceof THREE.Mesh) n += o instanceof THREE.InstancedMesh ? o.count : (o.geometry as THREE.BufferGeometry).drawRange.count; }); return n; };
    all.frame([], 0, true);
    const none = drawn();
    all.frame([rope, { ...rope, id: 'b', kind: 'ward' }], 1, true);
    all.frame([rope, { ...rope, id: 'b', kind: 'ward' }], 2, true);
    expect(drawn()).toBeGreaterThan(none);
    all.struck('b');
    all.struck('nobody');
    all.frame([], 3, true);
    all.frame([], 9, true);
    expect(drawn()).toBe(none);
    all.dispose();
  });
});

it('high over a city, a square of the map with nothing on it is air, and one with a floor or a height is not', () => {
  const place = READY_PLACES.find((p) => p.id === 'domeRoof')!;
  const relief = flatRelief(place.cols, place.rows);
  const { hidden } = overAir(relief, { cols: place.cols, scenery: sceneryOf(place)! });
  expect([hidden(22.5, 18.5), hidden(3.5, 5.5), hidden(37.5, 10.5)]).toEqual([true, false, false]);
  expect(relief.hidden(22.5, 18.5)).toBe(false);
});
