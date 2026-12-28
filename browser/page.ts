/** What the tests in the browser ask of the engine: photos of figures and things, and a small map with something on it. */
import * as THREE from 'three';
import { infoOf, LARGE_IDS, largeSize, type Large } from '../src/core/large.js';
import { flatRelief, withScenery } from '../src/core/mapRelief.js';
import { changeScenery, THING_IDS, THINGS, type Scenery, type SceneryChange, type Thing } from '../src/core/scenery.js';
import { OUTFITS } from '../src/core/recapLooks.js';
import { BESTIARY } from '../src/stage/bestiary.js';
import { BUILDS, takePhotos } from '../src/stage/figures/built.js';
import { CREATURES, figureOf, STANCES, under } from '../src/stage/figures/index.js';
import { paintMap } from '../src/stage/mapPicture.js';
import { buildStage } from '../src/stage/scene.js';
import { shapesOf } from '../src/stage/sceneryArt.js';
import { ofLight } from '../src/stage/ofLight.js';
import { spriteOf } from '../src/stage/sprites.js';
import { surroundings } from '../src/stage/surroundings.js';

type Figured = Parameters<typeof figureOf>[0];
type Stance = (typeof STANCES)[number];
const MAN = { build: 'average', head: 'person', wears: 'nothing', hair: 'short', beard: 'none', glasses: false, outfit: 'leather', skin: '#d9a47a', hairColor: '#4a2f20', cloth: '#6b5138' };

/** Photos of somebody, side by side. `pink`: how far right of the middle the colour of the token is. */
function sheet({ look, ...who }: { look?: object; creature?: string }, stances: readonly Stance[] = STANCES) {
  const accent = [255, 20, 160];
  const figure = figureOf((who.creature ? { accent, ...who } : { accent, weapon: 'none', shield: false, cape: false, ...who, look: { ...MAN, ...look } }) as Figured);
  return stances.flatMap((stance) => [0, 1, 2, 3, 4, 5, 6, 7].map((side) => {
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
    return { stance, side, body, edge, lowest: h - under(stance === 'down') - lowest, pink: pinks > 40 ? pink / pinks : null, print: `${body} ${print}` };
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

let calls = 0;
for (const name of ['drawElementsInstanced', 'drawArraysInstanced'] as const) {
  const real = WebGL2RenderingContext.prototype[name] as (...a: unknown[]) => void;
  Object.assign(WebGL2RenderingContext.prototype, { [name](this: WebGL2RenderingContext, ...a: unknown[]) { calls++; real.apply(this, a); } });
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

const engine = { STANCES, CREATURES, PEOPLE, OUTFITS, sheet, photos, stage, without, seen, behindWall, lens, ownWall, pit, guard, light, standing };
export type Engine = typeof engine;
Object.assign(window, { engine });
