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
} satisfies Record<string, Air>;
export type AirId = keyof typeof READY;
export const AIRS: Readonly<Record<AirId, Air>> = READY;

/** The sky of an hour in this air. */
export const skyIn = (air: Air | null, sky: THREE.ColorRepresentation) => {
  const now = new THREE.Color(sky);
  return air ? now.lerp(new THREE.Color(air.fog), air.strength) : now;
};

/** For `Stage.world`. What comes back sets an air, or none, any number of times; call it again after `Stage.hour`, which sets the sky. Lamps and fires keep their color. */
export function airOn(world: THREE.Scene): (air: Air | null) => void {
  const [back, fog] = [world.background as THREE.Color, world.fog as THREE.Fog];
  const lights = world.children.flatMap((l) => (l instanceof THREE.AmbientLight || l instanceof THREE.HemisphereLight || l instanceof THREE.DirectionalLight ? [l.color, ...(l instanceof THREE.HemisphereLight ? [l.groundColor] : [])] : [])).map((now) => ({ now, was: now.clone() }));
  const [sky, put] = [back.clone(), back.clone()];
  return (air) => {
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
}

/** How far the picture is off its place now, in squares: add it to `z` and `high` of the camera. Nothing where nothing shakes, or where somebody wants less motion. */
export const shakeOf = (air: Air | null, second: number, moving = true): number => (air?.shake && moving ? Math.sin(second * 7.3) * 0.022 + Math.sin(second * 2.9) * 0.018 : 0);
