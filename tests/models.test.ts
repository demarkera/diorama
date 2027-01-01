import * as THREE from 'three';
import { expect, test } from 'vitest';
import { flatRelief, withScenery } from '../src/core/mapRelief.js';
import type { Modeled } from '../src/core/models.js';
import { changeScenery } from '../src/core/scenery.js';
import { modelsOn, standOn } from '../src/stage/models/index.js';

// What the models of a map do when the map changes, and where they stand. How they look is in browser/models.spec.ts.

test('only what is new is built, what is gone is thrown away, and a new state is only told', () => {
  const log: string[] = [];
  const crowd = ({ text }: { text?: string | undefined }) => {
    log.push(`build ${text}`);
    return { object: new THREE.Group(), state: (is: string | undefined) => { log.push(`${text} ${is}`); }, dispose: () => { log.push(`dispose ${text}`); } };
  };
  const models = modelsOn((_, { x }) => { log.push(`stand ${x}`); return () => { log.push(`away ${x}`); }; }, { crowd });
  const told = (list: Modeled[]) => { log.length = 0; models.set(list); return [...log]; };
  const [a, b]: Modeled[] = [{ model: 'crowd', x: 1, y: 1, text: 'a' }, { model: 'crowd', x: 5, y: 1, text: 'b' }];
  expect(told([a!, b!])).toEqual(['build a', 'a undefined', 'stand 1', 'build b', 'b undefined', 'stand 5']);
  expect(told([{ ...b!, state: 'cheer' }, { ...a! }])).toEqual(['b cheer']);
  expect(told([{ ...b!, state: 'cheer' }, { ...a!, x: 2 }])).toEqual(['away 1', 'dispose a', 'build a', 'a undefined', 'stand 2']);
  // From a later Diorama.
  expect(told([{ model: 'nobody-knows' as 'crowd', x: 0, y: 0 }])).toEqual(['away 5', 'dispose b', 'away 2', 'dispose a']);
});

test('all crowds turn to one spot and fall asleep, those that come later too', () => {
  const log: string[] = [];
  const crowd = ({ text }: { text?: string | undefined }) => ({
    object: new THREE.Group(), state: () => {}, dispose: () => {},
    look: (to: { x: number; y: number } | null, share: number) => { log.push(`${text} looks ${to ? `${to.x},${to.y}` : 'away'} ${share}`); }, sleeps: (is: boolean) => { log.push(`${text} ${is ? 'sleeps' : 'wakes'}`); },
  });
  const models = modelsOn(() => () => {}, { crowd });
  const told = (does: () => void) => { log.length = 0; does(); return [...log]; };
  models.set([{ model: 'crowd', x: 1, y: 1, text: 'a' }]);
  expect(told(() => models.sleep(true))).toEqual(['a sleeps']);
  expect(told(() => models.look({ x: 4, y: 2 }, 0.5))).toEqual(['a looks 4,2 0.5']);
  const later = told(() => models.set([{ model: 'crowd', x: 1, y: 1, text: 'a' }, { model: 'crowd', x: 5, y: 1, text: 'b' }]));
  expect(later.sort()).toEqual(['b looks 4,2 0.5', 'b sleeps']);
  expect(told(() => models.sleep(false)).sort()).toEqual(['a wakes', 'b wakes']);
});

test('on the floor a model stands in the middle of its squares, on a wall before the nearest face of it, and looks away from it', () => {
  const [cols, rows] = [12, 12];
  // A room: walls all round, from (2, 2) to (9, 9).
  const scenery = changeScenery(null, cols, rows, { do: 'put', thing: 'wall', hollow: true, rect: { x: 2, y: 2, w: 8, h: 8 } });
  const world = new THREE.Scene();
  const stand = standOn({ world, cutsWith: () => {} }, withScenery(flatRelief(cols, rows), { cols, scenery }));
  const at = (spot: { x: number; y: number; w?: number; h?: number }, mount: 'floor' | 'wall' = 'wall') => {
    const object = new THREE.Group();
    const away = stand(object, { w: 1, h: 1, ...spot, mount });
    expect(world.children).toContain(object);
    away();
    expect(world.children).not.toContain(object);
    const looks = new THREE.Vector3(0, 0, 1).applyEuler(object.rotation);
    return [object.position.x, object.position.z, looks.x, looks.z].map((n) => Math.round(n * 100) / 100 + 0);
  };
  expect(at({ x: 4, y: 5, w: 3, h: 2 }, 'floor')).toEqual([5.5, 6, 0, 1]);
  // One that lies along its longer side by itself keeps that turn.
  const turned = new THREE.Group();
  turned.rotation.y = Math.PI / 2;
  stand(turned, { x: 4, y: 4, w: 1, h: 4, mount: 'floor' });
  expect(turned.rotation.y).toBeCloseTo(Math.PI / 2);
  // Before the north wall, the east wall, and in the south wall itself.
  expect(at({ x: 4, y: 3, w: 3 })).toEqual([5.5, 3.02, 0, 1]);
  expect(at({ x: 8, y: 5, h: 2 })).toEqual([8.98, 6, -1, 0]);
  expect(at({ x: 5, y: 9 })).toEqual([5.5, 8.98, 0, -1]);
  // In the middle of the room there is no wall near: the north edge of its square.
  expect(at({ x: 6, y: 6 })).toEqual([6.5, 6, 0, 1]);
});
