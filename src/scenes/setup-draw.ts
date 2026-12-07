import type p5 from 'p5';
import { code, headline, tokens } from '../draw';
import type { Scene } from '../scene';
import { FPS, colors, fonts, stage, type Rgb } from '../stage';

const GAP = 8;
const PITCH = (stage.w + GAP) / FPS;
const HEIGHT = 84;
const ROW = 108;

function label(p: p5, y: number, name: string, note: string, count: string): void {
  tokens(p, stage.x, y, 44, [[name, colors.text], note]);
  p.fill(...colors.muted);
  p.textFont(fonts.code);
  p.textAlign(p.RIGHT, p.BASELINE);
  p.text(count, stage.x + stage.w, y);
}

function bar(p: p5, column: number, y: number, color: Rgb): void {
  p.noStroke();
  p.fill(...color);
  p.rect(stage.x + column * PITCH, y, PITCH - GAP, HEIGHT, 3);
}

export const setupDraw: Scene = {
  seconds: 4,
  draw(p, frame, frames) {
    headline(p, 'Two functions\nrun the show');

    label(p, 640, 'setup()', ' once', '1 call');
    bar(p, 0, 664, colors.magenta);

    // p5 counts the first call of draw() as frame 1
    const calls = frame + 1;
    label(p, 830, 'draw()', ` ${FPS} times a second`, calls === 1 ? '1 call' : `${calls} calls`);
    for (let i = 0; i < frames; i++) {
      const color = i >= calls ? colors.surface : i === calls - 1 ? colors.text : colors.cyan;
      bar(p, i % FPS, 854 + Math.floor(i / FPS) * ROW, color);
    }

    code(p, 0, ['frameCount = ', [String(calls), colors.cyan]]);
    code(p, 1, ['// no timeline, no keyframes']);
  },
};
