import { expect, it } from 'vitest';
import { COLORS } from '../src/core/colors.js';
import { BESTIARY } from '../src/stage/bestiary.js';
import { bodyDye, partsOfBody, piecesOf } from '../src/stage/figures/body.js';
import { bodyPartsOf, buildAnyone, CREATURES, figureOf, type Creature3d } from '../src/stage/figures/index.js';
import { Kit } from '../src/stage/figures/kit.js';
import { rgbOf } from '../src/stage/people.js';
import { paintedAs } from '../src/stage/sprites.js';
import type { Rgb } from '../src/stage/looks.js';

// The two colors of a monster.

const [RED, BLUE] = [COLORS.red.hex, COLORS.blue.hex];
const FUR: Rgb = [126, 130, 142];
const MANE: Rgb = [76, 79, 86];
const EYE: Rgb = [240, 200, 40];
const BLADE: Rgb = [128, 132, 144];
/** A grey beast with a dark mane, small yellow eyes, and a blade as grey as itself. */
const beast = (kit: Kit) => {
  kit.ball(FUR, [0, 40, 0], 20);
  kit.ball([111, 114, 125], [0, 20, 0], 8);
  kit.ball(MANE, [0, 60, 0], 9);
  kit.ball(EYE, [10, 60, 0], 1);
  kit.kept(() => kit.box(BLADE, [20, 40, 0], [2, 30, 2]));
};
/** The color of each corner of a figure. */
const cornersOf = (kit: Kit) => {
  const all = [...(kit.shapes().figure.getAttribute('color').array as Float32Array)];
  return Array.from({ length: all.length / 3 }, (_, i) => all.slice(i * 3, i * 3 + 3).map((v) => Math.round(v * 255)).join());
};
/** Those that are seen, in the order they were put, once each. */
const inks = (paint: Parameters<typeof bodyDye>[2]) => {
  const kit = new Kit();
  kit.body = bodyDye(partsOfBody(beast), piecesOf(beast), paint);
  beast(kit);
  return [...new Set(cornersOf(kit))];
};
const built = (who: Creature3d) => {
  const kit = new Kit();
  buildAnyone(kit, who, 'idle');
  return cornersOf(kit);
};

it('the main color goes on the hide in light and shade, the second on the mane; the eyes and what it holds keep theirs', () => {
  const own = inks({});
  expect(own).toEqual([FUR, [111, 114, 125], MANE, EYE, BLADE].map(String));
  const red = inks({ primary: RED });
  expect(red.slice(2)).toEqual(own.slice(2));
  const [light, shade] = red.map((c) => c.split(',').map(Number) as Rgb) as [Rgb, Rgb];
  for (const [r, g, b] of [light, shade]) expect(r).toBeGreaterThan(Math.max(g, b) * 2);
  expect(light[0]).toBeGreaterThan(shade[0]);
  const both = inks({ primary: RED, secondary: BLUE });
  expect([both[0], both[1], both[3], both[4]]).toEqual([red[0], red[1], own[3], own[4]]);
  const [r, , b] = both[2]!.split(',').map(Number) as Rgb;
  expect(b).toBeGreaterThan(r * 2);
});

it('every creature there is can be painted, and all but the plainest in two colors', () => {
  expect(CREATURES.filter((creature) => bodyPartsOf({ creature }).length < 2)).toEqual(['elephant', 'gray-ooze', 'ochre-jelly']);
});

it('the same parts of a creature are painted whatever color its token has', () => {
  // An imp is as red as its token, and a goblin wears it. The paint is no token's: red on red is no change to see.
  for (const creature of ['imp', 'goblin-head', 'minotaur', 'skeleton', 'strutted', 'four-rotors', 'forks'] as const) for (const paint of [{ primary: '#9b1d4f' }, { secondary: '#1d4f9b' }]) {
    const painted = Object.values(COLORS).map(({ hex }) => {
      const [own, now] = [{}, paint].map((p) => built({ creature, accent: rgbOf(hex), ...p })) as [string[], string[]];
      return now.flatMap((c, i) => (c === own[i] ? [] : [i])).join();
    });
    expect(painted[0]).not.toBe('');
    expect(new Set(painted).size, creature).toBe(1);
  }
}, 30_000);

it('a painted wolf has photos of its own, which it shares with the next one painted so', () => {
  const wolf = (more: object, accent: Rgb = [1, 2, 3]) => figureOf({ creature: 'wolf', accent, ...more });
  expect(wolf({ primary: RED })).not.toBe(wolf({}));
  expect(wolf({ primary: RED })).not.toBe(wolf({ secondary: RED }));
  expect(wolf({ primary: RED })).toBe(wolf({ primary: RED }, [9, 9, 9]));
});

it('an enemy of the book who is a person wears the colors, and keeps skin, hair and weapon', () => {
  const guard = BESTIARY.archer!.who([1, 2, 3]);
  const { who, parts } = paintedAs(guard, { primary: RED, secondary: BLUE });
  if ('creature' in who || 'creature' in guard) throw new Error('A person');
  expect(parts).toEqual(['Clothes', 'Trim']);
  expect(who).toEqual({ ...guard, look: { ...guard.look, cloth: RED }, accent: [53, 102, 168] });
  expect(paintedAs(guard, {}).who).toEqual(guard);
});
