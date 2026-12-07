import p5 from 'p5';
import { FRAMES, drawFrame } from './reel';
import { FPS, HEIGHT, WIDTH, fonts } from './stage';

const faces = [
  [fonts.heading, 'Oxanium-ExtraBold.ttf'],
  [fonts.code, 'SourceCodePro-Regular.ttf'],
];

async function loadFonts(): Promise<void> {
  await Promise.all(
    faces.map(async ([family, file]) => {
      document.fonts.add(await new FontFace(family, `url(/fonts/${file})`).load());
    }),
  );
}

declare global {
  interface Window {
    // what the renderer talks to; renderFrame returns a PNG as base64
    __clip: { frames: number; fps: number; renderFrame(n: number): string };
  }
}

const play = document.querySelector<HTMLButtonElement>('#play')!;
const scrub = document.querySelector<HTMLInputElement>('#scrub')!;

let frame = 0;
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;

function toggle(): void {
  playing = !playing;
  play.textContent = playing ? 'Pause' : 'Play';
}

if (!playing) play.textContent = 'Play';
play.addEventListener('click', toggle);
scrub.max = String(FRAMES - 1);
scrub.addEventListener('input', () => {
  if (playing) toggle();
  frame = Number(scrub.value);
});
addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || e.target === play) return;
  e.preventDefault();
  toggle();
});

new p5((p: p5) => {
  p.setup = async () => {
    const canvas: HTMLCanvasElement = p.createCanvas(WIDTH, HEIGHT).elt;
    p.pixelDensity(1);
    p.frameRate(FPS);
    await loadFonts();

    window.__clip = {
      frames: FRAMES,
      fps: FPS,
      renderFrame(n) {
        p.noLoop();
        drawFrame(p, n);
        return canvas.toDataURL('image/png').slice('data:image/png;base64,'.length);
      },
    };
  };

  p.draw = () => {
    drawFrame(p, frame);
    scrub.value = String(frame);
    if (playing) frame = (frame + 1) % FRAMES;
  };
}, document.getElementById('stage')!);
