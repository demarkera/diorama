import { expect, it } from 'vitest';
import { muscleOf } from '../src/core/physique.js';
import { buildAnyone, STANCES, STEPS, type Act, type Somebody, type Stance } from '../src/stage/figures/index.js';
import { Kit } from '../src/stage/figures/kit.js';
import { stanceOfAct } from '../src/stage/figures/motions.js';
import { shapeOf } from '../src/stage/looks.js';
import { ACCENT, EVERY_HERO, FREE, over } from './edges.js';

const build = (who: Somebody, does: Stance | Act) => {
  const kit = new Kit();
  if (typeof does !== 'string') kit.act = does;
  buildAnyone(kit, who, typeof does === 'string' ? does : stanceOfAct(does));
  return kit;
};
const nameOf = (does: Stance | Act) => (typeof does === 'string' ? does : `${does.does} ${does.step}`);
const MOMENTS = (['blow', 'throw', 'spell', 'fist'] as const).flatMap((does) => STEPS.map((step): Act => ({ does, step })));

// The elbow of a real arm goes neither behind the back nor through the chest, a forearm turns by half a turn at most, and a hand gets to its weapon.
it.each(['heroes 1', 'heroes 2'])('every arm does only what an arm can do, in every pose and attack: %s', (half) => {
  const wrong: string[] = [];
  for (const [name, who] of EVERY_HERO.filter((_, i) => i % 2 === Number(half.at(-1)) - 1)) for (const does of [...STANCES, ...MOMENTS]) {
    const { arms } = build(who, does);
    if (arms.length !== 2) wrong.push(`${name} ${nameOf(does)}: ${arms.length} arms`);
    for (const a of arms) {
      const why = [
        a.back > 45 && 'elbow back', a.across > 56 && 'elbow across', a.back > 12 && a.across > 8 && 'behind the back', a.high > 35 && 'elbow up', a.bend > 152 && 'folded',
        a.wrist < 27 && 'wrist', a.wrist > 138 && 'wrist', a.turn > 115 && 'forearm turned', a.miss > 5 && `hand ${a.miss.toFixed(0)} from its place`,
      ].filter(Boolean);
      if (why.length) wrong.push(`${name} (${who.weapon}) ${nameOf(does)} ${a.side > 0 ? 'right' : 'left'}: ${why.join(', ')} ${JSON.stringify(a, (_, v) => (typeof v === 'number' ? Math.round(v) : v))}`);
    }
  }
  expect(wrong).toEqual([]);
}, 60_000);

it('no moment of an attack is cut by the edge of its photo', () => {
  const cut = EVERY_HERO.flatMap(([name, who]) => MOMENTS.flatMap((act) => {
    const by = over(build(who, act), false);
    return by > FREE ? [`${name} (${who.weapon}) ${nameOf(act)}: ${by.toFixed(1)}`] : [];
  }));
  expect(cut).toEqual([]);
}, 120_000);

const PLAIN: Somebody = { look: { ...EVERY_HERO[0]![1].look, build: 'average', head: 'person' }, accent: ACCENT, weapon: 'sword', shield: false };
const wideOf = (look: Partial<Somebody['look']>) => {
  const at = build({ ...PLAIN, weapon: 'none', look: { ...PLAIN.look, ...look } }, 'idle').shapes().figure.getAttribute('position').array;
  // Across the chest and the arms: from the hips to the neck.
  let wide = 0;
  for (let i = 0; i < at.length; i += 3) if (at[i + 1]! > 45 && at[i + 1]! < 62) wide = Math.max(wide, Math.abs(at[i + 2]!));
  return wide;
};
it('each build is broader than the one before, and a dwarf broader than an elf with the same scores', () => {
  const builds = ([0, 1, 2, 3] as const).map((muscle) => wideOf({ muscle }));
  for (let i = 1; i < 4; i++) expect(builds[i]! - builds[i - 1]!).toBeGreaterThan(1.5);
  // Theirs are large people, also with the strength of anybody else.
  const tall = (look: Partial<Somebody['look']>) => shapeOf({ ...PLAIN.look, ...look }).tall;
  expect(tall({ build: 'huge', muscle: 1 })).toBeGreaterThan(tall({ build: 'average', muscle: 1 }) * 1.15);
  const scores = { str: 16, con: 12 };
  expect(wideOf({ build: 'stout', muscle: muscleOf({ race: 'Dwarf', ...scores }) })).toBeGreaterThan(wideOf({ build: 'slim', head: 'elf', muscle: muscleOf({ race: 'High Elf', ...scores }) }) + 3);
});

it('the build comes from Body, or from STR and CON, and from the species', () => {
  expect([-1, 0, 1, 2, 3, 4, 6].map((body) => muscleOf({ body }))).toEqual([0, 0, 1, 2, 2, 3, 3]);
  expect([[8, 14], [10, 9], [10, 10], [15, 10], [15, 16], [18, 8]].map(([str, con]) => muscleOf({ str: str!, con: con! }))).toEqual([0, 0, 1, 2, 3, 3]);
  expect(['Hill Dwarf', 'Wood Elf', 'Half-Elf', 'Human'].map((race) => muscleOf({ race, str: 18, con: 14 }))).toEqual([3, 1, 3, 3]);
  expect(['Hill Dwarf', 'Wood Elf'].map((race) => muscleOf({ race, str: 8, con: 8 }))).toEqual([2, 0]);
});

it('an attack moves, and shows the weapon that is used until it is thrown', () => {
  const print = (who: Somebody, act: Act) => String(build(who, act).shapes().figure.getAttribute('position').array.slice(0, 60000));
  for (const weapon of ['sword', 'greataxe', 'dagger', 'spear', 'bow', 'crossbow', 'handCrossbow', 'javelin', 'blowgun'] as const) {
    const who = { ...PLAIN, weapon };
    const own = STEPS.map((step) => print(who, { does: 'blow', step }));
    // Aiming, a gun stays where it is.
    expect(new Set(own).size, weapon).toBeGreaterThanOrEqual(4);
  }
  const points = (weapon: Somebody['weapon'], step: Act['step']) => build({ ...PLAIN, weapon }, { does: 'throw', step }).shapes().figure.getAttribute('position').count;
  expect(points('dagger', 2)).toBeGreaterThan(points('none', 2));
  expect(points('dagger', 4)).toBe(points('none', 4));
});
