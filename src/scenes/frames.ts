import type p5 from 'p5';
import { code, headline } from '../draw';
import type { Scene } from '../scene';
import { colors, fonts, stage } from '../stage';
import { ease, progress } from '../timeline';

const LOOP = 120;
const PEAK = 75;
const BACK = 30;
const TARGET = 42;

const CENTER = { x: stage.x + stage.w / 2, y: 850 };
const CELLS = 7;
const GAP = 16;
const CELL = (stage.w - GAP * (CELLS - 1)) / CELLS;
const STRIP = 1100;

// plays forward, then gets dragged back to frame 42 like a scrubber
export function shownFrame(local: number): number {
  if (local <= PEAK) return local;
  return Math.round(PEAK + (TARGET - PEAK) * ease.inOutCubic(progress(local, PEAK, BACK)));
}

// the whole picture of one frame: where the dot sits on its circle
function dot(p: p5, x: number, y: number, radius: number, size: number, n: number): void {
  const angle = (p.TWO_PI * n) / LOOP;
  p.noStroke();
  p.fill(...colors.cyan);
  p.circle(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, size);
}

export const frames: Scene = {
  seconds: 5,
  draw(p, frame) {
    headline(p, 'A video is\na pile of frames');
    const shown = shownFrame(frame);

    p.noFill();
    p.stroke(...colors.line);
    p.strokeWeight(2);
    p.circle(CENTER.x, CENTER.y, 380);
    dot(p, CENTER.x, CENTER.y, 190, 40, shown);
    p.fill(...colors.magenta);
    p.textFont(fonts.heading);
    p.textSize(170);
    p.textAlign(p.CENTER, p.CENTER);
    p.text(String(shown), CENTER.x, CENTER.y);

    p.textFont(fonts.code);
    p.textSize(28);
    p.textAlign(p.CENTER, p.BASELINE);
    for (let i = 0; i < CELLS; i++) {
      const n = shown + i - (CELLS - 1) / 2;
      if (n < 0) continue;
      const x = stage.x + i * (CELL + GAP);
      const current = n === shown;
      p.fill(...colors.surface);
      if (current) p.stroke(...colors.cyan);
      else p.noStroke();
      p.strokeWeight(4);
      p.rect(x, STRIP, CELL, CELL, 6);
      dot(p, x + CELL / 2, STRIP + CELL / 2, 34, 12, n);
      p.fill(...(current ? colors.text : colors.muted));
      p.text(String(n), x + CELL / 2, STRIP + CELL + 40);
    }

    code(p, 0, ['angle = TWO_PI * frameCount / ', String(LOOP)]);
    code(p, 1, ['// frame ', [String(TARGET), colors.text], ' always looks like frame ', [String(TARGET), colors.text]]);
  },
};
