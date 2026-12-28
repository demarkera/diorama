import { describe, expect, it } from 'vitest';
import { camOfRig, isCut, tiltOf, turnToward, wallBack } from '../src/stage/thirdPerson.js';

const rig = { x: 5, y: 5, z: 1, yaw: 0, back: 6, tilt: 30 };

describe('the camera behind a hero', () => {
  it('is never flat from above, also by a wall and on high ground', () => {
    expect(tiltOf(camOfRig({ ...rig, tilt: 89 }))).toBeCloseTo(55);
    expect(tiltOf(camOfRig({ ...rig, tilt: 55, back: 3 }, 1))).toBeLessThanOrEqual(55.001);
    expect(tiltOf(camOfRig(rig, 6, { ground: () => 30 }))).toBeLessThanOrEqual(55.001);
  });
  it('by a wall never comes closer than 3 squares, and looks over it from higher', () => {
    const back = wallBack({ x: 5, y: 5 }, 0, 6, (x) => x > 6);
    expect(back).toBe(3);
    expect(tiltOf(camOfRig(rig, back))).toBeGreaterThan(45);
  });
  it('turns by itself slowly, and not for a small change', () => {
    expect(turnToward(0, 0.2, 1)).toBe(0);
    expect(turnToward(0, Math.PI / 2, 0.5)).toBeCloseTo(Math.PI / 6);
    expect(turnToward(3, -3, 1, 60, 5)).toBeCloseTo(-3 + 2 * Math.PI);
  });
});

describe('the wall that is left out', () => {
  const [eye, me] = [{ x: 0, y: 0 }, { x: 6, y: 0 }];
  it('is the one between the camera and the hero: not their own square, not one far to the side, never its foot', () => {
    expect(isCut({ x: 4, y: 0.5 }, 2, eye, me)).toBe(true);
    expect(isCut({ x: 5.9, y: 0 }, 2, eye, me)).toBe(false);
    expect(isCut({ x: 4, y: 4 }, 2, eye, me)).toBe(false);
    expect(isCut({ x: 4, y: 0 }, 0.3, eye, me)).toBe(false);
  });
  it('is not the hill a hero stands on', () => {
    expect(isCut({ x: 4, y: 0 }, 2, eye, { ...me, z: 2 })).toBe(false);
    expect(isCut({ x: 4, y: 0 }, 4, eye, { ...me, z: 2 })).toBe(true);
  });
});
