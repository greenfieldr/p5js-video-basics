import { code, headline, tokens } from '../draw';
import type { Scene } from '../scene';
import { WIDTH, colors, safe } from '../stage';
import { knot, widest } from './lissajous';

const RATIOS = [[3, 2], [3, 4], [5, 4], [5, 6], [7, 6], [7, 4]];

export const outro: Scene = {
  seconds: 3,
  draw(p, frame, frames) {
    headline(p, 'Change the 3\nand the 2');

    const [a, b] = RATIOS[Math.floor((frame * RATIOS.length) / frames)];
    p.push();
    p.translate(WIDTH / 2, 900);
    knot(p, a, b, widest(b));
    p.pop();

    const live = (n: number): [string, typeof colors.cyan] => [String(n), colors.cyan];
    tokens(p, safe.x, 1270, 38, ['x = sin(', live(a), ' * t + p)   y = cos(', live(b), ' * t)']);
    code(p, 0, [['editor.p5js.org', colors.text]]);
    code(p, 1, [['kuepper.net/blog/p5js-frame-by-frame', colors.text]]);
  },
};
