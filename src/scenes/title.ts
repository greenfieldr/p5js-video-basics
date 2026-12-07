import type p5 from 'p5';
import type { Scene } from '../scene';
import { WIDTH, colors, fonts, safe } from '../stage';

const SIZE = 150;
const WAVE = 0.14;

export const title: Scene = {
  seconds: 3,
  draw(p, frame) {
    p.noStroke();
    p.fill(...colors.text);
    p.textFont(fonts.heading);
    p.textSize(SIZE);
    p.textAlign(p.LEFT, p.BASELINE);
    p.text('From', safe.x, 700);

    // every letter of sin() rides the wave below, one step behind its neighbour
    let x = safe.x + p.fontWidth('From ');
    [...'sin()'].forEach((letter, i) => {
      p.text(letter, x, 700 + Math.sin(frame * WAVE - i * 0.7) * 26);
      x += p.fontWidth(letter);
    });
    p.text('to a reel', safe.x, 700 + SIZE * 1.1);

    p.fill(...colors.muted);
    p.textFont(fonts.code);
    p.textSize(44);
    p.text('p5.js, frame by frame', safe.x, 970);

    wave(p, frame);
  },
};

function wave(p: p5, frame: number): void {
  const y = (x: number): number => 1260 + Math.sin(frame * WAVE - x / 90) * 110;
  p.noFill();
  p.stroke(...colors.cyan);
  p.strokeWeight(6);
  p.beginShape();
  for (let x = 0; x <= WIDTH; x += 6) p.vertex(x, y(x));
  p.endShape();

  p.noStroke();
  p.fill(...colors.magenta);
  p.circle(WIDTH / 2, y(WIDTH / 2), 34);
}
