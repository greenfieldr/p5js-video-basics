import type p5 from 'p5';
import { tokens } from './draw';
import { FPS, colors, fonts, safe } from './stage';
import type { Span } from './timeline';

const pad = (n: number): string => String(n).padStart(4, '0');

// one tick per second, a long one where a scene starts
export function ruler(p: p5, frame: number, scenes: Span[]): void {
  const frames = scenes.reduce((sum, s) => sum + s.frames, 0);
  const x = (f: number): number => safe.x + (safe.w * f) / frames;
  const y = safe.y + 74;

  tokens(p, safe.x, safe.y + 34, 34, ['frame ', [pad(frame), colors.text], ` / ${pad(frames)}`]);
  p.fill(...colors.muted);
  p.textFont(fonts.code);
  p.textAlign(p.RIGHT, p.BASELINE);
  p.text(`${(frame / FPS).toFixed(2)} s`, safe.x + safe.w, safe.y + 34);

  p.strokeCap(p.SQUARE);
  p.strokeWeight(2);
  p.stroke(...colors.line);
  p.line(x(0), y, x(frames), y);
  for (let f = 0; f <= frames; f += FPS) p.line(x(f), y, x(f), y - 10);
  p.stroke(...colors.muted);
  for (const s of scenes) p.line(x(s.start), y, x(s.start), y - 24);

  p.stroke(...colors.cyan);
  p.strokeWeight(4);
  p.line(x(0), y, x(frame), y);
  p.line(x(frame), y + 2, x(frame), y - 30);
}
