import { BoxGeometry, DoubleSide, Group, InstancedMesh, Layers, type Material, Matrix4, Mesh, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { THINGS, type Thing } from '../src/core/scenery.js';
import { shadowOfThing } from '../src/stage/figures/built.js';
import { figureOf } from '../src/stage/figures/index.js';
import { castersIn } from '../src/stage/shadows.js';

const at = (x: number, y = 0) => new Matrix4().makeTranslation(x, 0, y);
/** What stands in the light of this world now. */
const thrown = (world: Group) => {
  const found: string[] = [];
  world.traverse((o) => { if (o instanceof Mesh && o.castShadow) found.push(o instanceof InstancedMesh ? `${o.count} things` : `somebody at ${o.matrix.elements[12]}`); });
  return found.sort();
};

it('who is not seen in a picture throws no shadow in it: players would know where somebody hides', () => {
  const [world, body] = [new Group(), new BoxGeometry()];
  const casters = castersIn(world);
  casters.person('hero', body, at(1));
  casters.person('spy', body, at(5));
  expect(casters.settled()).toBe(true);
  expect(thrown(world)).toEqual(['somebody at 1', 'somebody at 5']);
  casters.person('hero', body, at(1));
  expect(casters.settled()).toBe(true);
  expect(thrown(world)).toEqual(['somebody at 1']);
  // Back again where they were.
  casters.person('hero', body, at(1));
  casters.person('spy', body, at(5));
  expect(casters.settled()).toBe(true);
  expect(thrown(world)).toHaveLength(2);
});

it('draws the shadows anew when somebody moves, takes another pose, or the place changes, and not while all stand still', () => {
  const [world, body, struck] = [new Group(), new BoxGeometry(), new BoxGeometry()];
  const casters = castersIn(world);
  const frame = (shape: BoxGeometry, x: number) => { casters.person('hero', shape, at(x)); return casters.settled(); };
  expect([frame(body, 1), frame(body, 1), frame(body, 1.0001), frame(body, 1.2), frame(body, 1.2), frame(struck, 1.2), frame(struck, 1.2)]).toEqual([true, false, false, true, false, true, false]);
  casters.changed();
  expect([frame(struck, 1.2), frame(struck, 1.2)]).toEqual([true, false]);
  casters.things([{ shape: body, at: [at(2), at(3)] }]);
  expect([frame(struck, 1.2), frame(struck, 1.2)]).toEqual([true, false]);
  expect(thrown(world)).toEqual(['2 things', 'somebody at 1.2']);
  casters.things([]);
  expect(frame(struck, 1.2)).toBe(true);
  expect(thrown(world)).toHaveLength(1);
});

it('a shadow turns with who throws it, a small one too', () => {
  const [world, body] = [new Group(), new BoxGeometry()];
  const casters = castersIn(world);
  const turned = (degrees: number) => { casters.person('rat', body, new Matrix4().makeRotationY((degrees * Math.PI) / 180).scale(new Vector3(0.006, 0.006, 0.006))); return casters.settled(); };
  expect([turned(0), turned(0), turned(2), turned(2)]).toEqual([true, false, true, false]);
});

it('only the light sees the shapes, a wing from both sides, and nothing of a closed stage stays behind', () => {
  const [world, body] = [new Group(), new BoxGeometry()];
  const casters = castersIn(world);
  casters.person('bat', body, at(1));
  let mesh!: Mesh<BoxGeometry, Material>;
  world.traverse((o) => { if (o instanceof Mesh) mesh = o; });
  // What the camera of the picture looks at.
  expect(mesh.layers.test(new Layers())).toBe(false);
  expect(mesh.material.side).toBe(DoubleSide);
  const freed: string[] = [];
  mesh.material.addEventListener('dispose', () => freed.push('material'));
  body.addEventListener('dispose', () => freed.push('shape'));
  casters.dispose();
  expect(freed.sort()).toEqual(['material', 'shape']);
  expect(world.children).toEqual([]);
});

it('a shadow has the size of who throws it: a wolf is lower than a person, and who fell lies on the ground', () => {
  const high = (g: ReturnType<ReturnType<typeof figureOf>['shadow']>) => { g.computeBoundingBox(); return g.boundingBox!.max.y; };
  const wolf = figureOf({ creature: 'wolf', accent: [0, 0, 0] });
  const goblin = figureOf({ creature: 'goblin', accent: [0, 0, 0] });
  expect(high(wolf.shadow('idle'))).toBeLessThan(high(goblin.shadow('idle')));
  expect(high(goblin.shadow('down'))).toBeLessThan(high(goblin.shadow('idle')) / 2);
  // What is only flat on the floor throws none, and each other thing one that begins on the ground, but for what flies.
  const flying: readonly Thing[] = ['bat', 'moth'];
  for (const thing of Object.keys(THINGS) as Thing[]) {
    const g = shadowOfThing(thing, 0);
    if (!g) continue;
    g.computeBoundingBox();
    expect(g.boundingBox!.max.y, thing).toBeGreaterThan(2);
    expect(g.boundingBox!.min.y < 12, thing).toBe(!flying.includes(thing));
  }
});
