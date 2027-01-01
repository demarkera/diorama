import { expect, open, test } from './test.js';
import { MODEL_IDS, type Modeled, type ModelId } from '../src/core/models.js';

// The models of `stage/models`: each in each of its states, on a small map.

/** `up`: what stands high in the sky is looked at from below. `wide`: it is larger than any picture. */
interface Case { put?: Partial<Modeled>; states?: (string | undefined)[]; far?: number; up?: number; wide?: true }
const ALL: Record<ModelId, Case[]> = {
  anvil: [{}],
  forge: [{ put: { x: 9, y: 10, w: 3, h: 2 }, states: [undefined, 'cold'], far: 7 }],
  'big-crystal': [{ put: { x: 8, y: 8, w: 4, h: 4, color: 'purple' }, states: [undefined, 'crack', 'planks', 'seam', 'clear'], far: 16 }],
  'crystal-figure': [...['child', 'girl', 'woman'].map((text) => ({ put: { text } })), { put: { x: 8, y: 8, w: 4, h: 4 }, far: 16 }],
  'lamp-rack': [{ put: { x: 8, y: 10, w: 4 }, states: [undefined, '14', 'out', 'lean'], far: 7 }, { put: { x: 8, y: 5, w: 4, mount: 'wall' }, states: [undefined, 'out'], far: 7 }],
  crowd: [...['soldiers', 'miners west', 'thralls north', 'pilgrims', 'dockers east', 'clans'].map((text) => ({ put: { x: 6, y: 8, w: 9, h: 5, text }, states: [undefined, 'cheer', 'sit'], far: 14 })), { put: { x: 6, y: 8, w: 9, h: 5, text: 'strikers' }, states: [undefined, 'stand', 'cheer'], far: 14 },
    ...['villagers', 'guards west', 'children', 'herd', 'soldiers turn'].map((text) => ({ put: { x: 6, y: 8, w: 9, h: 5, text }, states: [undefined, 'eyes'], far: 14 }))],
  'beacon-front': [{ put: { x: 6, y: 9, w: 8, h: 2 }, states: [undefined, 'dark'], far: 24 }],
  'caged-stone': [{ states: [undefined, 'open', 'clear', 'dead'], far: 7 }, { put: { x: 9, y: 9, w: 2, h: 2 }, far: 10 }],
  'glass-stair': [undefined, 'steps', 'steps east'].map((text) => ({ put: { x: 8, y: 9, w: 4, h: 3, ...(text && { text }) }, far: 7 })),
  'light-wheel': [{ put: { x: 8, y: 10, w: 4 }, states: [undefined, 'still'], far: 13 }, { put: { x: 0, y: 0, w: 21 }, states: ['sky'], far: 12, up: 10 }],
  'light-planks': [{ put: { x: 8, y: 9, w: 5, h: 2 }, states: [undefined, '12', 'laid', 'wall laid', 'roof laid'], far: 9 }],
  harness: [{ put: { x: 8, y: 10, w: 5 }, states: [undefined, 'cut'], far: 7 }],
  'strap-chair': [{ far: 5 }],
  scratches: [{ put: { x: 9, y: 5, w: 3, mount: 'wall' } }],
  // `lit` is as without a word.
  'spike-tower': [{ put: { text: '6' }, states: [undefined, 'ring', 'dark'], far: 20 }, { put: { y: -20, text: '28', color: 'red' }, far: 12, up: 8 }],
  'far-city': [{ put: { x: -20, y: -26, w: 60, h: 14 }, states: [undefined, 'quays', 'dome', 'quays dome', 'battle', 'out'], far: 16, wide: true }],
  'tower-foot': [{ put: { x: 3, y: 6, w: 14, h: 4 }, states: [undefined, 'open'], far: 16, up: 4, wide: true }],
  'church-front': [{ put: { x: 2, y: 7, w: 16, h: 5 }, states: [undefined, 'night', 'true', 'figures', 'true figures'], far: 24 }],
  'core-cage': [{ put: { x: 6, y: 7, w: 8, h: 8 }, states: [undefined, 'blue', 'blue gold clear', 'blue gold clear brown', 'blue rings', 'held', 'empty'], far: 24 }],
  // `struck` is over in half a second.
  'ward-post': [{ states: [undefined, 'down'], far: 6 }],
  'script-wall': [{ put: { x: 8, y: 5, w: 4, mount: 'wall' }, states: [undefined, 'old', 'space'], far: 8 }, { put: { x: 9, y: 5, w: 3, mount: 'wall', text: 'other', color: 'tan' }, far: 7 }],
  'slit-view': [{ put: { y: 5, mount: 'wall' }, states: ['walls', 'ships', 'sea', 'wings', 'wood', 'steps'], far: 7 }, { put: { x: 9, y: 5, w: 2, mount: 'wall', text: 'sea' }, far: 8 }],
  'white-lamp': [{ states: [undefined, 'out', 'broken'], far: 7 }],
  'ghost-house': ['1', '2', '3'].map((text) => ({ put: { x: 8, y: 9, w: 4, h: 3, text }, states: [undefined, 'faint', 'whole'], far: 10 })),
  'great-lamp': [{ put: { w: 2, h: 2 }, states: [undefined, 'lit'], far: 9, wide: true }],
  'talking-door': [{ states: [undefined, 'open'], far: 7 }],
  'white-threads': [{ put: { x: 0, y: 0, w: 21, h: 21, text: 'a 6,8; b 8,12 thick; c 12,9 lying; d 14,10 bright; e 16,8 slack' }, states: [undefined, 'grown-3', 'grown-6 d:held', 'd:gone', 'd:near', 'd:heard', 'd:held up'], far: 12, wide: true }],
  'swinging-bells': [{ put: { x: 9, w: 3 }, states: [undefined, 'ring'], far: 8 }],
  'sea-chain': [{ put: { x: 7, w: 7 }, states: [undefined, 'down'], far: 9 }, { put: { y: 6, h: 6 }, far: 12 }],
  'stone-heap': [{ put: { w: 2, h: 2 }, states: [undefined, 'dull'], far: 6 }],
  'iron-crack': [{ states: [undefined, 'eyes'], far: 4 }, { put: { text: '0.6' }, far: 4 }],
  'far-wings': [{ put: { x: 6, y: 6, w: 9, h: 7, text: '3' }, far: 18 }],
  'sky-hole': [{ put: { x: 5, y: 2, w: 10, text: '9' }, far: 14, up: 6, wide: true }],
  'gold-dome': [{ put: { x: 5, y: 5, w: 10, h: 10, text: '5' }, states: [undefined, 'noon', 'thin'], far: 18 }],
  'glass-tower': ['1', '4'].map((text) => ({ put: { x: 8, y: 8, w: 5, h: 5, text }, states: [undefined, 'awake', 'broken'], far: 34 })),
  'glass-wall': [{ put: { x: 6, w: 8 }, states: [undefined, 'awake'], far: 12 }, { put: { x: 6, w: 8, text: 'arch' }, far: 12 }, { put: { y: 6, h: 7, text: 'arch' }, far: 14 }],
  // One that starts with `heals` is whole.
  'broken-floor': [{ put: { x: 3, y: 3, w: 14, h: 14 }, states: [undefined, 'whole'], far: 20, wide: true }],
  'open-vault': [...['book', 'stone', 'mask', 'ring', 'staff', 'rod', 'robe', 'armour', 'sword'].map((text) => ({ put: { x: 9, w: 3, h: 2, text }, far: 7 })), { put: { x: 9, w: 3, h: 2 }, states: [undefined, 'taken'], far: 7 }],
  'young-crystals': [{ put: { x: 8, y: 8, w: 4, h: 4 }, states: [undefined, 'colors'], far: 14 }],
  'splinter-ring': [{ put: { x: 8, y: 8, w: 5, h: 5 }, states: [undefined, 'gap'], far: 10 }],
  'shell-lamp': [{ states: [undefined, 'out', 'ray'], far: 7 }],
};

for (const id of MODEL_IDS) test(`${id}: seen whole in each state, light, and gone without a trace`, async ({ page }) => {
  const said: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) said.push(m.text()); });
  page.on('pageerror', (e) => said.push(e.message));
  await open(page);
  for (const { put, states = [undefined], far = 5, up, wide } of ALL[id]) {
    const { shots, left } = await page.evaluate(([put, states, far, up]) => engine.model(put, states.map((s) => s ?? undefined), far, up), [{ model: id, x: 10, y: 10, ...put } as Modeled, states, far, up] as const);
    expect(shots.filter((s) => s.dots < 150)).toEqual([]);
    // The one in the sky has its foot behind the edge of the world, and its rim over the picture.
    if (!up && !wide) expect(shots.filter((s) => s.edge)).toEqual([]);
    expect(shots.filter((s) => s.cutOff)).toEqual([]);
    expect(new Set(shots.map((s) => s.print)).size).toBe(states.length);
    expect(shots.filter((s) => s.draws > 7 || s.meshes > 6 || s.lights > 1)).toEqual([]);
    // Nothing of it stays on the card.
    expect(left).toEqual({ geometries: 0, textures: 0, print: true });
  }
  expect(said).toEqual([]);
});

test('winged ones that fell are gone, and a torn sky that opened is as one that was open', async ({ page }) => {
  await open(page);
  const [wings, sky] = await page.evaluate(async () => [
    await engine.model({ model: 'far-wings', x: 6, y: 6, w: 9, h: 7, text: '3' }, ['fall', 'gone'], 18),
    await engine.model({ model: 'sky-hole', x: 5, y: 2, w: 10, text: '9' }, ['open', 'closed'], 14, 6),
  ]);
  expect(wings!.shots.map((s) => s.dots)).toEqual([0, 0]);
  expect(sky!.shots[0]!.dots).toBeGreaterThan(5000);
  expect(sky!.shots[1]!.dots).toBe(0);
});

test('a ring of splinters that is out is gone, and a crowd that is away too', async ({ page }) => {
  await open(page);
  const [ring, crowd] = await page.evaluate(async () => [
    await engine.model({ model: 'splinter-ring', x: 8, y: 8, w: 5, h: 5 }, ['out'], 10),
    await engine.model({ model: 'crowd', x: 6, y: 8, w: 9, h: 5, text: 'villagers' }, ['away'], 14),
  ]);
  expect([ring!.shots[0]!.dots, crowd!.shots[0]!.dots]).toEqual([0, 0]);
});

test('all models together have two real lights, and one that hides somebody is cut away', async ({ page }) => {
  await open(page);
  const list = MODEL_IDS.map((model, i) => ({ model, x: (i % 7) * 3, y: 6 + Math.floor(i / 7) * 3, w: 2, h: 1 }));
  const { draws, lights, whole, cut } = await page.evaluate(([list, behind]) => engine.manyModels(list, behind), [list, { model: 'light-planks', x: 8, y: 13, w: 5, h: 1, state: 'wall laid' }] as [Modeled[], Modeled]);
  expect(lights).toBe(2);
  expect(draws).toBeLessThanOrEqual(80);
  expect(cut).toBeLessThan(whole / 2);
});
