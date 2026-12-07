import type p5 from 'p5';
import { ruler } from './ruler';
import type { Scene } from './scene';
import { ffmpeg } from './scenes/ffmpeg';
import { frames } from './scenes/frames';
import { lissajous } from './scenes/lissajous';
import { noise } from './scenes/noise';
import { outro } from './scenes/outro';
import { setupDraw } from './scenes/setup-draw';
import { title } from './scenes/title';
import { FPS, SEED, colors } from './stage';
import { locate, spans } from './timeline';

export const scenes: Scene[] = [title, setupDraw, lissajous, noise, frames, ffmpeg, outro];

const timeline = spans(scenes.map((s) => s.seconds), FPS);

export const FRAMES = timeline.reduce((sum, s) => sum + s.frames, 0);

// the whole reel: same frame number in, same picture out
export function drawFrame(p: p5, frame: number): void {
  const { index, local } = locate(timeline, frame);
  p.push();
  p.resetMatrix();
  p.randomSeed(SEED);
  p.noiseSeed(SEED);
  p.background(...colors.bg);
  p.push();
  scenes[index].draw(p, local, timeline[index].frames);
  p.pop();
  ruler(p, frame, timeline);
  p.pop();
}
