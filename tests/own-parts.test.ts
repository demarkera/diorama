import { describe, expect, it } from 'vitest';
import { largeSize, ownPiece, skinsIn, turnedFaces, type Turn } from '../src/core/large.js';
import { MAX_OWN_HIGH, MAX_ROUND_FACES, OWN_MATERIALS, OWN_SHAPES, partsProblem, partsShape, type OwnPart } from '../src/core/ownParts.js';
import { ownHigh } from '../src/core/ownThings.js';

const TURNS = [0, 1, 2, 3] as const;
/** A ship's bunk, one square by two: its head is at the top. */
const BUNK: OwnPart[] = [
  { shape: 'block', x: 0.05, y: 0.02, z: 0, w: 0.9, h: 1.96, high: 0.3, material: 'metal', color: '#5b6470' },
  { shape: 'block', x: 0.1, y: 0.08, z: 0.3, w: 0.8, h: 1.84, high: 0.14, material: 'cloth', color: '#d8d4c8' },
  { shape: 'block', x: 0.2, y: 0.14, z: 0.44, w: 0.6, h: 0.34, high: 0.1, material: 'cloth', color: '#ffffff' },
  { shape: 'round', x: 0.05, y: 0.6, z: 0.6, w: 0.05, h: 1.3, high: 0.05, material: 'metal', color: '#aab4c0', lies: 'y' },
];
const good: OwnPart = { shape: 'block', x: 0, y: 0, z: 0, w: 1, h: 1, high: 1, material: 'wood', color: '#6d4a29' };
const cornersOf = (parts: OwnPart[]) => partsShape(parts).faces.flatMap((f) => f.at);

describe('parts of a piece of one\'s own', () => {
  it('are refused with a sentence that says which one, what and how much', () => {
    expect(partsProblem(BUNK, 1, 2)).toBeNull();
    // Sums of tenths are a hair more than they are.
    expect(partsProblem([{ ...good, x: 0.1 + 0.2, w: 0.7, z: 0.1 + 0.2, high: MAX_OWN_HIGH - 0.3 }], 1, 1)).toBeNull();
    const third = (wrong: object) => partsProblem([good, good, { ...good, ...wrong }], 1, 1);
    expect([
      { x: 0.4 }, { x: -0.2 }, { y: 0.5 }, { y: -0.1 }, { z: -0.3 }, { z: 2.5 }, { w: 0.01 }, { high: 0 }, { h: NaN }, { z: undefined }, { x: '0' },
      { shape: 'cone' }, { material: 'toString' }, { color: 'red' }, { color: '#fff' }, { lies: 'z' }, { down: 'south' },
    ].map(third)).toEqual([
      'Part 3: it goes 0.4 squares over the right side; x + w must be 1 or less.',
      'Part 3: it goes 0.2 squares over the left side; x must be 0 or more.',
      'Part 3: it goes 0.5 squares over the bottom side; y + h must be 1 or less.',
      'Part 3: it goes 0.1 squares over the top side; y must be 0 or more.',
      'Part 3: it goes 0.3 squares under the floor; z must be 0 or more.',
      'Part 3: it goes 0.5 squares too high; z + high must be 3 or less.',
      'Part 3: w is 0.01; it must be 0.02 or more.',
      'Part 3: high is 0; it must be 0.02 or more.',
      'Part 3: h is NaN; it must be a number of squares.',
      'Part 3: z is missing; it must be a number of squares.',
      'Part 3: x is "0"; it must be a number of squares.',
      'Part 3: its shape is "cone"; use block, round, ball, slope.',
      'Part 3: its material is "toString"; use wood, planks, stone, metal, cloth, paint, plain.',
      'Part 3: its color is "red"; write it as #rrggbb.',
      'Part 3: its color is "#fff"; write it as #rrggbb.',
      'Part 3: lies is "z"; use x or y, or leave it out.',
      'Part 3: down is "south"; use n, e, s or w, or leave it out.',
    ]);
    expect(partsProblem([good, null], 1, 1)).toMatch(/^Part 2: it is not an object/);
    expect([[], Array(41).fill(good), 'block', null].map((parts) => partsProblem(parts, 1, 1))).toEqual(['There are 0 parts: a piece has 1 to 40.', 'There are 41 parts: a piece has 1 to 40.', 'The parts are not a list.', 'The parts are not a list.']);
  });

  it('stay inside the squares of the piece, whichever way it is turned, and turn with it', () => {
    const piece = ownPiece(7, 1, 2);
    const { faces } = partsShape(BUNK);
    const pillow = partsShape([BUNK[2]!]).faces;
    const heads = TURNS.map((turn: Turn) => {
      const { w, h } = largeSize(piece, turn);
      const at = (of: typeof faces) => turnedFaces('skin own', of, skinsIn(of), piece, turn).flatMap((f) => f.corners);
      expect(at(faces).filter(([x, y, z]) => ![x, y, z].every(Number.isFinite) || x < 0 || y < 0 || z < 0 || x > w || y > h || z > 0.65), `turned ${turn}`).toEqual([]);
      const mid = [0, 1].map((k) => at(pillow).reduce((sum, c) => sum + c[k]!, 0) / at(pillow).length) as [number, number];
      return [mid[0] < w / 2 - 0.3 ? 'left' : mid[0] > w / 2 + 0.3 ? 'right' : '', mid[1] < h / 2 - 0.3 ? 'top' : mid[1] > h / 2 + 0.3 ? 'bottom' : ''].join('');
    });
    expect(heads).toEqual(['top', 'right', 'bottom', 'left']);
  });

  it('a slope is as high as its box at one side, and nothing at the side that it goes down to', () => {
    for (const [down, k, low] of [['n', 1, 0], ['s', 1, 2], ['w', 0, 0], ['e', 0, 2]] as const) {
      const all = cornersOf([{ ...good, shape: 'slope', w: 2, h: 2, high: 1.2, down }]);
      const highAt = (side: number) => Math.max(...all.filter((c) => Math.abs(c[k] - side) < 0.01).map((c) => c[2]));
      expect(highAt(low), down).toBe(0);
      expect(highAt(2 - low), down).toBeCloseTo(1.2, 2);
    }
  });

  it('fill their box, and no face is longer than a square, or the fog would show a part of what is under it', () => {
    for (const shape of OWN_SHAPES) for (const material of OWN_MATERIALS) for (const lies of shape === 'round' ? ([undefined, 'x', 'y'] as const) : [undefined]) for (const [w, h, high] of [[4, 3, 3], [0.05, 4, 0.02], [0.02, 0.02, 3]] as const) {
      const part: OwnPart = { ...good, shape, material, w, h, high, ...(lies && { lies }) };
      expect(partsProblem([part], 4, 4)).toBeNull();
      const { faces } = partsShape([part]);
      const long = Math.max(...faces.flatMap(({ at }) => at.map((c, i) => Math.hypot(...c.map((v, k) => v - at[(i + 1) % 4]![k]!)))));
      const what = `${shape} ${material} ${lies ?? ''} ${w}x${h}x${high}`;
      expect(long, what).toBeLessThanOrEqual(1.02);
      const reach = [0, 1, 2].map((k) => { const all = faces.flatMap((f) => f.at.map((c) => c[k]!)); return [Math.min(...all), Math.max(...all)] as const; });
      reach.forEach(([from, to], k) => { expect(from, what).toBeCloseTo(0, 2); expect(to, what).toBeCloseTo([w, h, high][k]!, 1); });
    }
  });

  it('no face of a part that fills one square counts for the next one, or it is seen there while its own is under the fog', () => {
    const piece = ownPiece(7, 1, 2);
    for (const shape of OWN_SHAPES) for (const y of [0, 1]) for (const turn of TURNS) {
      const { faces } = partsShape([{ ...good, shape, y }]);
      const squares = new Set(turnedFaces('skin own', faces, skinsIn(faces), piece, turn).map((f) => [0, 1].map((k) => Math.floor(f.corners.reduce((sum, c) => sum + c[k]!, 0) / f.corners.length)).join()));
      expect(squares.size, `${shape} at ${y}, turned ${turn}: ${[...squares].join(' and ')}`).toBe(1);
    }
  });

  it('are refused when so many are round that a map of them would be slow', () => {
    const balls = (n: number) => Array.from({ length: n }, (): OwnPart => ({ ...good, shape: 'ball' }));
    const posts = (n: number) => Array.from({ length: n }, (): OwnPart => ({ ...good, shape: 'round', w: 0.1, h: 0.1, high: 2 }));
    expect(partsProblem(balls(40), 1, 1)).toMatch(/^The parts that are round or a ball have 2880 faces together, and 1200 is the most/);
    // What it counts is what is made.
    for (const parts of [balls(12), posts(30)]) {
      expect(partsProblem(parts, 1, 1)).toBeNull();
      expect(partsShape(parts).faces.length).toBeLessThanOrEqual(MAX_ROUND_FACES);
    }
  });

  it('say how high the piece is; bad ones do not, and then it is as high as its picture stands', () => {
    expect(ownHigh({ stands: 'lies', parts: BUNK }, 1, 2)).toBeCloseTo(0.65);
    expect(ownHigh({ stands: 'tall', parts: BUNK }, 1, 1)).toBe(1.9);
  });
});
