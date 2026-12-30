import { expect, open, test } from './test.js';
import { MODEL_IDS, type Modeled, type ModelId } from '../src/core/models.js';

// The models of `stage/models`: each in each of its states, on a small map.

/** `up`: what stands high in the sky is looked at from below. */
interface Case { put?: Partial<Modeled>; states?: (string | undefined)[]; far?: number; up?: number }
const ALL: Record<ModelId, Case[]> = {
  anvil: [{}],
  forge: [{ put: { x: 9, y: 10, w: 3, h: 2 }, states: [undefined, 'cold'], far: 7 }],
  'big-crystal': [{ put: { x: 8, y: 8, w: 4, h: 4, color: 'purple' }, states: [undefined, 'crack', 'planks', 'seam', 'clear'], far: 16 }],
  'crystal-figure': [...['child', 'girl', 'woman'].map((text) => ({ put: { text } })), { put: { x: 8, y: 8, w: 4, h: 4 }, far: 16 }],
  'lamp-rack': [{ put: { x: 8, y: 10, w: 4 }, states: [undefined, '14', 'out', 'lean'], far: 7 }, { put: { x: 8, y: 5, w: 4, mount: 'wall' }, states: [undefined, 'out'], far: 7 }],
  crowd: [...['soldiers', 'miners west', 'thralls north'].map((text) => ({ put: { x: 6, y: 8, w: 9, h: 5, text }, states: [undefined, 'cheer'], far: 14 }))],
  'beacon-front': [{ put: { x: 6, y: 9, w: 8, h: 2 }, states: [undefined, 'dark'], far: 24 }],
  'caged-stone': [{ states: [undefined, 'open', 'clear', 'dead'], far: 7 }, { put: { x: 9, y: 9, w: 2, h: 2 }, far: 10 }],
  'glass-stair': [undefined, 'steps', 'steps east'].map((text) => ({ put: { x: 8, y: 9, w: 4, h: 3, ...(text && { text }) }, far: 7 })),
  'light-wheel': [{ put: { x: 8, y: 10, w: 4 }, states: [undefined, 'still'], far: 13 }, { put: { x: 0, y: 0, w: 21 }, states: ['sky'], far: 12, up: 10 }],
  'light-planks': [{ put: { x: 8, y: 9, w: 5, h: 2 }, states: [undefined, '12', 'laid', 'wall laid', 'roof laid'], far: 9 }],
  harness: [{ put: { x: 8, y: 10, w: 5 }, states: [undefined, 'cut'], far: 7 }],
  'strap-chair': [{ far: 5 }],
  scratches: [{ put: { x: 9, y: 5, w: 3, mount: 'wall' } }],
};

for (const id of MODEL_IDS) test(`${id}: seen whole in each state, light, and gone without a trace`, async ({ page }) => {
  const said: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) said.push(m.text()); });
  page.on('pageerror', (e) => said.push(e.message));
  await open(page);
  for (const { put, states = [undefined], far = 5, up } of ALL[id]) {
    const { shots, left } = await page.evaluate(([put, states, far, up]) => engine.model(put, states.map((s) => s ?? undefined), far, up), [{ model: id, x: 10, y: 10, ...put } as Modeled, states, far, up] as const);
    expect(shots.filter((s) => s.dots < 150)).toEqual([]);
    // The one in the sky has its foot behind the edge of the world, and its rim over the picture.
    if (!up) expect(shots.filter((s) => s.edge)).toEqual([]);
    expect(shots.filter((s) => s.cutOff)).toEqual([]);
    expect(new Set(shots.map((s) => s.print)).size).toBe(states.length);
    expect(shots.filter((s) => s.draws > 7 || s.meshes > 5 || s.lights > 1)).toEqual([]);
    // Nothing of it stays on the card.
    expect(left).toEqual({ geometries: 0, textures: 0, print: true });
  }
  expect(said).toEqual([]);
});

test('all models together have two real lights, and one that hides somebody is cut away', async ({ page }) => {
  await open(page);
  const list = MODEL_IDS.map((model, i) => ({ model, x: (i % 5) * 4, y: 6 + Math.floor(i / 5) * 4, w: 2, h: 1 }));
  const { draws, lights, whole, cut } = await page.evaluate(([list, behind]) => engine.manyModels(list, behind), [list, { model: 'light-planks', x: 8, y: 13, w: 5, h: 1, state: 'wall laid' }] as [Modeled[], Modeled]);
  expect(lights).toBe(2);
  expect(draws).toBeLessThanOrEqual(50);
  expect(cut).toBeLessThan(whole / 2);
});
