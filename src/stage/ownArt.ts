/**
 * A game master's own pictures (ownThings.ts) for the 3D scene. Each is a canvas of the shape it is shown in, empty until
 * its picture is there, so the scene never waits for one; then it says `drawn`.
 */
import { ownOf } from '../core/large.js';
import { OWN_STANDS, type OwnByNumber } from '../core/ownThings.js';
import { largesOf, type LargeOnMap, type Scenery } from '../core/scenery.js';
import { loadPicture } from './sprites.js';

const SIDE = 512;
const made = new Map<string, { canvas: HTMLCanvasElement; ready: Promise<void> }>();

export interface OwnInScene {
  canvas: HTMLCanvasElement;
  ready: Promise<void>;
  /** In squares, before it is turned. */
  w: number;
  h: number;
  /** 0: it lies on the floor. */
  high: number;
}

/** One on the map as it is shown there; null for a piece of the app, and for one that is no more. */
export function ownInScene({ piece }: Pick<LargeOnMap, 'piece'>, own: OwnByNumber): OwnInScene | null {
  const is = ownOf(piece);
  const shown = is && own[is.number];
  if (!shown) return null;
  const { w, h } = is;
  const { high } = OWN_STANDS[shown.stands];
  const [wide, tall] = high ? [Math.max(w, h), high] : [w, h];
  const key = `${shown.url} ${wide}x${tall}`;
  let it = made.get(key);
  if (!it) {
    const by = SIDE / Math.max(wide, tall);
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(wide * by), height: Math.round(tall * by) });
    const ready = loadPicture(shown.url).then((picture) => {
      // Asked for again the next time.
      if (!picture) return void made.delete(key);
      const ctx = canvas.getContext('2d')!;
      ctx.imageSmoothingQuality = 'high';
      const k = Math.min(canvas.width / picture.width, canvas.height / picture.height);
      const [pw, ph] = [picture.width * k, picture.height * k];
      // What stands has its foot on the ground.
      ctx.drawImage(picture, (canvas.width - pw) / 2, high ? canvas.height - ph : (canvas.height - ph) / 2, pw, ph);
      canvas.dispatchEvent(new Event('drawn'));
    });
    made.set(key, (it = { canvas, ready }));
  }
  return { ...it, w, h, high };
}

/** Before a film starts: it isn't drawn again while it is paused. */
export const ownReady = (scenery: Scenery | null, cols: number, own: OwnByNumber) => Promise.all(largesOf(scenery, cols).map((l) => ownInScene(l, own)?.ready));
