import { CITY_HEROES, FOLK_HEROES, HEROES, NIGHT_HEROES, SEA_HEROES, SPACE_HEROES, WEST_HEROES } from '../src/stage/critAndRun.js';
import { buildAnyone, STEPS, type Act, type Creature3d, type Somebody, type Stance } from '../src/stage/figures/index.js';
import { figureFrame, Kit } from '../src/stage/figures/kit.js';
import { stanceOfAct } from '../src/stage/figures/motions.js';
import type { Rgb } from '../src/stage/looks.js';

export const ACCENT: Rgb = [200, 60, 60];
export const EVERY_HERO = [...HEROES, ...CITY_HEROES, ...WEST_HEROES, ...SEA_HEROES, ...SPACE_HEROES, ...FOLK_HEROES, ...NIGHT_HEROES].map((r): [string, Somebody] => [r.name, { look: r.look!, accent: ACCENT, ...r.arms! }]);

const TURNS = Array.from({ length: 8 }, (_, side) => [Math.cos((side / 8) * Math.PI * 2), Math.sin((side / 8) * Math.PI * 2)] as const);
/** How many dots what was built goes over the edge of its photo, on the worst of the eight sides; less than 0: so many are free. A line of one dot goes round it. */
export function over(kit: Kit, lying: boolean): number {
  const { w, h, under, dot, pitch } = figureFrame(lying);
  const at = kit.shapes().figure.getAttribute('position').array;
  const [flat, steep] = [Math.cos(pitch), Math.sin(pitch)];
  let [out, high, low] = [0, -Infinity, Infinity];
  TURNS.forEach(([cos, sin], side) => {
    // Nobody is shown lying with the head or the feet to the camera (figureOf).
    if (lying && side % 4 === 0) return;
    for (let i = 0; i < at.length; i += 3) {
      const x = at[i]!;
      const z = at[i + 2]!;
      const across = Math.abs(x * sin - z * cos);
      const up = at[i + 1]! * flat - (x * cos + z * sin) * steep;
      if (across > out) out = across;
      if (up > high) high = up;
      if (up < low) low = up;
    }
  });
  return Math.max(out / dot - w / 2, high / dot - (h - under), -low / dot - under) + 1;
}
/** A dot is as good as full before all of it is: a quarter of one stays free. */
export const FREE = -0.25;

export const MOMENTS = (['blow', 'throw', 'spell', 'fist'] as const).flatMap((does) => STEPS.map((step): Act => ({ does, step })));
export const nameOf = (does: Stance | Act) => (typeof does === 'string' ? does : `${does.does} ${does.step}`);
export function build(who: Somebody | Creature3d, does: Stance | Act): Kit {
  const kit = new Kit();
  if (typeof does !== 'string') kit.act = does;
  buildAnyone(kit, who, typeof does === 'string' ? does : stanceOfAct(does));
  return kit;
}
