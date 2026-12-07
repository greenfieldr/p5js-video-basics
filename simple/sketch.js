const FPS = 30;
const SECONDS = 4;

function setup() {
  createCanvas(1080, 1920);
  pixelDensity(1);
  // Chrome drops downloads beyond ten a second, so save slower than the video plays
  frameRate(5);
  stroke(0, 190, 233);
  strokeWeight(8);
}

function draw() {
  background(7, 14, 22);
  translate(width / 2, height / 2);
  const p = frameCount / 200;
  for (let t = 0; t < TWO_PI; t += 0.002) {
    const x = sin(3 * t + p) * 430;
    const y = cos(2 * t) * 430;
    point(x, y);
  }

  if (frameCount <= FPS * SECONDS) {
    saveCanvas('frame-' + nf(frameCount, 4), 'png');
  }
}
