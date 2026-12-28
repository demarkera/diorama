import * as THREE from 'three';
import { expect, it } from 'vitest';
import { creatureArt } from '../src/core/art.js';
import { kinOf } from '../src/stage/bestiary.js';
import { bodyFor } from '../src/stage/sprites.js';
import { marksOnStage } from '../src/stage/marksOnStage.js';

it('a mimic, living coins and the angels have bodies of their own; who hunts them and a feathered snake do not', () => {
  const body = (name: string, type: string) => kinOf(creatureArt(name, type)!, name, [0, 0, 0])?.who.creature;
  expect([body('Mimic', 'monstrosity'), body('Mimic 2', 'monstrosity'), body('Living coins', 'construct'), body('Deva', 'celestial'), body('Solar', 'celestial')]).toEqual(['mimic', 'mimic', 'coins', 'angel', 'angel']);
  expect([body('Guardian angel', 'celestial'), body('Damaged mimic', 'monstrosity'), body('Devas', 'celestial')]).toEqual(['angel', 'mimic', 'angel']);
  expect(bodyFor({ hero: false, name: 'Mimic' }, null, [0, 0, 0], {})?.who).toMatchObject({ creature: 'mimic' });
  expect([kinOf('spider-alt', 'Mimic spider', [0, 0, 0])?.who.creature, bodyFor({ hero: false, name: 'Angel' }, null, [0, 0, 0], {})]).toEqual(['spider', null]);
  expect([body('Mimic hunter', 'humanoid'), body('Couatl', 'celestial'), body('Chest', 'monstrosity')]).toEqual([undefined, undefined, undefined]);
});

it('watched squares have one edge round all of them, and none between two', () => {
  const world = new THREE.Scene();
  const marks = marksOnStage(world, () => 0);
  marks.draw([{ kind: 'area', cells: [{ x: 3, y: 5 }, { x: 4, y: 5 }], color: '#ff0000', fill: 0.1 }], 0);
  const { geometry } = world.children[0] as THREE.Mesh;
  const [at, tint] = [geometry.getAttribute('position'), geometry.getAttribute('color')];
  // The thin strips are nearly full; each as the middle of its three corners.
  const strips = Array.from({ length: geometry.drawRange.count / 3 }, (_, i) => i * 3).filter((i) => tint.getW(i) > 0.5).map((i) => [0, 1, 2].map((k) => [at.getX(i + k), at.getZ(i + k)] as const));
  const upright = strips.filter((s) => Math.max(...s.map(([x]) => x)) - Math.min(...s.map(([x]) => x)) < 0.1).map((s) => Math.round(s[0]![0]));
  expect([...new Set(upright)].sort()).toEqual([3, 5]);
  expect(new Set(strips.flat().map(([, y]) => Math.round(y)))).toEqual(new Set([5, 6]));
});

it('a very large area leaves room for the ring round somebody', () => {
  const world = new THREE.Scene();
  const marks = marksOnStage(world, () => 0);
  // Hills everywhere: no strips.
  const cells = Array.from({ length: 80 * 80 }, (_, i) => ({ x: (i % 80) * 2, y: Math.floor(i / 80) * 2 }));
  const { geometry } = world.children[0] as THREE.Mesh;
  marks.draw([{ kind: 'area', cells, color: '#ff0000' }], 0);
  const alone = geometry.drawRange.count;
  marks.draw([{ kind: 'area', cells, color: '#ff0000' }, { kind: 'ring', at: { x: 5, y: 5 }, r: 0.5, wide: 0.1, color: '#00ff00' }], 0);
  expect(geometry.drawRange.count).toBe(alone + 144);
});

it('an eye lies over the area that somebody watches, and dashes leave gaps in its edge', () => {
  const world = new THREE.Scene();
  const marks = marksOnStage(world, () => 0);
  const { geometry } = world.children[0] as THREE.Mesh;
  const cells = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }];
  /** Where the corners are that lie above the fill, from left to right. */
  const over = (more: object) => {
    marks.draw([{ kind: 'area', cells, color: '#ff0000', ...more }], 0);
    const at = geometry.getAttribute('position');
    return Array.from({ length: geometry.drawRange.count }, (_, i) => ({ x: at.getX(i), y: at.getZ(i), high: at.getY(i) })).filter((c) => c.high > 0.035);
  };
  expect(over({ eye: true }).filter((c) => c.high > 0.045).every((c) => c.x > 1 && c.x < 2 && c.y > 0 && c.y < 1)).toBe(true);
  expect(over({ eye: true }).length).toBeGreaterThan(over({}).length);
  expect(Math.min(...over({ dashes: true }).filter((c) => c.x > 0.075).map((c) => c.x))).toBeCloseTo(0.08);
});
