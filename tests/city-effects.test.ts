import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { flatRelief, overAir } from '../src/core/mapRelief.js';
import { READY_PLACES, sceneryOf } from '../src/core/readyPlaces.js';
import { groundMarks } from '../src/stage/groundMarks.js';
import { RING, stillRing } from '../src/stage/stillRing.js';
import { eyesFrom, greyEyes } from '../src/stage/greyEyes.js';
import { OPENS, stillVeil } from '../src/stage/stillVeil.js';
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

it('the thread of a wound grows to the other, and then a cut stands open at its end', () => {
  const all = ties();
  const wound: Tie = { id: 'w', kind: 'wound', from: { x: 1, y: 1, z: 0 }, to: { x: 5, y: 1, z: 0 } };
  /** How many strands there are. */
  const corners = () => { let n = 0; all.object.traverseVisible((o) => { if (o instanceof THREE.Mesh) n += (o.geometry as THREE.InstancedBufferGeometry).instanceCount; }); return n; };
  all.frame([wound], 0, true);
  all.frame([wound], 0.2, true);
  const grows = corners();
  all.frame([wound], 2, true);
  expect(grows).toBeGreaterThan(0);
  expect(corners()).toBeGreaterThan(grows);
  all.frame([], 3, true);
  all.frame([], 9, true);
  all.dispose();
});

describe('the veil over a place that is asleep', () => {
  it('lies everywhere, and opens from one spot outward', () => {
    const veil = stillVeil(20, 20);
    expect([veil.object.visible, veil.over(3, 3)]).toEqual([false, 0]);
    veil.set(0.45, { x: 0, y: 0 }, true);
    expect([veil.over(3, 3), veil.over(19, 19)]).toEqual([1, 1]);
    veil.set(0, { x: 2, y: 2 }, false, () => [{ x: 5, y: 5 }]);
    veil.frame(10, true);
    veil.frame(10 + OPENS.takes * 0.45, true);
    expect(veil.over(2, 2)).toBe(0);
    expect(veil.over(19, 19)).toBeGreaterThan(0.5);
    veil.frame(10 + OPENS.takes, true);
    expect([veil.object.visible, veil.over(19, 19)]).toEqual([false, 0]);
    veil.dispose();
  });
  it('only grows thin for somebody who wants less motion', () => {
    const veil = stillVeil(20, 20);
    veil.set(0.4, { x: 0, y: 0 }, true);
    veil.set(0, { x: 2, y: 2 }, false);
    veil.frame(0, false);
    veil.frame(OPENS.still / 2, false);
    expect(veil.over(2, 2)).toBeCloseTo(veil.over(19, 19));
    veil.frame(OPENS.still, false);
    expect(veil.object.visible).toBe(false);
    veil.dispose();
  });
});

it('the eyes are seen from the front and from half in front, and nobody has points before they have turned', () => {
  expect([0, 1, 2, 3, 4, 5, 6, 7].map((side) => eyesFrom(side, false).length)).toEqual([2, 2, 0, 0, 0, 0, 0, 2]);
  const [right, left] = eyesFrom(0, false);
  expect(right!.across).toBeCloseTo(-left!.across);
  // A small one has a larger head, and the eyes lower in it.
  expect(eyesFrom(0, true)[0]!.up).toBeLessThan(right!.up);
  const eyes = greyEyes();
  eyes.set([{ x: 1, y: 1, z: 0, looks: { x: 0, y: 1 }, tall: 1.7, short: false }]);
  eyes.turned(0.4);
  expect(eyes.object.visible).toBe(false);
  eyes.turned(1);
  expect(eyes.object.visible).toBe(true);
  eyes.dispose();
});

it('high over a city, a square of the map with nothing on it is air, and one with a floor or a height is not', () => {
  const place = READY_PLACES.find((p) => p.id === 'domeRoof')!;
  const relief = flatRelief(place.cols, place.rows);
  const { hidden } = overAir(relief, { cols: place.cols, scenery: sceneryOf(place)! });
  expect([hidden(22.5, 18.5), hidden(3.5, 5.5), hidden(37.5, 10.5)]).toEqual([true, false, false]);
  expect(relief.hidden(22.5, 18.5)).toBe(false);
});
