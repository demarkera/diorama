/** The round and thick parts of the larger pieces among the stars, as largeSolids.ts has the others. */
import { GREYS, type Point, type Shape } from './largeShapes.js';

const HULL = 'panel #e2dccb';
const PAINT = 'paint #d9762f';
const STEEL = 'metal #747b88';
const DARK = 'metal #3b3f49';
const GLASS = 'glass #3d86bc';
const BURNT = 'panel #3c3638';
const LIT = 'flat #54def6';

/** Cuts across a ship at `y`: eight corners, `half` to each side, from `low` to `high`. */
const across = (y: number, half: number, low: number, high: number, cut = half * 0.34): Point[] => {
  const c = Math.min(cut, (high - low) / 2.4);
  return [[1.5 - half, y, low + c], [1.5 - half, y, high - c], [1.5 - half + c, y, high], [1.5 + half - c, y, high], [1.5 + half, y, high - c], [1.5 + half, y, low + c], [1.5 + half - c, y, low], [1.5 - half + c, y, low]];
};
function shell(s: Shape, skin: string, cuts: Point[][], ends = skin) {
  s.loft(skin, cuts);
  s.lid(ends, cuts[0]!);
  s.lid(ends, [...cuts.at(-1)!].reverse());
}
/** A wing with some thickness: its outline seen from above. */
function wing(s: Shape, skin: string, plan: readonly (readonly [number, number])[], z: number, thick: number) {
  const at = (up: number): Point[] => plan.map(([x, y]) => [x, y, up]);
  s.loft(skin, [at(z), at(z + thick)]);
  s.lid(skin, at(z + thick));
  s.lid(skin, at(z).reverse());
}
/** A nozzle with its glow, open to the back. */
function nozzle(s: Shape, x: number, y: number, z: number, r: number, glow: string) {
  s.tube(DARK, [x, y - 0.05, z], [x, y + 0.2, z], r * 0.85, r, 10, null);
  s.tube(STEEL, [x, y + 0.17, z], [x, y + 0.21, z], r * 1.08, r * 1.08, 10, null);
  s.tube(glow, [x, y + 0.08, z], [x, y + 0.1, z], r * 0.82, r * 0.82, 10);
}
/** A dish that looks down the map and up: its bowl, the back of it, and the arms before it. */
function dish(s: Shape, x: number, y: number, z: number, r: number) {
  const lean = 0.42;
  const at = (t: number, k: number, deep: number): Point => {
    const [a, b] = [Math.cos(t) * r * k, Math.sin(t) * r * k];
    const d = (k * k - 0.6) * r * 0.34 + deep;
    return [x + a, y - b * Math.sin(lean) + d * Math.cos(lean), z + b * Math.cos(lean) + d * Math.sin(lean)];
  };
  const ring = (k: number, deep: number) => Array.from({ length: 16 }, (_, i) => at((i / 16) * Math.PI * 2, k, deep));
  for (const [skin, deep] of [['panel #e2dccb', 0.03], ['metal #b5ae9c', -0.04]] as const) s.loft(skin, [0.08, 0.4, 0.72, 1].map((k) => ring(k, deep)));
  s.loft('metal #f7f3e7', [ring(1, -0.04), ring(1, 0.03)]);
  // The ribs behind it, along its curve; the little dish of a hut has none.
  for (let i = 0; i < (r > 0.5 ? 6 : 0); i++) for (const [a, b] of [[0.1, 0.5], [0.5, 0.96]] as const) s.tube('metal #747b88', at((i / 6) * Math.PI * 2, a, -0.07), at((i / 6) * Math.PI * 2, b, -0.07), 0.035, 0.035, 5, null);
  const focus = at(0, 0, r * 0.62);
  for (const t of [0.5, 2.6, 4.7]) s.tube('metal #747b88', at(t, 0.92, 0.03), focus, 0.025, 0.025, 4, null);
  s.lump('flat #e05048', focus[0], focus[1], focus[2], 0.09, 0.09, 0.09, 8, 3, -1);
}

export const SPACE_SOLIDS: Readonly<Record<string, (s: Shape) => void>> = {
  starship(s) {
    shell(s, HULL, [across(0.06, 0.22, 0.3, 0.56), across(0.36, 0.64, 0.02, 0.76, 0.06), across(0.9, 0.68, 0.02, 0.92, 0.07), across(1.12, 0.7, 0.02, 1.14, 0.12), across(1.45, 0.7, 0.02, 1.2), across(3.45, 0.7, 0.02, 1.2), across(3.74, 0.64, 0.14, 1.1)]);
    // The glass of the cockpit, the stripes and the round windows.
    shell(s, GLASS, [across(0.36, 0.26, 0.74, 0.85), across(0.6, 0.38, 0.76, 1.02), across(1.02, 0.42, 0.8, 1.14)]);
    s.tube(STEEL, [1.5, 0.38, 0.86], [1.5, 1.02, 1.15], 0.022, 0.022, 4);
    for (const [x, to] of [[0.793, -1], [2.207, 1]] as const) {
      for (let y = 1.2; y < 3.4; y += 0.55) s.wall(PAINT, x, to < 0 ? y : y + 0.55, x, to < 0 ? y + 0.55 : y, 0.42, 0.58, true);
      for (const y of [1.55, 2.0, 2.65, 3.1]) { s.tube(STEEL, [x - to * 0.02, y, 0.82], [x + to * 0.025, y, 0.82], 0.14, 0.14, 10); s.tube(GLASS, [x + to * 0.02, y, 0.82], [x + to * 0.035, y, 0.82], 0.1, 0.1, 10); }
    }
    s.block(PAINT, 1.4, 1.5, 0.2, 1.9, 1.19, 1.212, 0.012);
    s.turned(STEEL, 1.5, 2.05, [[1.2, 0.3], [1.28, 0.24], [1.32, 0.2]], 12);
    // Wings, each with a fin that leans out, and three engines.
    for (const to of [-1, 1]) {
      const x = (far: number) => 1.5 + to * far;
      const plan = [[x(0.68), 1.75], [x(1.44), 3.2], [x(1.44), 3.55], [x(0.68), 3.5]] as const;
      wing(s, HULL, to < 0 ? plan : [...plan].reverse(), 0.4, 0.12);
      s.tube(PAINT, [x(0.72), 1.8, 0.46], [x(1.44), 3.18, 0.46], 0.065, 0.065, 8);
      s.tube(PAINT, [x(1.42), 2.6, 0.5], [x(1.42), 3.55, 0.5], 0.08, 0.08, 8);
      const fin: Point[] = [[x(1.4), 3.05, 0.5], [x(1.4), 3.55, 0.5], [x(1.47), 3.6, 1.26], [x(1.47), 3.42, 1.26]];
      s.quad(HULL, fin[0]!, fin[1]!, fin[2]!, fin[3]!);
      s.tube(PAINT, fin[3]!, fin[2]!, 0.04, 0.04, 6);
    }
    for (const x of [1.14, 1.5, 1.86]) nozzle(s, x, 3.72, 0.55, 0.17, LIT);
  },
  crashedShip(s) {
    // Its tail stands up, its nose is in the ground.
    shell(s, HULL, [across(0.2, 0.55, 0.3, 1.45), across(0.5, 0.66, 0.02, 1.4), across(1.3, 0.66, 0, 0.93), across(2.2, 0.56, 0, 0.45), across(2.8, 0.24, 0, 0.14)], BURNT);
    for (const [x, to] of [[0.838, -1], [2.162, 1]] as const) for (const [y, z] of [[0.75, 0.86], [1.15, 0.66]] as const) s.tube(BURNT, [x - to * 0.02, y, z], [x + to * 0.02, y, z], 0.13, 0.13, 8);
    const burnt = (x: number, y: number, w: number, h: number, z0: number, z1: number) => s.quad(BURNT, [x, y + h, z1], [x + w, y + h, z1], [x + w, y, z0], [x, y, z0], [0.1, 0.1, 0.7, 0.7]);
    burnt(1.05, 0.7, 0.5, 0.35, 1.3, 1.1); burnt(1.5, 1.45, 0.4, 0.5, 0.868, 0.59); burnt(1.0, 1.9, 0.35, 0.25, 0.625, 0.49);
    // The stub of its tail fin: the highest of the wreck.
    s.block(PAINT, 1.47, 0.22, 0.06, 0.16, 1.44, 1.5, 0.005);
    // The stripe lies on the flat of the back and along both sides, under what is burnt.
    const back = [[0.22, 0.56, 0.3, 1.447], [0.5, 0.66, 0.02, 1.4], [1.3, 0.66, 0, 0.93], [2.2, 0.56, 0, 0.45]] as const;
    back.slice(1).forEach(([y1, h1, l1, t1], i) => {
      const [y0, h0, l0, t0] = back[i]!;
      s.quad(PAINT, [1.4, y1, t1 + 0.008], [1.6, y1, t1 + 0.008], [1.6, y0, t0 + 0.008], [1.4, y0, t0 + 0.008]);
      for (const to of [-1, 1]) {
        const at = (y: number, h: number, z: number): Point => [1.5 + to * (h + 0.006), y, z];
        const [a, b] = [at(y0, h0, (l0 + t0) / 2), at(y1, h1, (l1 + t1) / 2)];
        const [c, d]: Point[] = [[b[0], b[1], b[2] + 0.09], [a[0], a[1], a[2] + 0.09]];
        if (to > 0) s.quad(PAINT, a, b, c!, d!); else s.quad(PAINT, b, a, d!, c!);
      }
    });
    for (const x of [1.22, 1.78]) { s.tube(DARK, [x, 0.3, 0.95], [x, 0.02, 1.05], 0.2, 0.23, 10, null); s.tube('metal #4a90c8', [x, 0.14, 1.0], [x, 0.12, 1.0], 0.19, 0.19, 10); s.tube(BURNT, [x, 0.12, 1.0], [x, 0.1, 1.0], 0.12, 0.12, 10); }
    // A wing that is bent to the ground, one that lies beside it, cables, and what it ploughed up.
    const bent: Point[] = [[2.1, 1.0, 0.75], [2.95, 1.75, 0.1], [2.95, 2.3, 0.1], [2.1, 2.0, 0.45]];
    s.quad(HULL, bent[0]!, bent[1]!, bent[2]!, bent[3]!);
    s.tube(PAINT, bent[0]!, bent[1]!, 0.055, 0.055, 6);
    wing(s, HULL, [[0.1, 1.0], [0.62, 1.25], [0.55, 1.75], [0.15, 1.5]], 0.02, 0.09);
    for (const [a, b] of [[[0.86, 1.6, 0.55], [0.55, 2.0, 0.04]], [[2.14, 2.2, 0.3], [2.5, 2.55, 0.05]]] as [Point, Point][]) s.tube('rope #23262e', a, b, 0.025, 0.025, 4, null);
    for (const [x, y, r] of [[0.95, 2.62, 0.3], [2.1, 2.6, 0.34], [1.5, 2.86, 0.18], [0.55, 2.55, 0.16], [2.55, 2.75, 0.17], [2.75, 1.0, 0.13]] as const) s.lump('stone #6b5d50', x, y, r * 0.2, r, r * 0.85, r * 0.75, 7, 2, -0.3);
  },
  moonHut(s) {
    const roof = [[0.15, 0.62], [0.42, 1.12], [0.75, 1.52], [1.15, 1.81], [1.5, 1.91], [1.85, 1.81], [2.25, 1.52], [2.58, 1.12], [2.85, 0.62]] as const;
    // Ribs of steel over it, a window dome, the dish of its radio, and a lamp over its door.
    for (const x of [0.16, 0.8, 1.5, 2.2, 2.84]) roof.forEach(([y, z], i) => { if (i) s.tube(STEEL, [x, roof[i - 1]![0], roof[i - 1]![1]], [x, y, z], 0.055, 0.055, 6, null); });
    for (const x of [1.15, 1.85]) for (const [y, z] of [[1.0, 1.7], [1.82, 1.83]] as const) { s.turned(STEEL, x, y, [[z - 0.06, 0.18], [z + 0.03, 0.16]], 10, null); s.lump(GLASS, x, y, z + 0.02, 0.15, 0.15, 0.1, 10, 2, 0); }
    s.tube(STEEL, [2.45, 1.5, 1.6], [2.45, 1.5, 2.35], 0.03, 0.03, 6);
    dish(s, 2.45, 1.52, 2.42, 0.24);
    s.tube(STEEL, [0.45, 1.5, 1.3], [0.45, 1.5, 2.5], 0.018, 0.018, 4);
    s.lump('flat #e05048', 0.45, 1.5, 2.52, 0.05, 0.05, 0.05, 6, 2, -1);
    for (const [x, to] of [[0.14, -1], [2.86, 1]] as const) { for (const y of [1.14, 1.86]) s.tube(PAINT, [x + to * 0.03, y, 0], [x + to * 0.03, y, 1.02], 0.06, 0.06, 8); s.tube(PAINT, [x + to * 0.03, 1.1, 1.04], [x + to * 0.03, 1.9, 1.04], 0.065, 0.065, 8); s.lump('flat #fff2c0', x + to * 0.04, 1.5, 1.22, 0.05, 0.1, 0.06, 8, 2, -1); }
    for (const y of [0.17, 2.83]) s.tube(STEEL, [0.15, y, 0.66], [2.85, y, 0.66], 0.06, 0.06, 8);
  },
  moonRover(s) {
    shell(s, HULL, [across(0.26, 0.5, 0.34, 0.5), across(0.5, 0.6, 0.26, 0.56), across(2.5, 0.6, 0.26, 0.56), across(2.74, 0.5, 0.34, 0.5)].map((c) => c.map(([x, y, z]): Point => [x - 0.5, y, z])));
    s.block(STEEL, 0.55, 0.36, 0.9, 0.3, 0.5, 0.62, 0.03);
    s.block(PAINT, 0.55, 0.9, 0.9, 0.5, 0.5, 0.64, 0.03);
    for (const x of [0.56, 1.06]) { s.block(PAINT, x, 0.86, 0.38, 0.34, 0.66, 0.75, 0.04); s.block(PAINT, x, 1.22, 0.38, 0.13, 0.66, 0.95, 0.04); }
    for (const y of [0.53, 1.5, 2.47]) {
      for (const [x, to] of [[0.24, -1], [1.76, 1]] as const) {
        s.tube('iron #23262e', [x - 0.1, y, 0.34], [x + 0.1, y, 0.34], 0.34, 0.34, 12);
        s.tube(STEEL, [x + to * 0.09, y, 0.34], [x + to * 0.13, y, 0.34], 0.19, 0.14, 10);
        s.tube('flat #e05048', [x + to * 0.12, y, 0.34], [x + to * 0.145, y, 0.34], 0.05, 0.05, 8);
      }
      s.tube(DARK, [0.3, y, 0.36], [1.7, y, 0.36], 0.05, 0.05, 6);
    }
    for (const x of [0.55, 1.45]) s.tube(STEEL, [x, 2, 0.5], [x, 2, 1.52], 0.035, 0.035, 6);
    for (const x of [0.68, 1.32]) s.lump('flat #fff2c0', x, 0.27, 0.45, 0.09, 0.05, 0.07, 8, 2, -1);
    dish(s, 1.3, 2.58, 0.86, 0.22);
    s.tube(STEEL, [1.3, 2.55, 0.5], [1.3, 2.58, 0.84], 0.025, 0.025, 4);
  },
  landingPad(s) {
    const rim = `metal #454a54`;
    for (let k = 0; k < 3; k++) for (const [x, y, w, h] of [[k, 0, 1, 0.12], [k, 2.88, 1, 0.12], [0, k, 0.12, 1], [2.88, k, 0.12, 1]] as const) s.block(rim, x, y, w, h, 0, 0.13, 0.03);
    // A painted line along the rim, of the color of the lines on the floor.
    for (let k = 0; k < 3; k++) for (const [x, y, w, h] of [[k, 0.02, 1, 0.08], [k, 2.9, 1, 0.08], [0.02, k, 0.08, 1], [2.9, k, 0.08, 1]] as const) s.top('paint #e0b43c', x, y, w, h, 0.142);
    for (const x of [0.22, 2.78]) for (const y of [0.22, 2.78]) { s.turned(DARK, x, y, [[0.12, 0.13], [0.18, 0.1]], 10); s.lump('flat #ff6a50', x, y, 0.17, 0.08, 0.08, 0.08, 8, 3, 0); }
    for (let k = 0.6; k < 2.5; k += 0.45) for (const [x, y] of [[k, 0.06], [k, 2.94], [0.06, k], [2.94, k]] as const) s.lump(LIT, x, y, 0.13, 0.045, 0.045, 0.045, 6, 2, 0);
  },
  bigDish(s) {
    s.block(STEEL, 0.6, 0.6, 0.8, 0.8, 0, 0.4, 0.03);
    s.turned(DARK, 1, 0.95, [[0.4, 0.32], [0.6, 0.2], [1.75, 0.13], [1.9, 0.2]], 10);
    s.tube(STEEL, [0.66, 0.95, 1.86], [1.34, 0.95, 1.86], 0.13, 0.13, 10);
    for (const x of [0.72, 1.28]) s.tube(STEEL, [x, 0.95, 1.86], [x, 1.02, 2.1], 0.055, 0.055, 6);
    dish(s, 1, 1.08, 2.08, 0.94);
    for (const x of [0.66, 1.34]) for (const y of [0.66, 1.34]) s.lump(`metal ${GREYS[3]}`, x, y, 0.4, 0.05, 0.05, 0.04, 6, 2, 0);
  },
};
