/**
 * A wall of milk glass, `w` by 1 squares and 3 high, along its longer side: it grew, so it stands in folds with points on top. `text`: `arch` with
 * a way through in the middle (1.6 wide, from a wall of 3 on). States: without a word it is white; `awake`: light goes up in it and its edges have all colors.
 */
import * as THREE from 'three';
import { chance } from '../glow.js';
import { at, Glass, milkGlass } from './milkGlass.js';
import { kit, tintOf, type Builder } from './model.js';

const [HIGH, HALF, DOOR] = [3, 0.8, 2.15];

function build(long: number, arch: boolean): Glass {
  const glass = new Glass(HIGH * 1.1, 0.12);
  const folds = long * 2;
  /** From above: the front goes in and out from fold to fold, the back too. The ends are the same for all walls, so that they meet. */
  const x = (i: number) => -long / 2 + i / 2 + (i % folds ? (chance(i, 11) - 0.5) * 0.16 : 0);
  const deep = (i: number) => (i % folds ? (i % 2 ? 0.27 : 0.14) + chance(i, 12) * 0.05 : 0.2);
  const top = (i: number) => (i % folds ? HIGH - (i % 2 ? 0 : 0.3) + (chance(i, 13) - 0.5) * 0.22 : HIGH - 0.2);
  /** How high the way through is there. */
  const free = (v: number) => (arch && Math.abs(v) < HALF ? DOOR - 0.75 * (Math.abs(v) / HALF) ** 2 : 0);
  const cuts = [...Array.from({ length: folds + 1 }, (_, i) => ({ x: x(i), deep: deep(i), top: top(i), line: true }))];
  if (arch) for (const v of [-HALF, HALF]) {
    // The posts of the way through take the place of the fold that is nearest to them.
    const near = cuts.reduce((best, c) => (Math.abs(c.x - v) < Math.abs(best.x - v) ? c : best));
    Object.assign(near, { x: v, deep: 0.3 });
  }
  const last = cuts.length - 1;
  const [front, back] = [at(0, 0, 1), at(0, 0, -1)];
  for (let i = 0; i < last; i++) {
    const [a, b] = [cuts[i]!, cuts[i + 1]!];
    const open = arch && (a.x + b.x) / 2 > -HALF && (a.x + b.x) / 2 < HALF;
    const [ya, yb] = open ? [free(a.x) || DOOR - 0.75, free(b.x) || DOOR - 0.75] : [0, 0];
    glass.face(at(a.x, ya, a.deep), at(b.x, yb, b.deep), at(b.x, b.top, b.deep), at(a.x, a.top, a.deep));
    glass.face(at(b.x, yb, -b.deep), at(a.x, ya, -a.deep), at(a.x, a.top, -a.deep), at(b.x, b.top, -b.deep));
    glass.face(at(a.x, a.top, a.deep), at(b.x, b.top, b.deep), at(b.x, b.top, -b.deep), at(a.x, a.top, -a.deep));
    glass.edge(at(a.x, a.top, a.deep), at(b.x, b.top, b.deep), front, at(0, 1, 0), 0.035, i * 0.09).edge(at(a.x, a.top, -a.deep), at(b.x, b.top, -b.deep), back, at(0, 1, 0), 0.035, i * 0.09);
    if (open) {
      glass.face(at(b.x, yb, b.deep), at(a.x, ya, a.deep), at(a.x, ya, -a.deep), at(b.x, yb, -b.deep));
      glass.edge(at(a.x, ya, a.deep), at(b.x, yb, b.deep), front, at(0, -1, 0), 0.045, i * 0.12).edge(at(a.x, ya, -a.deep), at(b.x, yb, -b.deep), back, at(0, -1, 0), 0.045, i * 0.12);
    }
  }
  cuts.forEach((c, i) => {
    const post = arch && Math.abs(Math.abs(c.x) - HALF) < 0.01;
    const foot = post ? 0 : free(c.x);
    // On what stands out, and at the posts.
    if (i % 2 || post || i === 0 || i === last) for (const s of [1, -1]) glass.edge(at(c.x, foot, s * c.deep), at(c.x, c.top, s * c.deep), at(-0.4, 0, s).normalize(), at(0.4, 0, s).normalize(), post ? 0.05 : 0.03, i * 0.17);
    if (post) {
      const s = Math.sign(c.x);
      const [near, far] = [at(c.x, 0, c.deep * s), at(c.x, 0, -c.deep * s)];
      glass.face(far, near, near.clone().setY(DOOR - 0.75), far.clone().setY(DOOR - 0.75));
    }
  });
  for (const [c, s] of [[cuts[0]!, -1], [cuts[last]!, 1]] as const) glass.face(at(c.x, 0, c.deep * s), at(c.x, 0, -c.deep * s), at(c.x, c.top, -c.deep * s), at(c.x, c.top, c.deep * s));
  return glass;
}

export const glassWall: Builder = (p) => {
  const k = kit();
  const long = Math.max(p.w, p.h);
  const skin = k.keep(milkGlass(tintOf(p.color, '#f4f8fb'), { rises: 3, round: 8 }));
  k.object.add(skin.under(new THREE.Mesh(k.keep(build(long, p.text === 'arch' && long >= 3).geometry()), skin.material)));
  if (p.h > p.w) k.object.rotation.y = Math.PI / 2;
  return { object: k.object, state(is) { skin.wake(is === 'awake'); }, frame: skin.frame, dispose: k.dispose };
};
