/** Small things that shine, for `Stage.world`: a point of light, a light that keeps by a shoulder, lights over water, a lamp, a far beacon, a shard in the hand. Each has its `object`, and `dispose`. */
import * as THREE from 'three';
import { tintOf } from './models/model.js';

type At = { x: number; y: number; z: number };

/** A soft point of light that lights nothing round it. */
export function glow(color: string): THREE.Sprite {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
  const ctx = c.getContext('2d')!;
  const shine = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  shine.addColorStop(0, '#ffffff');
  shine.addColorStop(0.2, `${color}cc`);
  shine.addColorStop(1, `${color}00`);
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
}
export function dropGlow(s: THREE.Sprite): void {
  s.material.map?.dispose();
  s.material.dispose();
}
/** The same "chance" each time, so that a place looks the same when one comes back. */
export const chance = (i: number, n: number) => {
  const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
  return v - Math.floor(v);
};


/** By the shoulder of somebody who stands at this place (`z`: of their feet): a small core in a soft halo half a square wide. */
export function companionLight(color = '#bfe6ff') {
  const object = new THREE.Group();
  const [core, halo] = [glow(color), glow(color)];
  halo.material.opacity = 0.35;
  core.material.opacity = 0.9;
  object.add(halo, core);
  object.visible = false;
  return {
    object,
    set(at: At | null, second: number, bright: boolean, moving = true) {
      object.visible = !!at;
      if (!at) return;
      const bob = moving ? Math.sin(second * 2.1) * 0.08 : 0;
      object.position.set(at.x + 0.38 + bob, at.z + 1.15 + bob, at.y - 0.2);
      core.scale.setScalar(bright ? 0.16 : 0.1);
      halo.scale.setScalar(bright ? 0.55 : 0.32);
    },
    dispose() { dropGlow(core); dropGlow(halo); },
  };
}

export function paleLights(cols: number, rows: number, many = 9, color = '#a8ffd8') {
  const object = new THREE.Group();
  const lights = Array.from({ length: many }, (_, i) => {
    const s = glow(color);
    object.add(s);
    return { s, x: chance(i, 21) * cols, z: chance(i, 22) * rows, phase: chance(i, 23) * 6 };
  });
  return {
    object,
    /** `eye`: who looks; a light that is near draws away from them. */
    frame(second: number, eye: { x: number; y: number }, moving = true) {
      for (const l of lights) {
        const t = moving ? second * 0.35 + l.phase : l.phase;
        const [x, z] = [l.x + Math.sin(t) * 0.8, l.z + Math.cos(t * 0.7) * 0.8];
        const near = Math.max(0, 7 - Math.hypot(x - eye.x, z - eye.y));
        const d = Math.hypot(x - eye.x, z - eye.y) || 1;
        l.s.position.set(x + ((x - eye.x) / d) * near, 0.9 + Math.sin(t * 2) * 0.15, z + ((z - eye.y) / d) * near);
        l.s.scale.setScalar(0.55);
      }
    },
    dispose: () => lights.forEach((l) => dropGlow(l.s)),
  };
}

/** The soft light of crystals: a halo at each, and a few real lights for the ground round them. `color`: what the crystal is painted with (`colorsAt(...)?.primary`), or '#rrggbb'; without it one of three blues and violets. */

export function crystalLight(at: (At & { color?: string | undefined })[], lamps = 10) {
  const object = new THREE.Group();
  const tints = ['#58b8ff', '#a477ff', '#6fe0e6'];
  const tint = (i: number) => tintOf(at[i]!.color, tints[Math.floor(chance(i, 31) * tints.length)]!);
  const halos = at.map((p, i) => {
    const s = glow(tint(i));
    s.position.set(p.x, p.z + 0.55, p.y);
    s.scale.setScalar(1.3);
    s.material.opacity = 0.34;
    object.add(s);
    return s;
  });
  // Real light is dear: spread over the clusters.
  const step = Math.max(1, at.length / lamps);
  for (let i = 0; i < at.length && object.children.length < halos.length + lamps; i += step) {
    const p = at[Math.floor(i)]!;
    const light = new THREE.PointLight(tint(Math.floor(i)), 6, 6, 1.2);
    light.position.set(p.x, p.z + 1, p.y);
    object.add(light);
  }
  return {
    object,
    frame(second: number, moving = true) {
      if (moving) halos.forEach((s, i) => { s.material.opacity = 0.34 + Math.sin(second * 0.9 + i * 1.7) * 0.08; });
    },
    dispose() {
      halos.forEach(dropGlow);
      for (const o of object.children) if (o instanceof THREE.PointLight) o.dispose();
    },
  };
}

/** A white lamp without a flame on a stone foot, steady. */

export function fontLamp() {
  const object = new THREE.Group();
  const stone = new THREE.MeshLambertMaterial({ color: '#8d8880' });
  const white = new THREE.MeshBasicMaterial({ color: '#e6eef6', fog: false });
  const foot = new THREE.CylinderGeometry(0.1, 0.22, 0.75, 6);
  const bowl = new THREE.CylinderGeometry(0.3, 0.14, 0.18, 8);
  const globe = new THREE.SphereGeometry(0.17, 10, 8);
  const at = (g: THREE.BufferGeometry, m: THREE.Material, y: number) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.y = y;
    object.add(mesh);
  };
  at(foot, stone, 0.375);
  at(bowl, stone, 0.84);
  at(globe, white, 1.07);
  const halo = glow('#dcebff');
  halo.position.y = 1.07;
  halo.scale.setScalar(0.55);
  halo.material.opacity = 0.35;
  const light = new THREE.PointLight('#e8f2ff', 1.6, 5, 1.6);
  light.position.y = 1.3;
  object.add(halo, light);
  return { object, dispose() { for (const d of [foot, bowl, globe, stone, white]) d.dispose(); dropGlow(halo); light.dispose(); } };
}

/** A tower with a light, to be seen far off on the horizon. */
export function beaconTower(tall = 5) {
  const object = new THREE.Group();
  const stone = new THREE.MeshBasicMaterial({ color: '#15121c', fog: false });
  const shaft = new THREE.CylinderGeometry(0.35, 0.6, tall, 6);
  const cap = new THREE.CylinderGeometry(0.6, 0.6, 0.3, 6);
  const post = new THREE.Mesh(shaft, stone);
  post.position.y = tall / 2;
  const top = new THREE.Mesh(cap, stone);
  top.position.y = tall + 0.15;
  const fire = glow('#eaf4ff');
  fire.position.y = tall + 0.8;
  fire.scale.setScalar(3);
  object.add(post, top, fire);
  return {
    object,
    frame(second: number, moving = true) { fire.scale.setScalar(3 + (moving ? Math.sin(second * 7) * 0.2 : 0)); },
    dispose() {
      shaft.dispose();
      cap.dispose();
      stone.dispose();
      dropGlow(fire);
    },
  };
}

/** A small stone that shines, at the hand of whoever carries it. */

export function shard(color = '#9fd8ff') {
  const object = new THREE.Group();
  const geometry = new THREE.OctahedronGeometry(0.07);
  const material = new THREE.MeshBasicMaterial({ color: '#e6f6ff', fog: false });
  const stone = new THREE.Mesh(geometry, material);
  stone.scale.y = 1.7;
  const halo = glow(color);
  halo.scale.setScalar(0.34);
  object.add(stone, halo);
  return { object, dispose() { geometry.dispose(); material.dispose(); dropGlow(halo); } };
}
