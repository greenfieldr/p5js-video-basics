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
    p.createCanvas(WIDTH, HEIGHT);
    p.pixelDensity(1);
    p.frameRate(FPS);
    await loadFonts();
  };

  p.draw = () => {
    drawFrame(p, frame);
    scrub.value = String(frame);
    if (playing) frame = (frame + 1) % FRAMES;
  };
}, document.getElementById('stage')!);
