/** The camera of who watches: where it looks, from which side, how high and how far. Pure; nothing of it is sent to anyone. */
export interface Cam {
  /** Looks at. */
  x: number; y: number; z: number;
  /** From this side, this far along the floor, this high. */
  angle: number; far: number; high: number;
}

export interface Eye {
  x: number; y: number; z: number;
  turn: number;
  /** 0 along the floor, half pi from straight above. */
  tilt: number;
  far: number;
}

export interface Hall { cols: number; rows: number }

/** How high the ground is there, with what is built on it. */
type Ground = (x: number, y: number) => number;
const [OVER, CLOSE] = [0.25, 1.6];
const standsAt = (c: Cam) => [c.x + Math.cos(c.angle) * c.far, c.y + Math.sin(c.angle) * c.far] as const;

/** Never in the earth, in a wall or under a table: over it, then. */
export const aboveGround = (c: Cam, ground: Ground): Cam => ({ ...c, high: Math.max(c.high, ground(...standsAt(c)) + OVER) });

/** Comes closer until it is inside the hall; where there is no room, as in a narrow pit, it looks down from above. */
export function insideHall(c: Cam, { cols, rows }: Hall, ground: Ground): Cam {
  for (let far = c.far; ; far = Math.max(CLOSE, far - 0.25)) {
    const [x, y] = standsAt({ ...c, far });
    if (x > 0.2 && y > 0.2 && x < cols - 0.2 && y < rows - 0.2 && ground(x, y) < c.high - 0.1) return { ...c, far, high: c.high + Math.max(0, c.far - far) * 0.35 };
    if (far <= CLOSE) return aboveGround({ ...c, far: 0.4, high: Math.max(c.high, c.z + 3) }, ground);
  }
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const [LOW, HIGH] = [0.05, 1.5];
const NEAR = 1.5;
const farthest = ({ cols, rows }: Hall) => Math.max(12, Math.hypot(cols, rows) * 0.95);

export const eyeOf = (c: Cam): Eye => ({ x: c.x, y: c.y, z: c.z, turn: c.angle, tilt: Math.atan2(c.high - c.z, c.far), far: Math.hypot(c.far, c.high - c.z) });
export const camOf = (e: Eye): Cam => ({ x: e.x, y: e.y, z: e.z, angle: e.turn, far: Math.cos(e.tilt) * e.far, high: e.z + Math.sin(e.tilt) * e.far });

/** By a drag across and down, in heights of the picture: the hall turns with the hand. */
export const turned = (e: Eye, across: number, down: number): Eye => ({ ...e, turn: e.turn + across * Math.PI, tilt: clamp(e.tilt + down * 2, LOW, HIGH) });

/** Below 1 is closer. */
export const zoomed = (e: Eye, by: number, hall: Hall): Eye => ({ ...e, far: clamp(e.far * by, NEAR, farthest(hall)) });

/** The map is pulled along under the hand, and never out of sight. */
export function moved(e: Eye, across: number, down: number, { cols, rows }: Hall): Eye {
  const [cos, sin, k] = [Math.cos(e.turn), Math.sin(e.turn), e.far];
  return { ...e, x: clamp(e.x - (sin * across + cos * down) * k, 0, cols), y: clamp(e.y + (cos * across - sin * down) * k, 0, rows) };
}

/**
 * How solid a figure is drawn, 0 to 1. A monster between the camera and the scene gives way a little; nobody on the heroes' side does.
 * `shown`: how much of them there is anyway (a hidden one is half there), never less for standing in the way.
 */
export const solid = ({ ours, inTheWay, shown }: { ours: boolean; inTheWay: boolean; shown: number }): number => (inTheWay && !ours ? Math.min(shown, 0.75) : shown);

/** Goes after what the film looks at, from its own side; `still` once it is there. */
export function following(e: Eye, to: { x: number; y: number; z: number }, seconds: number): { eye: Eye; still: boolean } {
  if (Math.hypot(to.x - e.x, to.y - e.y, to.z - e.z) < 0.02) return { eye: { ...e, x: to.x, y: to.y, z: to.z }, still: true };
  const k = 1 - Math.exp(-seconds * 5);
  return { eye: { ...e, x: e.x + (to.x - e.x) * k, y: e.y + (to.y - e.y) * k, z: e.z + (to.z - e.z) * k }, still: false };
}
