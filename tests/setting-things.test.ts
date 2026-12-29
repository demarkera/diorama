import { describe, expect, test } from 'vitest';
import { BUILDS } from '../src/stage/figures/built.js';
import { stuffsOf } from '../src/stage/figures/kit.js';

const of = (thing: keyof typeof BUILDS) => stuffsOf((kit) => BUILDS[thing]!(kit, 0));

describe('the things of the settings in the sharp photo', () => {
  test('signs, screens and lamps give light', () => {
    for (const thing of ['neonSign', 'computerDesk', 'wallScreen', 'helmConsole', 'energyFence', 'policeLamp', 'fairLights'] as const) expect(of(thing).glow, thing).toBeGreaterThan(0);
  });
  test('the steel of the city and of space shines', () => {
    for (const thing of ['roofVent', 'operatingTable', 'captainChair', 'toolCart'] as const) expect(of(thing).metal, thing).toBeGreaterThan(0);
  });
  test('wood, stone, leaves and fur look like what they are', () => {
    expect(of('piano').wood).toBeGreaterThan(0);
    expect(of('stoneHead').stone).toBeGreaterThan(0);
    expect(of('umbrellaPine').leaf).toBeGreaterThan(0);
    expect(of('prairieWolf').fur).toBeGreaterThan(0);
  });
});
