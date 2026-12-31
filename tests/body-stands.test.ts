import { expect, it } from 'vitest';
import { bodyStands, kinOf } from '../src/stage/bestiary.js';
import { CREATURES } from '../src/stage/figures/index.js';

it('each body says by its name how high it is and how high it flies: without it a giant is a man, and an eagle walks', () => {
  expect(CREATURES.filter((body) => !bodyStands(body))).toEqual([]);
  expect(bodyStands('constructor')).toBeNull();
  // As for a monster that has this body.
  for (const [slug, name] of [['giant', 'Cloud Giant'], ['paw-print', 'Giant Eagle'], ['magic-swirl', 'Air Elemental'], ['dragon-head', 'Red Dragon'], ['goblin-head', 'Goblin']] as const) {
    const kin = kinOf(slug, name, [0, 0, 0]);
    if (!kin) throw new Error(`${name} has no body: another picture?`);
    expect(bodyStands(kin.who.creature), name).toMatchObject({ flies: kin.flies ?? 0 });
  }
  expect([bodyStands('cloud-giant')!.tall, bodyStands('giant-eagle')!.flies, bodyStands('kobold')!.tall]).toEqual([1.75, 0.45, 0.62]);
});
