import { expect, it } from 'vitest';
import { COLOR_IDS, COLORS, colorsLetter, colorsOf, type Colors } from '../src/core/colors.js';
import { largeSize } from '../src/core/large.js';
import { changeScenery, colorsAt, isPatch, largeAt, resizeScenery, sceneryFrom, seenWith, thingAt, undoOf, wallOf, type Scenery, type SceneryChange, type Thing } from '../src/core/scenery.js';

const [COLS, ROWS] = [6, 5];
const at = (x: number, y: number, w = 1, h = 1) => ({ x, y, w, h });
const RED: Colors = { primary: 'red', secondary: 'blue' };
const build = (...strokes: SceneryChange[]) => strokes.reduce<Scenery | null>((s, c) => changeScenery(s, COLS, ROWS, c), null);
const put = (thing: Thing, x: number, y: number, colors?: Colors): SceneryChange => ({ do: 'put', thing, rect: at(x, y), ...(colors && { colors }) });
const wagon = (colors?: Colors): SceneryChange => ({ do: 'large', piece: 'wagon', turn: 0, rect: at(1, 1, 2, 3), ...(colors && { colors }) });
const colorOf = (s: Scenery | null, x: number, y: number) => colorsAt(s, COLS, x, y);
/** A stroke, and what takes it back. */
const thenUndone = (before: Scenery | null, stroke: SceneryChange) => {
  const undo = undoOf(before, COLS, ROWS, stroke)!;
  if (undo.do !== 'restore') throw new Error('no undo');
  expect(isPatch(undo, undo.rect.w * undo.rect.h)).toBe(true);
  return changeScenery(changeScenery(before, COLS, ROWS, stroke), COLS, ROWS, undo);
};

// Maps that people painted are stored with these.
it('the colors of saved maps stay what they are', () => {
  expect(Object.fromEntries(COLOR_IDS.map((c) => [c, COLORS[c].number]))).toMatchObject({ white: 1, silver: 2, grey: 3, black: 4, brown: 5, tan: 6, red: 7, orange: 8, yellow: 9, lime: 10, green: 11, teal: 12, blue: 13, navy: 14, purple: 15, pink: 16 });
  expect(colorsLetter(RED, 'guard').charCodeAt(0)).toBe(0x100 + 7 * 32 + 13);
  for (const primary of [undefined, ...COLOR_IDS]) for (const secondary of [undefined, ...COLOR_IDS]) if (primary || secondary) expect(colorsOf(colorsLetter({ primary, secondary }, 'guard'))).toEqual({ ...(primary && { primary }), ...(secondary && { secondary }) });
});

it('a painted thing keeps its colors until something else is there, and a map without colors is stored as before', () => {
  const s = build(put('fence', 0, 0, RED), put('guard', 1, 0, RED), put('barrel', 2, 0));
  // A fence is all of wood.
  expect([0, 1, 2].map((x) => colorOf(s, x, 0))).toEqual([{ primary: 'red' }, RED, null]);
  expect(sceneryFrom(JSON.stringify(s), COLS * ROWS)).toEqual(s);
  for (const stroke of [put('guard', 1, 0), { do: 'erase', rect: at(1, 0) }, { do: 'seen', seen: 'low', rect: at(1, 0) }, { do: 'color', rect: at(1, 0), colors: null }] as SceneryChange[]) {
    expect(colorOf(changeScenery(s, COLS, ROWS, stroke), 1, 0)).toBeNull();
    expect(thenUndone(s, stroke)).toEqual(s);
  }
  expect(build(put('chair', 0, 0, RED), put('chair', 0, 0))).not.toHaveProperty('colors');
  expect(build(put('chair', 0, 0), { do: 'color', rect: at(3, 3), colors: RED })).toEqual(build(put('chair', 0, 0)));
});

it('a door that is opened, shut or locked has the same colors: players see no other door when it is locked', () => {
  const red = build(put('door', 2, 2, RED));
  const locked = changeScenery(red, COLS, ROWS, put('lockedDoor', 2, 2))!;
  expect(locked.colors).toBe(red!.colors);
  expect(colorOf(changeScenery(locked, COLS, ROWS, put('openDoor', 2, 2)), 2, 2)).toEqual(RED);
  expect(colorOf(changeScenery(red, COLS, ROWS, put('door', 2, 2, {})), 2, 2)).toBeNull();
});

it('a larger piece is painted by any of its squares, and that is taken back', () => {
  const plain = build(wagon());
  const stroke: SceneryChange = { do: 'color', rect: at(2, 3), colors: RED };
  const s = changeScenery(plain, COLS, ROWS, stroke);
  expect([colorOf(s, 1, 1), colorOf(s, 2, 3), largeAt(s, COLS, 2, 3)?.piece]).toEqual([RED, RED, 'wagon']);
  expect(thenUndone(plain, stroke)).toEqual(plain);
  // Its letter is on a square that this stroke doesn't touch: nothing of it stays for what comes there next.
  const gone = changeScenery(s, COLS, ROWS, put('chest', 2, 3))!;
  expect(gone).not.toHaveProperty('colors');
  expect(thenUndone(s, put('chest', 2, 3))).toEqual(s);
});

it('a chair that comes back after a barrel was put over it and painted has its own color, also when the barrel was painted later', () => {
  const before = build(put('chair', 0, 0), put('guard', 3, 0, RED));
  const undo = undoOf(before, COLS, ROWS, put('barrel', 0, 0))!;
  const painted = build(put('barrel', 0, 0, RED), put('guard', 3, 0, RED));
  expect(changeScenery(painted, COLS, ROWS, undo)).toEqual(before);
});

it('a color for a second part leaves alone what has only one', () => {
  const s = build(put('pillar', 0, 0, { primary: 'red' }), put('guard', 1, 0, RED), { do: 'large', piece: 'woodBridge', turn: 0, rect: { x: 2, y: 1, ...largeSize('woodBridge', 0) }, colors: { primary: 'red' } });
  const after = changeScenery(s, COLS, ROWS, { do: 'color', rect: at(0, 0, COLS, ROWS), colors: { secondary: 'white' } });
  expect([colorOf(after, 0, 0), colorOf(after, 1, 0), colorOf(after, 2, 1)]).toEqual([{ primary: 'red' }, { secondary: 'white' }, { primary: 'red' }]);
});

it('a place without colors gets none of those that were there, and the undo brings them back', () => {
  const s = build(put('table', 0, 0, RED), put('guard', 1, 0, RED), wagon(RED));
  const place: SceneryChange = { do: 'restore', whole: true, rect: at(0, 0, 3, 2), things: 'TW.   '.replaceAll(' ', '.'), ground: 'wwwwww' };
  const after = changeScenery(s, COLS, ROWS, place);
  expect([thingAt(after!, COLS, 0, 0), colorOf(after, 0, 0), colorOf(after, 1, 0), colorOf(after, 1, 1)]).toEqual(['table', null, null, null]);
  expect(thenUndone(s, place)).toEqual(s);
  // A place that has colors brings them.
  expect(colorOf(changeScenery(s, COLS, ROWS, { ...place, colors: `${colorsLetter({ primary: 'green' }, 'table')}.....` }), 0, 0)).toEqual({ primary: 'green' });
});

it('through the fog a larger piece has its color from its first seen square, and no color under the fog is told', () => {
  const now = build(wagon(RED), put('guard', 5, 0, RED), put('guard', 5, 4, { primary: 'pink' }));
  const known = build(put('guard', 5, 0, { primary: 'green' }));
  const fog = [...'0'.repeat(COLS * ROWS)].map((c, i) => (i === 3 * COLS + 2 || i === 4 * COLS ? '1' : c)).join('');
  const seen = seenWith(now, known, fog, COLS)!;
  expect([colorOf(seen, 1, 1), colorOf(seen, 5, 0), colorOf(seen, 5, 4)]).toEqual([RED, { primary: 'green' }, null]);
  expect([...seen.colors!].filter((c) => c !== '.')).toHaveLength(2);
  // Remembered, and now seen to be gone.
  expect(seenWith(null, now, fog, COLS)!.colors).toBe(seenWith(build(put('guard', 5, 0, RED), put('guard', 5, 4, { primary: 'pink' })), null, null, COLS)!.colors);
});

it('a smaller and a larger grid keep the colors on their squares', () => {
  const s = build(put('guard', 1, 2, RED), put('guard', 5, 2, RED))!;
  const small = resizeScenery(s, COLS, ROWS, 4, 4)!;
  expect([colorsAt(small, 4, 1, 2), [...small.colors!].filter((c) => c !== '.').length]).toEqual([RED, 1]);
  expect(colorsAt(resizeScenery(s, COLS, ROWS, 9, 9), 9, 5, 2)).toEqual(RED);
});

it('a way goes through a wall in the colors of that wall', () => {
  const s = build({ do: 'put', thing: 'castleWall', rect: at(0, 1, 5, 1), colors: { primary: 'tan' } }, put('door', 2, 1, RED), put('door', 3, 1, RED))!;
  expect([2, 3].map((x) => wallOf(s, COLS, x, 1))).toEqual([1, 2].map(() => ({ wall: 'castleWall', colors: { primary: 'tan' } })));
});
