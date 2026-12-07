import { code, headline } from '../draw';
import type { Scene } from '../scene';
import { colors } from '../stage';

const CENTER = { x: 590, y: 940 };
const RADIUS = 290;
const AXIS = { x: CENTER.x - RADIUS - 100, y: CENTER.y + RADIUS + 54 };

export const lissajous: Scene = {
  seconds: 5,
  draw(p, frame, frames) {
    headline(p, 'It is only\nsin() and cos()');

    const half = frames / 2;
    const [a, b] = frame < half ? [3, 2] : [5, 4];
    // starts where the knot is widest open and stops before it folds onto itself
    const phase = (p.HALF_PI + (frame % half) / 60) / b;
    const at = (t: number): [number, number] => [
      CENTER.x + Math.sin(a * t + phase) * RADIUS,
      CENTER.y + Math.cos(b * t) * RADIUS,
    ];

    p.noFill();
    p.stroke(...colors.cyan);
    p.strokeWeight(6);
    p.beginShape();
    for (let t = 0; t < p.TWO_PI; t += 0.01) p.vertex(...at(t));
    p.endShape(p.CLOSE);

    // the dot's shadow on each axis is a plain wave
    const [x, y] = at(frame * 0.05);
    p.stroke(...colors.line);
    p.strokeWeight(2);
    p.line(AXIS.x, CENTER.y - RADIUS, AXIS.x, CENTER.y + RADIUS);
    p.line(CENTER.x - RADIUS, AXIS.y, CENTER.x + RADIUS, AXIS.y);
    p.line(AXIS.x, y, x, y);
    p.line(x, AXIS.y, x, y);

    p.noStroke();
    p.fill(...colors.magenta);
    p.circle(AXIS.x, y, 22);
    p.circle(x, AXIS.y, 22);
    p.fill(...colors.text);
    p.circle(x, y, 30);

    code(p, 0, ['x = sin(', [String(a), colors.cyan], ' * t + p)']);
    code(p, 1, ['y = cos(', [String(b), colors.cyan], ' * t)']);
  },
};
