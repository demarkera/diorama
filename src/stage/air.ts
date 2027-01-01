/**
 * The air of a place, over its hour: a tint on the light of day and on the fog, what floats in it, a filter over the picture
 * and a floor that shakes. All of it is data; `airOn` sets the light and the fog, and the rest is for the app to use.
 */
import * as THREE from 'three';
import type { Motes } from './motes.js';

export interface Air {
  tint: string;
  /** 0 to 1: how far the light goes toward `tint`, and the sky toward `fog`. */
  strength: number;
  fog: string;
  /** For `motes()`. */
  motes?: Motes;
  /** A CSS filter for `Stage.canvas`, for what light can't do: figures are photos and take none. */
  look?: string;
  /** The floor shakes, slowly: `shakeOf`. */
  shake?: boolean;
  /** For `stillVeil`: how strong the pale veil is that lies over all but who is awake, 0 to 1. Where it lies nothing burns. */
  veil?: number;
  /** Its color as the screen shows it, red, green and blue from 0 to 1; without it, the white of a quiet day. */
  veilColor?: readonly [number, number, number];
}

const READY = {
  forge: { tint: '#ff9c48', strength: 0.35, fog: '#3a1c0c' },
  coldMine: { tint: '#7890b0', strength: 0.45, fog: '#141c28' },
  amberCave: { tint: '#ffb347', strength: 0.35, fog: '#2a1c08' },
  redGlow: { tint: '#b03028', strength: 0.45, fog: '#2a0606' },
  redHaze: { tint: '#d8603a', strength: 0.4, fog: '#4a2018', motes: 'embers' },
  greenWood: { tint: '#8aa878', strength: 0.3, fog: '#3c4a3a' },
  warmGlade: { tint: '#ff9a50', strength: 0.3, fog: '#4a3424' },
  roseDusk: { tint: '#e8a878', strength: 0.15, fog: '#6a4e50' },
  greyRain: { tint: '#9aa0a8', strength: 0.4, fog: '#6a7078' },
  greyAsh: { tint: '#9aa4a8', strength: 0.5, fog: '#7a8286', look: 'saturate(0.65)', motes: 'ash' },
  whiteGlare: { tint: '#ffffff', strength: 0.7, fog: '#e6eaef', look: 'brightness(1.22) saturate(0.3) contrast(0.92)', shake: true },
  cleanWhite: { tint: '#f4f8ff', strength: 0.3, fog: '#c8d0d8' },
  snowfall: { tint: '#ffffff', strength: 0, fog: '#ffffff', motes: 'snow' },
  // Of a city, its towers and its cellars. `look` is `saturate` and then `brightness`, or nothing: only the same list goes softly from one
  // to the other as a CSS transition. Where it is dark there is hardly a light to tint, so there the look does the work.
  warmDusk: { tint: '#d8a888', strength: 0.35, fog: '#6a5664' },
  greySmoke: { tint: '#9aa0a8', strength: 0.55, fog: '#747a82', look: 'saturate(0.65) brightness(1)' },
  whiteLamps: { tint: '#dfe8f0', strength: 0.65, fog: '#98a1aa', look: 'saturate(0.5) brightness(1.08)' },
  blueNight: { tint: '#5a72a8', strength: 0.5, fog: '#141c34' },
  warmRoom: { tint: '#ffb070', strength: 0.35, fog: '#2a1c14' },
  ashNight: { tint: '#8a90a8', strength: 0.6, fog: '#2a2a33', look: 'saturate(0.55) brightness(1)', motes: 'ash' },
  goldenDay: { tint: '#ffe2a0', strength: 0.45, fog: '#d8c898' },
  violetNight: { tint: '#7080c0', strength: 0.5, fog: '#1a1d30' },
  yellowLight: { tint: '#ffcc66', strength: 0.55, fog: '#6e521c', look: 'saturate(1.12) brightness(1.06)' },
  windyNight: { tint: '#6a88c0', strength: 0.6, fog: '#141c30' },
  coldCrypt: { tint: '#7890b0', strength: 0.7, fog: '#12161c', look: 'saturate(0.5) brightness(1.12)' },
  blackCellar: { tint: '#4a4058', strength: 0.7, fog: '#0c0a12', look: 'saturate(0.2) brightness(0.95)' },
  battleDusk: { tint: '#e08860', strength: 0.45, fog: '#5c3c40', motes: 'embers' },
  paleStair: { tint: '#9ab8c8', strength: 0.7, fog: '#0a1016', look: 'saturate(0.4) brightness(1.2)' },
  paleHall: { tint: '#f0f4f8', strength: 0.75, fog: '#c8d0d8', look: 'saturate(0.65) brightness(1.1)' },
  dimHall: { tint: '#5a5068', strength: 0.75, fog: '#14121a', look: 'saturate(0.45) brightness(0.85)' },
  /** For `white-threads` of the models, whose ground has this color. */
  endlessWhite: { tint: '#e9ecee', strength: 1, fog: '#e9ecee' },
  // A land that sleeps, by day and by night, and places round it.
  quiet: { tint: '#a9cdf0', strength: 0.9, fog: '#e2e7ea', look: 'saturate(0.6) brightness(1)', veil: 0.45 },
  quietNight: { tint: '#6f8fd0', strength: 0.9, fog: '#0f1830', look: 'saturate(0.75) brightness(1.15)', veil: 0.3, veilColor: [0.2, 0.28, 0.5] },
  wardLight: { tint: '#ffdc94', strength: 0.55, fog: '#efe3c4' },
  goldWood: { tint: '#ffcf78', strength: 0.6, fog: '#a08c4c', look: 'saturate(1.04) brightness(1.06)' },
  lampCellar: { tint: '#d8c8a0', strength: 0.35, fog: '#120e0a' },
  /** One lamp burns in the deep; and all are out, but never so dark that a face is lost. */
  deepWater: { tint: '#a4f0d4', strength: 0.75, fog: '#143a34', look: 'saturate(0.95) brightness(1.12)' },
  deepDark: { tint: '#b4c4e8', strength: 0.9, fog: '#10151e', look: 'saturate(0.3) brightness(1.1)' },
  blackShore: { tint: '#8aa0a8', strength: 0.6, fog: '#0c1216', look: 'saturate(0.5) brightness(1.1)' },
  glassDay: { tint: '#dff0ff', strength: 0.45, fog: '#cfe0ec' },
  glassHall: { tint: '#c8dcf0', strength: 0.65, fog: '#3a4a5a' },
} satisfies Record<string, Air>;
export type AirId = keyof typeof READY;
export const AIRS: Readonly<Record<AirId, Air>> = READY;

/** The sky of an hour in this air. */
export const skyIn = (air: Air | null, sky: THREE.ColorRepresentation) => {
  const now = new THREE.Color(sky);
  return air ? now.lerp(new THREE.Color(air.fog), air.strength) : now;
};

/** So long an air takes to become another, in seconds. */
export const AIR_TAKES = 2.4;

export interface AirSetter {
  /** This air, or none, at once. */
  (air: Air | null): void;
  /** It becomes this one in `AIR_TAKES` seconds; `frame` goes on with it. */
  softly(air: Air | null): void;
  /** With each picture. Where somebody wants less motion (`moving` is false) it is there at once. */
  frame(second: number, moving?: boolean): void;
}

/** For `Stage.world`. What comes back sets an air, or none, any number of times; call it again after `Stage.hour`, which sets the sky. Lamps and fires keep their color. */
export function airOn(world: THREE.Scene): AirSetter {
  const [back, fog] = [world.background as THREE.Color, world.fog as THREE.Fog];
  const lights = world.children.flatMap((l) => (l instanceof THREE.AmbientLight || l instanceof THREE.HemisphereLight || l instanceof THREE.DirectionalLight ? [l.color, ...(l instanceof THREE.HemisphereLight ? [l.groundColor] : [])] : [])).map((now) => ({ now, was: now.clone() }));
  /** The sky of the hour, and the last one that was put there. */
  const [sky, put] = [back.clone(), back.clone()];
  const all = [...lights.map((l) => l.now), back, fog.color];
  let way: { from: THREE.Color[]; to: THREE.Color[]; since: number | null } | null = null;
  const set = (air: Air | null) => {
    way = null;
    // Another one than was put there: the hour has changed.
    if (!back.equals(put)) sky.copy(back);
    for (const { now, was } of lights) {
      now.copy(was);
      if (air) now.lerp(new THREE.Color(air.tint), air.strength);
    }
    put.copy(skyIn(air, sky));
    back.copy(put);
    fog.color.copy(put);
  };
  return Object.assign(set, {
    softly(air: Air | null) {
      const from = all.map((c) => c.clone());
      set(air);
      way = { from, to: all.map((c) => c.clone()), since: null };
      all.forEach((c, i) => c.copy(from[i]!));
      put.copy(back);
    },
    frame(second: number, moving = true) {
      if (!way) return;
      way.since ??= second;
      const t = moving ? Math.min(1, (second - way.since) / AIR_TAKES) : 1;
      const { from, to } = way;
      if (t === 1) way = null;
      all.forEach((c, i) => (t === 1 ? c.copy(to[i]!) : c.lerpColors(from[i]!, to[i]!, t * t * (3 - 2 * t))));
      put.copy(back);
    },
  });
}

/** How far the picture is off its place now, in squares: add it to `z` and `high` of the camera. Nothing where nothing shakes, or where somebody wants less motion. */
export const shakeOf = (air: Air | null, second: number, moving = true): number => (air?.shake && moving ? Math.sin(second * 7.3) * 0.022 + Math.sin(second * 2.9) * 0.018 : 0);
