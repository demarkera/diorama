/**
 * The fighters as old-game sprites, made here from what the table has of them. A picture of a whole body on a plain
 * background is cut out and used as it is; a silhouette is coloured in; everyone else is drawn (people.ts) from their
 * look (looks.ts), or as the creature of Crit and Run they are (bestiary.ts), unless a sprite of them was uploaded: a small portrait never made a good face, but its colours do for the skin, the hair and the clothes.
 */
import { creatureArt } from '../core/art.js';
import { COLORS, type Color } from '../core/colors.js';
import { BUILDS, FLYERS, FOUR_LEGS, STANDS, type MonsterSprite } from '../core/monsterSprite.js';
import type { Actor, Beat } from '../core/story.js';
import type { Pose, Struck } from '../core/recapFilm.js';
import { byNature, weaponOfStrike } from '../core/weaponNames.js';
import { CELL_H, CELL_W, FALLEN, FLOOR, gridOf, hasSides, POSE_STANDING, STANDING, SIDES, SIDES_AT, sidesAt } from '../core/spriteSheet.js';
import { guessOf, type Guess } from '../core/recapLooks.js';
import { BESTIARY, inHand, isPerson, kinOf } from './bestiary.js';
import { bodyPartsOf, figureOf, type Creature3d, type ExtraName, type Figure, type Somebody, type Stance } from './figures/index.js';
import { BUILD, shapeOf, lookOf, type Look, type Rgb } from './looks.js';
import { css, drawBeast, drawImp, drawPerson, finish, H, isShot, NO_SHIELD, rgbOf, shade, W, type Emblem, type Weapon } from './people.js';
import { settings } from './settings.js';
import { photosMade } from './figures/kit.js';

export type Frame = 'idle' | 'step1' | 'step2' | 'windup' | 'strike' | 'cast' | 'hurt';
const FRAMES: Frame[] = ['idle', 'step1', 'step2', 'windup', 'strike', 'cast', 'hurt'];
/** What the scene shows, in the order of an uploaded sheet. Whoever isn't drawn lying is `hurt` turned over. */
export type Shown = Frame | 'down';
export const SHOWN: Shown[] = [...FRAMES, 'down'];

/** The third row of a sheet: its owner's magic, for the scene to show in place of its sparks. */
export type Magic = 'hand' | 'bolt' | 'burst' | 'light';
const MAGIC: Magic[] = ['hand', 'bolt', 'burst', 'light'];

export interface Sprite {
  frames: Record<Shown, HTMLCanvasElement>;
  /** People and creatures with a body of their own have photos from eight sides: the scene shows those, and `frames` is their portrait. */
  figure?: Figure;
  /** The same with what this blow was struck with in the hand. Before a blow `figure` is shown. Who changes one changes both: `inOther`. */
  armed?: (struck: Struck) => Figure;
  /** Uploaded, in `sideSeen`'s order: shown as they are, never mirrored. */
  sides?: HTMLCanvasElement[];
  /** Uploaded too: a pose from one of the sides, cut when it is first seen; null where there is none. */
  posed?: (frame: Shown, side: number) => HTMLCanvasElement | null;
  /** How much larger those are shown than the others: they leave room for a raised sword. */
  room?: number;
  /** `down` is drawn lying: the scene doesn't turn it over. */
  lies: boolean;
  magic: Partial<Record<Magic, HTMLCanvasElement>>;
  /** Its picture for the bar below: the portrait, or the sprite itself. */
  face: HTMLCanvasElement;
  /** In squares. */
  tall: number;
  /** Off the ground. */
  flies: number;
  /** All frames are the same picture: the scene tilts it instead. */
  still: boolean;
  /** Uploaded with a blow and without a spell: a spell is their blow (`swungFor`). */
  swings?: boolean;
  /** The parts of a monster that have a color to choose, for `actor.colors`: none where it is somebody's own picture, or a hero. */
  parts?: readonly [string, string?];
  /** How they are drawn; null when that is their own picture, an animal or a silhouette. */
  look: Look | null;
}

/** How wide a frame is for its height: a swung axe needs the room. */
export const FRAME_SHAPE = W / H;
const canvasOf = (w: number, h: number) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const pen = (c: HTMLCanvasElement) => c.getContext('2d', { willReadFrequently: true })!;
export const SIZES: Record<Actor['size'], number> = { tiny: 0.85, small: 1.05, medium: 1.3, large: 2, huge: 3.2, gargantuan: 4.2 };

/** Built-in art that shows a whole body; the rest are heads and signs. */
const BODIES = new Set(['imp', 'hooded-assassin', 'spider-alt', 'skeleton', 'shambling-zombie', 'ghost', 'spectre', 'bat', 'rat', 'crab', 'scorpion', 'wyvern', 'gargoyle', 'harpy', 'hydra', 'centaur', 'mermaid', 'slime', 'fairy', 'robot-golem', 'octopus', 'squid', 'frog', 'fire-silhouette', 'dinosaur-rex', 'pegasus', 'barn-owl', 'sea-serpent', 'lizardman', 'mushrooms', 'magic-swirl', 'angel-wings']);

const loaded = new Map<string, Promise<HTMLImageElement | null>>();
/** Null when it can't be used: gone, or from a site that doesn't let its pictures be read (the film could not be saved). */
function load(url: string): Promise<HTMLImageElement | null> {
  if (!url) return Promise.resolve(null);
  if (!loaded.has(url)) {
    loaded.set(url, new Promise((done) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => done(img);
      img.onerror = () => {
        // It may only have been the connection: the next who asks tries again.
        loaded.delete(url);
        done(null);
      };
      img.src = url;
    }));
  }
  return loaded.get(url)!;
}
export const loadPicture = load;

/** Filled by the picture, as a token is; `whole`: all of it, with room beside it. */
function draw(img: CanvasImageSource & { width: number; height: number }, side: number, whole = false): HTMLCanvasElement {
  const c = canvasOf(side, side);
  const scale = (whole ? Math.min : Math.max)(side / img.width, side / img.height);
  pen(c).drawImage(img, (side - img.width * scale) / 2, (side - img.height * scale) / 2, img.width * scale, img.height * scale);
  return c;
}

/** Pictures of somebody unknown, or of a person: with no figure of their own they stand as people, whom a game master can dress. */
const PEOPLE_ART = new Set(['hood', 'epico-viajante', 'epico-moradora', 'epico-morador'].map((id) => `enemies/${id}`));
/** Round, as a token is. */
function blankCoin(color: string): HTMLCanvasElement {
  const c = canvasOf(160, 160);
  const ctx = pen(c);
  ctx.fillStyle = color;
  ctx.arc(80, 80, 79, 0, Math.PI * 2);
  ctx.fill();
  return c;
}
function coin(img: CanvasImageSource & { width: number; height: number }): HTMLCanvasElement {
  const c = canvasOf(160, 160);
  pen(c).arc(80, 80, 79, 0, Math.PI * 2);
  pen(c).clip();
  pen(c).drawImage(draw(img, 160), 0, 0);
  return c;
}

/** The body cut out of a picture whose background is one plain colour; null when it has no such background. */
function cutOut(pic: HTMLCanvasElement): { body: HTMLCanvasElement; flat: boolean } | null {
  const n = pic.width;
  const c = canvasOf(n, n);
  const ctx = pen(c);
  ctx.drawImage(pic, 0, 0);
  const image = ctx.getImageData(0, 0, n, n);
  const d = image.data;
  const rim: number[] = [];
  for (let k = 0; k < n; k++) rim.push(k, (n - 1) * n + k, k * n, k * n + n - 1);
  const mid = (o: number) => rim.map((i) => d[i * 4 + o]!).sort((a, b) => a - b)[rim.length >> 1]!;
  const back = [mid(0), mid(1), mid(2), mid(3)];
  const like = (i: number, by: number) => (back[3]! < 40 ? d[i * 4 + 3]! < 40 : Math.hypot(d[i * 4]! - back[0]!, d[i * 4 + 1]! - back[1]!, d[i * 4 + 2]! - back[2]!) < by);
  // A limb may touch the edge of the picture; most of the edge must still be exactly the background. A portrait's
  // own dark corners are not that plain.
  if (rim.filter((i) => like(i, 9)).length < rim.length * 0.7) return null;
  // Where it is already see-through, all of that is background, also between the legs.
  const queue = back[3]! < 40 ? Array.from({ length: n * n }, (_, i) => i).filter((i) => d[i * 4 + 3]! < 40) : rim.filter((i) => like(i, 60));
  const gone = new Uint8Array(n * n);
  for (const i of queue) gone[i] = 1;
  for (let k = 0; k < queue.length; k++) {
    const i = queue[k]!;
    const x = i % n;
    for (const j of [x ? i - 1 : -1, x < n - 1 ? i + 1 : -1, i - n, i + n]) {
      if (j < 0 || j >= n * n || gone[j] || !like(j, 60)) continue;
      gone[j] = 1;
      queue.push(j);
    }
  }
  // A picture cut out before often kept a rim, or a shadow on the floor, of the white it stood on.
  if (back[3]! < 40) {
    let edge = queue;
    for (let depth = 0; depth < n && edge.length; depth++) {
      const next: number[] = [];
      for (const i of edge) for (const j of [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i - n, i + n]) {
        if (j < 0 || j >= n * n || gone[j]) continue;
        const [r, g, b] = [d[j * 4]!, d[j * 4 + 1]!, d[j * 4 + 2]!];
        // Under the feet it goes as far as the shadow does.
        const low = j > n * n * 0.8;
        if (Math.min(r, g, b) < (low ? 95 : 130) || Math.max(r, g, b) - Math.min(r, g, b) > 38 || (!low && depth >= n * 0.09)) continue;
        gone[j] = 1;
        next.push(j);
      }
      edge = next;
    }
  }
  let left = 0;
  let white = 0;
  let [x0, x1, y0, y1] = [n, 0, n, 0];
  for (let i = 0; i < n * n; i++) {
    d[i * 4 + 3] = gone[i] ? 0 : 255;
    if (gone[i]) continue;
    left++;
    x0 = Math.min(x0, i % n); x1 = Math.max(x1, i % n); y0 = Math.min(y0, (i / n) | 0); y1 = Math.max(y1, (i / n) | 0);
    // White, or the background's colour showing through the drawing: a sign in two colours, as our icons are.
    if (Math.min(d[i * 4]!, d[i * 4 + 1]!, d[i * 4 + 2]!) > 215 || (back[3]! > 40 && like(i, 60))) white++;
  }
  if (left < n * n * 0.05) return null;
  const flat = white > left * 0.8;
  // Arms, legs and air between them: a body fills about half of its box. A round token fills far more.
  // One that came cut out may be stout, as a bear is, but no circle.
  if (!flat && left > (x1 - x0 + 1) * (y1 - y0 + 1) * (back[3]! < 40 ? 0.75 : 0.68)) return null;
  ctx.putImageData(image, 0, 0);
  return { body: c, flat };
}

/** Already without a background: see-through in at least three corners. */
function isCutOut(img: HTMLImageElement): boolean {
  const c = canvasOf(40, 40);
  pen(c).drawImage(img, 0, 0, 40, 40);
  return [[0, 0], [39, 0], [0, 39], [39, 39]].filter(([x, y]) => pen(c).getImageData(x!, y!, 1, 1).data[3]! < 40).length > 2;
}

/** Crops to what is drawn and stands it on the bottom of a frame. */
function standUp(c: HTMLCanvasElement): HTMLCanvasElement {
  const { data, width, height } = pen(c).getImageData(0, 0, c.width, c.height);
  let [x0, x1, y0, y1] = [width, 0, height, 0];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3]! > 100) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const [w, h] = [Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)];
  const scale = Math.min((W - 4) / w, (H - 4) / h);
  const out = canvasOf(W, H);
  pen(out).drawImage(c, x0, y0, w, h, (W - w * scale) / 2, H - 2 - h * scale, w * scale, h * scale);
  return out;
}

/** A silhouette in the token's colour, lit from above, with a pair of eyes' worth of contrast. */
function colourIn(body: HTMLCanvasElement, colour: Rgb): HTMLCanvasElement {
  const c = canvasOf(body.width, body.height);
  const ctx = pen(c);
  ctx.drawImage(body, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  const down = ctx.createLinearGradient(0, 0, 0, c.height);
  down.addColorStop(0, css(shade(colour, 1.35)));
  down.addColorStop(0.55, css(colour));
  down.addColorStop(1, css(shade(colour, 0.4)));
  ctx.fillStyle = down;
  ctx.fillRect(0, 0, c.width, c.height);
  // The light comes from one side: the same shape, moved a little, darkens the other.
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = 0.35;
  const dark = canvasOf(c.width, c.height);
  const dctx = pen(dark);
  dctx.fillStyle = '#000';
  dctx.fillRect(0, 0, c.width, c.height);
  dctx.globalCompositeOperation = 'destination-out';
  dctx.drawImage(body, -3, -4);
  ctx.drawImage(dark, 0, 0);
  return c;
}

function meanColour(c: HTMLCanvasElement, x: number, y: number, w: number, h: number): Rgb {
  const { data } = pen(c).getImageData(x, y, w, h);
  const sum: Rgb = [0, 0, 0];
  for (let i = 0; i < data.length; i += 4) for (let k = 0; k < 3; k++) sum[k]! += data[i + k]!;
  return sum.map((v) => v / (data.length / 4)) as Rgb;
}

/** What a class carries when the fight didn't show it, by the class's picture (art.ts). */
const CLASS_WEAPONS: Record<string, Weapon> = { barbarian: 'axe', 'holy-symbol': 'mace', 'oak-leaf': 'sickle', 'crossed-swords': 'sword', 'templar-shield': 'sword', archer: 'bow', 'hooded-assassin': 'dagger', 'wizard-face': 'staff', 'warlock-hood': 'staff', 'fire-ray': 'staff', lyre: 'rapier' };
const SHIELDS = new Set(['holy-symbol', 'templar-shield', 'oak-leaf']);
/** What a creature of the book may have in the hand instead of its own, once it is what they shoot or throw with. */
const FROM_AFAR = (w: Weapon) => isShot(w) || w === 'throwingKnives' || w === 'throwingAxe' || w === 'javelin' || w === 'harpoon' || w === 'cannonball' || w === 'sling' || w === 'bolas' || w === 'dart' || w === 'net' || w === 'throwingStars' || w === 'lasso' || w === 'throwingDiscs' || w === 'tangleOrbs' || w === 'spinningTops' || w === 'firecracker' || w === 'horseshoe' || w === 'silverKnives' || w === 'curtainRope';

/** What this blow is struck with; undefined for claws and fists: what they hold stays in the hand. The master of the stories has "Stick" on his page. */
function weaponOfBlow(blow: Struck, own?: Weapon): Weapon | undefined {
  const w = own === 'walkingStick' && /^stick\b/i.test(blow.label) ? own : weaponOfStrike(blow);
  return w === 'none' ? undefined : w;
}
/** What they struck with last: that is in the hand until they use another. */
function struckWith(id: string, beats: readonly Beat[], own?: Weapon): Weapon | undefined {
  return beats.reduce<Weapon | undefined>((last, b) => (b.kind === 'strike' && b.who === id && weaponOfBlow(b, own)) || last, undefined);
}

/** The names of what can be painted: a person's clothes, and of a creature what covers most of it, and next. */
const [WORN, BODY] = [['Clothes', 'Trim'], ['Body', 'Details']] as const;
/** Somebody in the colors a monster was painted with. */
export function paintedAs<T extends Somebody | Creature3d>(who: T, { primary, secondary }: { primary?: string | undefined; secondary?: string | undefined }): { who: T; parts: readonly [string, string?] } {
  if ('creature' in who) return { who: { ...who, ...(primary && { primary }), ...(secondary && { secondary }) }, parts: bodyPartsOf(who).length > 1 ? BODY : [BODY[0]] };
  return { who: { ...who, look: { ...who.look, ...(primary && { cloth: primary }) }, ...(secondary && { accent: rgbOf(secondary) }) }, parts: WORN };
}
/** What was chosen for the weapon, apart from what was for the one who holds it. */
function heldApart({ blade, grip, ...dress }: Partial<Look>) {
  return { held: { ...(blade && { blade }), ...(grip && { grip }) }, dress };
}
/** The body of a monster's own kind, with its weapon in the colors that were chosen; null for whoever is drawn as a person: heroes, and those somebody dressed. Another color of the weapon alone makes nobody a person. */
export function bodyFor(actor: Pick<Actor, 'hero' | 'name'>, slug: string | null | undefined, accent: Rgb, change: Partial<Look>, how: Parameters<typeof kinOf>[3] = {}): ReturnType<typeof kinOf> {
  const { held, dress } = heldApart(change);
  const kin = actor.hero || Object.keys(dress).length ? null : kinOf(slug ?? '', actor.name, accent, how);
  return kin && { ...kin, who: { ...kin.who, ...held } };
}
/** What somebody has in the hands, and what else is on them. */
export interface Arms { weapon: Weapon; shield: boolean; /** On the shield and on a coat of mail; without a word, a cross. */ emblem?: Emblem; extras?: readonly ExtraName[] }
/** What they came with; without a word of a shield, their class says it. */
type Has = Omit<Arms, 'shield'> & Partial<Pick<Arms, 'shield'>>;

function weaponOf({ id, art }: Actor, beats: readonly Beat[], has?: Has): { weapon: Weapon; shield: boolean } {
  // A caster who strikes with nothing known has a staff; whoever fights with claws or fists needs none.
  const magic = beats.some((b) => (b.kind === 'cast' || (b.kind === 'strike' && !byNature(b.label))) && b.who === id);
  const theirs = struckWith(id, beats, has?.weapon) ?? has?.weapon ?? CLASS_WEAPONS[art ?? ''] ?? (magic ? 'staff' : 'none');
  // Between the stars the book says "Staff" and means their own. A caster's quarterstaff is the one with the gem.
  if (theirs === 'staff' && has?.weapon === 'gravityStaff') return { weapon: 'gravityStaff', shield: false };
  const weapon = theirs === 'quarterstaff' && (CLASS_WEAPONS[art ?? ''] === 'staff' || beats.some((b) => b.kind === 'cast' && b.who === id)) ? 'staff' : theirs;
  return { weapon, shield: (has?.shield ?? (!!art && SHIELDS.has(art))) && !NO_SHIELD.has(weapon) };
}

/** A sprite whose figure an app shows in another way (in light, with wings), whatever is in its hands. */
export function inOther(sprite: Sprite, way: (figure: Figure) => Figure): Sprite {
  const { figure, armed } = sprite;
  if (!figure) return sprite;
  const known = new Map<Figure, Figure>();
  const other = (of: Figure) => { const made = known.get(of) ?? way(of); known.set(of, made); return made; };
  return { ...sprite, figure: other(figure), ...(armed && { armed: (struck: Struck) => other(armed(struck)) }) };
}

/** What is in their hands after all these blows, for who shows them without a scene. */
export function armsOf(actor: Actor, beats: readonly Beat[], has?: Has): string {
  const { weapon, shield } = weaponOf(actor, beats, has);
  return `${weapon} ${shield} ${shootsLast(actor, beats)}`;
}
/** The same before the first blow lands, as `spriteOf` draws them: for who names what is in the picture. */
export const armsAtFirst = (actor: Actor, beats: readonly Beat[], has?: Has): string => armsOf(actor, opening(actor.id, beats, has), has);
function shootsLast({ id }: Actor, beats: readonly Beat[]): boolean {
  const last = beats.findLast((b) => b.kind === 'strike' && b.who === id);
  return last?.kind === 'strike' && last.style === 'arrow';
}

/** The colours of a portrait: painted dark and dusty, so they are brought up. Heads are in the upper middle of nearly all. */
function coloursOf(pic: HTMLCanvasElement) {
  const bright = (c: Rgb, low: number, high: number, strong = 1): Rgb => {
    const grey = (c[0] + c[1] + c[2]) / 3;
    const vivid = c.map((v) => Math.max(0, grey + (v - grey) * strong)) as Rgb;
    const top = Math.max(...vivid, 1);
    return vivid.map((v) => (v / top) * Math.min(high, Math.max(low, top * 1.15))) as Rgb;
  };
  return {
    skin: bright(meanColour(pic, 70, 40, 22, 20), 196, 236),
    hair: bright(meanColour(pic, 70, 12, 20, 9), 46, 190, 1.2),
    cloth: bright(meanColour(pic, 45, 118, 70, 36), 84, 205, 1.6),
  };
}

/** A sprite as it was uploaded (spriteSheet.ts): one pose for everything, or a cell for each. An empty cell takes the pose nearest to it. Null when there is nobody who stands: then they are who they are without it. */
function ownFrames(picture: HTMLImageElement): Pick<Sprite, 'frames' | 'sides' | 'posed' | 'room' | 'lies' | 'still' | 'magic' | 'swings'> | null {
  const { across, down } = gridOf(picture);
  const cellOf = (n: number) => {
    if (n >= across * down) return null;
    const c = canvasOf(CELL_W, CELL_H);
    pen(c).drawImage(picture, (n % 4) * CELL_W, Math.floor(n / 4) * CELL_H, CELL_W, CELL_H, 0, 0, CELL_W, CELL_H);
    return pen(c).getImageData(0, 0, CELL_W, CELL_H).data.some((v, i) => i % 4 === 3 && v > 100) ? c : null;
  };
  const all = Array.from({ length: Math.min(across * down, sidesAt(1)) }, (_, n) => cellOf(n));
  const cells = all.slice(0, SHOWN.length);
  const pose = cells.find(Boolean) ?? undefined;
  const turned = hasSides(picture) ? allSides(all.slice(SIDES_AT), cells[0] ?? pose) : undefined;
  if (!pose && !turned) return null;
  const sides = turned?.sides;
  // Without a first sheet there is only how they stand: from half in front, as the sheet would be.
  const any = pose ?? sides?.[1] ?? canvasOf(CELL_W, CELL_H);
  const of = (...places: number[]) => places.map((n) => cells[n]).find(Boolean) ?? any;
  const [idle, hurt] = [of(0), of(6, 0)];
  const posed = sides && allPoses(cellOf);
  const drew = (frame: Shown) => Boolean(cells[SHOWN.indexOf(frame)] || SIDES.some((_, side) => posed?.(frame, side)));
  return {
    ...(sides && { sides, posed: posed!, room: (STANDING / POSE_STANDING) * turned!.by }),
    frames: { idle, step1: of(1, 2, 0), step2: of(2, 0), windup: of(3, 0), strike: of(4, 0), cast: of(5, 0), hurt, down: of(7, 6, 0) },
    lies: Boolean(cells[FALLEN] || posed?.('down', 1)),
    magic: Object.fromEntries(MAGIC.flatMap((m, n) => { const c = all[SHOWN.length + n]; return c ? [[m, c]] : []; })),
    still: !cells.slice(1).some(Boolean),
    swings: !drew('cast') && drew('strike'),
  };
}

const mirrored = (c: HTMLCanvasElement) => {
  const out = canvasOf(CELL_W, CELL_H);
  pen(out).setTransform(-1, 0, 0, 1, CELL_W, 0);
  pen(out).drawImage(c, 0, 0);
  return out;
};
/**
 * The other poses from their sides. A side that is missing is the opposite one turned round, and never the nearest: that
 * would turn somebody round in the middle of a blow. Who lies may be turned: it is better than to stand up.
 */
function allPoses(cellOf: (n: number) => HTMLCanvasElement | null): NonNullable<Sprite['posed']> {
  const known = new Map<number, HTMLCanvasElement | null>();
  const drawn = (n: number) => {
    if (!known.has(n)) known.set(n, cellOf(n));
    return known.get(n)!;
  };
  const turned = new Map<string, HTMLCanvasElement | null>();
  return (frame, seen) => {
    const pose = SHOWN.indexOf(frame);
    if (pose < 1) return null;
    const lies = pose === FALLEN;
    // With the head or the feet to the camera there would be a small heap.
    const side = lies && seen % 4 === 0 ? seen + 1 : seen;
    const name = `${pose} ${side}`;
    if (!turned.has(name)) {
      const at = (s: number) => drawn(sidesAt(pose) + (s % 8));
      const opposite = () => { const c = side % 4 ? at(8 - side) : null; return c && mirrored(c); };
      turned.set(name, at(side) ?? opposite() ?? (lies ? ([1, 7, 2, 6, 3, 5, 4].map((by) => at(side + by)).find(Boolean) ?? null) : null));
    }
    return turned.get(name)!;
  };
}

function boxOf(c: HTMLCanvasElement) {
  const { data } = pen(c).getImageData(0, 0, c.width, c.height);
  let [left, right, top, foot] = [c.width, 0, c.height, 0];
  for (let i = 0; i < c.width * c.height; i++) if (data[i * 4 + 3]! > 100) {
    const [x, y] = [i % c.width, Math.floor(i / c.width)];
    [left, right, top, foot] = [Math.min(left, x), Math.max(right, x + 1), Math.min(top, y), Math.max(foot, y + 1)];
  }
  return { left, right, top, high: foot - top };
}

/**
 * The second sheet, with no side missing: the opposite one turned round, or the nearest. Its figures are as high as the
 * one standing on the first, which a raised weapon there may have made smaller: nobody shrinks when they strike.
 */
function allSides(cells: (HTMLCanvasElement | null)[], standing?: HTMLCanvasElement): { sides: HTMLCanvasElement[]; /** So much larger than they were drawn. */ by: number } | undefined {
  const there = SIDES.map((_, n) => cells[n] ?? null);
  if (!there.some(Boolean)) return undefined;
  const sides = there.map((side, n) => {
    const opposite = there[(8 - n) % 8];
    return side ?? (opposite ? mirrored(opposite) : [1, 7, 2, 6, 3, 5, 4].map((by) => there[(n + by) % 8]).find(Boolean)!);
  });
  if (!standing) return { sides, by: 1 };
  const boxes = sides.map(boxOf);
  const by = Math.min(boxOf(standing).high / boxes[2]!.high, ...boxes.map((b) => Math.min(FLOOR / (FLOOR - b.top), CELL_W / 2 / Math.max(CELL_W / 2 - b.left, b.right - CELL_W / 2))));
  if (Math.abs(by - 1) < 0.02) return { sides, by: 1 };
  return { by, sides: sides.map((c) => {
    const out = canvasOf(CELL_W, CELL_H);
    pen(out).drawImage(c, (CELL_W / 2) * (1 - by), FLOOR * (1 - by), CELL_W * by, CELL_H * by);
    return out;
  }) };
}

/** What they come with into a fight, before its first blow: what they are known to have (`has`), or else what they strike with first. A spell says that they are a caster. */
function opening(id: string, beats: readonly Beat[], has?: Has): Beat[] {
  const first = has ? undefined : beats.find((b) => b.kind === 'strike' && b.who === id && weaponOfBlow(b));
  return beats.filter((b) => b === first || (b.kind === 'cast' && b.who === id));
}

/** `guess` is what the server says of a player's character; `change` what the watcher changed of it; `own` the sprite that was uploaded, and `monster` how that stands when it is a monster's; `has` what a hero holds before the fight shows another weapon. */
export async function spriteOf(actor: Actor, beats: readonly Beat[], guess: Guess | null = null, change: Partial<Look> = {}, own: HTMLImageElement | null = null, monster?: Pick<MonsterSprite, 'stands' | 'build'>, has?: Has): Promise<Sprite> {
  const before = opening(actor.id, beats, has);
  const hexed = (c: Color | undefined) => (c && !actor.hero ? COLORS[c].hex : undefined);
  const painted = { primary: hexed(actor.colors?.primary), secondary: hexed(actor.colors?.secondary) };
  const accent = rgbOf(actor.color);
  /** Of what is all of one color. */
  const flat = painted.primary ? rgbOf(painted.primary) : accent;
  const slug = actor.art ?? creatureArt(actor.name, '');
  // A portrait is a photo too: the page goes on while the light of the first one is made.
  const [picture] = await Promise.all([load(actor.imageUrl), photosMade()]);
  const pic = picture && draw(picture, 160);
  const cut = pic && cutOut(isCutOut(picture) ? draw(picture, 160, true) : pic);
  const all = (make: (f: Frame) => HTMLCanvasElement) => {
    const made = Object.fromEntries(FRAMES.map((f) => [f, make(f)])) as Record<Frame, HTMLCanvasElement>;
    return { ...made, down: made.hurt };
  };
  const same = (c: HTMLCanvasElement) => all(() => c);
  const faceOf = (c: HTMLCanvasElement) => pic ?? c;
  const tall = SIZES[actor.size];
  /** The photos of somebody; undefined where the browser can't take them, and then they are drawn. */
  const inPhotos = (who: Somebody | Creature3d, holding: (beats: readonly Beat[]) => Somebody | Creature3d | null | undefined) => {
    const figure = figureOf(who);
    const front = figure.portrait();
    if (!front) return undefined;
    // Asked for in every frame.
    const known = new Map<string, Figure>();
    // A caster stays one: their staff has its gem.
    const casts = before.filter((b) => b.kind === 'cast');
    const armed = (struck: Struck) => {
      const name = `${struck.style} ${struck.weapon ?? ''} ${struck.label}`;
      const now = known.get(name) ?? figureOf(holding([...casts, { kind: 'strike', who: actor.id, target: null, outcome: null, crit: false, damage: null, part: null, hurts: [], ...struck }]) ?? who);
      known.set(name, now);
      return now;
    };
    return { figure, armed, frames: same(front), face: pic ?? figure.face() ?? front };
  };
  const drawn = { tall, flies: 0, still: false, lies: false, magic: {}, look: null };
  const kin = guess ?? guessOf({ race: '', kind: `${slug ?? ''} ${actor.name}` });
  // A gnome's token may be small or medium, on the map it is the same square: the build says how high they stand.
  const heightOf = (build: Look['build']) => (build === 'average' && !actor.hero ? tall : Math.max(tall, SIZES.medium)) * BUILD[build].tall;

  const uploaded = own && ownFrames(own);
  if (uploaded) {
    if (monster) return { ...drawn, ...uploaded, face: faceOf(uploaded.frames.idle), tall: tall * BUILDS[monster.build], flies: STANDS[monster.stands] };
    return { ...drawn, ...uploaded, face: faceOf(uploaded.frames.idle), tall: heightOf(change.build ?? lookOf(kin, {}, actor.color).build) };
  }

  if (cut && !cut.flat) return { ...drawn, frames: same(finish(standUp(cut.body), 0.5)), face: pic!, still: true };
  const { held } = heldApart(change);
  const creature = actor.hero || !slug?.startsWith('enemies/') ? undefined : BESTIARY[slug.slice('enemies/'.length)];
  if (creature) {
    const shootsWith = (blows: readonly Beat[]) => { const { weapon } = weaponOf(actor, blows); return FROM_AFAR(weapon) ? weapon : shootsLast(actor, blows) ? 'bow' : undefined; };
    const shoots = shootsWith(before);
    const { who, parts } = paintedAs(creature.who(accent, shoots), painted);
    const inTheirs = (one: Somebody | Creature3d) => ('creature' in one ? { ...one, ...held } : inHand(one, held));
    const photos = inPhotos(inTheirs(who), (blows) => inTheirs(paintedAs(creature.who(accent, shootsWith(blows)), painted).who));
    const worn = 'creature' in who ? held : { ...held, cloth: who.look.cloth };
    const { draw: byHand } = creature;
    // Without 3D nobody has a drawing of a machine: the sign on its token stands there.
    const sign = photos || byHand ? null : await load(`${settings.art}/${slug}.svg`);
    const frames = photos?.frames ?? (byHand ? (Object.fromEntries(SHOWN.map((f) => [f, byHand(f, who.accent, shoots, worn)])) as Record<Shown, HTMLCanvasElement>)
      : same(sign ? finish(standUp(coin(sign))) : drawPerson({ look: lookOf(kin, {}, actor.color), accent, weapon: 'none', shield: false }, 'idle')));
    // The book's creatures all have medium tokens, a dragon too. On a smaller one they are smaller; a larger one makes them larger only once it has outgrown them.
    const high = tall <= SIZES.medium ? tall * creature.tall : Math.max(SIZES.medium * creature.tall, tall * Math.min(1, creature.tall));
    // Where the browser can't take photos, only a person wears the colors.
    return { ...drawn, ...((photos || !('creature' in who)) && { parts }), face: faceOf(frames.idle), still: !photos && !byHand, ...photos, frames, tall: high, flies: creature.flies ?? 0, lies: creature.lies ?? false };
  }
  // Somebody may have dressed a goblin as a person before it had a body of its own: that stays.
  const portrait = pic !== null && !cut && !actor.imageUrl.includes(`${settings.art}/`);
  const kinWith = (blows: readonly Beat[]) => bodyFor(actor, slug, accent, change, { weapon: struckWith(actor.id, blows), oneself: actor.played || portrait });
  const kin3d = kinWith(before);
  const dressed = kin3d && paintedAs(kin3d.who, painted);
  const itself = dressed && inPhotos(dressed.who, (blows) => { const kin = kinWith(blows); return kin && paintedAs(kin.who, painted).who; });
  if (itself) return { ...drawn, parts: dressed!.parts, ...itself, tall: (kin3d!.upright ? Math.max(tall, SIZES.medium) : tall) * kin3d!.tall, flies: kin3d!.flies ?? (FLYERS.test(slug!) ? 0.45 : 0) };
  // A creature whose picture nobody has made a figure for (another game's): the picture itself, as a coin, not a person in its place.
  // Not where it is a person, has a body that could not be photographed now, or has a face or a look that somebody gave it.
  if (!actor.hero && !kin3d && !portrait && !Object.keys(change).length && slug?.startsWith('enemies/') && !PEOPLE_ART.has(slug)) {
    const sign = pic ?? (await load(`${settings.art}/${slug}.svg`));
    const face = sign ? coin(sign) : blankCoin(actor.color);
    return { ...drawn, frames: same(finish(standUp(face), 0.5)), face, still: true };
  }
  if (!actor.hero && slug === 'imp') {
    const frames = all((f) => drawImp(flat, f));
    return { ...drawn, parts: [BODY[0]], frames, face: faceOf(frames.idle), flies: 0.45 };
  }
  const people = slug && /^(hooded-assassin|skeleton)$/.test(slug);
  if (!actor.hero && slug && BODIES.has(slug) && !people && !isPerson(slug, actor.name)) {
    const art = cut?.flat ? cut.body : await load(`${settings.art}/${slug}.svg`).then((img) => img && draw(img, 160));
    if (art) {
      const body = finish(colourIn(standUp(art), shade(flat, 1.1)));
      return { ...drawn, parts: [BODY[0]], frames: same(body), face: faceOf(body), flies: FLYERS.test(slug) ? 0.45 : 0, still: true };
    }
  }
  if (!actor.hero && slug && FOUR_LEGS.has(slug)) {
    const frames = all((f) => drawBeast(flat, f, slug));
    return { ...drawn, parts: [BODY[0]], frames, face: faceOf(frames.idle), tall: tall * 0.95 };
  }

  // Only a real portrait has colours worth taking: not a sign in two colours.
  const look = { ...lookOf(kin, pic && !cut ? coloursOf(pic) : {}, actor.color), ...change };
  // A build that somebody chose is the one they want to see.
  if (change.build && change.muscle === undefined) delete look.muscle;
  const withArms = (blows: readonly Beat[]) => ({ look: { ...look, ...(painted.primary && { cloth: painted.primary }) }, accent: painted.secondary ? rgbOf(painted.secondary) : accent, ...weaponOf(actor, blows, has), ...(has?.emblem && { emblem: has.emblem }), ...(has?.extras && { extras: has.extras }) });
  const who = withArms(before);
  const photos = inPhotos(who, withArms);
  const frames = photos?.frames ?? all((f) => drawPerson(who, f));
  return { ...drawn, ...(!actor.hero && { parts: WORN }), face: faceOf(frames.idle), ...photos, frames, look, tall: look.muscle === undefined ? heightOf(look.build) : Math.max(tall, SIZES.medium) * shapeOf(look).tall };
}

/**
 * Which uploaded side is shown, or null for the first sheet's pose. That one is drawn from the side, turned a little to the
 * viewer: it fits there, on the right and mirrored on the left. From straight ahead and from behind it would turn them
 * round at each blow, so there the picture of that side moves as a whole.
 */
export function sideShown({ sides, still }: Pick<Sprite, 'sides' | 'still'>, side: number, does: { pose: Pose; lies: boolean }): HTMLCanvasElement | null {
  if (!sides || does.lies) return null;
  return does.pose === 'idle' || still || ![1, 2, 6, 7].includes(side) ? sides[side]! : null;
}

/**
 * The uploaded picture of what they do, from the side that is seen; null where nobody drew one. Between two steps they
 * stand for a moment, with their feet together, as in the old games.
 */
export function posedShown({ posed }: Pick<Sprite, 'posed'>, side: number, does: { pose: Pose; part: number; second: number; lies: boolean }): HTMLCanvasElement | 'stands' | null {
  if (!posed) return null;
  if (does.lies) return posed('down', side);
  // Up again, in the middle of standing up: from their own side to their own side, not by way of the first sheet.
  if (does.pose === 'rise' && frameOf('rise', does.part, does.second) === 'idle') return posed('hurt', side) && 'stands';
  if (does.pose !== 'walk') return posed(frameOf(does.pose, does.part, does.second), side);
  const [one, two] = [posed('step1', side), posed('step2', side)];
  if (!one && !two) return null;
  const beat = Math.floor(does.second * 7) % 4;
  return beat % 2 ? 'stands' : beat ? (two ?? one) : (one ?? two);
}

export function frameOf(pose: Pose, part: number, second: number): Frame {
  switch (pose) {
    case 'walk': return Math.floor(second * 7) % 2 ? 'step1' : 'step2';
    case 'windup': return 'windup';
    case 'strike': return 'strike';
    case 'cast': return 'cast';
    case 'hurt': case 'dodge': case 'fall': return 'hurt';
    case 'rise': return part < 0.6 ? 'hurt' : 'idle';
    default: return 'idle';
  }
}

/** A spell of who has only the pictures of a blow: drawn back until the light leaves, and then the blow. */
export function swungFor({ swings }: Pick<Sprite, 'swings'>, { pose, part }: { pose: Pose; part: number }, name = ''): { pose: Pose; part: number } {
  if (!swings || usesThing(name) || pose !== 'cast') return { pose, part };
  return part < 0.4 ? { pose: 'windup', part: part / 0.4 } : { pose: 'strike', part: (part - 0.4) / 0.6 };
}

/** A potion or a kit in the hand, by the name of what they do. */
const THINGS = /\b(potions?|elixirs?|philtre|flask|vial|antidote|bandages?|kit|po(?:ção|ções)|bandagem)(?!\p{L})/iu;
export const usesThing = (name: string) => THINGS.test(name);
/** The same for who has photos, who have more poses. */
export function stanceOf(pose: Pose, part: number, second: number, doing = ''): Stance {
  switch (pose) {
    case 'cast': return THINGS.test(doing) ? 'use' : 'cast';
    case 'dodge': return 'dodge';
    case 'fall': return part < 0.3 ? 'hurt' : part < 0.6 ? 'kneel' : 'down';
    case 'rise': return part < 0.35 ? 'down' : part < 0.8 ? 'kneel' : 'idle';
    default: return frameOf(pose, part, second);
  }
}
