/** A place, a cast and what was clicked, without any app around it: a tavern built of things, each with two colors to choose, or (`?map=cave`) one of the ready maps of Crit and Run with its zones. */
import type { Cell } from '../src/core/cells.js';
import { COLOR_IDS, COLORS, PARTS, type Color, type Colors } from '../src/core/colors.js';
import { flatRelief, withScenery, type Relief } from '../src/core/mapRelief.js';
import { isIn, READY_MAPS, zoneOn, type MapZone, type ReadyMap } from '../src/core/readyMaps.js';
import { LARGES, largeSize, type Large } from '../src/core/large.js';
import type { Scene } from '../src/core/recapFilm.js';
import { changeScenery, colorsAt, largeAt, thingAt, THINGS, type Scenery, type SceneryChange } from '../src/core/scenery.js';
import { actorOf, readyNamed } from '../src/stage/critAndRun.js';
import { fineness, guessRelief, paintMap } from '../src/stage/mapPicture.js';
import { buildStage } from '../src/stage/scene.js';
import { spriteOf } from '../src/stage/sprites.js';
import { camOf, turned, zoomed, type Eye } from '../src/stage/viewCamera.js';

const chosen = READY_MAPS.find((m) => m.id === new URLSearchParams(location.search).get('map'));
const { cols, rows } = chosen ?? { cols: 14, rows: 11 };
const strokes: SceneryChange[] = chosen ? (chosen.flat ? [{ do: 'seen', seen: 'flat', rect: chosen.flat }] : []) : [
  { do: 'ground', ground: 'grass', rect: { x: 0, y: 0, w: cols, h: rows } },
  { do: 'ground', ground: 'wood', rect: { x: 1, y: 1, w: 12, h: 8 } },
  { do: 'put', thing: 'timberWall', hollow: true, rect: { x: 0, y: 0, w: 14, h: 10 } },
  { do: 'put', thing: 'door', rect: { x: 6, y: 9, w: 1, h: 1 }, colors: { primary: 'red' } },
  { do: 'put', thing: 'counter', rect: { x: 1, y: 3, w: 4, h: 1 } },
  { do: 'put', thing: 'barrel', rect: { x: 1, y: 1, w: 2, h: 1 } },
  { do: 'put', thing: 'table', rect: { x: 8, y: 5, w: 2, h: 2 } },
  { do: 'put', thing: 'chest', turn: 0, rect: { x: 4, y: 1, w: 1, h: 1 } },
  { do: 'put', thing: 'innkeeper', turn: 4, rect: { x: 2, y: 2, w: 1, h: 1 }, colors: { primary: 'teal' } },
  { do: 'put', thing: 'cat', turn: 3, rect: { x: 9, y: 7, w: 1, h: 1 }, colors: { primary: 'black', secondary: 'white' } },
  { do: 'large', piece: 'stage', turn: 0, rect: { x: 10, y: 1, ...largeSize('stage', 0) } },
];
let scenery = strokes.reduce<Scenery | null>((s, c) => changeScenery(s, cols, rows, c), null);

const places: [name: string, at: Cell, looks: Cell][] = chosen ? [
  ['Brunna Oakhand', chosen.hero, { x: 1, y: 0 }], ['Goblin', chosen.monster, { x: -1, y: 0 }],
] : [
  ['Brunna Oakhand', { x: 5, y: 5 }, { x: 1, y: 0 }], ['Mira Cinder', { x: 3, y: 6 }, { x: 1, y: 0 }],
  ['Goblin', { x: 7, y: 5 }, { x: -1, y: 0 }], ['Wolf', { x: 6, y: 7 }, { x: 0, y: -1 }],
];
const ready = places.map(([name]) => readyNamed(name)!);
const cast = ready.map((r, i) => actorOf(r, r.name, places[i]![1]));

const [place, says] = [document.querySelector<HTMLElement>('#place')!, document.querySelector<HTMLElement>('#says')!];
for (const { id, name } of [{ id: '', name: 'Built tavern' }, ...READY_MAPS]) {
  const link = Object.assign(document.createElement('a'), { href: id ? `?map=${id}` : '?', textContent: name });
  if (id === (chosen?.id ?? '')) link.ariaCurrent = 'page';
  document.querySelector('#maps')!.append(link);
}

async function pictureOf(file: string): Promise<HTMLImageElement> {
  const img = Object.assign(new Image(), { src: new URL(`../maps/${file}`, import.meta.url).href });
  await img.decode();
  return img;
}
const tagsOf = ({ cover, difficult }: Pick<MapZone, 'cover' | 'difficult'>) => [cover && 'cover', difficult && 'difficult'].filter(Boolean).join(', ');
/** Each zone's border and name, on the ground. */
function drawZones(ctx: CanvasRenderingContext2D, zones: readonly MapZone[], size: number) {
  Object.assign(ctx, { strokeStyle: '#ffe9a8', lineWidth: size / 12, fillStyle: '#fff6d8', font: `600 ${size * 0.62}px system-ui, sans-serif`, textAlign: 'center', shadowColor: '#000', shadowBlur: size / 5 });
  for (const { name, x, y, w, h, cover, difficult } of zones) {
    ctx.strokeRect(x * size, y * size, w * size, h * size);
    ctx.fillText(name, (x + w / 2) * size, (y + 0.9) * size);
    ctx.fillText(tagsOf({ cover, difficult }), (x + w / 2) * size, (y + 1.6) * size);
  }
}

const sprites = new Map(await Promise.all(cast.map(async (a, i) => [a.id, await spriteOf(a, [], null, ready[i]!.look, null, undefined, ready[i]!.arms)] as const)));
const hall = { cols, rows };
const picture = chosen ? await pictureOf(chosen.picture) : null;
const map = paintMap(picture, hall, fineness(hall), scenery);
if (chosen) drawZones(map.getContext('2d')!, chosen.zones, fineness(hall));
/** The picture read as a place, but for the fires it only seems to have. */
function guessed(m: ReadyMap): Relief {
  const relief = guessRelief(picture, hall, { stood: [m.hero, m.monster], fog: null, unwalked: true });
  return { ...relief, lights: relief.lights.filter((l) => !m.flat || !isIn(m.flat, l)) };
}
const stage = buildStage({
  recap: { cast, beats: [], result: { rounds: 0, won: null, lastBlow: null, dealt: {}, felled: {}, downed: [] } },
  relief: withScenery(chosen ? guessed(chosen) : flatRelief(cols, rows), { cols, scenery }),
  scenery, own: {}, map, cols, rows, sprites, shadows: true,
});
place.append(stage.canvas);

/** The larger piece on this square; this map has none of somebody's own. */
const largeOn = (x: number, y: number) => scenery && (largeAt(scenery, cols, x, y)?.piece as Large | undefined);
/** The two colors of what stands on this square: a row of them for each part that it has. */
function choose(x: number, y: number) {
  const box = document.querySelector('#colors')!;
  const what = largeOn(x, y) ?? (scenery && thingAt(scenery, cols, x, y));
  if (!what) return box.replaceChildren();
  const now = colorsAt(scenery, cols, x, y) ?? {};
  const paint = (colors: Colors) => {
    scenery = changeScenery(scenery, cols, rows, { do: 'color', rect: { x, y, w: 1, h: 1 }, colors });
    map.getContext('2d')!.drawImage(paintMap(picture, hall, fineness(hall), scenery), 0, 0);
    stage.raise(withScenery(flatRelief(cols, rows), { cols, scenery }), scenery, true, {});
    choose(x, y);
  };
  box.replaceChildren(...(['primary', 'secondary'] as const).flatMap((key, i) => {
    const part = PARTS[what][i];
    if (!part) return [];
    const row = document.createElement('fieldset');
    row.append(Object.assign(document.createElement('legend'), { textContent: part.name }));
    for (const color of [undefined, ...COLOR_IDS] as (Color | undefined)[]) {
      const button = Object.assign(document.createElement('button'), { title: color ? COLORS[color].name : 'Its own color', textContent: color ? '' : '×', ariaPressed: String(now[key] === color) });
      button.ariaLabel = `${part.name}: ${button.title}`;
      if (color) button.style.background = COLORS[color].hex;
      button.onclick = () => paint({ ...now, [key]: color });
      row.append(button);
    }
    return [row];
  }));
}

const scene: Scene = {
  index: 0, part: 0, shot: { kind: 'scene', start: 0, seconds: 1, beat: null } as unknown as Scene['shot'],
  actors: cast.map((a, i) => ({ id: a.id, ...a.start!, here: true, lying: false, dead: false, out: false, pose: 'idle', part: 0, shown: 1, high: 0, held: null, flat: false, looks: places[i]![2] }) as Scene['actors'][number]),
};
let eye: Eye = chosen ? { x: cols / 2, y: rows / 2, z: 0.5, turn: Math.PI / 2, tilt: 0.85, far: 14 } : { x: 7, y: 5, z: 0.5, turn: 1.9, tilt: 0.75, far: 9 };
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
    const large = largeOn(x, y);
    const thing = scenery && thingAt(scenery, cols, x, y);
    choose(x, y);
    const zone = chosen && zoneOn(chosen.zones, { x, y });
    says.textContent = `Square ${x + 1}, ${y + 1}: ${zone ? [zone.name, tagsOf(zone)].filter(Boolean).join(', ') : large ? LARGES[large].name : thing ? THINGS[thing].name : 'nothing built'}.`;
  }
});
stage.canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  eye = zoomed(eye, Math.exp(e.deltaY * 0.002), hall);
}, { passive: false });
