import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { AIR_TAKES, airOn, AIRS, shakeOf } from '../src/stage/air.js';
import { HOURS } from '../src/stage/hours.js';
import { motes, type Motes } from '../src/stage/motes.js';

/** A world as a stage has it, with a lamp in it. */
function world() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(HOURS.day.sky);
  scene.fog = new THREE.Fog(HOURS.day.sky);
  const [sun, sky, lamp] = [new THREE.DirectionalLight('#fff0d8'), new THREE.HemisphereLight('#a9b4d4', '#5a4a40'), new THREE.PointLight('#ff9a3c')];
  scene.add(sun, sky, lamp);
  const back = () => (scene.background as THREE.Color).getHexString();
  const colors = () => [back(), scene.fog!.color.getHexString(), ...[sun.color, sky.color, sky.groundColor, lamp.color].map((c) => c.getHexString())];
  const hour = (now: keyof typeof HOURS) => { (scene.background as THREE.Color).set(HOURS[now].sky); scene.fog!.color.set(HOURS[now].sky); };
  return { scene, colors, back, hour };
}

describe('the air of a place', () => {
  it('changes the sky, the fog and the light of day, no lamp, and goes without a trace', () => {
    const { scene, colors } = world();
    const before = colors();
    const set = airOn(scene);
    set(AIRS.redHaze);
    const red = colors();
    expect(red.map((c, i) => c !== before[i])).toEqual([true, true, true, true, true, false]);
    // The same again adds nothing.
    set(AIRS.redHaze);
    expect(colors()).toEqual(red);
    set(null);
    expect(colors()).toEqual(before);
  });
  it('lies over the hour that is there now', () => {
    const { scene, back, hour } = world();
    const set = airOn(scene);
    set(AIRS.greenWood);
    const day = back();
    hour('night');
    set(AIRS.greenWood);
    expect(back()).not.toBe(day);
    set(null);
    expect(`#${back()}`).toBe(HOURS.night.sky);
  });
  it('becomes another one softly, and at once for somebody who wants less motion', () => {
    const { scene, back } = world();
    const [set, same] = [airOn(scene), airOn(world().scene)];
    const before = back();
    set(AIRS.battleDusk);
    const [dusk] = [back()];
    set(null);
    set.softly(AIRS.battleDusk);
    set.frame(10);
    expect(back()).toBe(before);
    set.frame(10 + AIR_TAKES / 2);
    expect([before, dusk]).not.toContain(back());
    set.frame(10 + AIR_TAKES);
    expect(back()).toBe(dusk);
    set.softly(null);
    set.frame(20, false);
    expect(back()).toBe(before);
    // With nothing on its way, nothing moves.
    same.frame(5);
  });
  it('that changes on its way goes on from where it is, over the sky of the hour', () => {
    const { scene, back } = world();
    const set = airOn(scene);
    set.softly(AIRS.battleDusk);
    set.frame(0);
    set.frame(1);
    const half = back();
    set.softly(null);
    set.frame(1);
    expect(back()).toBe(half);
    set.frame(1 + AIR_TAKES);
    expect(`#${back()}`).toBe(HOURS.day.sky);
  });
  it('is a filter that goes softly from one to the other where it has one', () => {
    const { greyAsh, whiteGlare, ...rest } = AIRS;
    expect(Object.entries(rest).filter(([, { look }]) => look && !/^saturate\([\d.]+\) brightness\([\d.]+\)$/.test(look))).toEqual([]);
    expect([greyAsh.look, whiteGlare.look].every(Boolean)).toBe(true);
  });
  it('has a pale veil only where all sleep, by day and by night', () => {
    expect(Object.entries(AIRS).filter(([, { veil }]) => veil).map(([id]) => id)).toEqual(['quiet', 'quietNight']);
    expect(AIRS.quietNight.veilColor).toHaveLength(3);
  });
  it('shakes a little where it should, and not for somebody who wants less motion', () => {
    const seconds = Array.from({ length: 200 }, (_, i) => i / 10);
    const most = (air: Parameters<typeof shakeOf>[0], moving?: boolean) => Math.max(...seconds.map((s) => Math.abs(shakeOf(air, s, moving))));
    expect(most(AIRS.whiteGlare)).toBeGreaterThan(0.02);
    expect(most(AIRS.whiteGlare)).toBeLessThan(0.05);
    expect([most(AIRS.whiteGlare, false), most(AIRS.forge), most(null)]).toEqual([0, 0, 0]);
  });
});

describe('what floats in the air', () => {
  const kinds: Motes[] = ['embers', 'ash', 'snow'];
  const [cols, rows] = [12, 8];
  const spots = (m: ReturnType<typeof motes>) => [...m.object.geometry.getAttribute('position').array];
  it.each(kinds)('%s move and never leave their box', (kind) => {
    const m = motes(kind, cols, rows);
    const start = spots(m);
    for (const second of [0.5, 7, 100, 3601]) {
      m.frame(second);
      const now = spots(m);
      expect(now).not.toEqual(start);
      const box = new THREE.Box3().setFromArray(now);
      expect(box.min.x).toBeGreaterThanOrEqual(-4);
      expect(box.min.y).toBeGreaterThanOrEqual(0);
      expect(box.min.z).toBeGreaterThanOrEqual(-4);
      expect(box.max.x).toBeLessThanOrEqual(cols + 4);
      expect(box.max.y).toBeLessThanOrEqual(6);
      expect(box.max.z).toBeLessThanOrEqual(rows + 4);
    }
    m.dispose();
  });
  it('embers rise, ash and snow fall', () => {
    const rise = kinds.map((kind) => {
      const m = motes(kind, cols, rows);
      const before = spots(m);
      m.frame(0.1);
      const up = spots(m).map((v, i) => v - before[i]!).filter((d, i) => i % 3 === 1 && Math.abs(d) < 1);
      return Math.sign(up.reduce((a, b) => a + b, 0));
    });
    expect(rise).toEqual([1, -1, -1]);
  });
  it.each(kinds)('%s hang still for somebody who wants less motion', (kind) => {
    const m = motes(kind, cols, rows);
    const before = spots(m);
    m.frame(5, false);
    expect(spots(m)).toEqual(before);
  });
  it('are not without end over a large map', () => {
    expect(spots(motes('snow', 200, 200)).length / 3).toBe(1500);
  });
});
