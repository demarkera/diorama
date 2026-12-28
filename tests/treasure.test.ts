import * as THREE from 'three';
import { expect, it } from 'vitest';
import { creatureArt } from '../src/core/art.js';
import { kinOf } from '../src/stage/bestiary.js';
import { marksOnStage } from '../src/stage/marksOnStage.js';

it('a mimic, living coins and the angels have bodies of their own; who hunts them and a feathered snake do not', () => {
  const body = (name: string, type: string) => kinOf(creatureArt(name, type)!, name, [0, 0, 0])?.who.creature;
  expect([body('Mimic', 'monstrosity'), body('Mimic 2', 'monstrosity'), body('Living coins', 'construct'), body('Deva', 'celestial'), body('Solar', 'celestial')]).toEqual(['mimic', 'mimic', 'coins', 'angel', 'angel']);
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
