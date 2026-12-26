/**
 * The two colors a creature can be painted with. Nobody says for each creature what its hide is and what its clothes: the
 * color that covers most of it, in all its shades, is the main part, and what covers most of the rest the second. Where the
 * rest is only eyes and claws, the second are the shades that stand out.
 */
import type * as THREE from 'three';
import { lightOf, toned } from '../dye.js';
import type { Rgb } from '../looks.js';
import { rgbOf } from '../people.js';
import { Kit, type V } from './kit.js';

/** So much of it has to be of one color to be a part: eyes, teeth and claws are none. */
const LEAST = 0.03;
/** With less than this, the shades of the main color go before it where they are so much more: the dark clothes of a hag as green as she is. */
const [LITTLE, MORE] = [0.08, 1.5];
/** One color in light and in shade: it is as strong, and no more than so much darker or brighter. */
const [ALIKE, DARKER, BRIGHTER] = [0.2, 0.4, 2];

/** Notes each piece of a figure that can be painted: its color, and about how much it covers. */
class Notes extends Kit {
  readonly pieces: { color: Rgb; much: number }[] = [];
  override put(shape: THREE.BufferGeometry, color: Rgb, _at: V, size: V) {
    if (this.keeps) return;
    shape.computeBoundingBox();
    const { min, max } = shape.boundingBox!;
    const [x, y, z] = [(max.x - min.x) * size[0], (max.y - min.y) * size[1], (max.z - min.z) * size[2]];
    this.pieces.push({ color, much: x * y + y * z + x * z });
  }
}
export function piecesOf(build: (kit: Kit) => void) {
  const notes = new Notes();
  build(notes);
  return notes.pieces;
}
const hueOf = (c: Rgb) => { const most = Math.max(...c, 1); return c.map((v) => v / most) as Rgb; };
const alike = (a: Rgb, b: Rgb) => {
  const [p, q, light] = [hueOf(a), hueOf(b), (lightOf(a) + 1) / (lightOf(b) + 1)];
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < ALIKE && light > DARKER && light < BRIGHTER;
};

/** In what is all one color: the mane on a grey back, the bare tail of a rat. */
const apart = (c: Rgb, lead: Rgb) => {
  const [p, q, light] = [hueOf(c), hueOf(lead), (lightOf(c) + 1) / (lightOf(lead) + 1)];
  return light < 0.68 || light > 1.4 || Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > ALIKE * 0.65;
};

/** A part: which colors are it, and how light it is in the middle. */
export interface BodyPart { is(c: Rgb): boolean; tone: number }
/** The main part of what is built, and most often a second. */
export function partsOfBody(build: (kit: Kit) => void): BodyPart[] {
  const all = new Map<string, { color: Rgb; much: number }>();
  for (const { color, much } of piecesOf(build)) {
    const key = color.map(Math.round).join();
    all.set(key, { color, much: (all.get(key)?.much ?? 0) + much });
  }
  const inks = [...all.values()].sort((a, b) => b.much - a.much);
  const sum = (of: typeof inks) => inks.length && of.reduce((n, i) => n + i.much, 0);
  const part = (is: BodyPart['is']): BodyPart & { much: number } => {
    const its = inks.filter((i) => is(i.color));
    const much = sum(its);
    return { is, much, tone: its.reduce((n, i) => n + lightOf(i.color) * i.much, 0) / (much || 1) };
  };
  const lead = inks[0]?.color;
  if (!lead) return [];
  const main = (c: Rgb) => alike(c, lead);
  const enough = (p: { much: number }) => p.much >= sum(inks) * LEAST;
  const next = inks.find((i) => !main(i.color))?.color;
  const other = part((c) => !main(c) && !!next && alike(c, next));
  const shades = part((c) => main(c) && apart(c, lead));
  if (enough(other) && (other.much >= sum(inks) * LITTLE || other.much * MORE >= shades.much)) return [part(main), other];
  return enough(shades) ? [part((c) => main(c) && !apart(c, lead)), shades] : [part(main)];
}
/**
 * Paints a figure of these pieces, which come one after the other as they were noted; null where nothing was chosen that it has.
 * They are known by the colors they were noted with: a token's color on a belt may be that of the hide.
 */
export function bodyDye(parts: readonly BodyPart[], pieces: readonly { color: Rgb }[], { primary, secondary }: { primary?: string | undefined; secondary?: string | undefined }): ((c: Rgb) => Rgb) | null {
  const to = [primary, parts[1] && secondary].map((c) => (c ? rgbOf(c) : null));
  if (!to[0] && !to[1]) return null;
  let next = 0;
  return (c) => {
    const noted = pieces[next++]?.color;
    const i = noted ? parts.findIndex((p) => p.is(noted)) : -1;
    return to[i] ? toned(to[i], noted!, parts[i]!.tone) : c;
  };
}
