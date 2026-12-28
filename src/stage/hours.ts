/** What a time of day does to a place: the color of the sky and of what is far, and how much of the light is left. */
export const HOURS = {
  day: { sky: '#8fa6b0', light: 1 },
  dusk: { sky: '#4a4258', light: 0.82 },
  night: { sky: '#111a2c', light: 0.6 },
  /** Without a lamp one sees nearly nothing. */
  dark: { sky: '#06070a', light: 0.07 },
} as const;
export type Hour = keyof typeof HOURS;
/** Round a room and under the earth there is nothing, whatever the hour. */
export const VOID = '#050407';
