/**
 * Rows of scratches in a wall (`mount: 'wall'`), made with a fingernail over years: a stroke for each note of a tune, high or
 * low, long or short; the same line again and again, the newest the palest. For 1 to 4 squares along the wall. No states.
 */
import * as THREE from 'three';
import { chance } from '../glow.js';
import type { Builder } from './model.js';
import { surface } from '../wallArt.js';

/** The line: how high each note is, and how long. */
const TUNE = [[2, 1], [4, 1], [5, 2], [4, 1], [2, 1], [1, 3], [2, 1], [4, 1], [2, 1], [0, 3]] as const;
const DOTS = 72;

export const scratches: Builder = (p) => {
  const [wide, high] = [p.w * 0.94, 1.1];
  const made = surface(wide, high, Math.round(wide * DOTS), Math.round(high * DOTS), (pen) => {
    const LINES = 4;
    // About one line to a square and a half; it fills what is there.
    const across = Math.max(1, Math.round(wide / 1.4));
    const long = (wide * DOTS) / across;
    const step = (long - 12) / TUNE.length;
    pen.lineCap = 'round';
    const scratch = (x: number, y: number, x2: number, y2: number, tone: string, thick: number) => {
      // A dark edge below, and the pale stone that came out.
      for (const [color, off, by] of [['rgba(20,14,12,.9)', 1.2, thick + 0.9], [tone, 0, thick]] as const) {
        pen.strokeStyle = color;
        pen.lineWidth = by;
        pen.beginPath();
        pen.moveTo(x + off * 0.6, y + off);
        pen.lineTo(x2 + off * 0.6, y2 + off);
        pen.stroke();
      }
    };
    for (let l = 0; l < LINES; l++) for (let c = 0; c < across; c++) {
      const n = l * across + c;
      // Some lines were never finished.
      const last = chance(n, 1) < 0.22 ? 5 : TUNE.length;
      const fresh = (l + 1) / LINES;
      const tone = `rgba(${200 + fresh * 40},${190 + fresh * 40},${170 + fresh * 40},${0.6 + fresh * 0.4})`;
      const [x0, y0] = [5 + c * long + chance(n, 2) * 5, 13 + l * 17.5 + chance(n, 3) * 3];
      TUNE.slice(0, last).forEach(([up, stay], i) => {
        const [x, y] = [x0 + i * step + (chance(n * 13 + i, 4) - 0.5) * 2, y0 - up * 1.9];
        scratch(x, y, x + (chance(n * 13 + i, 5) - 0.5) * 2.4, y + 5 + stay * 1.3, tone, 2);
        // A note that is held has a tail.
        if (stay > 1) scratch(x, y + 5 + stay * 1.3, x + stay * 1.7, y + 4 + stay * 1.3, tone, 1.3);
      });
    }
  });
  made.object.position.set(0, 0.6, 0.02);
  // Whoever hangs it up moves the outer one.
  return { object: new THREE.Group().add(made.object), dispose: made.dispose };
};
