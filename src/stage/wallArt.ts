/** Flat pictures drawn by code that hang on a wall or stand in the world, for `Stage.world`: planks over a door, a plate of brass, a painting, a shadow. One faces +z, with its foot at its place. */
import * as THREE from 'three';

export interface Surface { object: THREE.Mesh; dispose(): void }

/** `wide` by `high` squares, painted on a canvas; its foot is at the object's place and it faces +z. */
export function surface(wide: number, high: number, w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void, lit = true): Surface {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  paint(c.getContext('2d')!);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  const geometry = new THREE.PlaneGeometry(wide, high).translate(0, high / 2, 0);
  const settings = { map, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide };
  const material = lit ? new THREE.MeshLambertMaterial(settings) : new THREE.MeshBasicMaterial(settings);
  const object = new THREE.Mesh(geometry, material);
  return { object, dispose() { geometry.dispose(); material.dispose(); map.dispose(); } };
}

export function plank(ctx: CanvasRenderingContext2D, x: number, y: number, long: number, wide: number, turn: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.fillStyle = '#1c130c';
  ctx.fillRect(0, 0, long, wide);
  ctx.fillStyle = '#9a6b3f';
  ctx.fillRect(1, 1, long - 2, wide - 2);
  ctx.fillStyle = '#7c522f';
  for (let i = 4; i < long - 8; i += 11) ctx.fillRect(i, 3 + (i % 3) * 2, 8, 1);
  ctx.restore();
}

/** Planks nailed across a door: two across and one aslant, with the heads of the nails. One square wide, faces +z. */

export function nailedDoor() {
  return surface(1, 1.7, 64, 108, (ctx) => {
    plank(ctx, 2, 22, 60, 12, 0);
    plank(ctx, 2, 70, 60, 12, 0);
    plank(ctx, 0, 44, 70, 11, 0.5);
    ctx.fillStyle = '#14100e';
    for (const [x, y] of [[8, 28], [14, 28], [56, 28], [8, 76], [56, 76], [50, 76], [10, 49], [52, 74]] as const) ctx.fillRect(x - 2, y - 2, 4, 4);
  });
}

/** A licence of brass on a wall: a framed plate with lines of writing, a seal and a small white stone. */

export function brassPlate() {
  return surface(0.7, 0.55, 56, 44, (ctx) => {
    ctx.fillStyle = '#4a3410';
    ctx.fillRect(0, 0, 56, 44);
    ctx.fillStyle = '#d8ae4c';
    ctx.fillRect(3, 3, 50, 38);
    ctx.fillStyle = '#f2d582';
    ctx.fillRect(3, 3, 50, 3);
    ctx.fillStyle = '#6b4d18';
    for (const [y, w] of [[10, 36], [15, 42], [20, 40], [25, 30]] as const) ctx.fillRect((56 - w) / 2, y, w, 2);
    ctx.fillRect(9, 31, 7, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(40, 32, 5, 5);
  });
}

/** A wall painting never finished: robed healers with light at their fingers, their faces scraped off. Two squares wide. */

/** `gone`: two of the figures have left, and their places are bare. */
export function wallPainting(gone = false) {
  return surface(2.2, 1.6, 132, 96, (ctx) => {
    ctx.fillStyle = '#2b2119';
    ctx.fillRect(0, 0, 132, 96);
    ctx.fillStyle = '#b3a184';
    ctx.fillRect(3, 3, 126, 90);
    ctx.fillStyle = '#9c8a70';
    for (let i = 0; i < 70; i++) ctx.fillRect(4 + ((i * 53) % 120), 4 + ((i * 31) % 86), 3, 2);
    const robe = ['#7a3b32', '#3e5670', '#5d6a3c', '#6b4a70'];
    robe.forEach((color, i) => {
      const x = 12 + i * 30;
      if (gone && (i === 1 || i === 2)) {
        ctx.fillStyle = '#d9cfba';
        ctx.fillRect(x, 24, 20, 62);
        return;
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x + 10, 36);
      ctx.lineTo(x + 20, 86);
      ctx.lineTo(x, 86);
      ctx.fill();
      // The face is scraped away.
      ctx.fillStyle = '#e4dccb';
      ctx.fillRect(x + 5, 24, 10, 11);
      ctx.fillStyle = '#7d6c55';
      for (let k = 0; k < 4; k++) ctx.fillRect(x + 4, 25 + k * 3, 12, 1);
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(x + (i % 2 ? -3 : 19), 54, 5, 5);
    });
  });
}

/** A flat shadow on a wall: a bent shape with a small head and hands of far too many fingers. */

export function handShadow() {
  return surface(2.2, 2.2, 128, 128, (ctx) => {
    ctx.fillStyle = ctx.strokeStyle = 'rgba(6, 4, 10, 0.78)';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(64, 96, 20, 32, 0, 0, Math.PI * 2);
    ctx.ellipse(64, 56, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const side of [-1, 1]) {
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(64 + side * 12, 78);
      ctx.quadraticCurveTo(64 + side * 46, 86, 64 + side * 40, 46);
      ctx.stroke();
      ctx.lineWidth = 3;
      for (let k = 0; k < 8; k++) {
        const a = -2.8 + k * 0.36;
        ctx.beginPath();
        ctx.moveTo(64 + side * 40, 46);
        ctx.quadraticCurveTo(64 + side * 40 + Math.cos(a) * 14, 46 + Math.sin(a) * 14, 64 + side * 40 + Math.cos(a + 0.25) * (24 + (k % 3) * 4), 46 + Math.sin(a + 0.25) * (24 + (k % 3) * 4));
        ctx.stroke();
      }
    }
  }, false);
}
