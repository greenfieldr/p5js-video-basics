export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

export function progress(frame: number, start: number, length: number): number {
  if (length <= 0) return frame >= start ? 1 : 0;
  return clamp01((frame - start) / length);
}

export const ease = {
  outCubic: (x: number): number => 1 - (1 - x) ** 3,
  inOutCubic: (x: number): number => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
};

export interface Span {
  start: number;
  frames: number;
}

export function spans(seconds: number[], fps: number): Span[] {
  let start = 0;
  return seconds.map((s) => {
    const span = { start, frames: Math.round(s * fps) };
    start += span.frames;
    return span;
  });
}

export function locate(all: Span[], frame: number): { index: number; local: number } {
  const last = all.length - 1;
  const found = all.findIndex((s) => frame < s.start + s.frames);
  const index = found === -1 ? last : found;
  const local = Math.min(all[index].frames - 1, Math.max(0, frame - all[index].start));
  return { index, local };
}
