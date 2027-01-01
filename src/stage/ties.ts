/** Lines between two who are on the map: `ward`, thin and pale, in the air and on the ground; `rope`, thick and of gold; `wound`, a thread of gold that grows from one to the other, light runs along it, and at its end a cut of gold stands open. One draw for all. */
import { strands, type Strand } from './models/strands.js';

export type TieKind = 'ward' | 'rope' | 'wound';
/** Where the feet are of whom it holds; `z`: the height of the ground there. */
export interface TieEnd { x: number; y: number; z: number }
/** `id`: the same as long as it is the same line. */
export interface Tie { id: string; kind: TieKind; from: TieEnd; to: TieEnd }

const BRIGHT = 0.5;
const OUT = 0.6;

/** So long the thread of a wound grows to them. */
const GROWS = 0.45;

export function ties(most = 10) {
  const all = strands(most * 3, { pieces: 14 });
  const known = new Map<string, { tie: Tie; since: number; struck: number; out: number | null }>();
  let now = 0;
  const draw = ({ tie: { kind, from: a, to: b }, since, struck, out }: { tie: Tie; since: number; struck: number; out: number | null }, moving: boolean): Strand[] => {
    // It comes and goes softly; `lit`: somebody struck at what it keeps.
    const there = moving ? Math.min(1, (now - since) / 0.4) * (out === null ? 1 : Math.max(0, 1 - (now - out) / OUT)) : out === null ? 1 : 0;
    if (there <= 0) return [];
    const lit = Math.max(0, 1 - (now - struck) / BRIGHT);
    const phase = (a.x * 3.1 + a.y * 1.7) % 6.28;
    if (kind === 'rope') return [{ from: [a.x, a.z + 0.95, a.y], to: [b.x, b.z + 0.8, b.y], wide: 0.042, color: '#dca640', alpha: there, sag: 0.3, twist: true, phase, round: { color: '#2a1a06', alpha: 0.55 * there, spread: 0.06 } }];
    if (kind === 'wound') {
      const grown = moving ? Math.min(1, (now - since) / GROWS) : 1;
      const [one, two] = [[a.x, a.z + 1, a.y], [b.x, b.z + 0.85, b.y]] as const;
      const thread = { wide: 0.02 + lit * 0.022, color: '#ffdf85', alpha: there, sag: 0.16, sway: 0.03, phase, round: { color: lit > 0 ? '#ffb52e' : '#c47f14', alpha: (0.5 + lit * 0.4) * there, spread: 0.1 + lit * 0.14 } };
      // While it grows its open end is theirs: a strand hides its first end.
      if (grown < 1) return [{ ...thread, from: two, to: one, up: 1 - grown }];
      // The cut, aslant, pointed at both ends: a thin line, and a short thick one in it. Longer when one is struck.
      const long = Math.max(0.01, Math.hypot(b.x - a.x, b.y - a.y));
      const cut = (by: number, wide: number, spread: number): Strand => {
        const [sx, sy, up] = [(-(b.y - a.y) / long) * 0.17 * by, ((b.x - a.x) / long) * 0.17 * by, 0.26 * by];
        return { from: [b.x - sx, b.z + 0.85 - up, b.y - sy], to: [b.x + sx, b.z + 0.85 + up, b.y + sy], wide, color: '#fff3c4', alpha: there, round: { color: '#f0a020', alpha: (0.6 + lit * 0.4) * there, spread } };
      };
      return [{ ...thread, from: one, to: two, runs: 1.2 }, cut(1.15 + lit * 0.5, 0.007, 0.06), cut(0.6 + lit * 0.3, 0.024 + lit * 0.02, 0.13 + lit * 0.12)];
    }
    return [
      { from: [a.x, a.z + 1.55, a.y], to: [b.x, b.z + 1.05, b.y], wide: 0.014 + lit * 0.02, color: '#eef6ff', alpha: (0.8 + lit * 0.2) * there, sag: 0.45, sway: 0.03, runs: 0.6, phase, round: { color: lit > 0 ? '#a9d6ff' : '#5f8fc4', alpha: (0.45 + lit * 0.5) * there, spread: 0.1 + lit * 0.12 } },
      { from: [a.x, a.z + 0.05, a.y], to: [b.x, b.z + 0.05, b.y], wide: 0.02, color: '#dcebfa', alpha: (0.35 + lit * 0.4) * there, runs: 0.6, phase, round: { color: '#3a5f8a', alpha: 0.3 * there, spread: 0.07 } },
    ];
  };
  return {
    object: all.object,
    /** All that are there now, each frame. One that is not named any more goes out. */
    frame(list: Tie[], second: number, moving: boolean) {
      now = second;
      if (!list.length && !known.size) { all.object.visible = false; return; }
      for (const tie of list) {
        const was = known.get(tie.id);
        if (was) Object.assign(was, { tie, out: null });
        else known.set(tie.id, { tie, since: second, struck: -9, out: null });
      }
      for (const [id, k] of known) {
        if (list.some((t) => t.id === id)) continue;
        k.out ??= second;
        if (!moving || second - k.out > OUT) known.delete(id);
      }
      all.set([...known.values()].flatMap((k) => draw(k, moving)));
      all.frame(second, moving);
    },
    /** Bright for half a second. */
    struck(id: string) { const k = known.get(id); if (k) k.struck = now; },
    dispose: all.dispose,
  };
}
