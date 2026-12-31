/**
 * A game master's own pictures (ownThings.ts) for the 3D scene. Each is a canvas of the shape it is shown in, empty until
 * its picture is there, so the scene never waits for one; then it says `drawn`.
 */
import { ownOf, roofsOf, skinsIn, turnedFaces, type Piece, type Turn } from '../core/large.js';
import { partsShape, type OwnPart } from '../core/ownParts.js';
import { goodParts, OWN_STANDS, type OwnByNumber } from '../core/ownThings.js';
import { largesOf, type LargeOnMap, type Scenery } from '../core/scenery.js';
import { atlasOf } from './largeSkins.js';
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

/** One made of parts: its faces for each turn, and the one canvas they are made of. */
export interface OwnSolid { picture: HTMLCanvasElement; roofs(turn: Turn): ReturnType<typeof roofsOf> }
const words = new WeakMap<readonly OwnPart[], string>();
/** What tells two of them apart: what they are made of, never their number, which can be given another content. */
const wordOf = (parts: readonly OwnPart[], w: number, h: number) => {
  let word = words.get(parts);
  if (!word) words.set(parts, (word = parts.map((p) => [p.shape, p.x, p.y, p.z, p.w, p.h, p.high, p.material, p.color, p.lies, p.down].join()).join(';')));
  return `${w}x${h} ${word}`;
};
const partsOn = ({ piece }: Pick<LargeOnMap, 'piece'>, own: OwnByNumber) => {
  const is = ownOf(piece);
  const shown = is && own[is.number];
  return shown ? goodParts(shown, is.w, is.h) : null;
};
/**
 * Those of one stage. Equal ones are one, however many and whatever their numbers are. `sweep`: what was not asked for
 * since the last time is let go.
 */
export function ownSolids() {
  const all = new Map<string, OwnSolid>();
  let used = new Set<string>();
  return {
    /** Null for one without parts, or with bad ones. */
    of(l: Pick<LargeOnMap, 'piece'>, own: OwnByNumber): OwnSolid | null {
      const parts = partsOn(l, own);
      if (!parts) return null;
      const { w, h } = ownOf(l.piece)!;
      const key = wordOf(parts, w, h);
      used.add(key);
      let it = all.get(key);
      if (!it) all.set(key, (it = solidOf(parts, l.piece)));
      return it;
    },
    sweep() {
      for (const key of all.keys()) if (!used.has(key)) all.delete(key);
      used = new Set();
    },
  };
}
function solidOf(parts: readonly OwnPart[], piece: Piece): OwnSolid {
  const { faces } = partsShape(parts);
  const skins = skinsIn(faces);
  const turned: Partial<Record<Turn, ReturnType<typeof roofsOf>>> = {};
  return { picture: atlasOf(skins), roofs: (turn) => (turned[turn] ??= turnedFaces('skin own', faces, skins, piece, turn)) };
}

/** Before a film starts: it isn't drawn again while it is paused. What is made of parts waits for no picture. */
export const ownReady = (scenery: Scenery | null, cols: number, own: OwnByNumber) => Promise.all(largesOf(scenery, cols).map((l) => (partsOn(l, own) ? undefined : ownInScene(l, own)?.ready)));
