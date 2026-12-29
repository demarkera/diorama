import { expect, it } from 'vitest';
import { figureFrame } from '../src/stage/figures/kit.js';
import { sharesOf, STANCES } from '../src/stage/figures/index.js';
import { guessOf } from '../src/core/recapLooks.js';
import { lookOf } from '../src/stage/looks.js';
import { posedShown, swungFor, type Shown } from '../src/stage/sprites.js';

// Which uploaded picture is shown for what somebody does. A picture is its name here.
const drawn = (...there: Shown[]) => ({ posed: (frame: Shown, side: number) => (there.includes(frame) ? (`${frame} ${side}` as unknown as HTMLCanvasElement) : null) });
const at = (sprite: ReturnType<typeof drawn>, does: Partial<Parameters<typeof posedShown>[2]>) => posedShown(sprite, 4, { pose: 'idle', part: 0, second: 0, lies: false, ...does });

it('from behind, who does something shows it from behind', () => {
  const all = drawn('step1', 'step2', 'windup', 'strike', 'cast', 'hurt', 'down');
  expect((['windup', 'strike', 'cast', 'hurt', 'dodge'] as const).map((pose) => at(all, { pose }))).toEqual(['windup 4', 'strike 4', 'cast 4', 'hurt 4', 'hurt 4']);
  expect(at(all, { pose: 'fall', lies: true })).toBe('down 4');
  // Up again: hurt, then on their feet, and never the first sheet's picture between them.
  expect([0.5, 0.9].map((part) => at(all, { pose: 'rise', part }))).toEqual(['hurt 4', 'stands']);
});

it('a walk puts one foot forward, then the other, and the feet together between them', () => {
  const steps = (sprite: ReturnType<typeof drawn>) => [0, 1, 2, 3, 4].map((n) => at(sprite, { pose: 'walk', second: (n + 0.5) / 7 }));
  expect(steps(drawn('step1', 'step2'))).toEqual(['step1 4', 'stands', 'step2 4', 'stands', 'step1 4']);
  // One sheet of the two is a walk already.
  expect(steps(drawn('step2'))).toEqual(['step2 4', 'stands', 'step2 4', 'stands', 'step2 4']);
});

it('what nobody drew shows as before', () => {
  expect(at(drawn('strike'), { pose: 'cast' })).toBeNull();
  expect(at(drawn('strike'), { pose: 'walk' })).toBeNull();
  expect(posedShown({}, 4, { pose: 'strike', part: 0, second: 0, lies: false })).toBeNull();
});

it('the figure of the template says how high a pose is: a raised sword higher, a blow of a wolf not twice as high', () => {
  const man = { look: lookOf(guessOf({ race: '', kind: '' })), accent: [200, 60, 60] as [number, number, number], weapon: 'sword' as const, shield: false };
  expect(figureFrame(true).pitch).toBeGreaterThan(figureFrame(false).pitch);
  expect(sharesOf(man, 'idle')).toEqual(Array(8).fill(1));
  for (const share of sharesOf(man, 'windup')) expect(share).toBeGreaterThan(1.05);
  for (const stance of STANCES) for (const share of [...sharesOf(man, stance), ...sharesOf({ creature: 'wolf', accent: [0, 0, 0] }, stance)]) expect(share, stance).toSatisfy((n: number) => n > 0.4 && n < 2.6);
});

it('an uploaded sprite without a picture of a spell swings instead: drawn back, then the blow; a potion is no blow', () => {
  const spell = (part: number, name = 'Fire Bolt', swings = true) => swungFor({ swings }, { pose: 'cast', part }, name).pose;
  expect([0.1, 0.39, 0.41, 0.9].map((part) => spell(part))).toEqual(['windup', 'windup', 'strike', 'strike']);
  expect([spell(0.5, 'Healing Potion'), spell(0.5, 'Fire Bolt', false)]).toEqual(['cast', 'cast']);
});
