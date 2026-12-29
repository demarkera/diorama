import { expect, it } from 'vitest';
import { BESTIARY } from '../src/stage/bestiary.js';
import { buildAnyone, STANCES, type Creature3d, type Somebody } from '../src/stage/figures/index.js';
import { Kit } from '../src/stage/figures/kit.js';
import { ACCENT, EVERY_HERO, FREE, over } from './edges.js';

it('no enemy and no hero is cut by the edge of its photo, in any pose from any side', () => {
  const all = [...Object.entries(BESTIARY).map(([name, c]): [string, Somebody | Creature3d] => [name, c.who(ACCENT)]), ...EVERY_HERO];
  const cut = all.flatMap(([name, who]) => STANCES.flatMap((stance) => {
    const kit = new Kit();
    buildAnyone(kit, who, stance);
    const by = over(kit, stance === 'down');
    return by > FREE ? [`${name} ${stance}: ${by.toFixed(1)}`] : [];
  }));
  expect(cut).toEqual([]);
}, 120_000);
