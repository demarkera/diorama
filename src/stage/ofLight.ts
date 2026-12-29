/** The same body, made of light: its darks glow in one color and its lights are nearly white. For a spirit, a summoned hound, a memory. */
import type { Rgb } from './looks.js';
import type { Figure } from './figures/index.js';
import { inOther, type Sprite } from './sprites.js';

export function ofLight(drawn: Sprite, color: Rgb): Sprite {
  const lit = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
  const light = <T extends HTMLCanvasElement | null>(from: T): T => {
    if (!from) return from;
    const known = lit.get(from);
    if (known) return known as T;
    const c = Object.assign(document.createElement('canvas'), { width: from.width, height: from.height });
    const pen = c.getContext('2d', { willReadFrequently: true })!;
    pen.drawImage(from, 0, 0);
    const photo = pen.getImageData(0, 0, c.width, c.height);
    const { data } = photo;
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i + 3]) continue;
      // Dark fur and pale fur both have to show their shape: the lower half of the scale is stretched.
      const by = Math.sqrt((data[i]! * 0.3 + data[i + 1]! * 0.59 + data[i + 2]! * 0.11) / 255);
      color.forEach((of, n) => { data[i + n] = Math.round(by < 0.6 ? of * (0.5 + by * 0.83) : of + (255 - of) * ((by - 0.6) / 0.4)); });
      data[i + 3] = Math.min(data[i + 3]!, 225);
    }
    pen.putImageData(photo, 0, 0);
    lit.set(from, c);
    return c as T;
  };
  const { sides, posed } = drawn;
  const inLight = (of: Figure): Figure => ({ ...of, photo: (does, side) => light(of.photo(does, side)), face: () => light(of.face()), portrait: () => light(of.portrait()) });
  const all = <K extends string>(of: Partial<Record<K, HTMLCanvasElement>>) => Object.fromEntries(Object.entries(of).map(([k, c]) => [k, light(c as HTMLCanvasElement)]));
  return inOther({
    ...drawn, face: light(drawn.face), frames: all(drawn.frames) as Sprite['frames'], magic: all(drawn.magic), ...(sides && { sides: sides.map(light) }), ...(posed && { posed: (frame, side) => light(posed(frame, side)) }),
    
  }, inLight);
}
