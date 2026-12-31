/** A number that goes softly to where it is told, in at most `seconds` for the whole way from 0 to 1. The first time, and with "less motion", at once. */
export function fade(seconds: number, set: (now: number) => void) {
  let [now, goal]: [number | null, number] = [null, 0];
  let last: number | null = null;
  return {
    to(value: number) { goal = value; if (now === null) set((now = goal)); },
    frame(second: number, moving: boolean) {
      const step = last === null ? 0 : Math.min(0.1, Math.max(0, second - last)) / seconds;
      last = second;
      if (now === null || now === goal) return;
      set((now = moving ? now + Math.min(step, Math.abs(goal - now)) * Math.sign(goal - now) : goal));
    },
  };
}
