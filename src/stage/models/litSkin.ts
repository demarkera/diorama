/** The skin of a model of `Parts` that has a light in it: its faces shine, the dark lines round them stay dark. Set `emissiveIntensity`. */
import * as THREE from 'three';
import { paintedSkin, type Parts } from './parts.js';

export function litSkin(parts: Parts, color: THREE.ColorRepresentation, strong = 0) {
  const geometry = parts.geometry();
  const [spots, colors] = [geometry.getAttribute('uv'), geometry.getAttribute('color')];
  // A line has one spot of the grain and no other: it goes to a band of its own, and that band is black in the map of the light.
  for (let i = 0; i < spots.count; i++) if (spots.getX(i) === 0 && Math.abs(spots.getY(i) - 0.125) < 1e-6 && colors.getX(i) + colors.getY(i) + colors.getZ(i) < 0.6) spots.setY(i, 0.375);
  const map = new THREE.DataTexture(new Uint8Array([255, 0, 255, 255].flatMap((v) => [v, v, v, 255])), 1, 4);
  map.wrapS = THREE.RepeatWrapping;
  map.needsUpdate = true;
  const skin = paintedSkin({ emissive: color, emissiveMap: map, emissiveIntensity: strong });
  return { geometry, material: skin.material, dispose() { geometry.dispose(); map.dispose(); skin.dispose(); } };
}
