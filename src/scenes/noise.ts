import type p5 from 'p5';
import { code, headline, tokens } from '../draw';
import type { Scene } from '../scene';
import { colors, stage, type Rgb } from '../stage';

const DOTS = 41;
const BAND = 220;

function row(p: p5, y: number, color: Rgb, call: string, verb: string, value: (i: number) => number): void {
  tokens(p, stage.x, y, 44, [[call, color], verb]);
  p.noStroke();
  p.fill(...color);
  for (let i = 0; i < DOTS; i++) {
    p.circle(stage.x + (i * stage.w) / (DOTS - 1), y + 40 + value(i) * BAND, 18);
  }
}

export const noise: Scene = {
  seconds: 5,
  draw(p, frame) {
    headline(p, 'Random is not\nthe same as organic');

    // every set of random values stays for ten frames, so it jumps instead of flickering
    p.randomSeed(Math.floor(frame / 10) * 1000);
    row(p, 640, colors.magenta, 'random()', ' jumps', () => p.random());
    row(p, 1000, colors.cyan, 'noise(x / 100, t)', ' flows', (i) => p.noise(i / 10, frame / 100));

    code(p, 0, ['// same sketch, one line changed']);
  },
};
