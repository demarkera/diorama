import { expect, it } from 'vitest';
import { flatRelief, withScenery } from '../src/core/mapRelief.js';
import { READY_PLACES, sceneryOf } from '../src/core/readyPlaces.js';
import { changeScenery, groundAt, isWay, thingAt } from '../src/core/scenery.js';

it('one can walk from one side to the other in every ready place, over dry ground and through its doors', () => {
  for (const place of READY_PLACES) {
    const { name, cols, rows, hero, monster } = place;
    const scenery = sceneryOf(place)!;
    // A square without a floor is a hole in the map.
    expect(scenery.ground, name).not.toContain('.');
    const { heights, width } = withScenery(flatRelief(cols, rows), { cols, scenery });
    const free = (x: number, y: number) => {
      const thing = thingAt(scenery, cols, x, y);
      return groundAt(scenery, cols, x, y) !== 'blackWater' && ((thing && isWay(thing)) || heights[(y * 10 + 5) * width + x * 10 + 5]! < 0.5);
    };
    expect([free(hero.x, hero.y), free(monster.x, monster.y)], name).toEqual([true, true]);
    const met = new Set([`${hero.x},${hero.y}`]);
    for (const at of met) {
      const [x, y] = at.split(',').map(Number) as [number, number];
      for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as const) if (a >= 0 && b >= 0 && a < cols && b < rows && free(a, b)) met.add(`${a},${b}`);
    }
    expect(met.has(`${monster.x},${monster.y}`), name).toBe(true);
  }
  expect(new Set(READY_PLACES.map((p) => p.id)).size).toBe(READY_PLACES.length);
});

it('every stroke of a ready place stands: a larger piece that is not all on the map would be left out without a word', () => {
  const lost = READY_PLACES.flatMap(({ name, cols, rows, strokes }) => {
    let s = null as ReturnType<typeof changeScenery>;
    return strokes.flatMap((stroke, i) => {
      const next = changeScenery(s, cols, rows, stroke);
      const same = JSON.stringify(next) === JSON.stringify(s);
      s = next;
      return same && stroke.do === 'large' ? [`${name}: stroke ${i}`] : [];
    });
  });
  expect(lost).toEqual([]);
});
