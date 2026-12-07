import type p5 from 'p5';
import { code, headline, tokens } from '../draw';
import type { Scene } from '../scene';
import { FPS, colors, fonts, stage } from '../stage';
import { clamp01 } from '../timeline';

const PNGS = 4 * FPS;
export const COMMAND = [
  `ffmpeg -framerate ${FPS} \\`,
  '  -i frame-%04d.png \\',
  '  -vf scale=out_color_matrix=bt709 \\',
  '  -c:v libx264 -crf 18 \\',
  '  -pix_fmt yuv420p \\',
  '  -movflags +faststart sketch.mp4',
];

const KEYS_PER_FRAME = 2;

const MIDDLE = 800;
const CARD = { w: 60, h: 106, pitch: 76 };
const BOX = { x: 560, w: 200, h: 180 };
const VIDEO = { x: 836, w: 158, h: 280 };

export function typed(lines: string[], count: number): string[] {
  return lines.map((line) => {
    const shown = line.slice(0, Math.max(0, count));
    count -= line.length;
    return shown;
  });
}

export function commandAt(frame: number): string[] {
  return typed(COMMAND, KEYS_PER_FRAME * frame);
}

function card(p: p5, x: number, n: number): void {
  p.fill(...colors.surface);
  p.stroke(...colors.line);
  p.strokeWeight(2);
  p.rect(x, MIDDLE - CARD.h / 2, CARD.w, CARD.h, 4);
  const angle = (p.TWO_PI * n) / PNGS;
  p.noStroke();
  p.fill(...colors.cyan);
  p.circle(x + CARD.w / 2 + Math.cos(angle) * 16, MIDDLE + Math.sin(angle) * 16, 10);
}

export const ffmpeg: Scene = {
  seconds: 5,
  draw(p, frame, frames) {
    headline(p, 'Save PNGs,\ncall ffmpeg');

    // slow enough to read at first, then as fast as ffmpeg eats them
    const eaten = PNGS * clamp01(frame / (frames - 20)) ** 2;
    const next = Math.min(PNGS, Math.floor(eaten) + 1);
    for (let n = next; n <= PNGS; n++) {
      const x = BOX.x - (n - eaten) * CARD.pitch;
      if (x < -CARD.w) break;
      card(p, x, n);
    }

    p.fill(...colors.surface);
    p.stroke(...colors.muted);
    p.strokeWeight(2);
    p.rect(BOX.x, MIDDLE - BOX.h / 2, BOX.w, BOX.h, 8);
    p.line(BOX.x + BOX.w + 16, MIDDLE, VIDEO.x - 16, MIDDLE);

    const done = eaten >= PNGS;
    const top = MIDDLE - VIDEO.h / 2;
    p.stroke(...(done ? colors.cyan : colors.muted));
    p.rect(VIDEO.x, top, VIDEO.w, VIDEO.h, 8);
    p.noStroke();
    p.fill(...colors.cyan, done ? 255 : 90);
    const filled = (VIDEO.h * eaten) / PNGS;
    p.rect(VIDEO.x, top + VIDEO.h - filled, VIDEO.w, filled, 8);
    if (done) {
      p.fill(...colors.bg);
      const x = VIDEO.x + VIDEO.w / 2;
      p.triangle(x - 22, MIDDLE - 30, x - 22, MIDDLE + 30, x + 30, MIDDLE);
    }

    p.fill(...colors.text);
    p.textFont(fonts.code);
    p.textSize(40);
    p.textAlign(p.CENTER, p.CENTER);
    p.text('ffmpeg', BOX.x + BOX.w / 2, MIDDLE);

    tokens(p, stage.x, 990, 30, ['frame-', [String(next).padStart(4, '0'), colors.text], '.png']);
    p.fill(...colors.muted);
    p.textAlign(p.RIGHT, p.BASELINE);
    p.text('sketch.mp4', stage.x + stage.w, 990);

    commandAt(frame).forEach((line, i) => tokens(p, stage.x, 1080 + i * 54, 38, [[line, colors.text]]));

    code(p, 1, [`// ${PNGS} pictures in, one video out`]);
  },
};
