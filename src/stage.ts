export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;
export const SEED = 7;

export type Rgb = readonly [number, number, number];

export const colors = {
  bg: [7, 14, 22],
  surface: [18, 27, 41],
  line: [44, 56, 74],
  text: [227, 232, 238],
  muted: [124, 138, 156],
  cyan: [0, 190, 233],
  magenta: [228, 35, 221],
} satisfies Record<string, Rgb>;

export const fonts = { heading: 'Oxanium', code: 'Source Code Pro' };

// stays clear of the buttons and the caption that the Reels UI lays over a video
export const safe = { x: 86, y: 192, w: 908, h: 1306 };

// the part of the safe area a scene draws its picture in
export const stage = { x: 86, y: 590, w: 908, h: 720 };
