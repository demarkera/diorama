import { expect, it } from 'vitest';
import { buildAnyone, CREATURES, STANCES, type Creature3d } from '../src/stage/figures/index.js';
import { Kit } from '../src/stage/figures/kit.js';
import { ACCENT, FREE, over } from './edges.js';

it('no creature is cut by the edge of its photo, in any pose from any side', () => {
  const all = CREATURES.map((creature): [string, Creature3d] => [creature, { creature, accent: ACCENT }]);
  const cut = all.flatMap(([name, who]) => STANCES.flatMap((stance) => {
    const kit = new Kit();
    buildAnyone(kit, who, stance);
    const by = over(kit, stance === 'down');
    return by > FREE ? [`${name} ${stance}: ${by.toFixed(1)}`] : [];
  }));
  expect(cut).toEqual([]);
}, 120_000);
