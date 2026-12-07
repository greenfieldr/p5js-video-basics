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

new p5((p: p5) => {
  let frame = 0;

  p.setup = async () => {
    p.createCanvas(WIDTH, HEIGHT);
    p.pixelDensity(1);
    p.frameRate(FPS);
    await loadFonts();
  };

  p.draw = () => {
    drawFrame(p, frame);
    frame = (frame + 1) % FRAMES;
  };
}, document.getElementById('stage')!);
