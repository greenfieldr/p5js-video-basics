import type p5 from 'p5';
import { code, headline } from '../draw';
import type { Scene } from '../scene';
import { colors } from '../stage';

const RADIUS = 290;
const AXIS = { x: -RADIUS - 100, y: RADIUS + 54 };

// for even b the curve folds at multiples of PI / b, widest halfway between
export const widest = (b: number): number => Math.PI / 2 / b;

export function trace(a: number, b: number, phase: number, t: number): [number, number] {
  return [Math.sin(a * t + phase) * RADIUS, Math.cos(b * t) * RADIUS];
}

export function knot(p: p5, a: number, b: number, phase: number): void {
  p.noFill();
  p.stroke(...colors.cyan);
  p.strokeWeight(6);
  p.beginShape();
  for (let t = 0; t < p.TWO_PI; t += 0.01) p.vertex(...trace(a, b, phase, t));
  p.endShape(p.CLOSE);
}

export const lissajous: Scene = {
  seconds: 5,
  draw(p, frame, frames) {
    headline(p, 'It is only\nsin() and cos()');

    const half = frames / 2;
    const [a, b] = frame < half ? [3, 2] : [5, 4];
    const phase = widest(b) + (frame % half) / 60 / b;

    p.push();
    p.translate(590, 940);
    knot(p, a, b, phase);

    const [x, y] = trace(a, b, phase, frame * 0.05);
    p.stroke(...colors.line);
    p.strokeWeight(2);
    p.line(AXIS.x, -RADIUS, AXIS.x, RADIUS);
    p.line(-RADIUS, AXIS.y, RADIUS, AXIS.y);
    p.line(AXIS.x, y, x, y);
    p.line(x, AXIS.y, x, y);

    p.noStroke();
    p.fill(...colors.magenta);
    p.circle(AXIS.x, y, 22);
    p.circle(x, AXIS.y, 22);
    p.fill(...colors.text);
    p.circle(x, y, 30);
    p.pop();

    code(p, 0, ['x = sin(', [String(a), colors.cyan], ' * t + p)']);
    code(p, 1, ['y = cos(', [String(b), colors.cyan], ' * t)']);
  },
};
