import { describe, expect, it } from 'vitest';
import { CELL_H, CELL_W, cutSprite, FALLEN, FLOOR, gridOf, hasSides, joinSprite, POSE_STANDING, posesWithSides, sidesAt, withoutSides, type CutSprite, type Pixels, STANDING, standsIn } from '../src/core/spriteSheet.js';

type Rgb = [number, number, number];
const GREEN: Rgb = [0, 255, 0];
const COAT: Rgb = [120, 60, 30];
const STEEL: Rgb = [180, 185, 195];

type Box = [x: number, y: number, w: number, h: number, color: Rgb];
function picture(width: number, height: number, back: Rgb | null, boxes: Box[], noise = 0): Pixels {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const hit = boxes.findLast(([bx, by, w, h]) => x >= bx && x < bx + w && y >= by && y < by + h);
    const c = hit?.[4] ?? back;
    // Image tools never paint one exact green.
    if (c) data.set([...c.map((v) => v + (hit ? 0 : ((x * 31 + y * 17) % 7) * noise)), 255], (y * width + x) * 4);
  }
  return { data, width, height };
}
/** Someone standing: a body on two legs with air between them. */
const person = (x: number, feet: number): Box[] => [[x - 20, feet - 100, 40, 60, COAT], [x - 20, feet - 40, 12, 40, COAT], [x + 8, feet - 40, 12, 40, COAT]];
const lying = (x: number, feet: number): Box[] => [[x - 50, feet - 24, 100, 24, COAT]];

const sprite = (...from: Parameters<typeof cutSprite>) => {
  const cut = cutSprite(...from);
  expect(typeof cut).toBe('object');
  return cut as CutSprite;
};

/** What is drawn in one cell of the result. */
function cell(p: Pixels, n: number) {
  const [ox, oy] = [(n % 4) * CELL_W, Math.floor(n / 4) * CELL_H];
  let [x0, x1, y0, y1] = [CELL_W, -1, CELL_H, -1];
  const colors = new Set<string>();
  for (let y = 0; y < CELL_H; y++) for (let x = 0; x < CELL_W; x++) {
    const i = ((oy + y) * p.width + ox + x) * 4;
    if (p.data[i + 3]! < 128) continue;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    colors.add([p.data[i], p.data[i + 1], p.data[i + 2]].join());
  }
  return { left: x0, right: x1, top: y0, feet: y1 + 1, height: y1 + 1 - y0, width: x1 + 1 - x0, colors, solid: (x: number, y: number) => p.data[((oy + y) * p.width + ox + x) * 4 + 3]! > 127 };
}

/** Eight poses in cells of 200 × 200, as uneven as image tools make them: feet at other heights, off the middle. */
const eight = (extra: Box[] = []) => picture(800, 400, GREEN, [
  ...person(90, 170), ...person(310, 180), ...person(505, 176), ...person(700, 185),
  ...person(100, 380), ...person(290, 390), ...person(520, 372), ...lying(690, 385), ...extra,
], 3);

describe('a picture becomes a sprite', () => {
  it('one figure: the green goes, also between the legs, and it stands on the floor line', () => {
    const cut = sprite(picture(300, 300, GREEN, [...person(120, 250), [99, 150, 1, 60, [60, 157, 15]]], 3)); // its edge, half coat and half green
    expect(cut.kind).toBe('one');
    expect([cut.sprite.width, cut.sprite.height]).toEqual([CELL_W, CELL_H]);
    const c = cell(cut.sprite, 0);
    expect(c.feet).toBeCloseTo(FLOOR, -0.5);
    expect(c.solid(CELL_W / 2, FLOOR - 10)).toBe(false);
    expect([...c.colors].every((k) => { const [r, g] = k.split(',').map(Number); return g! <= r!; })).toBe(true);
  });

  it('eight poses: found without being told, all on one line, at one scale, each in the middle', () => {
    const cut = sprite(eight());
    expect(cut).toMatchObject({ kind: 'eight', missing: [] });
    const cells = Array.from({ length: 8 }, (_, n) => cell(cut.sprite, n));
    for (const c of cells) expect(Math.abs(c.feet - FLOOR)).toBeLessThanOrEqual(1);
    for (const c of cells.slice(0, 7)) {
      expect(Math.abs(c.height - cells[0]!.height)).toBeLessThanOrEqual(1);
      expect(Math.abs((c.left + c.right) / 2 - CELL_W / 2)).toBeLessThanOrEqual(2);
    }
    // The fallen one is as long as it was high, not blown up to the size of the others.
    expect(cells[7]!.height).toBeLessThan(cells[0]!.height / 3);
  });

  it("a sword that crosses into the next cell stays whole, and the neighbour doesn't get a piece of it", () => {
    const cut = sprite(eight([[110, 320, 105, 8, STEEL]]));
    expect(cell(cut.sprite, 4).colors.has(STEEL.join())).toBe(true);
    expect(cell(cut.sprite, 4).width).toBeGreaterThan(cell(cut.sprite, 1).width * 2);
    expect(cell(cut.sprite, 5).colors.has(STEEL.join())).toBe(false);
  });

  it('a ground painted under a row joins its figures: each still gets its own cell', () => {
    const cut = sprite(eight([[20, 165, 760, 4, STEEL], [20, 367, 760, 4, STEEL]]));
    expect(cut).toMatchObject({ kind: 'eight', missing: [] });
    for (let n = 0; n < 7; n++) expect(cell(cut.sprite, n).height).toBeGreaterThan(100);
  });

  it('one figure with wings all over the picture is not taken for eight poses', () => {
    const cut = sprite(picture(400, 400, GREEN, [...person(200, 380), [10, 60, 380, 270, COAT]]));
    expect(cut.kind).toBe('one');
  });

  it('a raised weapon makes everyone smaller together, not itself cut off', () => {
    const cut = sprite(eight([[700, 5, 8, 90, STEEL]]));
    const [standing, raised] = [cell(cut.sprite, 0), cell(cut.sprite, 3)];
    expect(raised.top).toBeGreaterThanOrEqual(0);
    expect(raised.height / standing.height).toBeCloseTo(1.8, 1);
  });

  it('turned round, a figure that looked left looks right, and the poses keep their places', () => {
    const cut = sprite(eight([[110, 320, 60, 8, STEEL]]), { flip: true });
    const c = cell(cut.sprite, 4);
    expect(CELL_W / 2 - c.left).toBeGreaterThan(c.right - CELL_W / 2);
    expect(cell(cut.sprite, 7).height).toBeLessThan(cell(cut.sprite, 0).height / 3);
  });

  it('says which poses are missing, and refuses a picture with no plain background', () => {
    expect(sprite(picture(800, 400, GREEN, [...person(90, 170), ...person(310, 180)]), { kind: 'eight' }).missing).toEqual([2, 3, 4, 5, 6, 7]);
    const photo = picture(200, 200, [0, 0, 0], []);
    for (let i = 0; i < photo.data.length; i += 4) photo.data.set([(i * 7) % 255, (i * 13) % 255, (i * 3) % 251, 255], i);
    expect(cutSprite(photo)).toBe('no background');
  });

  /** Eight poses and the magic under them, in cells of 200 × 200. */
  const twelve = (magic: Box[], extra: Box[] = []) => picture(800, 600, GREEN, [...[90, 310, 505, 700, 100, 290, 520].flatMap((x, n) => person(x, n < 4 ? 170 + n * 4 : 385 - n * 2)), ...lying(690, 385), ...magic, ...extra], 3);
  const FIRE: Rgb = [255, 120, 20];
  const MAGIC: Box[] = [[80, 480, 40, 40, FIRE], [260, 490, 80, 20, FIRE], [420, 420, 160, 160, FIRE], [670, 410, 60, 180, FIRE]];

  it('poses and spells: three rows are found without being told, and the magic stands in the middle of its cell', () => {
    const cut = sprite(twelve(MAGIC));
    expect(cut).toMatchObject({ kind: 'twelve', missing: [] });
    expect(gridOf(cut.sprite)).toEqual({ across: 4, down: 3 });
    for (let n = 0; n < 7; n++) expect(Math.abs(cell(cut.sprite, n).feet - FLOOR)).toBeLessThanOrEqual(1);
    for (let n = 8; n < 12; n++) {
      const c = cell(cut.sprite, n);
      expect(Math.abs((c.left + c.right) / 2 - CELL_W / 2)).toBeLessThanOrEqual(2);
      expect(Math.abs((c.top + c.feet) / 2 - CELL_H / 2)).toBeLessThanOrEqual(2);
      expect([...c.colors]).toEqual([FIRE.join()]);
    }
  });

  it('a hero without magic leaves the last row empty: still three rows, and nothing of the poses is missing', () => {
    expect(sprite(twelve([]))).toMatchObject({ kind: 'twelve', missing: [8, 9, 10, 11] });
  });

  it('a burst that fills its place loses no pose, and a thin bolt is not taken for a speck', () => {
    const cut = sprite(twelve([[402, 402, 196, 196, FIRE], [280, 497, 40, 12, FIRE]]));
    expect(cut.missing).toEqual([8, 11]);
    expect(cell(cut.sprite, 0).height).toBe(cell(sprite(twelve([])).sprite, 0).height);
  });

  it('magic the green shines through gets its own color back', () => {
    const cut = sprite(twelve([[420, 420, 160, 160, [191, 255, 191]]])); // white, three quarters
    const [r, g, b] = [...cell(cut.sprite, 10).colors].map((c) => c.split(',').map(Number)).sort((p, q) => q[0]! - p[0]!)[0]!;
    expect(Math.min(r!, b!)).toBeGreaterThan(235);
    expect(Math.abs(g! - r!)).toBeLessThan(15);
  });

  it('solid purple magic on magenta keeps its color', () => {
    const purple: Rgb = [106, 31, 168];
    const p = twelve([[420, 420, 160, 160, purple]]);
    for (let i = 0; i < p.data.length; i += 4) if (p.data[i + 1]! > 200 && p.data[i]! < 40) p.data.set([255, 0, 255], i);
    expect([...cell(sprite(p).sprite, 10).colors]).toContain(purple.join());
  });

  it('rows that are not where they should be: nobody is cut in half, and who lies low is no part of the light', () => {
    const people = (feet: number[], x = [90, 310, 505, 700]) => [...x.flatMap((at) => person(at, feet[0]!)), ...x.slice(0, 3).flatMap((at) => person(at, feet[1]!)), ...lying(690, feet[1]!)];
    const low = sprite(picture(800, 600, GREEN, [...people([190, 425]), [670, 450, 60, 130, FIRE]], 3));
    expect(low).toMatchObject({ kind: 'twelve', missing: [8, 9, 10] });
    expect([...cell(low.sprite, 11).colors]).toEqual([FIRE.join()]);
    // A block of three rows in the middle of a tall picture.
    const tall = sprite(picture(800, 1200, GREEN, [...people([490, 690]), [420, 720, 160, 160, FIRE]], 3));
    expect(tall).toMatchObject({ kind: 'twelve', missing: [8, 9, 11] });
    for (let n = 0; n < 7; n++) expect(cell(tall.sprite, n).height).toBe(cell(tall.sprite, 0).height);
    expect(cell(tall.sprite, 0).height).toBeGreaterThan(160);
  });

  it("a template's guides, a darker green on the green, go with the background; with nothing else, nobody is on it", () => {
    const guide: Rgb = [0, 170, 0];
    const guides: Box[] = [[0, 199, 800, 2, guide], [199, 0, 2, 600, guide], [60, 60, 60, 100, guide], [450, 450, 90, 90, guide]];
    expect(cutSprite(picture(800, 600, GREEN, guides, 3))).toBe('empty');
    expect(sprite(twelve(MAGIC, []))).toEqual(sprite(picture(800, 600, GREEN, [...guides, ...[90, 310, 505, 700, 100, 290, 520].flatMap((x, n) => person(x, n < 4 ? 170 + n * 4 : 385 - n * 2)), ...lying(690, 385), ...MAGIC], 3)));
  });

  it('two pixels that a JPEG left of the background are nobody', () => {
    const speck: Rgb = [28, 154, 0];
    expect(cutSprite(picture(1536, 1152, [0, 255, 0], [[25, 795, 1, 2, speck]], 0))).toBe('empty');
  });

  it('a small figure in a large picture keeps its sparks', () => {
    const spark: Rgb = [250, 220, 60];
    const cut = sprite(picture(1200, 1200, GREEN, [...person(600, 700), [650, 610, 8, 8, spark]]), { kind: 'one' });
    expect([...cell(cut.sprite, 0).colors]).toContain(spark.join());
  });

  it('a picture already cut out is taken as it is, and a dark green cloak is not taken for background', () => {
    const cloak: Rgb = [50, 105, 55];
    const cut = sprite(picture(300, 300, null, [...person(150, 250), [130, 160, 40, 50, cloak]]));
    expect([...cell(cut.sprite, 0).colors]).toEqual(expect.arrayContaining([cloak.join(), COAT.join()]));
    const onGreen = sprite(picture(300, 300, GREEN, [...person(150, 250), [130, 160, 40, 50, cloak]]));
    expect(cell(onGreen.sprite, 0).solid(CELL_W / 2, FLOOR - 110)).toBe(true);
  });
});

/** Eight sides, each one box: how wide it is and how high. */
const round = (sizes: [w: number, h: number][], extra: Box[] = []) =>
  picture(800, 400, GREEN, [...sizes.flatMap(([w, h], n): Box[] => (w ? [[100 + (n % 4) * 200 - w / 2, 180 + Math.floor(n / 4) * 200 - h, w, h, COAT]] : [])), ...extra], 3);
const cells = (p: Pixels, from = 0) => Array.from({ length: 8 }, (_, n) => cell(p, from + n));

describe('a sheet of eight sides', () => {
  it('a long animal is thin from the front and from behind, and still there', () => {
    const cut = sprite(round([[12, 60], [100, 60], [170, 60], [100, 60], [12, 60], [100, 60], [170, 60], [100, 60]]), { kind: 'sides' });
    expect(cut).toMatchObject({ kind: 'sides', missing: [] });
    const all = cells(cut.sprite);
    for (const c of all) expect([Math.abs(c.feet - FLOOR) <= 1, Math.abs(c.height - all[0]!.height) <= 1]).toEqual([true, true]);
    expect(all[2]!.width).toBeGreaterThan(all[0]!.width * 10);
  });

  it('nobody jumps or grows as the camera goes round: the last side stands on its feet, one drawn larger is as high as the others', () => {
    const cut = sprite(round([...Array.from({ length: 4 }, (): [number, number] => [40, 100]), [48, 120], ...Array.from({ length: 3 }, (): [number, number] => [40, 100])], [[720, 300, 60, 6, STEEL]]), { kind: 'sides' });
    const all = cells(cut.sprite);
    expect(all[7]!.colors.has(STEEL.join())).toBe(true);
    expect(CELL_W / 2 - all[7]!.left).toBe(CELL_W / 2 - all[0]!.left);
    for (const c of all) expect(Math.abs(c.height - all[0]!.height)).toBeLessThanOrEqual(1);
  });

  it('a spider seen from a corner stays in the middle, though one leg reaches lower than the others', () => {
    // The leg nearest to whoever looks, on the left of one side and on the right of another.
    const cut = sprite(round(Array.from({ length: 8 }, () => [60, 100]), [[270, 100, 10, 95, STEEL], [720, 300, 10, 95, STEEL]]), { kind: 'sides' });
    for (const c of cells(cut.sprite)) expect(Math.abs((c.left + c.right) / 2 - CELL_W / 2)).toBeLessThanOrEqual(2);
  });

  it('says which sides are missing', () => {
    expect(sprite(round([[40, 100], [40, 100], [40, 100], [40, 100], [0, 0], [40, 100], [40, 100], [40, 100]]), { kind: 'sides' }).missing).toEqual([4]);
  });

  /** A cut sheet with one color all over, to tell the parts apart. */
  const painted = (kind: CutSprite['kind'], [r, g, b]: Rgb): CutSprite => {
    const { sprite: p } = kind === 'sides' ? sprite(round(Array.from({ length: 8 }, () => [40, 100])), { kind }) : kind === 'one' ? sprite(picture(300, 300, GREEN, person(150, 250))) : sprite(eight());
    for (let i = 0; i < p.data.length; i += 4) if (p.data[i + 3]) p.data.set([r, g, b], i);
    return { kind, sprite: p, missing: [] };
  };
  const has = (p: Pixels, n: number) => [...cell(p, n).colors].join(' ');

  it('is kept with the poses: a new sheet of one kind leaves the other, and the sides alone can go', () => {
    const [red, blue, gold]: Rgb[] = [[200, 0, 0], [0, 0, 200], [200, 160, 0]];
    const poses = joinSprite(null, painted('eight', red!));
    const both = joinSprite(poses, painted('sides', blue!));
    expect([has(both, 0), has(both, 7), has(both, 8)]).toEqual([red!.join(), red!.join(), '']);
    expect(cells(both, 12).map((c) => [...c.colors].join())).toEqual(Array(8).fill(blue!.join()));
    const again = joinSprite(both, painted('eight', gold!));
    expect([has(again, 0), has(again, 12), has(again, 19)]).toEqual([gold!.join(), blue!.join(), blue!.join()]);
    expect(has(joinSprite(again, painted('sides', red!)), 19)).toBe(red!.join());
    expect([poses, both, withoutSides(again)!].map(hasSides)).toEqual([false, true, false]);
    expect(has(withoutSides(again)!, 0)).toBe(gold!.join());
    // One picture is the first pose, and takes the place of all of them.
    const one = joinSprite(both, painted('one', gold!));
    expect([has(one, 0), has(one, 1), has(one, 12)]).toEqual([gold!.join(), '', blue!.join()]);
    expect(joinSprite(joinSprite(null, painted('one', red!)), painted('sides', blue!)).height).toBe(both.height);
    // Only the sides: without them there is nothing left.
    expect(withoutSides(joinSprite(null, painted('sides', blue!)))).toBeNull();
  });
});

/** The same again for another pose, each of the eight as wide and high as `sizes` says. */
describe('a sheet of eight sides in a pose', () => {
  const same = (w: number, h: number) => Array.from({ length: 8 }, (): [number, number] => [w, h]);

  it('a raised sword makes nobody small, and a blow that bends them makes nobody large', () => {
    // A body of 100 with a sword over it: 150 high, as the figure of the template is.
    const raised = sprite(round(same(40, 100), Array.from({ length: 8 }, (_, n): Box => [100 + (n % 4) * 200, 30 + Math.floor(n / 4) * 200, 6, 52, STEEL])), { kind: 'sides', pose: 3, shares: Array(8).fill(1.5) });
    expect(raised).toMatchObject({ kind: 'sides', pose: 3, missing: [] });
    for (const c of cells(raised.sprite)) expect([Math.round(c.height / 5), c.feet]).toEqual([Math.round((POSE_STANDING * 1.5) / 5), FLOOR]);
    const bent = sprite(round(same(60, 75)), { kind: 'sides', pose: 4, shares: Array(8).fill(0.75) });
    for (const c of cells(bent.sprite)) expect(Math.abs(c.height - POSE_STANDING * 0.75)).toBeLessThanOrEqual(2);
  });

  it('a snake, four times as long as it is high, is as large in its poses as it stands', () => {
    const [stands, strikes] = [sprite(round(same(180, 44)), { kind: 'sides' }), (stands?: number) => sprite(round(same(180, 44)), { kind: 'sides', pose: 4, ...(stands && { stands }) })];
    const high = standsIn(joinSprite(null, stands))!;
    expect(high).toBeLessThan(120);
    expect(high).toBe(cell(stands.sprite, 2).height);
    // The scene shows the poses 1.4 times as large.
    expect(Math.abs((cell(strikes(high).sprite, 2).height * STANDING) / POSE_STANDING - high)).toBeLessThanOrEqual(3);
    expect(standsIn(sprite(eight()).sprite)).toBeUndefined();
  });

  it('by eye: larger and smaller', () => {
    const highs = [0.8, 1, 1.2].map((size) => cell(sprite(round(same(40, 100)), { kind: 'sides', pose: 1, size }).sprite, 0).height);
    highs.forEach((h, i) => expect(Math.abs(h - POSE_STANDING * [0.8, 1, 1.2][i]!)).toBeLessThanOrEqual(2));
  });

  it('who lies is as long from the side as they are high, and a heap from the head: none is blown up', () => {
    const cut = sprite(round([[50, 30], [90, 30], [100, 24], [90, 30], [50, 30], [90, 30], [100, 24], [90, 30]]), { kind: 'sides', pose: FALLEN });
    const all = cells(cut.sprite);
    expect(Math.abs(all[2]!.width - POSE_STANDING)).toBeLessThanOrEqual(2);
    expect(Math.abs(all[0]!.width - POSE_STANDING / 2)).toBeLessThanOrEqual(2);
    for (const c of all) expect(Math.abs((c.left + c.right) / 2 - CELL_W / 2)).toBeLessThanOrEqual(2);
  });

  /** One color for the whole sheet. */
  const sheet = (pose: number | null, color: Rgb): CutSprite => {
    const cut = pose === null ? sprite(eight()) : sprite(round(same(40, 100)), { kind: 'sides', pose });
    for (let i = 0; i < cut.sprite.data.length; i += 4) if (cut.sprite.data[i + 3]) cut.sprite.data.set(color, i);
    return cut;
  };
  const has = (p: Pixels, n: number) => [...cell(p, n).colors].join(' ');

  it('each sheet is kept with all others, a new one takes only its own place, and each can go alone', () => {
    const [red, blue, gold, grey]: Rgb[] = [[200, 0, 0], [0, 0, 200], [200, 160, 0], [90, 90, 90]];
    let all: Pixels | null = null;
    for (const s of [sheet(null, red!), sheet(0, blue!), sheet(4, gold!), sheet(1, grey!)]) all = joinSprite(all, s);
    const seen = (p: Pixels) => [0, sidesAt(0), sidesAt(1), sidesAt(4) + 7].map((n) => has(p, n));
    expect(seen(all!)).toEqual([red, blue, grey, gold].map(String));
    expect(posesWithSides(all!)).toEqual([0, 1, 4]);
    // New poses, new standing sides, a new blow: the others stay.
    for (const [s, at] of [[sheet(null, grey!), 0], [sheet(0, gold!), 1], [sheet(4, red!), 3]] as const) {
      const [before, after] = [seen(all!), seen((all = joinSprite(all, s)))];
      expect(after.filter((_, i) => i !== at)).toEqual(before.filter((_, i) => i !== at));
      expect(after[at]).not.toBe(before[at]);
    }
    // It ends after the last one there is, or a picture would keep its size for nothing.
    expect(posesWithSides(withoutSides(all!, 1)!)).toEqual([0, 4]);
    expect(gridOf(withoutSides(all!, 4)!).down).toBe((sidesAt(1) + 8) / 4);
    expect(hasSides(withoutSides(all!)!)).toBe(false);
    expect(has(withoutSides(all!)!, 0)).toBe(String(grey));
  });
});
