/** What the game master built, standing on the stage: pictures that turn to the camera, and what joins its neighbours. */
import * as THREE from 'three';
import type { Colors } from '../core/colors.js';
import { floorAt, type Relief } from '../core/mapRelief.js';
import { boardsOf, infoOf, isOwn, roofsOf, turnedAt, type Large } from '../core/large.js';
import type { OwnByNumber } from '../core/ownThings.js';
import { isWay, largesOf, colorsAt, shapeAt, THINGS, thingAt, wallOf, type LargeOnMap, type Scenery, type Thing, type Wall, type Way } from '../core/scenery.js';
import { boardPicture, isWhole, roofPicture, largeAbove } from './largeArt.js';
import { dyeOf, type Dye } from './dye.js';
import { dyed } from './pens.js';
import { ownInScene, ownSolids } from './ownArt.js';
import { doorPicture, frontOf, joinsOf, leafOf, postPicture, railingOf, shapeOf, sideOfWall, sidePicture, sideSize, topOfWall } from './sceneryArt.js';
import { goesAcross } from './cityPlaces.js';
import { portcullisPicture } from './pieces.js';
import { swingPicture } from './westPlaces.js';
import { BUILDS, holdPhotos, photosTaken, shadowOfThing, sizeOf, takePhotos, type Photos } from './figures/built.js';
import { filtered, onPhotosLost, photosReady } from './figures/kit.js';
import type { Casters } from './shadows.js';
import { sideSeen, wayOf } from '../core/facing.js';
import { lookOf } from '../core/fronts.js';

type Corner = [number, number, number];

interface Spot { x: number; y: number; z: number; /** The way it looks. */ looks?: { x: number; y: number }; /** Of its eight sides, the one that is shown. */ side?: number }
/** Many of one thing, and how much of each is seen: whoever is followed is not lost behind a tree. */
interface Stand {
  mesh: THREE.InstancedMesh;
  at: Spot[];
  /** Of the thing: its photo may be wider. */
  wide: number;
  tall: number;
  size: [number, number];
  seen: THREE.InstancedBufferAttribute;
  /** Which photo of its picture each one shows, where there is more than one. */
  photo?: THREE.InstancedBufferAttribute;
  /** Lets its photos go. */
  release?: () => void;
}

/**
 * What of a photo is below the middle of the square is the half of the thing that is nearer: it is moved along the line
 * of sight until it lies on the ground, where it looks the same. Seen from very low that would be far off: no more than
 * half a square, and the ground hides the rest.
 */
const ON_THE_GROUND = `
if (position.y < 0.0) {
  vec4 foot = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
  float ground = instanceMatrix[3].y;
  vec3 sight = foot.xyz - cameraPosition;
  if (foot.y < ground && cameraPosition.y > ground) foot.xyz = cameraPosition + sight * max((cameraPosition.y - ground) / -sight.y, 1.0 - 0.5 / max(0.5, length(sight.xz)));
  mvPosition = viewMatrix * foot;
  gl_Position = projectionMatrix * mvPosition;
}`;

/** Lit as the ground is, whichever way they are turned; what is in the way is shown as every other dot. */
function standing(picture: THREE.Texture, sides: number, /** Thinner than this a dot is not there; less for a smooth picture, or its thin rods are lost from far. */ alphaTest: number): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ map: picture, alphaTest, side: THREE.DoubleSide });
  // The same program for all, a drawing too: it is one picture of one side.
  m.onBeforeCompile = (shader) => {
    shader.uniforms.sides = { value: sides };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float seen;\nattribute float photo;\nuniform float sides;\nvarying float vSeen;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSeen = seen;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.x = (vMapUv.x + photo) / sides;')
      .replace('#include <project_vertex>', `#include <project_vertex>\n${ON_THE_GROUND}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vSeen;')
      .replace('#include <map_fragment>', '#include <map_fragment>\nif (vSeen < 0.5 && mod(floor(gl_FragCoord.x) + 2.0 * floor(gl_FragCoord.y), 4.0) > 0.5) discard;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);');
  };
  return m;
}

const pixels = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return filtered(t);
};

/** A part may stand out over the edge of its piece: its floor, fog and light are those of a square of the piece, never of the next one. */
const inside = (at: number, from: number, long: number) => Math.min(from + long - 1e-6, Math.max(from, at));
/** The round and thick parts of a turned piece as the card takes them, from its own corner: two triangles for each face, and the middle of each. */
interface Laid { position: Float32Array; normal: Float32Array; uv: Float32Array; mid: Float32Array }
const laid = new WeakMap<object, Laid>();
function laidOf(roofs: ReturnType<typeof roofsOf>): Laid {
  const known = laid.get(roofs);
  if (known) return known;
  const faces = roofs.filter((r) => r.picture.startsWith('skin '));
  const [position, normal, uv, mid] = [new Float32Array(faces.length * 18), new Float32Array(faces.length * 18), new Float32Array(faces.length * 12), new Float32Array(faces.length * 2)];
  const [a, b, c] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  faces.forEach(({ corners, uv: [u0, v0, u1, v1] }, f) => {
    const on = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as const;
    [0, 1, 2, 0, 2, 3].forEach((corner, i) => {
      const [x, y, z] = corners[corner]!;
      position.set([x, z, y], f * 18 + i * 3);
      uv.set(on[corner]!, f * 12 + i * 2);
    });
    for (const half of [0, 9]) {
      const from = f * 18 + half;
      a.fromArray(position, from); b.fromArray(position, from + 3); c.fromArray(position, from + 6);
      c.sub(b).cross(a.sub(b)).normalize();
      for (let v = 0; v < 9; v += 3) c.toArray(normal, from + v);
    }
    mid.set([0, 1].map((k) => corners.reduce((sum, q) => sum + q[k]!, 0) / 4), f * 2);
  });
  const made = { position, normal, uv, mid };
  laid.set(roofs, made);
  return made;
}

/** `casters`: only where there are shadows. */
export function sceneryOnStage(world: THREE.Scene, casters: Casters | null = null) {
  let stands: Stand[] = [];
  let joined: THREE.Mesh[] = [];
  /** Kept from one stroke to the next. */
  const textures = new Map<HTMLCanvasElement, THREE.Texture>();
  let used = new Set<HTMLCanvasElement>();
  const textureOf = (c: HTMLCanvasElement) => {
    used.add(c);
    let t = textures.get(c);
    if (!t) textures.set(c, (t = pixels(c)));
    return t;
  };
  /** Uploaded pictures are no pixel art, and may still be on their way. */
  const uploads = new Map<HTMLCanvasElement, () => void>();
  const smooth = (c: HTMLCanvasElement) => {
    if (uploads.has(c)) return c;
    const t = textureOf(c);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const drawn = () => {
      t.needsUpdate = true;
      casters?.changed();
    };
    c.addEventListener('drawn', drawn);
    uploads.set(c, drawn);
    return c;
  };
  /** The pieces of the game master's that are made of parts. */
  const ownOnes = ownSolids();
  const plane = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  /** For a photo: it bends where the middle of the square is. */
  const bent = ({ wide, high, under }: ReturnType<typeof sizeOf>) => {
    const g = new THREE.BufferGeometry();
    const rows = [-under, 0, high - under];
    g.setAttribute('position', new THREE.Float32BufferAttribute(rows.flatMap((y) => [-wide / 2, y, 0, wide / 2, y, 0]), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(rows.flatMap((y) => [0, (y + under) / high, 1, (y + under) / high]), 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(rows.flatMap(() => [0, 0, 1, 0, 0, 1]), 3));
    g.setIndex([0, 1, 3, 0, 3, 2, 2, 3, 5, 2, 5, 4]);
    return g;
  };
  /** Those still shown as they are drawn, until their photos are taken. */
  let waiting: { thing: Thing; shape: number; colors: Colors | null; stand: Stand }[] = [];
  /** Where the browser could take none: not before this, and longer each time. */
  let [again, pause] = [0, 1000];
  const [spot, turn, size, dim, euler] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Color(), new THREE.Euler()];
  const place = new THREE.Vector3();

  const away = ({ mesh, release }: Stand) => {
    release?.();
    world.remove(mesh);
    mesh.geometry.dispose();
    (mesh.material as THREE.Material).dispose();
    mesh.dispose();
  };
  let light = (_x: number, _y: number) => 1;
  /** All of one picture, or of one thing in photos: one call to draw them, however many they are. */
  const standAll = (at: Spot[], wide: number, tall: number, from: HTMLCanvasElement | Photos): Stand => {
    const photos = 'sides' in from ? from : undefined;
    const each = (n: number) => new THREE.InstancedBufferAttribute(new Float32Array(at.length).fill(n), 1);
    const stand: Stand = { mesh: undefined!, at, wide, tall, size: photos ? [1, 1] : [wide, tall], seen: each(1) };
    const shape = photos ? bent(sizeOf(photos)) : plane.clone();
    shape.setAttribute('seen', stand.seen);
    const photo = each(0);
    shape.setAttribute('photo', photo);
    if (photos && photos.sides > 1) stand.photo = photo;
    const texture = textureOf(photos?.picture ?? (from as HTMLCanvasElement));
    // The sides of a thing lie side by side: none may run round to the first.
    if (photos) texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    if (photos) stand.release = holdPhotos(photos);
    const mesh = (stand.mesh = new THREE.InstancedMesh(shape, standing(texture, photos?.sides ?? 1, photos && photos.dots > 1 ? 0.35 : 0.5), at.length));
    mesh.frustumCulled = false;
    at.forEach((p, i) => mesh.setColorAt(i, dim.setScalar(light(p.x, p.y))));
    world.add(mesh);
    stands.push(stand);
    return stand;
  };
  let shown: number | undefined;
  /** Takes the photos of one thing; or, for a film that begins, of all that wait. Whether there is more to take now. */
  const develop = (all = false): boolean => {
    if (lost) shownNow?.();
    if (all) shown = undefined;
    // The light of the sharp studio is still being made: the drawings stay for a few pictures more.
    else if (waiting.length && !photosReady()) return true;
    while (waiting.length && (all || performance.now() >= again)) {
      const { thing, shape, colors, stand } = waiting[0]!;
      const photos = takePhotos(thing, shape, colors);
      if (!photos) {
        again = performance.now() + pause;
        pause *= 2;
        break;
      }
      pause = 1000;
      waiting.shift();
      away(stand);
      stands = stands.filter((s) => s !== stand);
      standAll(stand.at, stand.wide, stand.tall, photos);
      if (!all) break;
    }
    return waiting.length > 0 && performance.now() >= again;
  };

  const clear = () => {
    stands.forEach(away);
    for (const m of joined) {
      world.remove(m);
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    [stands, joined, waiting] = [[], [], []];
  };

  /** What the map that is shown doesn't use goes out of the card's memory. */
  const sweep = () => {
    ownOnes.sweep();
    for (const [c, t] of textures) {
      if (used.has(c)) continue;
      t.dispose();
      textures.delete(c);
      const drawn = uploads.get(c);
      if (drawn) c.removeEventListener('drawn', drawn);
      uploads.delete(c);
    }
  };
  /** What is shown, to set it up once more when the photos were lost. */
  let shownNow: (() => void) | undefined;
  let lost = false;
  const unlisten = onPhotosLost(() => { lost = true; });
  const set = (scenery: Scenery | null, cols: number, rows: number, relief: Relief, own: OwnByNumber = {}) => {
    shownNow = () => set(scenery, cols, rows, relief, own);
    lost = false;
    clear();
    used = new Set();
    casters?.things([]);
    if (!scenery) return sweep();
    light = (x, y) => (relief.dim?.(Math.floor(x), Math.floor(y)) ? 0.3 : 1);
    const groups = new Map<HTMLCanvasElement, { wide: number; tall: number; at: Spot[]; built?: { thing: Thing; shape: number; colors: Colors | null } }>();
    const faces = new Map<HTMLCanvasElement, { at: number[]; uv: number[]; tint: number[] }>();
    const face = (picture: HTMLCanvasElement, [a, b, c, d]: [Corner, Corner, Corner, Corner], [u0, v0, u1, v1]: [number, number, number, number], tint: number) => {
      const f = faces.get(picture) ?? { at: [], uv: [], tint: [] };
      faces.set(picture, f);
      const uv = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as const;
      [a, b, c, a, c, d].forEach((corner, i) => {
        f.at.push(...corner);
        f.uv.push(...uv[[0, 1, 2, 0, 2, 3][i]!]!);
        f.tint.push(tint, tint, tint);
      });
    };
    /** An upright picture from one place on the ground to another. */
    const board = (picture: HTMLCanvasElement, x0: number, y0: number, x1: number, y1: number, low: number, high: number, tint: number, uv: [number, number, number, number] = [0, 0, 1, 1]) =>
      face(picture, [[x0, low, y0], [x1, low, y1], [x1, high, y1], [x0, high, y0]], uv, tint * (y0 === y1 ? 0.85 : 0.7));
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const thing = thingAt(scenery, cols, x, y);
      if (!thing || relief.hidden(x, y)) continue;
      const tint = light(x, y);
      const z = floorAt(relief, x, y);
      const shape = shapeOf(thing, x, y);
      const colors = colorsAt(scenery, cols, x, y);
      const front = frontOf(thing, shape, colors);
      const railing = railingOf(thing, colors);
      if (front) {
        const g = groups.get(front.picture) ?? { ...front, at: [], ...(BUILDS[thing] && { built: { thing, shape, colors } }) };
        groups.set(front.picture, g);
        // What has no front, as a tree, looks another way on each square.
        g.at.push({ x: x + 0.5, y: y + 0.5, z, looks: wayOf(lookOf(scenery, cols, x, y) ?? shapeAt(x, y, 8)) });
      } else if (isWay(thing)) wayThrough(thing, colors, wallOf(scenery, cols, x, y), x, y, goesAcross(joinsOf(scenery, cols, x, y, thing)), tint, z);
      else if (railing) {
        const joins = joinsOf(scenery, cols, x, y, thing);
        const tall = tallOf(thing);
        const go = joins.some(Boolean) ? joins : [true, true, false, false];
        ([[-1, 0], [1, 0], [0, -1], [0, 1]] as const).forEach(([dx, dy], k) => go[k] && board(railing, x + 0.5, y + 0.5, x + 0.5 + dx / 2, y + 0.5 + dy / 2, z, z + tall, tint));
        if (thing === 'fence' || thing === 'shipRail') for (const [dx, dy] of [[0.06, 0], [0, 0.06]] as const) board(postPicture(dyeOf(thing, colors)), x + 0.5 - dx, y + 0.5 - dy, x + 0.5 + dx, y + 0.5 + dy, z, z + tall + 0.04, tint);
      }
    }
    const solids = new Map<HTMLCanvasElement, { l: LargeOnMap; rest: number | null; laid: Laid }[]>();
    const solidAt = (picture: HTMLCanvasElement, l: LargeOnMap, rest: number | null, roofs: ReturnType<typeof roofsOf>) => {
      const list = solids.get(picture) ?? [];
      solids.set(picture, list);
      list.push({ l, rest, laid: laidOf(roofs) });
    };
    for (const l of largesOf(scenery, cols)) {
      if (isOwn(l.piece)) { ownOne(l); continue; }
      const { deck } = infoOf(l.piece);
      const dye = dyeOf(l.piece, colorsAt(scenery, cols, l.x, l.y));
      const rest = deck === undefined ? null : (relief.decks?.get(`${l.x},${l.y}`) ?? deck) - deck;
      if (deck !== undefined) deckOf(l, rest! + deck, dye);
      const roofs = roofsOf(l.piece, l.turn);
      // Its round and thick parts are thousands of faces, all of one picture: laid out once, and only moved to where it stands.
      const skin = roofs.find((r) => r.picture.startsWith('skin '))?.picture;
      if (skin) solidAt(roofPicture(skin, dye), l, rest, roofs);
      for (const { picture, corners, uv } of roofs) {
        if (picture === skin) continue;
        const [mx, my] = [0, 1].map((k) => l[k ? 'y' : 'x'] + corners.reduce((sum, c) => sum + c[k]!, 0) / 4).map((at, k) => inside(at, l[k ? 'y' : 'x'], l[k ? 'h' : 'w'])) as [number, number];
        if (!relief.hidden(mx, my)) face(roofPicture(picture, dye), corners.map(([x, y, z]) => [l.x + x, (rest ?? floorAt(relief, mx, my)) + z, l.y + y]) as [Corner, Corner, Corner, Corner], uv, light(mx, my));
      }
      for (const b of boardsOf(l.piece, l.turn)) {
        // Square by square, since a part of it may be under the fog.
        const parts = Math.max(1, Math.round(Math.hypot(b.x1 - b.x0, b.y1 - b.y0)));
        for (let k = 0; k < parts; k++) {
          const [x0, y0, x1, y1] = [k, k + 1].flatMap((n) => [l.x + b.x0 + ((b.x1 - b.x0) * n) / parts, l.y + b.y0 + ((b.y1 - b.y0) * n) / parts]) as [number, number, number, number];
          const [mx, my] = [inside((x0 + x1) / 2, l.x, l.w), inside((y0 + y1) / 2, l.y, l.h)];
          if (relief.hidden(mx, my)) continue;
          const z = rest ?? floorAt(relief, mx, my);
          board(boardPicture(b.picture, dye), x0, y0, x1, y1, z + b.low, z + b.high, light(mx, my), isWhole(b.picture) ? [k / parts, 0, (k + 1) / parts, 1] : undefined);
        }
      }
    }
    /** One of the game master's: solid when it is made of parts; else its picture, on the floor, or upright; on one square that turns to the camera, as a tree does. */
    function ownOne(l: LargeOnMap) {
      const solid = ownOnes.of(l, own);
      if (solid) return solidAt(solid.picture, l, null, solid.roofs(l.turn));
      const it = ownInScene(l, own);
      if (!it) return;
      const { w, h, high } = it;
      const picture = smooth(it.canvas);
      if (high && w === 1 && h === 1) {
        if (relief.hidden(l.x, l.y)) return;
        const g = groups.get(picture) ?? { wide: 1, tall: high, at: [] };
        groups.set(picture, g);
        g.at.push({ x: l.x + 0.5, y: l.y + 0.5, z: floorAt(relief, l.x, l.y) });
        return;
      }
      const at = (x: number, y: number): [number, number] => { const [tx, ty] = turnedAt(l.piece, l.turn, x, y); return [l.x + tx, l.y + ty]; };
      // Square by square, since a part of it may be under the fog.
      if (high) {
        const long = Math.max(w, h);
        for (let k = 0; k < long; k++) {
          const [[x0, y0], [x1, y1]] = w >= h ? [at(k, h / 2), at(k + 1, h / 2)] : [at(w / 2, k), at(w / 2, k + 1)];
          const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2];
          if (relief.hidden(mx, my)) continue;
          const z = floorAt(relief, mx, my);
          board(picture, x0, y0, x1, y1, z, z + high, light(mx, my), [k / long, 0, (k + 1) / long, 1]);
        }
        return;
      }
      for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
        const [mx, my] = at(i + 0.5, j + 0.5);
        if (relief.hidden(mx, my)) continue;
        // Over the ground, and under the rings of who stands on it.
        const z = floorAt(relief, mx, my) + 0.02;
        const corner = (x: number, y: number): Corner => { const [cx, cy] = at(x, y); return [cx, z, cy]; };
        face(picture, [corner(i, j + 1), corner(i + 1, j + 1), corner(i + 1, j), corner(i, j)], [i / w, 1 - (j + 1) / h, (i + 1) / w, 1 - j / h], light(mx, my));
      }
    }
    /** Boards from bank to bank, seen from above, from below and along their ends. */
    function deckOf({ piece, turn, x: left, y: top, w, h }: LargeOnMap, z: number, dye: Dye | null) {
      const thick = 0.1;
      for (let y = top; y < top + h; y++) for (let x = left; x < left + w; x++) {
        if (relief.hidden(x, y)) continue;
        const tint = light(x, y);
        const uv = [(x - left) / w, 1 - (y + 1 - top) / h, (x + 1 - left) / w, 1 - (y - top) / h] as [number, number, number, number];
        for (const [at, dark] of [[z, 1], [z - thick, 0.4]] as const) face(largeAbove(piece as Large, turn, false, dye), [[x, at, y + 1], [x + 1, at, y + 1], [x + 1, at, y], [x, at, y]], uv, tint * dark);
        for (const [out, x0, y0, x1, y1] of [[y === top, x, y, x + 1, y], [y === top + h - 1, x, y + 1, x + 1, y + 1], [x === left, x, y, x, y + 1], [x === left + w - 1, x + 1, y, x + 1, y + 1]] as const) if (out) board(sidePicture(infoOf(piece).edge ?? 'planks', dye), x0, y0, x1, y1, z - thick, z, tint, [0, 0, 1, 0.2]);
      }
    }
    /** Two jambs and what is over the way through, as deep and as high as the wall; the leaf stands open inside it, or shuts it. */
    function wayThrough(way: Way, colors: Colors | null, { wall, colors: wallColors }: { wall: Wall; colors: Colors | null }, x: number, y: number, across: boolean, tint: number, floor: number) {
      const [high, low, jamb] = [tallOf(wall), 2.05, 0.1];
      const [dye, wallDye] = [dyeOf(way, colors), dyeOf(wall, wallColors)];
      const side = sidePicture(sideOfWall(wall), wallDye);
      const { long, tall } = sideSize(sideOfWall(wall));
      const at = (along: number, deep: number, z: number): Corner => (across ? [x + along, floor + z, y + deep] : [x + deep, floor + z, y + along]);
      const block = (from: number, to: number, bottom: number) => {
        const [v0, v1] = [bottom / tall, high / tall];
        for (const deep of [0, 1]) face(side, [at(from, deep, bottom), at(to, deep, bottom), at(to, deep, high), at(from, deep, high)], [from / long, v0, to / long, v1], tint * 0.85);
        for (const along of [from, to]) face(side, [at(along, 0, bottom), at(along, 1, bottom), at(along, 1, high), at(along, 0, high)], [0, v0, 1 / long, v1], tint * 0.65);
        if (bottom) face(side, [at(from, 0, bottom), at(to, 0, bottom), at(to, 1, bottom), at(from, 1, bottom)], [from / long, 0, to / long, 1 / tall], tint * 0.55);
      };
      block(0, jamb, 0);
      block(1 - jamb, 1, 0);
      block(jamb, 1 - jamb, low);
      face(topOfWall(wall, across, wallDye), [[x, floor + high, y + 1], [x + 1, floor + high, y + 1], [x + 1, floor + high, y], [x, floor + high, y]], [0, 0, 1, 1], tint);
      const leaf = leafOf(way);
      if (leaf === 'shut' || leaf === 'bars') {
        // It stands in the middle of the square, where it would cut through somebody.
        if (!relief.standing?.has(`${x},${y}`)) face(leaf === 'shut' ? doorPicture(dye) : dyed(dye, portcullisPicture), [at(jamb, 0.5, 0), at(1 - jamb, 0.5, 0), at(1 - jamb, 0.5, low), at(jamb, 0.5, low)], [0, 0, 1, 1], tint * 0.9);
      } else if (leaf === 'swing') {
        // Half as high as the way: whoever stands there pushes them open, over the middle of the square.
        const pushed = relief.standing?.has(`${x},${y}`);
        for (const [hinge, end, u] of [[jamb, 0.5, 0], [1 - jamb, 0.5, 1]] as const) {
          const [tip, deep] = pushed ? [hinge + (end - hinge) * 0.2, 0.94] : [end, 0.5];
          face(dyed(dye, swingPicture), [at(hinge, 0.5, 0), at(tip, deep, 0), at(tip, deep, low), at(hinge, 0.5, low)], [u, 0, 0.5, 1], tint * 0.9);
        }
      } else if (leaf) face(doorPicture(dye), [at(jamb + 0.03, 0.05, 0), at(jamb + 0.03, 0.9, 0), at(jamb + 0.03, 0.9, low), at(jamb + 0.03, 0.05, low)], [0, 0, 1, 1], tint * 0.9);
    }
    for (const [picture, { wide, tall, at, built }] of groups) {
      const photos = built && photosTaken(built.thing, built.shape, built.colors);
      const stand = standAll(at, wide, tall, photos ?? picture);
      if (built && !photos) waiting.push({ ...built, stand });
    }
    casters?.things([...groups.values()].flatMap(({ at, built }) => {
      const shape = built && shadowOfThing(built.thing, built.shape);
      return shape ? [{ shape, at: at.map(({ x, y, z, looks }) => new THREE.Matrix4().makeRotationY(-Math.atan2(looks?.y ?? 0, looks?.x ?? 1)).scale(size.setScalar(0.01)).setPosition(x, z, y)) }] : [];
    }));
    const add = (picture: HTMLCanvasElement, attributes: Record<'position' | 'uv' | 'color' | 'normal', Float32Array | number[]>) => {
      const g = new THREE.BufferGeometry();
      for (const [name, data] of Object.entries(attributes)) g.setAttribute(name, data instanceof Float32Array ? new THREE.BufferAttribute(data, name === 'uv' ? 2 : 3) : new THREE.Float32BufferAttribute(data, name === 'uv' ? 2 : 3));
      if (!attributes.normal.length) g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: textureOf(picture), vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, ...(casters && { bumpMap: textureOf(picture), bumpScale: 1.5 }) }));
      m.castShadow = m.receiveShadow = !!casters;
      world.add(m);
      joined.push(m);
    };
    for (const [picture, list] of solids) {
      const room = list.reduce((sum, { laid }) => sum + laid.mid.length / 2, 0);
      const [position, normal, color, uv] = [new Float32Array(room * 18), new Float32Array(room * 18), new Float32Array(room * 18), new Float32Array(room * 12)];
      let n = 0;
      for (const { l, rest, laid } of list) for (let f = 0; f < laid.mid.length / 2; f++) {
        const mx = inside(l.x + laid.mid[f * 2]!, l.x, l.w);
        const my = inside(l.y + laid.mid[f * 2 + 1]!, l.y, l.h);
        if (relief.hidden(mx, my)) continue;
        const [floor, tint] = [rest ?? floorAt(relief, mx, my), light(mx, my)];
        for (let v = 0, from = f * 18, to = n * 18; v < 18; v += 3) {
          position[to + v] = laid.position[from + v]! + l.x;
          position[to + v + 1] = laid.position[from + v + 1]! + floor;
          position[to + v + 2] = laid.position[from + v + 2]! + l.y;
        }
        normal.set(laid.normal.subarray(f * 18, f * 18 + 18), n * 18);
        color.fill(tint, n * 18, n * 18 + 18);
        uv.set(laid.uv.subarray(f * 12, f * 12 + 12), n * 12);
        n++;
      }
      if (n) add(picture, { position: position.subarray(0, n * 18), normal: normal.subarray(0, n * 18), color: color.subarray(0, n * 18), uv: uv.subarray(0, n * 12) });
    }
    for (const [picture, { at, uv, tint }] of faces) {
      add(picture, { position: at, uv, color: tint, normal: [] });
    }
    sweep();
  };

  /** Turned to the camera, leaning back when it is high up, as the figures do. In each shot of a film the sides are chosen anew, or it would not always be the same. */
  const face = (camera: THREE.Camera, look: THREE.Vector3, shot: number) => {
    if (!stands.length) return;
    const [cx, cz] = [camera.position.x, camera.position.z];
    const [tx, tz] = [look.x - cx, look.z - cz];
    const line = Math.hypot(tx, tz) || 1;
    const lean = Math.max(0, Math.atan2(camera.position.y - look.y, line) - 0.8);
    // All the same way, flat to the screen: turned each by itself, those at the side would seem to fall over.
    turn.setFromEuler(euler.set(-lean, Math.atan2(-tx, -tz), 0, 'YXZ'));
    for (const { mesh, at, wide, tall, size: [sx, sy], seen, photo } of stands) {
      let changed = false;
      at.forEach((s, i) => {
        const { x, y, z, looks } = s;
        const [dx, dz] = [x - cx, y - cz];
        mesh.setMatrixAt(i, spot.compose(place.set(x, z + 0.01, y), turn, size.set(sx, sy, 1)));
        if (photo && looks) {
          s.side = sideSeen(looks, { x: -dx, y: -dz }, shot === shown ? s.side : undefined);
          if (photo.array[i] !== s.side) {
            photo.array[i] = s.side;
            photo.needsUpdate = true;
          }
        }
        const along = (dx * tx + dz * tz) / line;
        const inTheWay = Math.hypot(dx, dz) < wide * 0.6 || (lean < 0.35 && tall > 0.8 && along > 0 && along < line - 0.4 && Math.abs(dx * tz - dz * tx) / line < wide * 0.5);
        if (seen.array[i] === (inTheWay ? 0 : 1)) return;
        seen.array[i] = inTheWay ? 0 : 1;
        changed = true;
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (changed) seen.needsUpdate = true;
    }
    shown = shot;
  };

  // Made while the stage is put up, so that the first thing does not stop it.
  photosReady();
  return {
    set,
    face,
    develop,
    /** How all of them are turned and leant back now. */
    turn: turn as Readonly<THREE.Quaternion>,
    dispose() {
      unlisten();
      clear();
      for (const [c, drawn] of uploads) c.removeEventListener('drawn', drawn);
      plane.dispose();
      for (const t of textures.values()) t.dispose();
    },
  };
}

const tallOf = (thing: Thing) => { const { stands } = THINGS[thing]; return 'tall' in stands ? stands.tall : 'block' in stands ? stands.block : 0; };
