/** For bodies that rise out of water: what is under it is cut off, and each place where they come out has its rings. */
import type { Kit, V } from './kit.js';
import type { Rgb } from '../looks.js';
import { chance } from '../glow.js';

const FOAM: Rgb = [176, 200, 206];

/** What was built until now and is under the ground is pressed flat to it: from above one sees no more of it. */
export function cutAtWater(kit: Kit) {
  const at = kit.places;
  for (let i = 1; i < at.length; i += 3) if (at[i]! < 0) at[i] = 0;
}

/** Rings on the water round `p`, each broken in other places. `r`: how wide is what comes out there. A shadow has none. */
export function rings(kit: Kit, [x, , z]: V, r: number, many: number, seed: number, color = FOAM) {
  if (kit.coarse) return;
  kit.as('paint', () => kit.small(() => {
    for (let n = 0; n < many; n++) {
      const wide = r + 2.4 + n * (3.4 + n * 1.1);
      const parts = 2 + n;
      for (let k = 0; k < parts; k++) {
        const from = ((k + chance(k + n * 7, seed) * 0.5) / parts) * Math.PI * 2;
        const long = (0.5 + chance(k + n * 7, seed + 1) * 0.32) * ((Math.PI * 2) / parts);
        const line = Array.from({ length: 9 }, (_, i): V => { const a = from + (long * i) / 8; return [x + Math.cos(a) * wide, 0.5, z + Math.sin(a) * wide]; });
        // Thin at both ends.
        kit.next(); line.slice(1).forEach((q, i) => kit.limb(color.map((v) => v * (1 - n * 0.14)) as Rgb, line[i]!, q, 0.95 * Math.sin(((i + 0.35) / 8.7) * Math.PI) + 0.12, 0.95 * Math.sin(((i + 1.35) / 8.7) * Math.PI) + 0.12));
      }
    }
  }));
}
