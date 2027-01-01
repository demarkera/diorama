/** A sprite as if it were a hole in the picture, as the night dragon is: `shadowed` of figures/painted.ts for anybody. */
import { shadowed } from './figures/painted.js';
import { repainted } from './repaint.js';
import type { Sprite } from './sprites.js';

export const ofShadow = (drawn: Sprite, broken = false): Sprite => repainted(drawn, (c) => shadowed(c, broken));
