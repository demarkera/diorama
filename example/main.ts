/** A tavern with a hero, a goblin and a wolf, without any app around it: a place, a cast, and what was clicked. */
import type { Cell } from '../src/core/cells.js';
import { flatRelief, withScenery } from '../src/core/mapRelief.js';
import { largeSize } from '../src/core/large.js';
import type { Scene } from '../src/core/recapFilm.js';
import { changeScenery, thingAt, THINGS, type Scenery, type SceneryChange } from '../src/core/scenery.js';
import type { Actor } from '../src/core/story.js';
import { paintMap } from '../src/stage/mapPicture.js';
import { buildStage } from '../src/stage/scene.js';
import { spriteOf } from '../src/stage/sprites.js';
import { camOf, turned, zoomed, type Eye } from '../src/stage/viewCamera.js';

const [cols, rows] = [14, 11];
const strokes: SceneryChange[] = [
  { do: 'ground', ground: 'grass', rect: { x: 0, y: 0, w: cols, h: rows } },
  { do: 'ground', ground: 'wood', rect: { x: 1, y: 1, w: 12, h: 8 } },
  { do: 'put', thing: 'timberWall', hollow: true, rect: { x: 0, y: 0, w: 14, h: 10 } },
  { do: 'put', thing: 'door', rect: { x: 6, y: 9, w: 1, h: 1 } },
  { do: 'put', thing: 'counter', rect: { x: 1, y: 3, w: 4, h: 1 } },
  { do: 'put', thing: 'barrel', rect: { x: 1, y: 1, w: 2, h: 1 } },
  { do: 'put', thing: 'table', rect: { x: 8, y: 5, w: 2, h: 2 } },
  { do: 'put', thing: 'chest', turn: 0, rect: { x: 4, y: 1, w: 1, h: 1 } },
  { do: 'large', piece: 'stage', turn: 0, rect: { x: 10, y: 1, ...largeSize('stage', 0) } },
];
const scenery = strokes.reduce<Scenery | null>((s, c) => changeScenery(s, cols, rows, c), null)!;

const somebody = (id: string, name: string, at: Cell, more: Partial<Actor>): Actor => ({ id, name, size: 'medium', color: '#3565b0', imageUrl: '', art: null, hero: false, by: null, start: at, health: 4, down: false, dead: false, ...more });
const cast = [
  somebody('lia', 'Lia', { x: 5, y: 5 }, { hero: true }),
  somebody('goblin', 'Goblin', { x: 7, y: 5 }, { color: '#4c8a3a', size: 'small', art: 'enemies/goblin' }),
  somebody('wolf', 'Wolf', { x: 6, y: 7 }, { color: '#8a8f99', art: 'enemies/wolf-head' }),
];
const looks: Record<string, Cell> = { lia: { x: 1, y: 0 }, goblin: { x: -1, y: 0 }, wolf: { x: 0, y: -1 } };

const [place, says] = [document.querySelector<HTMLElement>('#place')!, document.querySelector<HTMLElement>('#says')!];
const sprites = new Map(await Promise.all(cast.map(async (a) => [a.id, await spriteOf(a, [], null, {}, null, undefined)] as const)));
const stage = buildStage({
  recap: { cast, beats: [], result: { rounds: 0, won: null, lastBlow: null, dealt: {}, felled: {}, downed: [] } },
  relief: withScenery(flatRelief(cols, rows), { cols, scenery }), scenery, own: {}, map: paintMap(null, { cols, rows }, 32, scenery), cols, rows, sprites,
});
place.append(stage.canvas);

const scene: Scene = {
  index: 0, part: 0, shot: { kind: 'scene', start: 0, seconds: 1, beat: null } as unknown as Scene['shot'],
  actors: cast.map((a) => ({ id: a.id, ...a.start!, here: true, lying: false, dead: false, out: false, pose: 'idle', part: 0, shown: 1, high: 0, held: null, flat: false, looks: looks[a.id]! }) as Scene['actors'][number]),
};
const hall = { cols, rows };
let eye: Eye = { x: 7, y: 5, z: 0.5, turn: 1.9, tilt: 0.75, far: 9 };
const draw = (ms: number) => {
  stage.draw(scene, ms / 1000, camOf(eye));
  requestAnimationFrame(draw);
};
new ResizeObserver(() => stage.resize(Math.max(1, place.clientWidth), Math.max(1, place.clientHeight))).observe(place);
requestAnimationFrame(draw);

let from: { x: number; y: number } | null = null;
let dragged = false;
stage.canvas.addEventListener('pointerdown', (e) => {
  [from, dragged] = [{ x: e.clientX, y: e.clientY }, false];
  stage.canvas.setPointerCapture(e.pointerId);
});
stage.canvas.addEventListener('pointermove', (e) => {
  if (!from || (!dragged && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 5)) return;
  eye = turned(eye, (e.clientX - from.x) / place.clientHeight, (e.clientY - from.y) / place.clientHeight);
  [from, dragged] = [{ x: e.clientX, y: e.clientY }, true];
});
stage.canvas.addEventListener('pointerup', (e) => {
  from = null;
  if (dragged) return;
  const box = stage.canvas.getBoundingClientRect();
  const met = stage.pick((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
  if (!met) says.textContent = 'Nothing there.';
  else if ('who' in met) says.textContent = `That is ${cast.find((a) => a.id === met.who)!.name}.`;
  else {
    const [x, y] = [Math.floor(met.x), Math.floor(met.y)];
    const thing = thingAt(scenery, cols, x, y);
    says.textContent = `Square ${x + 1}, ${y + 1}: ${thing ? THINGS[thing].name : 'nothing built'}.`;
  }
});
stage.canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  eye = zoomed(eye, Math.exp(e.deltaY * 0.002), hall);
}, { passive: false });
