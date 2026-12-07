export class UsageError extends Error {}

// "a:b" selects frames a to b - 1
export function parseRange(text: string | undefined, frames: number): [number, number] {
  if (text === undefined) return [0, frames];
  const match = /^(\d+):(\d+)$/.exec(text);
  const [start, end] = match ? [Number(match[1]), Number(match[2])] : [0, 0];
  if (start >= end || end > frames) {
    throw new UsageError(`--frames: expected a:b with 0 <= a < b <= ${frames}, got ${text}`);
  }
  return [start, end];
}
