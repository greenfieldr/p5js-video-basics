import p5 from 'p5';

new p5((p: p5) => {
  p.setup = () => {
    p.createCanvas(1080, 1920);
    p.pixelDensity(1);
    p.background(7, 14, 22);
  };
}, document.getElementById('stage')!);
