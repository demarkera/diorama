/**
 * The camera of who walks behind their hero: how far back a wall lets it stand, how it turns by itself, and which part of
 * a wall in between is left out. Pure; `Stage.cutAway` does the last one on the graphics card. One unit is one square.
 */
import type { Cam } from './viewCamera.js';

/** Where it stands: `yaw` is the side it is on, `tilt` degrees down from level, `back` along the floor. */
export interface Rig { x: number; y: number; z: number; yaw: number; back: number; tilt: number }

export const BACK = { min: 3, max: 10, wall: 3 } as const;
/** Never flat from above, or it is a map; `low` of `camOfRig` lets it come lower, for a talk. */
export const TILT = { min: 15, max: 55 } as const;
const RAD = Math.PI / 180;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** The part of the way that is gone after `dt` seconds: it arrives softly, at any frame rate. */
export const eased = (dt: number, rate = 5) => 1 - Math.exp(-rate * dt);
const angleBetween = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
/** The yaw that stands behind somebody who goes this way. */
export const behind = (dx: number, dy: number) => Math.atan2(-dy, -dx);

/** Turns by itself: at most `perSecond` degrees, and not for a change under `dead`. */
export function turnToward(yaw: number, want: number, dt: number, perSecond = 60, dead = 20): number {
  const by = angleBetween(yaw, want);
  if (Math.abs(by) < dead * RAD) return yaw;
  return yaw + Math.sign(by) * Math.min(Math.abs(by), perSecond * RAD * dt);
}

/** How far back it may stand: the line from the head is tested every quarter square; before the first hit it stops 0.3 short. */
export function wallBack(head: { x: number; y: number }, yaw: number, back: number, blocked: (x: number, y: number) => boolean): number {
  for (let d = 0.25; d <= back + 0.3; d += 0.25) {
    if (blocked(head.x + Math.cos(yaw) * d, head.y + Math.sin(yaw) * d)) return clamp(d - 0.3, Math.min(BACK.wall, back), back);
  }
  return back;
}

/** For `Stage.draw`. `allowed`: what `wallBack` lets it have; `ground`: how high it is there, for a camera that must not be in a hill. */
export function camOfRig(rig: Rig, allowed = rig.back, { low = TILT.min as number, ground = () => -Infinity }: { low?: number; ground?: (x: number, y: number) => number } = {}): Cam {
  const far = Math.max(BACK.wall, Math.min(rig.back, allowed));
  let tilt = clamp(rig.tilt, low, TILT.max);
  // Where it has to come closer it looks more down: over the wall, and past the one it follows.
  if (far < rig.back) tilt = Math.min(TILT.max, tilt + (rig.back - far) * 6);
  const under = ground(rig.x + Math.cos(rig.yaw) * far, rig.y + Math.sin(rig.yaw) * far);
  const high = Math.min(rig.z + Math.tan(TILT.max * RAD) * far, Math.max(rig.z + Math.tan(tilt * RAD) * far, under + 0.25));
  return { x: rig.x, y: rig.y, z: rig.z, angle: rig.yaw, far, high };
}
export const tiltOf = (c: Cam) => Math.atan2(c.high - c.z, c.far) / RAD;

/** Whom a wall must not hide; `z`: how high the ground is where they stand. */
export interface Focus { x: number; y: number; z?: number }
export interface CutAway { eye: { x: number; y: number }; foci: readonly Focus[] }
/** So high over their feet a wall stays: one sees where it runs. */
export const STUMP = 0.45;
/** At most so many can be kept in sight at a time: the first ones. */
export const CUTS = 4;

/** Is this point, `high` over the map, left out for the view from `eye` to `focus`? Wider near the camera than near them. */
export function isCut(p: { x: number; y: number }, high: number, eye: CutAway['eye'], focus: Focus): boolean {
  if (high <= (focus.z ?? 0) + STUMP) return false;
  const [dx, dy] = [focus.x - eye.x, focus.y - eye.y];
  const long = Math.hypot(dx, dy) || 1;
  const along = ((p.x - eye.x) * dx + (p.y - eye.y) * dy) / long;
  const off = Math.abs((p.x - eye.x) * dy - (p.y - eye.y) * dx) / long;
  return along > -2 && along < long - 0.3 && off < 1.5 + Math.max(0, long - along) * 0.25;
}
