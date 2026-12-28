/** What lies on the stage's ground and moves: arrows, rings and pings, in squares. Seen faintly through what stands before it. */
import * as THREE from 'three';

type Spot = { x: number; y: number };
/** `z`: how high the ground under the whole mark is: at the edge of a hill it isn't drawn out down its side. */
type Corner = Spot & { z: number };
export type Mark =
  /** From one middle to another; `cut`: how much of each end is left to who stands there. `runs`: its dashes run to the head. `solid`: a planned move. */
  | { kind: 'arrow'; from: Spot; to: Spot; cut: [number, number]; color: string; runs?: boolean; solid?: boolean }
  /** `dashes`: how many, and they go round. `fill`: how much of the colour is inside it. */
  | { kind: 'ring'; at: Spot; r: number; wide: number; color: string; dashes?: number; fill?: number }
  /** Squares, each by its own corner, with one edge round all of them. `dashes`: a broken edge, read without its color too. `eye`: somebody watches them. */
  | { kind: 'area'; cells: readonly Spot[]; color: string; fill?: number; dashes?: boolean; eye?: boolean }
  /** `age` in seconds. */
  | { kind: 'ping'; at: Spot; age: number; color: string }
  /** Who will stand there, or stood there, half seen. `looks`: which way; without it, the way from where they are. */
  | { kind: 'ghost'; who: string; at: Spot; looks?: Spot };

const MOST = 18_000;
const STEP = 0.25;

/** `footing`: how high the ground is under something so many squares wide; not up a wall, they go on behind it. */
export function marksOnStage(world: THREE.Scene, footing: (at: Spot, squares: number) => number) {
  const [at, tint] = [new Float32Array(MOST * 3), new Float32Array(MOST * 4)];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(at, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('color', new THREE.BufferAttribute(tint, 4).setUsage(THREE.DynamicDrawUsage));
  const shared = { vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false } as const;
  const seen = new THREE.MeshBasicMaterial(shared);
  const behind = new THREE.MeshBasicMaterial({ ...shared, opacity: 0.35, depthFunc: THREE.GreaterDepth });
  const meshes = [behind, seen].map((material, i) => {
    const m = new THREE.Mesh(geometry, material);
    m.frustumCulled = false;
    // After the sprites: they say what is before it.
    m.renderOrder = 5 + i;
    world.add(m);
    return m;
  });

  let used = 0;
  /** An area leaves room for the other marks. */
  let most = MOST;
  const colour = new THREE.Color();
  let alpha = 1;
  const pen = (c: string, a = 1) => {
    colour.set(c);
    alpha = a;
  };
  const corner = ({ x, y, z }: Corner, over: number) => {
    at.set([x, z + over, y], used * 3);
    tint.set([colour.r, colour.g, colour.b, alpha], used * 4);
    used++;
  };
  const triangle = (a: Corner, b: Corner, c: Corner, over: number) => {
    if (used + 3 <= most) for (const p of [a, b, c]) corner(p, over);
  };
  const four = (a: Corner, b: Corner, c: Corner, d: Corner, over: number) => {
    triangle(a, b, c, over);
    triangle(a, c, d, over);
  };
  /** A straight piece, in steps, so that it lies on a table and not in it. */
  const line = (from: Spot, to: Spot, wide: number, over: number) => {
    const long = Math.hypot(to.x - from.x, to.y - from.y);
    if (long < 1e-3) return;
    const [dx, dy] = [(to.x - from.x) / long, (to.y - from.y) / long];
    const [sx, sy] = [(-dy * wide) / 2, (dx * wide) / 2];
    const steps = Math.ceil(long / STEP);
    for (let i = 0; i < steps; i++) {
      const [a, b] = [(i / steps) * long, ((i + 1) / steps) * long];
      const [p, q] = [{ x: from.x + dx * a, y: from.y + dy * a }, { x: from.x + dx * b, y: from.y + dy * b }];
      // Both its sides as high as its middle: over the edge of a hill it goes down whole.
      const [pz, qz] = [footing(p, 1), footing(q, 1)];
      four({ x: p.x + sx, y: p.y + sy, z: pz }, { x: q.x + sx, y: q.y + sy, z: qz }, { x: q.x - sx, y: q.y - sy, z: qz }, { x: p.x - sx, y: p.y - sy, z: pz }, over);
    }
  };
  const head = (tip: Spot, dx: number, dy: number, long: number, wide: number, over: number) => {
    const [bx, by] = [tip.x - dx * long, tip.y - dy * long];
    const z = footing({ x: (tip.x + bx) / 2, y: (tip.y + by) / 2 }, 1);
    triangle({ ...tip, z }, { x: bx - (dy * wide) / 2, y: by + (dx * wide) / 2, z }, { x: bx + (dy * wide) / 2, y: by - (dx * wide) / 2, z }, over);
  };
  const ring = (c: Spot, r: number, wide: number, over: number, squares: number, dashes = 0, turned = 0) => {
    const z = footing(c, squares);
    const parts = Math.max(24, dashes * 4);
    const edge = (k: number, far: number) => ({ x: c.x + Math.cos(turned + (k / parts) * Math.PI * 2) * far, y: c.y + Math.sin(turned + (k / parts) * Math.PI * 2) * far, z });
    for (let i = 0; i < parts; i++) {
      if (dashes && ((i * dashes) / parts) % 1 >= 0.62) continue;
      four(edge(i, r), edge(i + 1, r), edge(i + 1, r - wide), edge(i, r - wide), over);
    }
  };

  /** Each square as high as its own middle, and its edge with it. */
  const area = ({ cells, color, fill = 0.16, dashes, eye }: Extract<Mark, { kind: 'area' }>) => {
    const box = (x: number, y: number, w: number, h: number, z: number, over: number) => four({ x, y, z }, { x: x + w, y, z }, { x: x + w, y: y + h, z }, { x, y: y + h, z }, over);
    const high = new Map(cells.map((c) => [`${c.x},${c.y}`, footing({ x: c.x + 0.5, y: c.y + 0.5 }, 1)]));
    for (const { x, y } of cells) {
      const z = high.get(`${x},${y}`)!;
      // Neighbors of one height in a row are one strip.
      if (high.get(`${x - 1},${y}`) !== z) {
        let w = 1;
        while (high.get(`${x + w},${y}`) === z) w++;
        pen(color, fill);
        box(x, y, w, 1, z, 0.03);
      }
      pen(color, 0.95);
      const parts = dashes ? [[0.08, 0.2], [0.4, 0.2], [0.72, 0.2]] as const : [[0, 1]] as const;
      for (const [from, long] of parts) {
        if (!high.has(`${x},${y - 1}`)) box(x + from, y, long, 0.07, z, 0.04);
        if (!high.has(`${x},${y + 1}`)) box(x + from, y + 0.93, long, 0.07, z, 0.04);
        if (!high.has(`${x - 1},${y}`)) box(x, y + from, 0.07, long, z, 0.04);
        if (!high.has(`${x + 1},${y}`)) box(x + 0.93, y + from, 0.07, long, z, 0.04);
      }
    }
    if (!eye || !cells.length) return;
    // In the square nearest to the middle of them all.
    const [mx, my] = [cells.reduce((n, c) => n + c.x, 0) / cells.length, cells.reduce((n, c) => n + c.y, 0) / cells.length];
    const mid = cells.reduce((best, c) => (Math.hypot(c.x - mx, c.y - my) < Math.hypot(best.x - mx, best.y - my) ? c : best));
    const c = { x: mid.x + 0.5, y: mid.y + 0.5 };
    const z = footing(c, 1);
    const lid = (wide: number, high: number, over: number) => {
      for (let i = 0; i < 12; i++) {
        const [a, b] = [i, i + 1].map((k) => { const t = k / 6 - 1; return { x: c.x + t * wide, up: (1 - t * t) * high }; }) as [{ x: number; up: number }, { x: number; up: number }];
        four({ x: a.x, y: c.y - a.up, z }, { x: b.x, y: c.y - b.up, z }, { x: b.x, y: c.y + b.up, z }, { x: a.x, y: c.y + a.up, z }, over);
      }
    };
    pen('#ffd9d0'); lid(0.4, 0.24, 0.05);
    pen('#2a0a07'); lid(0.31, 0.17, 0.055);
    pen('#ffd9d0'); ring(c, 0.1, 0.1, 0.06, 1);
  };

  return {
    draw(marks: readonly Mark[], second: number) {
      used = 0;
      for (const m of marks) {
        if (m.kind === 'area') {
          most = MOST * 0.8;
          area(m);
          most = MOST;
        }
        else if (m.kind === 'ring') {
          // Round somebody, a little wider than they are.
          const squares = Math.floor(m.r * 2);
          if (m.fill) {
            pen(m.color, m.fill);
            ring(m.at, m.r, m.r, 0.035, squares);
          }
          pen(m.color);
          ring(m.at, m.r, m.wide, 0.05, squares, m.dashes, m.dashes ? second : 0);
        } else if (m.kind === 'ping') {
          const far = Math.min(1, m.age / 1.2);
          pen(m.color);
          ring(m.at, 0.16, 0.16, 0.06, 1);
          pen(m.color, 1 - (m.age % 1.2) / 1.2);
          ring(m.at, 0.16 + ((m.age % 1.2) / 1.2) * 0.9 * (second ? 1 : far), 0.09, 0.06, 1);
        } else if (m.kind === 'arrow') {
          const long = Math.hypot(m.to.x - m.from.x, m.to.y - m.from.y);
          if (long < 0.05) continue;
          const [dx, dy] = [(m.to.x - m.from.x) / long, (m.to.y - m.from.y) / long];
          const along = (d: number) => ({ x: m.from.x + dx * d, y: m.from.y + dy * d });
          const [start, end] = [Math.min(m.cut[0], long / 3), long - Math.min(m.cut[1], long / 3)];
          const big = Math.min(0.42, (end - start) * 0.8);
          const neck = end - big * 0.8;
          if (m.solid) {
            pen('#0a0e14', 0.85);
            line(along(start), along(neck), 0.2, 0.052);
            head(along(end + 0.06), dx, dy, big + 0.12, big + 0.2, 0.052);
            pen(m.color);
            line(along(start), along(neck), 0.1, 0.058);
          } else {
            pen(m.color);
            const [dash, gap, wide] = m.runs ? [0.34, 0.2, 0.13] : [0.16, 0.16, 0.08];
            for (let d = start - (m.runs ? dash + gap - ((second * 0.9) % (dash + gap)) : 0); d < neck; d += dash + gap) line(along(Math.max(start, d)), along(Math.max(start, Math.min(neck, d + dash))), wide, 0.056);
          }
          head(along(end), dx, dy, big, big, 0.06);
        }
      }
      for (const mesh of meshes) mesh.visible = used > 0;
      geometry.setDrawRange(0, used);
      for (const [name, size] of [['position', 3], ['color', 4]] as const) {
        const a = geometry.getAttribute(name) as THREE.BufferAttribute;
        a.clearUpdateRanges();
        a.addUpdateRange(0, used * size);
        a.needsUpdate = used > 0;
      }
    },
    dispose() {
      world.remove(...meshes);
      geometry.dispose();
      seen.dispose();
      behind.dispose();
    },
  };
}
