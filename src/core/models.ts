/**
 * Models: larger things that move or have states, for `Stage.world`: a crystal as large as a house, an army at the edge, a
 * rack of lamps that go out, a city far off. They are no scenery: the flat map does not have them, and nobody can pick them. Where they
 * stand is data (`Modeled`), so a map can keep them; `stage/models/index.ts` builds them.
 */
export const MODEL_IDS = ['anvil', 'forge', 'big-crystal', 'crystal-figure', 'lamp-rack', 'crowd', 'beacon-front', 'caged-stone', 'glass-stair', 'light-wheel', 'light-planks', 'harness', 'strap-chair', 'scratches',
  'spike-tower', 'far-city', 'tower-foot', 'church-front', 'core-cage', 'ward-post', 'script-wall', 'slit-view', 'white-lamp', 'ghost-house', 'great-lamp', 'talking-door', 'white-threads', 'swinging-bells', 'sea-chain', 'stone-heap', 'iron-crack', 'far-wings', 'sky-hole',
  'gold-dome', 'glass-tower', 'glass-wall', 'broken-floor', 'open-vault', 'young-crystals', 'splinter-ring', 'shell-lamp'] as const;
export type ModelId = (typeof MODEL_IDS)[number];
/** One model on a map. */
export interface Modeled {
  model: ModelId;
  /** Its top left square, and how many it covers; 1 by 1 without a word. What stands far off may stand outside the map. */
  x: number; y: number; w?: number; h?: number;
  /** A name of `colors.ts`, or '#rrggbb'. */
  color?: string;
  /** What the model makes of it: who the crowd is, and where it looks. */
  text?: string;
  state?: string;
  mount?: 'floor' | 'wall';
}
