import { expect, it } from 'vitest';
import { flatRelief, withScenery } from '../src/core/mapRelief.js';
import { MODEL_IDS, type ModelId } from '../src/core/models.js';
import { READY_PLACES, sceneryOf } from '../src/core/readyPlaces.js';
import { changeScenery, groundAt, isWay, thingAt } from '../src/core/scenery.js';

/** Models that one walks over, under, through or past; nobody stands in the others. */
const OPEN: ModelId[] = ['glass-stair', 'light-planks', 'harness', 'scratches', 'ghost-house', 'script-wall', 'slit-view', 'iron-crack', 'white-threads', 'sky-hole', 'far-wings',
  // Glass and the middle of a tower have something solid under them, which is seen here too; one walks past the splash at its foot.
  'glass-wall', 'glass-tower', 'gold-dome', 'broken-floor'];
/** What stands far off, outside of the map. */
const FAR: ModelId[] = ['spike-tower', 'far-city'];

it('one can walk from one side to the other in every ready place, over dry ground, through its doors and round its models', () => {
  for (const place of READY_PLACES) {
    const { name, cols, rows, hero, monster, models = [] } = place;
    const scenery = sceneryOf(place)!;
    // A square without a floor is a hole in the map, or air where the place is high over a city.
    if (place.far !== 'below') expect(scenery.ground, name).not.toContain('.');
    // A thing that cannot be turned and is put down turned is not there at all.
    expect([...scenery.things].flatMap((c, i) => (c !== '.' && !thingAt(scenery, cols, i % cols, Math.floor(i / cols)) ? [`${i % cols},${Math.floor(i / cols)}`] : [])), name).toEqual([]);
    const { heights, width } = withScenery(flatRelief(cols, rows), { cols, scenery });
    const solid = models.filter((m) => !OPEN.includes(m.model));
    const free = (x: number, y: number) => {
      if (solid.some((m) => x >= m.x && y >= m.y && x < m.x + (m.w ?? 1) && y < m.y + (m.h ?? 1))) return false;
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

it('each model of a ready place is one we have, and lies on the map', () => {
  const wrong = READY_PLACES.flatMap(({ name, cols, rows, models = [] }) => models.filter(({ model, x, y, w = 1, h = 1 }) => !MODEL_IDS.includes(model) || (FAR.includes(model) ? y + h > 0 : x < 0 || y < 0 || w < 1 || h < 1 || x + w > cols || y + h > rows)).map((m) => `${name}: ${m.model} at ${m.x},${m.y}`));
  expect(wrong).toEqual([]);
  expect(READY_PLACES.some((p) => p.models?.length)).toBe(true);
});
