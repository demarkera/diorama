/** All photos of a sprite painted over by one function, each once: for what is done to the picture and not to the body (`ofShadow`, `risen`). `dotsOf` of figures/painted.ts reads one. */
import type { Figure } from './figures/index.js';
import { inOther, type Sprite } from './sprites.js';

/** `body`: a photo of all of it, `lying` or not; `face`: what is only its head. */
export function repainted(drawn: Sprite, body: (from: HTMLCanvasElement, lying: boolean) => HTMLCanvasElement, face: (from: HTMLCanvasElement) => HTMLCanvasElement = (c) => body(c, false)): Sprite {
  const known = [new WeakMap<HTMLCanvasElement, HTMLCanvasElement>(), new WeakMap<HTMLCanvasElement, HTMLCanvasElement>(), new WeakMap<HTMLCanvasElement, HTMLCanvasElement>()] as const;
  const once = (n: 0 | 1 | 2, paint: (c: HTMLCanvasElement) => HTMLCanvasElement) => <T extends HTMLCanvasElement | null>(from: T): T => {
    if (!from) return from;
    const made = known[n].get(from) ?? paint(from);
    known[n].set(from, made);
    return made as T;
  };
  const [up, down, head] = [once(0, (c) => body(c, false)), once(1, (c) => body(c, true)), once(2, face)];
  const all = <K extends string>(of: Partial<Record<K, HTMLCanvasElement>>) => Object.fromEntries(Object.entries(of).map(([name, c]) => [name, (name === 'down' ? down : up)(c as HTMLCanvasElement)]));
  const { sides, posed } = drawn;
  return inOther({
    ...drawn, face: head(drawn.face), frames: all(drawn.frames) as Sprite['frames'], magic: all(drawn.magic), ...(sides && { sides: sides.map(up) }), ...(posed && { posed: (frame, side) => up(posed(frame, side)) }),
  }, (of: Figure) => ({ ...of, photo: (does, side) => (does === 'down' ? down : up)(of.photo(does, side)), face: () => head(of.face()), portrait: () => up(of.portrait()) }));
}
