/** What the tests in the browser ask of the engine: photos of figures and things, and a small map with something on it. */
import * as THREE from 'three';
import { infoOf, LARGE_IDS, largeSize, ownPiece, type Large, type Turn } from '../src/core/large.js';
import type { OwnPart } from '../src/core/ownParts.js';
import type { OwnByNumber } from '../src/core/ownThings.js';
import { flatRelief, withScenery } from '../src/core/mapRelief.js';
import type { Modeled } from '../src/core/models.js';
import { changeScenery, THING_IDS, THINGS, type Scenery, type SceneryChange, type Thing } from '../src/core/scenery.js';
import { guessOf, OUTFITS } from '../src/core/recapLooks.js';
import { BESTIARY } from '../src/stage/bestiary.js';
import { BUILDS, holdPhotos, kept, photoBytes, photosTaken, takePhotos } from '../src/stage/figures/built.js';
import { photographRound, photosReady } from '../src/stage/figures/kit.js';
import type { Stuff } from '../src/stage/figures/photo.js';
import { CREATURES, figureOf, STANCES, under } from '../src/stage/figures/index.js';
import { paintMap } from '../src/stage/mapPicture.js';
import { modelsOn, standOn } from '../src/stage/models/index.js';
import { ownReady } from '../src/stage/ownArt.js';
import { buildStage } from '../src/stage/scene.js';
import { shapesOf } from '../src/stage/sceneryArt.js';
import { ofLight } from '../src/stage/ofLight.js';
import { settings } from '../src/stage/settings.js';
import { inOther, spriteOf, type Sprite } from '../src/stage/sprites.js';
import type { Beat, Style } from '../src/core/story.js';
import { filmOf, sceneOf, type Struck } from '../src/core/recapFilm.js';
import type { Act, Figure } from '../src/stage/figures/index.js';
import { surroundings } from '../src/stage/surroundings.js';

/** The plain studio, on every computer; the sharp one only where a test says so: without a graphics card it takes ten times as long. */
settings.photos = 'plain';
function sharply<T>(build: () => T): T {
  settings.photos = 'sharp';
  try { return build(); } finally { settings.photos = 'plain'; }
}
type Figured = Parameters<typeof figureOf>[0];
type Stance = (typeof STANCES)[number];
const MAN = { build: 'average', head: 'person', wears: 'nothing', hair: 'short', beard: 'none', glasses: false, outfit: 'leather', skin: '#d9a47a', hairColor: '#4a2f20', cloth: '#6b5138' };

/** Photos of somebody, side by side. `pink`: how far right of the middle the colour of the token is. */
function sheet({ look, ...who }: { look?: object; creature?: string }, stances: readonly (Stance | Act)[] = STANCES, sides = [0, 1, 2, 3, 4, 5, 6, 7]) {
  const accent = [255, 20, 160];
  const figure = figureOf((who.creature ? { accent, ...who } : { accent, weapon: 'none', shield: false, cape: false, ...who, look: { ...MAN, ...look } }) as Figured);
  return stances.flatMap((stance) => sides.map((side) => {
    const c = figure.photo(stance, side);
    if (!c) throw new Error('no photo');
    const { width: w, height: h } = c;
    const d = c.getContext('2d')!.getImageData(0, 0, w, h).data;
    let [print, body, edge, lowest, pink, pinks] = [0, 0, false, 0, 0, 0];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (!d[i + 3]) continue;
      body++;
      print = (print * 31 + i + d[i]! * 7 + d[i + 1]! * 3 + d[i + 2]!) | 0;
      lowest = y;
      if (!x || !y || x === w - 1 || y === h - 1) edge = true;
      if (d[i]! > 120 && d[i]! > d[i + 1]! * 3 && d[i + 2]! > d[i + 1]! * 2) { pink += x - w / 2; pinks++; }
    }
    return { stance, side, wide: w, body, edge, lowest: ((h - lowest) * 224) / w - under(stance === 'down'), pink: pinks > 40 ? pink / pinks : null, print: `${body} ${print}` };
  }));
}
/** The enemies of Crit and Run who are people, as they stand on a map. */
const PEOPLE = Object.values(BESTIARY).map((c) => c.who([255, 20, 160])).filter((who) => !('creature' in who));

const printOf = (d: Uint8ClampedArray) => { let n = 0; for (let i = 0; i < d.length; i++) n = (n * 31 + d[i]!) | 0; return String(n); };
const pictures: HTMLCanvasElement[] = [];
/** Of every thing, kind by kind, each of its photos; `picture` is the number of the picture they are in. */
const photos = () => (Object.keys(BUILDS) as Thing[]).flatMap((thing) => Array.from({ length: shapesOf(thing) }, (_, kind) => {
  const made = takePhotos(thing as Parameters<typeof takePhotos>[0], kind);
  if (!made) throw new Error(`no photo of ${thing}`);
  const { w, h } = made.frame;
  const ctx = made.picture.getContext('2d')!;
  if (!pictures.includes(made.picture)) pictures.push(made.picture);
  return { name: `${thing} ${kind}`, picture: pictures.indexOf(made.picture), sides: Array.from({ length: made.sides }, (_, k) => {
    const d = ctx.getImageData(k * w, 0, w, h).data;
    let [body, edge] = [0, false];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { body++; if (!x || !y || x === w - 1 || y === h - 1) edge = true; }
    return { body, edge, print: printOf(d) };
  }) };
}));

/** Every thing of this part with all its light, from the front and from a quarter round: what is wrong with a picture of it. */
function sharpThings(part: number, parts: number) {
  return sharply(() => (Object.keys(BUILDS) as Thing[]).filter((_, i) => i % parts === part).flatMap((thing) => {
    const made = takePhotos(thing, 0);
    if (!made || made.dots !== 2) return [`${thing}: no sharp photo`];
    const [w, h] = [made.picture.width / made.sides, made.picture.height];
    const ctx = made.picture.getContext('2d')!;
    return (made.sides > 1 ? [0, 2] : [0]).flatMap((side) => {
      const d = ctx.getImageData(side * w, 0, w, h).data;
      let [body, edge] = [0, false];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]! > 127) { body++; if (!x || !y || x === w - 1 || y === h - 1) edge = true; }
      return body < 100 || edge ? [`${thing}, side ${side}: ${body} dots${edge ? ', cut' : ''}`] : [];
    });
  }));
}

/** One ball of each material, all of one color: how each looks in the sharp photo, and its mean lightness. */
function materials(all: Stuff[]) {
  return sharply(() => all.map((stuff) => {
    const { picture } = photographRound((kit) => kit.as(stuff, () => kit.ball([150, 120, 90], [0, 30, 0], 30)), 100 / 48, 0.35, [1])!;
    return printOf(picture.getContext('2d')!.getImageData(0, 0, picture.width, picture.height).data);
  }));
}

/** The mean color of the lit third of a white, of a light grey and of a painted blue ball, photographed as a thing is. */
function whites() {
  return sharply(() => ([[[236, 236, 236], 'cloth'], [[192, 192, 192], 'cloth'], [[40, 90, 170], 'paint']] as const).map(([color, stuff]) => {
    const { picture } = photographRound((kit) => kit.as(stuff, () => kit.ball([...color], [0, 30, 0], 30)), 100 / 48, 0.35, [1])!;
    const d = picture.getContext('2d')!.getImageData(0, 0, picture.width, picture.height).data;
    const all: number[][] = [];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]! > 250) all.push([d[i]!, d[i + 1]!, d[i + 2]!]);
    const top = all.sort((a, b) => b[0]! + b[1]! + b[2]! - a[0]! - a[1]! - a[2]!).slice(0, all.length / 3);
    return [0, 1, 2].map((k) => Math.round(top.reduce((sum, c) => sum + c[k]!, 0) / top.length));
  }));
}

/** How many dots of a thing are bright, for each dot it has: in the plain photo and in the sharp one. */
function lit(things: Thing[]) {
  const bright = (thing: Thing, shape: number) => {
    const made = takePhotos(thing, shape)!;
    const d = made.picture.getContext('2d')!.getImageData(0, 0, made.picture.width, made.picture.height).data;
    let [body, light] = [0, 0];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]! > 127) { body++; if (Math.max(d[i]!, d[i + 1]!, d[i + 2]!) > 200) light++; }
    return light / body;
  };
  // Two kinds, or the second look would find the first one's photo.
  return things.map((thing) => ({ thing, plain: bright(thing, 0), sharp: sharply(() => bright(thing, 1)) }));
}

/** With room for little: what stands on a map stays, what was taken long ago goes. */
function memory() {
  return sharply(() => {
    const limit = kept.bytes;
    const chair = takePhotos('chair', 0)!;
    const release = holdPhotos(chair);
    takePhotos('cage', 0);
    kept.bytes = photoBytes();
    for (const thing of ['chest', 'barrel', 'statue', 'throne'] as const) takePhotos(thing, 0);
    const made = { chair: photosTaken('chair', 0) === chair, cage: !!photosTaken('cage', 0) };
    release();
    kept.bytes = limit;
    return made;
  });
}

/** How many textures the card drops when a thing goes off the map, and how many it holds for a map with nothing built. */
function dropped() {
  let deleted = 0;
  const real = WebGL2RenderingContext.prototype.deleteTexture;
  WebGL2RenderingContext.prototype.deleteTexture = function (t) { deleted++; real.call(this, t); };
  const { stage, shoot } = open(putting([{ thing: 'statue', x: 10, y: 10 }, { thing: 'chest', x: 12, y: 10 }]));
  stage.settle();
  shoot();
  const before = deleted;
  const left = putting([{ thing: 'chest', x: 12, y: 10 }]).reduce<Scenery | null>((s, c) => changeScenery(s, COLS, ROWS, c), null);
  stage.raise(withScenery(flatRelief(COLS, ROWS), { cols: COLS, scenery: left }), left, false, {});
  shoot();
  const gone = deleted - before;
  stage.dispose();
  WebGL2RenderingContext.prototype.deleteTexture = real;
  return gone;
}

/** The browser takes every drawing context away, as after a driver's restart: what is kept, and what is taken after. */
async function lose() {
  const contexts: WebGL2RenderingContext[] = [];
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...a: unknown[]) {
    const ctx = (real as (...a: unknown[]) => unknown).call(this, kind, ...a);
    if (kind === 'webgl2' && ctx) contexts.push(ctx as WebGL2RenderingContext);
    return ctx;
  } as typeof real;
  settings.photos = 'sharp';
  const wolf = figureOf({ creature: 'wolf', accent: [90, 120, 200] });
  takePhotos('chair', 0);
  wolf.photo('idle', 1);
  HTMLCanvasElement.prototype.getContext = real;
  for (const gl of contexts) gl.getExtension('WEBGL_lose_context')?.loseContext();
  await new Promise((done) => setTimeout(done, 100));
  const kept = { thing: !!photosTaken('chair', 0), figure: !!wolf.has!('idle', 1) };
  const c = takePhotos('chair', 0)?.picture;
  const again = !!c && c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data.some((v, i) => i % 4 === 3 && v > 0);
  settings.photos = 'plain';
  return { kept, again };
}

/** Whether the sharp studio is made beside the page: not ready at once, and ready after a while. */
async function warming() {
  settings.photos = 'sharp';
  const at = photosReady();
  for (let n = 0; n < 600 && !photosReady(); n++) await new Promise((done) => setTimeout(done, 100));
  const then = photosReady();
  const start = performance.now();
  figureOf({ creature: 'wolf', accent: [90, 120, 200] }).photo('idle', 1);
  const first = performance.now() - start;
  settings.photos = 'plain';
  return { at, then, first };
}

/**
 * A card that needs `ms` for the programs of the sharp light, on every PC: who asks whether they are ready is told no
 * until then, and who asks what only a ready program can answer stands there until then, as with a real card.
 */
function slowCard(ms: number) {
  const gl = WebGL2RenderingContext.prototype;
  const linked = new WeakMap<WebGLProgram, number>();
  const { linkProgram, getProgramParameter, getProgramInfoLog } = gl;
  gl.linkProgram = function (program) {
    linkProgram.call(this, program);
    if (this.getAttachedShaders(program)!.some((shader) => /\bgrains\b|\btC\b/.test(this.getShaderSource(shader)!))) linked.set(program, performance.now() + ms);
  };
  const stand = (program: WebGLProgram) => { while (performance.now() < (linked.get(program) ?? 0)) { /* the page stands */ } };
  gl.getProgramParameter = function (program, name) {
    // COMPLETION_STATUS_KHR: asked without waiting.
    if (name === 0x91b1) return performance.now() >= (linked.get(program) ?? 0) && getProgramParameter.call(this, program, name);
    stand(program);
    return getProgramParameter.call(this, program, name);
  };
  gl.getProgramInfoLog = function (program) { stand(program); return getProgramInfoLog.call(this, program); };
}
/**
 * A live table with one token, on a page that has taken no photo yet: the longest time it stood still until the token had
 * its photo. `loaded`: its sprite is made first, as a page does; else it is there already and only the stage is new.
 */
async function cold(loaded: boolean) {
  const actor = { ...pair()[0]!, id: 'h', name: 'Wolf', hero: false, art: 'wolf-head' };
  // Its drawing, of the plain studio, is not the photo of the figure that stands in the other case.
  let sprite: Awaited<ReturnType<typeof spriteOf>> = loaded ? undefined! : { ...(await spriteOf({ ...actor, art: 'spider-face', name: 'Spider' }, [])), figure: figureOf({ creature: 'wolf', accent: [200, 40, 40] }) };
  slowCard(1500);
  settings.photos = 'sharp';
  let [last, longest] = [performance.now(), 0];
  const frame = () => new Promise<void>((done) => requestAnimationFrame(() => { const now = performance.now(); [longest, last] = [Math.max(longest, now - last), now]; done(); }));
  await frame();
  if (loaded) {
    // The page goes on while the sprite is made.
    let made = false;
    const making = spriteOf(actor, []).then((s) => { sprite = s; made = true; });
    while (!made) await frame();
    await making;
  }
  const stage = buildStage({ recap: { cast: [actor], beats: [], result: { rounds: 0, won: null, lastBlow: null, dealt: {}, felled: {}, downed: [] } }, relief: flatRelief(COLS, ROWS), scenery: null, own: {}, map: paintMap(null, { cols: COLS, rows: ROWS }, 8, null), cols: COLS, rows: ROWS, sprites: new Map([['h', sprite]]) } as unknown as Parameters<typeof buildStage>[0]);
  const actors = [{ id: 'h', x: 10, y: 10, pose: 'idle', part: 0, here: true, shown: 1, health: 1, out: false, lying: false, dead: false, high: 0, looks: { x: 1, y: 0 } }];
  const draw = () => stage.draw({ index: 0, part: 0, shot: { start: 0, seconds: 1, beat: null, kind: 'beat' }, actors } as unknown as Parameters<typeof stage.draw>[0], 0, { x: 10, y: 10, z: 0.6, angle: Math.PI / 2, far: 4, high: 2 });
  const shown = () => [0, 1, 2, 3, 4, 5, 6, 7].some((side) => sprite.figure!.has!('idle', side));
  for (let n = 0; n < 400 && (draw() || !shown()); n++) await frame();
  for (let n = 0; n < 3; n++) await frame();
  const made = { longest, shown: shown() };
  stage.dispose();
  settings.photos = 'plain';
  return made;
}

/** What is drawn many at a time, and all that is drawn. */
let [calls, draws] = [0, 0];
for (const name of ['drawElements', 'drawArrays'] as const) {
  const real = WebGL2RenderingContext.prototype[name] as (...a: unknown[]) => void;
  Object.assign(WebGL2RenderingContext.prototype, { [name](this: WebGL2RenderingContext, ...a: unknown[]) { draws++; real.apply(this, a); } });
}
for (const name of ['drawElementsInstanced', 'drawArraysInstanced'] as const) {
  const real = WebGL2RenderingContext.prototype[name] as (...a: unknown[]) => void;
  Object.assign(WebGL2RenderingContext.prototype, { [name](this: WebGL2RenderingContext, ...a: unknown[]) { calls++; draws++; real.apply(this, a); } });
}

interface Put { thing: string; x: number; y: number; w?: number; h?: number; turn?: number }
const [COLS, ROWS, WIDE, HIGH] = [21, 21, 480, 270];
/**
 * A small map with this on it, looked at from the south or from another way. The ground is always painted for all of it; `empty`: nothing
 * `stands` there, or nothing `rises` at all. */
function open(changes: SceneryChange[], angle = Math.PI / 2, far = 4, empty?: 'stands' | 'rises') {
  const scenery = changes.reduce<Scenery | null>((s, c) => changeScenery(s, COLS, ROWS, c), null);
  const stage = buildStage({
    recap: { cast: [], beats: [], result: { rounds: 0, won: null, lastBlow: null, dealt: {}, felled: {}, downed: [] } },
    relief: withScenery(flatRelief(COLS, ROWS), { cols: COLS, scenery: empty === 'rises' ? null : scenery }), scenery: empty ? null : scenery, own: {}, map: paintMap(null, { cols: COLS, rows: ROWS }, 8, scenery), cols: COLS, rows: ROWS, sprites: new Map(),
  } as Parameters<typeof buildStage>[0]);
  stage.resize(WIDE, HIGH);
  const shoot = () => {
    const more = stage.draw({ index: 0, part: 0, shot: { start: 0, seconds: 1, beat: null }, actors: [] } as unknown as Parameters<typeof stage.draw>[0], 0, { x: 10.5, y: 10.5, z: 0.6, angle, far, high: far * 0.55 });
    const c = Object.assign(document.createElement('canvas'), { width: WIDE, height: HIGH });
    const ctx = c.getContext('2d')!;
    ctx.drawImage(stage.canvas, 0, 0);
    return { more, d: ctx.getImageData(0, 0, WIDE, HIGH).data };
  };
  return { stage, shoot };
}
const putting = (put: Put[]) => put.map(({ thing, x, y, w = 1, h = 1, turn }) => ({ do: 'put', thing, rect: { x, y, w, h }, ...(turn !== undefined && { turn }) }) as SceneryChange);

/** Things on the map: first as they are at once, then with all photos. */
function stage(put: Put[], angle?: number) {
  const { stage, shoot } = open(putting(put), angle);
  const first = shoot();
  stage.settle();
  calls = 0;
  const then = shoot();
  let flame = 0;
  for (let i = 0; i < then.d.length; i += 4) if (then.d[i]! > 240 && then.d[i + 1]! > 90 && then.d[i + 1]! < 235 && then.d[i + 2]! < 90) flame++;
  const made = { first: printOf(first.d), more: first.more, then: printOf(then.d), calls, flame };
  stage.dispose();
  return made;
}

/** The same while the browser gives no second drawing context, and after it does again. */
function without(put: Put[]) {
  const { stage, shoot } = open(putting(put));
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...a: unknown[]) { return kind.startsWith('webgl') ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...a); } as typeof real;
  const { more, d } = shoot();
  stage.settle();
  const still = shoot();
  HTMLCanvasElement.prototype.getContext = real;
  // A film that begins doesn't wait for the next try.
  stage.settle();
  const made = { drawing: printOf(d), more, still: printOf(still.d), then: printOf(shoot().d) };
  stage.dispose();
  return made;
}

const SAND: SceneryChange = { do: 'ground', ground: 'sand', rect: { x: 0, y: 0, w: COLS, h: ROWS } };
/**
 * How many dots of the picture each thing and each larger piece has, alone in the middle of a map of sand. It is compared with its own ground
 * without it: the shade that is painted under it would count as the thing. Only what lies flat is compared with bare sand.
 */
function seen(part: number, parts: number) {
  const look = (more: SceneryChange[], far: number, empty?: 'stands' | 'rises') => {
    const { stage, shoot } = open([SAND, ...more], Math.PI / 2, far, empty);
    stage.settle();
    const { d } = shoot();
    stage.dispose();
    return d;
  };
  const other = (a: Uint8ClampedArray, b: Uint8ClampedArray) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i]! - b[i]!) + Math.abs(a[i + 1]! - b[i + 1]!) + Math.abs(a[i + 2]! - b[i + 2]!) > 60) n++; return n; };
  const mine = <T,>(all: readonly T[]) => all.filter((_, i) => i % parts === part);
  const sand = look([], 4);
  return {
    things: mine(THING_IDS).map((thing) => {
      const put = putting([{ thing, x: 10, y: 10 }]);
      return [thing, other('flat' in THINGS[thing].stands ? sand : look(put, 4, 'tall' in THINGS[thing].stands ? 'stands' : 'rises'), look(put, 4))] as const;
    }),
    larges: mine<Large>(LARGE_IDS).map((piece) => {
      const put: SceneryChange[] = [{ do: 'large', piece, turn: 1, rect: { x: 9, y: 8, ...largeSize(piece, 1) } }];
      const { boxes, boards, roofs, deck } = infoOf(piece);
      const stands = !!(boards || roofs || deck !== undefined);
      const whole = look(put, 9);
      // What has no body is a drawing on the ground, with or without something that stands on it.
      return { piece, dots: other(boxes.length ? look(put, 9, 'rises') : look([], 9), whole), standing: stands ? other(look(put, 9, 'stands'), whole) : null, bodiless: !boxes.length };
    }),
  };
}

/** A room of stone with a red rug at (10, 10), on a stage of its own. `pit`: the rug lies ten feet down. */
function room({ pit = false } = {}) {
  const changes: SceneryChange[] = [
    { do: 'ground', ground: 'flagstones', rect: { x: 0, y: 0, w: COLS, h: ROWS } }, { do: 'put', thing: 'wall', hollow: true, rect: { x: 6, y: 6, w: 9, h: 7 } }, { do: 'ground', ground: 'rug', rect: { x: 8, y: 8, w: 5, h: 4 } },
  ];
  const scenery = changes.reduce<Scenery | null>((s, c) => changeScenery(s, COLS, ROWS, c), null);
  const map = paintMap(null, { cols: COLS, rows: ROWS }, 16, scenery);
  const relief = withScenery(flatRelief(COLS, ROWS), { cols: COLS, scenery });
  if (pit) for (let y = 80; y < 120; y++) relief.heights.fill(-2, y * relief.width + 80, y * relief.width + 130);
  const stage = buildStage({
    recap: { cast: [], beats: [], result: { rounds: 0, won: null, lastBlow: null, dealt: {}, felled: {}, downed: [] } },
    relief, scenery, own: {}, map, cols: COLS, rows: ROWS, sprites: new Map(), grid: true,
  } as Parameters<typeof buildStage>[0]);
  stage.resize(WIDE, HIGH);
  /** The dots of red that are seen, and how light all is. */
  const shoot = (high = 3.4, far = 7) => {
    stage.draw({ index: 0, part: 0, shot: { start: 0, seconds: 1, beat: null }, actors: [] } as unknown as Parameters<typeof stage.draw>[0], 0, { x: 10.5, y: 10.5, z: 0.5, angle: Math.PI / 2, far, high });
    const c = Object.assign(document.createElement('canvas'), { width: WIDE, height: HIGH });
    const ctx = c.getContext('2d')!;
    ctx.drawImage(stage.canvas, 0, 0);
    const { data: d } = ctx.getImageData(0, 0, WIDE, HIGH);
    let [red, light] = [0, 0];
    for (let i = 0; i < d.length; i += 4) { if (d[i]! > 60 && d[i]! > d[i + 1]! * 1.8 && d[i]! > d[i + 2]! * 1.5) red++; light += d[i]! + d[i + 1]! + d[i + 2]!; }
    return { red, light: Math.round(light / (d.length / 4)), print: printOf(d) };
  };
  return { stage, shoot, map };
}
/** A bunk made of parts, one square by two; its red blanket is on the lower half. */
const BUNK: OwnPart[] = [
  { shape: 'block', x: 0.05, y: 0.02, z: 0, w: 0.9, h: 1.96, high: 0.3, material: 'metal', color: '#5b6470' },
  { shape: 'block', x: 0.1, y: 0.08, z: 0.3, w: 0.8, h: 1.84, high: 0.16, material: 'cloth', color: '#d8d4c8' },
  { shape: 'block', x: 0.2, y: 0.14, z: 0.46, w: 0.6, h: 0.36, high: 0.12, material: 'cloth', color: '#ffffff' },
  { shape: 'block', x: 0.09, y: 1, z: 0.3, w: 0.82, h: 0.92, high: 0.19, material: 'cloth', color: '#b02020' },
  { shape: 'round', x: 0.03, y: 0.7, z: 0.62, w: 0.05, h: 1.2, high: 0.05, material: 'metal', color: '#c8d0d8', lies: 'y' },
];
/**
 * The game master's own piece number 3 on a map of sand: how many dots are not sand, how many are red, and how many are
 * the green of its picture. With parts, in each turn, under half a fog, many of them, with other parts under the same
 * number, with bad ones and with none.
 */
async function ownParts() {
  const green = Object.assign(document.createElement('canvas'), { width: 8, height: 16 });
  const ctx = green.getContext('2d')!;
  ctx.fillStyle = '#00ff00';
  ctx.fillRect(0, 0, 8, 16);
  const url = green.toDataURL();
  const own = (parts?: readonly OwnPart[]): OwnByNumber => ({ 3: { stands: 'lies', url, ...(parts && { parts }) } });
  const piece = ownPiece(3, 1, 2);
  const at = (turn: Turn, x = 10, y = 10): SceneryChange => ({ do: 'large', piece, turn, rect: { x, y, ...largeSize(piece, turn) } });
  const { stage, shoot } = open([SAND], Math.PI / 2, 4);
  let held = { geometries: 0, textures: 0 };
  stage.world.onBeforeRender = (renderer) => { held = { ...renderer.info.memory }; };
  const show = async (changes: SceneryChange[], shown: OwnByNumber, fog?: (x: number, y: number) => boolean) => {
    const scenery = [SAND, ...changes].reduce<Scenery | null>((s, c) => changeScenery(s, COLS, ROWS, c), null)!;
    await ownReady(scenery, COLS, shown);
    const relief = withScenery(flatRelief(COLS, ROWS), { cols: COLS, scenery });
    stage.raise(fog ? { ...relief, hidden: fog } : relief, scenery, false, shown);
    draws = 0;
    const { d } = shoot();
    const drawn = draws;
    // What the card holds is counted before a picture is drawn: once more, with what this one brought to it.
    shoot();
    return { d, drawn };
  };
  const empty = await show([], {});
  const count = ({ d, drawn }: typeof empty, ground = empty) => {
    let [dots, red, picture] = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) {
      if (Math.abs(d[i]! - ground.d[i]!) + Math.abs(d[i + 1]! - ground.d[i + 1]!) + Math.abs(d[i + 2]! - ground.d[i + 2]!) > 60) dots++;
      if (d[i]! > 60 && d[i]! > d[i + 1]! * 2 && d[i]! > d[i + 2]! * 2) red++;
      if (d[i + 1]! > 90 && d[i + 1]! > d[i]! * 2 && d[i + 1]! > d[i + 2]! * 2) picture++;
    }
    return { dots, red, picture, draws: drawn - empty.drawn, print: printOf(d) };
  };
  const turns = [];
  for (const turn of [0, 1, 2, 3] as const) turns.push(count(await show([at(turn)], own(BUNK))));
  const heldByOne = held;
  const lower = (_: number, y: number) => Math.floor(y) === 11;
  const half = count(await show([at(0)], own(BUNK), lower), await show([], {}, lower));
  const many = count(await show(Array.from({ length: 12 }, (_, i) => at((i % 4) as Turn, 5 + (i % 6) * 2, 7 + Math.floor(i / 6) * 3)), own(BUNK)));
  const blue = count(await show([at(0)], own(BUNK.map((p) => ({ ...p, color: '#2040c0' })))));
  const again = count(await show([at(0)], own(BUNK)));
  const bad = count(await show([at(0)], own([{ ...BUNK[0]!, w: 9 }])));
  const none = count(await show([at(0)], own()));
  await show([at(3)], own(BUNK));
  const made = { turns, half, many, blue, again, bad, none, held: [heldByOne, held] };
  stage.dispose();
  return made;
}
const HOLE = { eye: { x: 10.5, y: 17.5 }, foci: [{ x: 10.5, y: 10.5 }] };

function behindWall() {
  const { stage, shoot } = room();
  const whole = shoot();
  stage.cutAway(HOLE);
  const cut = shoot();
  stage.showGrid(false);
  const plain = shoot();
  stage.cutAway(null);
  stage.showGrid(true);
  const again = shoot();
  stage.hour('dark');
  const dark = shoot();
  stage.hour('day', true);
  const lit = shoot();
  stage.dispose();
  return { whole, cut, plain, again, dark, lit };
}

/** The picture after a change of lens, and the one that a new size gives: the same, or the lens has stretched it. */
function lens() {
  const { stage, shoot } = room();
  const before = shoot();
  stage.lens(52, 0.2);
  const after = shoot();
  stage.resize(WIDE, HIGH);
  const sized = shoot();
  stage.dispose();
  return { before, after, sized };
}

/** Two red things of the app's own before the wall, one of them an instance; the same material on one stage after the other. */
function ownWall() {
  const material = new THREE.MeshBasicMaterial({ color: '#ff0000' });
  const shape = new THREE.BoxGeometry(1.2, 1, 0.2);
  const seen = [0, 1].map(() => {
    const { stage, shoot } = room();
    const plain = shoot().red;
    const one = new THREE.Mesh(shape, material);
    one.position.set(9.9, 1.8, 13.5);
    const many = new THREE.InstancedMesh(shape, material, 1);
    many.setMatrixAt(0, new THREE.Matrix4().makeTranslation(11.2, 1.8, 13.5));
    stage.world.add(one, many);
    stage.cutsWith(material);
    const whole = shoot().red;
    stage.cutAway(HOLE);
    stage.world.remove(one, many);
    const without = shoot().red;
    stage.world.add(one, many);
    const cut = shoot().red;
    stage.dispose();
    return { stands: whole > plain + 1000, left: cut - without };
  });
  shape.dispose();
  material.dispose();
  return seen;
}

/** How much one sees of a rug down in a pit, alone and with land round the map. */
function pit() {
  const { stage, shoot, map } = room({ pit: true });
  const down = () => shoot(12, 4).red;
  const alone = down();
  const around = (['room', 'open'] as const).map((kind) => {
    const land = surroundings({ cols: COLS, rows: ROWS, kind, map, plain: { x: 0, y: 0 }, hour: 'day' });
    stage.world.add(land.object);
    const red = down();
    stage.world.remove(land.object);
    land.dispose();
    return red;
  });
  stage.dispose();
  return { alone, around };
}

/** Models in the middle of a map of sand with a wall at its north; `far`: how far off the eye is. */
function withModels() {
  const scenery = [SAND, { do: 'put', thing: 'wall', rect: { x: 0, y: 4, w: COLS, h: 1 } } as SceneryChange].reduce<Scenery | null>((s, c) => changeScenery(s, COLS, ROWS, c), null)!;
  const relief = withScenery(flatRelief(COLS, ROWS), { cols: COLS, scenery });
  const stage = buildStage({
    recap: { cast: [], beats: [], result: { rounds: 0, won: null, lastBlow: null, dealt: {}, felled: {}, downed: [] } },
    relief, scenery, own: {}, map: paintMap(null, { cols: COLS, rows: ROWS }, 8, scenery), cols: COLS, rows: ROWS, sprites: new Map(),
  } as Parameters<typeof buildStage>[0]);
  stage.resize(WIDE, HIGH);
  // three.js has one shape for all sprites, for ever: it is there from the start, and no model left it.
  const speck = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, opacity: 0 }));
  speck.frustumCulled = false;
  stage.world.add(speck);
  const objects: THREE.Object3D[] = [];
  const stand = standOn(stage, relief);
  const models = modelsOn((object, at) => { objects.push(object); return stand(object, at); });
  /** The card's own count of what it holds. */
  let held = { geometries: 0, textures: 0 };
  stage.world.onBeforeRender = (renderer) => { held = renderer.info.memory; };
  const shoot = (far: number, up = 0) => {
    draws = 0;
    stage.draw({ index: 0, part: 0, shot: { start: 0, seconds: 1, beat: null }, actors: [] } as unknown as Parameters<typeof stage.draw>[0], 0, { x: 10.5, y: 10.5, z: 1 + up, angle: Math.PI / 2, far, high: up ? 0 : far * 0.4 });
    const c = Object.assign(document.createElement('canvas'), { width: WIDE, height: HIGH });
    const ctx = c.getContext('2d')!;
    ctx.drawImage(stage.canvas, 0, 0);
    return { draws, d: ctx.getImageData(0, 0, WIDE, HIGH).data };
  };
  return { stage, models, objects, shoot, held: () => ({ ...held }) };
}
/** Until the photos of the people in it are there. */
async function filled(object: THREE.Object3D) {
  for (let n = 0; n < 300 && object.children.some((c) => !c.visible); n++) await new Promise((done) => setTimeout(done, 20));
}
/** The parts that three.js would leave out of the picture though one could see them: some corner is outside of the ball that it looks at. */
function cutOff(object: THREE.Object3D): number {
  let out = 0;
  const [v, place, ball] = [new THREE.Vector3(), new THREE.Matrix4(), new THREE.Sphere()];
  object.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || !o.visible || !o.frustumCulled) return;
    const many = o instanceof THREE.InstancedMesh ? o.count : 0;
    const round = o instanceof THREE.InstancedMesh ? o.boundingSphere : (o.geometry as THREE.BufferGeometry).boundingSphere;
    // Never looked at: all of it is away.
    if (!round) return;
    ball.copy(round);
    const at = (o.geometry as THREE.BufferGeometry).getAttribute('position');
    let far = 0;
    for (let n = 0; n < Math.max(1, many); n++) {
      if (many) (o as THREE.InstancedMesh).getMatrixAt(n, place);
      for (let i = 0; i < at.count; i++) far = Math.max(far, v.fromBufferAttribute(at, i).applyMatrix4(place).distanceTo(ball.center));
    }
    if (far > ball.radius + 0.05) out++;
  });
  return out;
}
/**
 * One model, state by state, each built anew and three seconds old, as a map with it shows it: how many dots it has, whether
 * it reaches the edge of the picture, and what it costs. `far`: how far off the eye is; `up`: how high it looks.
 */
async function model(put: Modeled, states: (string | undefined)[], far: number, up = 0) {
  const { stage, models, objects, shoot, held } = withModels();
  shoot(far, up);
  const bare = shoot(far, up);
  const [empty, shots] = [held(), []] as [ReturnType<typeof held>, unknown[]];
  for (const state of states) {
    models.set([{ ...put, ...(state !== undefined && { state }) }]);
    const object = objects.at(-1)!;
    await filled(object.children.length && ['crowd', 'crystal-figure'].includes(put.model) ? object : new THREE.Group());
    for (let i = 0; i <= 60; i++) models.frame(i / 20, true);
    shoot(far, up);
    const { d, draws } = shoot(far, up);
    let [dots, edge, lights, meshes] = [0, 0, 0, 0];
    for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) {
      const i = (y * WIDE + x) * 4;
      if (Math.abs(d[i]! - bare.d[i]!) + Math.abs(d[i + 1]! - bare.d[i + 1]!) + Math.abs(d[i + 2]! - bare.d[i + 2]!) < 60) continue;
      dots++;
      if (!x || !y || x === WIDE - 1 || y === HIGH - 1) edge++;
    }
    object.traverseVisible((o) => { if (o instanceof THREE.PointLight) lights++; if (o instanceof THREE.Mesh || o instanceof THREE.Sprite) meshes++; });
    shots.push({ state: state ?? '', dots, edge, print: printOf(d), draws: draws - bare.draws, lights, meshes, cutOff: cutOff(object) });
    models.set([]);
  }
  shoot(far, up);
  const after = held();
  const left = { geometries: after.geometries - empty.geometries, textures: after.textures - empty.textures, print: printOf(shoot(far, up).d) === printOf(bare.d) };
  models.dispose();
  stage.dispose();
  return { shots: shots as { state: string; dots: number; edge: number; print: string; draws: number; lights: number; meshes: number; cutOff: number }[], left };
}
/** All of these on one map: how many real lights shine, how much there is to draw, and how many of the first one's dots are left when it stands before somebody who has to be seen. */
function manyModels(list: Modeled[], behind: Modeled) {
  const { stage, models, shoot } = withModels();
  const bare = shoot(12).draws;
  models.set(list);
  const draws = shoot(12).draws - bare;
  let lights = 0;
  stage.world.traverse((o) => { if (o instanceof THREE.PointLight && o.parent !== stage.world) lights++; });
  models.set([]);
  const sand = shoot(7).d;
  models.set([behind]);
  const dots = () => { const { d } = shoot(7); let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i]! - sand[i]!) + Math.abs(d[i + 1]! - sand[i + 1]!) + Math.abs(d[i + 2]! - sand[i + 2]!) > 60) n++; return n; };
  const whole = dots();
  stage.cutAway(HOLE);
  const cut = dots();
  models.dispose();
  stage.dispose();
  return { draws, lights, whole, cut };
}

/** The portrait of a guard with this on the shield, as an app gets it. */
async function guard(emblem?: 'cross' | 'nail' | 'boss' | 'none') {
  const actor = { id: 'g', name: 'Guard', size: 'medium', color: '#7b2f33', imageUrl: '', art: null, hero: true, by: null, start: { x: 0, y: 0 }, health: 4, down: false, dead: false } as unknown as Parameters<typeof spriteOf>[0];
  const { frames } = await spriteOf(actor, [], null, { outfit: 'mail' }, null, undefined, { weapon: 'sword', shield: true, emblem });
  return frames.idle.toDataURL();
}

/** A wolf, before and after another one like it is made of light, and that one. */
async function light() {
  const wolf = () => spriteOf({ id: 'w', name: 'Wolf', size: 'medium', color: '#7b2f33', imageUrl: '', art: 'wolf-head', hero: false, by: null, start: { x: 0, y: 0 }, health: 4, down: false, dead: false } as Parameters<typeof spriteOf>[0], []);
  const photo = (s: Awaited<ReturnType<typeof wolf>>) => { const c = s.figure!.photo('idle', 1)!; return printOf(c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data); };
  const plain = await wolf();
  const before = photo(plain);
  const lit = photo(ofLight(plain, [120, 200, 255]));
  return { before, lit, after: photo(plain), again: photo(await wolf()) };
}

/** How far off the ground a monster stands in the scene, in squares, and whether it is one flat picture. */
async function standing(name: string, art: string) {
  const { flies, still } = await spriteOf({ id: 'm', name, size: 'medium', color: '#7b2f33', imageUrl: '', art, hero: false, by: null, start: { x: 0, y: 0 }, health: 4, down: false, dead: false } as Parameters<typeof spriteOf>[0], []);
  return { flies, still: !!still };
}

/** How a monster of this name and picture is shown: whether as a figure or a person, or as one flat picture. */
async function shownAs(name: string, art: string) {
  const { look, figure, still, frames } = await spriteOf({ id: 'm', name, size: 'medium', color: '#7b2f33', imageUrl: '', art, hero: false, by: null, start: { x: 0, y: 0 }, health: 4, down: false, dead: false } as Parameters<typeof spriteOf>[0], []);
  return { person: !!look, figure: !!figure, still: !!still, one: frames.idle === frames.strike, print: shot(frames.idle) };
}

const HERO = { size: 'medium', color: '#7b2f33', imageUrl: '', art: null, by: null, health: 4, down: false, dead: false };
type Actor = Parameters<typeof spriteOf>[0];
const pair = () => [{ ...HERO, id: 'h', name: 'Hero', hero: true, start: { x: 9, y: 10 } }, { ...HERO, id: 'm', name: 'Other', hero: false, start: { x: 10, y: 10 } }] as unknown as Actor[];
const strikeOf = (label: string, style: Style): Beat => ({ kind: 'strike', who: 'h', target: 'm', label, style, outcome: 'miss', crit: false, damage: null, part: null, hurts: [] });
const shot = (c: HTMLCanvasElement) => printOf(c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data);

/** A film of these blows by a hero who came with `first`: for the start, and for the first picture and the hit of each blow, which photos of theirs were asked for. `way`: how an app changes the figure. */
async function blows(all: [string, Style][], first: 'sword' | 'none', way?: 'wrapped' | 'poses only') {
  const beats = all.map(([label, style]) => strikeOf(label, style));
  const cast = pair();
  const asked: string[] = [];
  const watch = (name: string) => (f: Figure): Figure => {
    const { has, ...poses } = f;
    return { ...(way === 'poses only' ? poses : { ...poses, has: has! }), photo: (does, side) => { asked.push(`${name} ${typeof does === 'string' ? does : `${does.does} ${does.step}`}`); return f.photo(does, side); } };
  };
  const sprites = new Map<string, Sprite>();
  for (const a of cast) {
    const sprite = await spriteOf(a, beats, null, {}, null, undefined, a.id === 'h' && first !== 'none' ? { weapon: first } : undefined);
    if (a.id !== 'h') { sprites.set(a.id, sprite); continue; }
    // By name: which figure it is, is what the weapon says.
    const named = inOther(sprite, watch('first'));
    sprites.set(a.id, { ...named, armed: (struck) => watch(struck.label)(sprite.armed!(struck)) });
  }
  const recap = { cast, beats, result: { rounds: 1, won: null, lastBlow: null, dealt: {}, felled: {}, downed: [] } } as unknown as Parameters<typeof filmOf>[0];
  const film = filmOf(recap);
  const stage = buildStage({ recap, relief: flatRelief(COLS, ROWS), scenery: null, own: {}, map: paintMap(null, { cols: COLS, rows: ROWS }, 8, null), cols: COLS, rows: ROWS, sprites } as unknown as Parameters<typeof buildStage>[0]);
  const at = (index: number, part: number) => { asked.length = 0; stage.draw(sceneOf(film, index, part), 1); return asked[0]; };
  const seen = film.shots.flatMap((s, i) => (s.kind === 'title' ? [at(i, 0.5)] : s.beat ? [at(i, 0.02), at(i, 0.44), at(i, 0.9)] : []));
  stage.dispose();
  return seen;
}

/** From behind, dots that are no cape with cape on both sides of them: a body that comes through it. For each moment of a blow. */
function throughTheCape(look: object, weapon: string) {
  const figure = figureOf({ accent: [255, 20, 160], weapon, shield: false, cape: true, look: { ...MAN, ...look } } as Figured);
  return ([1, 2, 3, 4, 5, 6] as const).map((step) => {
    const c = figure.photo({ does: 'blow', step }, 4)!;
    const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
    let holes = 0;
    for (let y = 0; y < c.height; y++) {
      const cape = Array.from({ length: c.width }, (_, x) => { const [r, g, b, a] = data.subarray((y * c.width + x) * 4); return a! > 0 && r! > g! * 2.5 && b! > g! * 1.8; });
      const [from, to] = [cape.indexOf(true), cape.lastIndexOf(true)];
      // The seam that a line draws is a dot or two.
      for (let x = from, wide = 0; x >= 0 && x <= to; x++) { wide = cape[x] ? 0 : wide + 1; if (wide > 3) holes++; }
    }
    return holes;
  });
}
/** Heroes on a live table: how many new photos each picture takes and whether it says that some still wait, as the camera goes round them; and then what is ready of a blow that is known to come. */
async function crowd(n: number) {
  const cast = Array.from({ length: n }, (_, i) => ({ ...pair()[0]!, id: `h${i}`, name: `Hero ${i}` }));
  const taken: string[] = [];
  const sprites = new Map<string, Sprite>();
  for (const [i, a] of cast.entries()) {
    const sprite = await spriteOf(a, [], null, { cloth: `#${(i + 1).toString(16).padStart(2, '0')}4060` }, null, undefined, { weapon: 'sword' });
    sprites.set(a.id, inOther(sprite, (f) => ({ ...f, photo: (does, side) => { if (!f.has!(does, side)) taken.push(typeof does === 'string' ? does : `${does.does} ${does.step}`); return f.photo(does, side); } })));
  }
  const recap = { cast, beats: [], result: { rounds: 0, won: null, lastBlow: null, dealt: {}, felled: {}, downed: [] } };
  const stage = buildStage({ recap, relief: flatRelief(COLS, ROWS), scenery: null, own: {}, map: paintMap(null, { cols: COLS, rows: ROWS }, 8, null), cols: COLS, rows: ROWS, sprites } as unknown as Parameters<typeof buildStage>[0]);
  const actors = cast.map((a, i) => ({ id: a.id, x: 6 + i, y: 10, pose: 'idle', part: 0, here: true, shown: 1, health: 1, out: false, lying: false, dead: false, high: 0, looks: { x: 1, y: 0 } }));
  const draw = (angle: number) => {
    taken.length = 0;
    const waits = stage.draw({ index: 0, part: 0, shot: { start: 0, seconds: 1, beat: null, kind: 'beat' }, actors } as unknown as Parameters<typeof stage.draw>[0], 0, { x: 10, y: 10, z: 0.6, angle, far: 8, high: 5 });
    return { taken: [...taken], waits };
  };
  for (let i = 0; i < n * 2; i++) draw(Math.PI / 2);
  const turned = Array.from({ length: n }, () => draw(-Math.PI / 2)).map(({ taken, waits }) => [taken.length, waits]);
  stage.ready({ who: 'h0', target: 'h1' });
  const comes = Array.from({ length: 8 }, () => draw(-Math.PI / 2).taken.join());
  stage.dispose();
  return { turned, comes };
}
/** How broad somebody is whose build is by their strength, and once another build was chosen for them by hand. */
async function builds() {
  const [hero] = pair() as [Actor];
  const guess = { ...guessOf({ race: 'Human', kind: 'Fighter' }), muscle: 3 as const };
  const look = async (change: object) => { const s = await spriteOf(hero, [], guess, change); return { muscle: s.look!.muscle, tall: s.tall }; };
  return { strong: await look({}), chosen: await look({ build: 'small' }) };
}
/** What is in the hand once a film began, against somebody who only ever had that. */
async function atTheStart() {
  const [hero] = pair() as [Actor];
  const [sword, bow] = [strikeOf('Longsword', 'slash'), strikeOf('Longbow', 'arrow')];
  const idle = async (beats: Beat[], has?: { weapon: 'sword' | 'longbow' }) => shot((await spriteOf(hero, beats, null, {}, null, undefined, has)).figure!.photo('idle', 1)!);
  const after = async (blow: Struck) => shot((await spriteOf(hero, [], null, {}, null, undefined, { weapon: 'sword' })).armed!(blow).photo('idle', 1)!);
  return { sword: await idle([], { weapon: 'sword' }), bow: await idle([], { weapon: 'longbow' }), known: await idle([sword, bow], { weapon: 'sword' }), unknown: await idle([sword, bow]), struck: await after({ label: 'Longbow', style: 'arrow' }), named: await after({ label: 'Silence', style: 'arrow', weapon: 'longbow' }) };
}

/** Photos on a device that can't keep what the light needs: how many come, and whether a drawing context from before is still there. */
function noFloats(n: number) {
  const before = document.createElement('canvas').getContext('webgl2')!;
  const real = WebGL2RenderingContext.prototype.getExtension as (name: string) => unknown;
  WebGL2RenderingContext.prototype.getExtension = function (this: WebGL2RenderingContext, name: string) { return /color_buffer/.test(name) ? null : real.call(this, name); } as typeof WebGL2RenderingContext.prototype.getExtension;
  try {
    const taken = sharply(() => Array.from({ length: n }, (_, i) => figureOf({ accent: [i, 0, 0], weapon: 'none', shield: false, look: MAN } as Figured).photo('idle', i % 8)));
    return { taken: taken.filter(Boolean).length, wide: taken[0]?.width, lost: before.isContextLost() };
  } finally { WebGL2RenderingContext.prototype.getExtension = real as typeof WebGL2RenderingContext.prototype.getExtension; }
}

const engine = { throughTheCape, crowd, builds, blows, atTheStart, noFloats, sharp: (...a: Parameters<typeof sheet>) => sharply(() => sheet(...a)),  STANCES, CREATURES, PEOPLE, OUTFITS, sheet, photos, stage, without, seen, behindWall, lens, ownWall, pit, guard, light, standing, shownAs, sharpThings, materials, lit, whites, lose, memory, dropped, warming, cold, model, manyModels, ownParts };
export type Engine = typeof engine;
Object.assign(window, { engine });
