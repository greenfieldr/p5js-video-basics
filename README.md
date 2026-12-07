# p5.js video basics

A 30-second dummy reel that explains how a p5.js sketch becomes a video,
together with the code that renders it. This is the companion repo to the blog
post [From sin() to a reel: p5.js, frame by frame](https://kuepper.net/blog/p5js-frame-by-frame).

![One frame from each of the seven scenes](docs/storyboard.png)

The reel is 1080 by 1920 pixels, 30 frames per second, 900 frames, no sound. It
retells the post in seven scenes:

| Scene | Seconds | Frames | Section of the post |
| --- | --- | --- | --- |
| Title | 3 | 0–89 | |
| `setup()` and `draw()` | 4 | 90–209 | Two functions run the show |
| Lissajous curve | 5 | 210–359 | Two functions run the show |
| `random()` versus `noise()` | 5 | 360–509 | Random is not the same as organic |
| Scrubbing through frames | 5 | 510–659 | A video is a pile of frames |
| PNGs into ffmpeg | 5 | 660–809 | The simple way: save PNGs, call ffmpeg |
| Outro | 3 | 810–899 | Try it |

The post shows two ways from a sketch to a video file. Both are in here:

- **The simple way** in [`simple/`](simple): a sketch saves every frame as a
  PNG and one ffmpeg command turns the pile into a video.
- **The pipeline** in the rest of the repo: a script opens the sketch in a
  headless browser, asks for one frame after the other and pipes them straight
  into ffmpeg. This is how the reel above gets rendered.

## Requirements

- [ffmpeg](https://ffmpeg.org)
- For the simple way: a browser
- For the pipeline: [Node.js](https://nodejs.org) 22.12 or newer (or 20.19
  and up on the 20 line)

[Docker](https://docs.docker.com/get-started/get-docker/) can stand in for
ffmpeg and Node.js, if you would rather not install them: see
[With Docker](#with-docker).

## How to use

### The simple way

1. Open `simple/index.html` in your browser. p5.js is loaded from a CDN, so
   you need to be online.
2. The browser asks whether the page may download multiple files. Say yes.
   About 24 seconds later there are 120 PNGs in your downloads folder,
   `frame-0001.png` to `frame-0120.png`.
3. In the folder with the PNGs, run:

   ```bash
   ffmpeg -framerate 30 -i frame-%04d.png -vf scale=out_color_matrix=bt709 -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart sketch.mp4
   ```

`sketch.mp4` is four seconds of a Lissajous curve. The post explains every
flag of the command.

Two things to know:

- Count the files before you call ffmpeg. It reads them in order, stops at the
  first missing number and still writes a video, only a shorter one. If files
  are missing, delete the batch and reload the page.
- The sketch saves 5 frames a second although the video plays 30. Chrome
  accepts ten downloads a second from a page and drops the rest without a
  word, so a sketch that keeps up 30 frames a second loses two PNGs out of
  three. Saving slower costs nothing: a frame depends on its number, not on
  the clock, and `-framerate 30` sets the speed of the video.

### The pipeline

Install the dependencies and the Chromium that Playwright drives:

```bash
npm install
npx playwright install chromium
```

Preview the reel:

```bash
npm run dev
```

Open the address it prints, normally `http://localhost:5173`. The button or
the space bar starts and stops the reel, the slider scrubs through its frames.

Render it:

```bash
npm run render
```

```
900 frames  30.00 s  rendered in 13.3 s  out/reel.mp4
```

Render only a part, or write to another file:

```bash
npm run render -- --frames 210:360 --out out/lissajous.mp4
```

`--frames a:b` renders frame `a` up to, but not including, frame `b`: the
Lissajous scene, frames 210–359 in the table above, is `210:360`. If ffmpeg is
not on your `PATH`, point the environment variable `FFMPEG_PATH` at the
binary.

Run the tests and the type check:

```bash
npm test
npm run typecheck
```

### With Docker

This way is optional. The container brings ffmpeg and Node.js along, so
neither has to be on your machine. All it takes is Docker with Compose, which
Docker Desktop includes.

Put `docker compose run --rm reel` in front of a command from above and it
runs in the container. Without a command the container renders the reel:

```bash
docker compose run --rm reel
```

The first run builds the image, about 1.3 GB: Node.js, ffmpeg, the packages
of `npm install` and the Chromium that Playwright drives. The project folder
is mounted into the container, so `out/reel.mp4` ends up where it does
without Docker and a change to a scene needs no new image. A change to
`package.json` does: `docker compose build`.

```bash
docker compose run --rm reel npm run render -- --frames 210:360 --out out/lissajous.mp4
docker compose run --rm reel npm test
```

The preview needs its port passed through to your machine and Vite told to
answer on it:

```bash
docker compose run --rm -p 127.0.0.1:5173:5173 reel npm run dev -- --host
```

For the simple way only the ffmpeg step moves into the container. Run it in
this folder and mount the folder with the PNGs, here the downloads folder.
`sketch.mp4` appears next to them:

```bash
docker compose run --rm -v "$HOME/Downloads:/frames" -w /frames reel ffmpeg -framerate 30 -i frame-%04d.png -vf scale=out_color_matrix=bt709 -c:v libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart sketch.mp4
```

With Docker Engine on Linux the container writes its files as root. Add
`--user "$(id -u):$(id -g)"` after `--rm` and they belong to you.

## How it works

The whole reel is one function, `drawFrame(p, frame)` in
[`src/reel.ts`](src/reel.ts): frame number in, picture out. It looks up the
scene the frame belongs to, resets the seeds of `random()` and `noise()` and
lets the scene draw. Nothing asks what time it is and nothing is kept from one
frame to the next. So frame 400 looks the same after frame 399, after a jump
with the slider and as the very first frame of a render, and
[`tests/render.test.ts`](tests/render.test.ts) holds it to that.

The preview page ([`src/main.ts`](src/main.ts)) calls `drawFrame` from p5's
`draw()` loop. It also leaves a handle on the page for the renderer:

```ts
window.__clip.renderFrame(n); // draws frame n, returns the canvas as a base64 PNG
```

`npm run render` ([`render/cli.ts`](render/cli.ts)) serves the same page with
Vite, opens it in headless Chromium through Playwright and runs the loop from
the post:

```ts
for (let n = start; n < end; n++) {
  await encoder.write(await reel.renderFrame(n));
}
```

`encoder` is an ffmpeg process that reads the PNGs from its standard input
(`-f image2pipe -i -`) and encodes them with the flags of the simple way. No
PNG is written to disk.

Two details in `render/` go beyond the post:

- [`encode.ts`](render/encode.ts) spells the colour conversion of the simple
  way out in full: besides the BT.709 matrix it tags primaries and transfer
  function, so the file says completely what it holds. Without the conversion
  a player would show the cyan `0,190,233` as roughly `0,173,236`.
- [`session.ts`](render/session.ts) blocks every request that does not go to
  the local server. p5.js looks for translations of its error messages on a
  CDN when it loads, which is also where the one 404 in the browser console of
  `npm run dev` comes from. A render should not depend on the network.

## Make it your own

A scene is a file in `src/scenes/` that says how long it is and how to draw
one of its frames:

```ts
// src/scenes/hello.ts
import { headline } from '../draw';
import type { Scene } from '../scene';
import { colors, stage } from '../stage';

export const hello: Scene = {
  seconds: 2,
  draw(p, frame, frames) {
    headline(p, 'Hello,\nframe ' + frame);
    p.noStroke();
    p.fill(...colors.magenta);
    p.circle(stage.x + (stage.w * frame) / frames, stage.y + stage.h / 2, 60);
  },
};
```

Import it in `src/reel.ts` and add it to the `scenes` list. Preview, ruler and
render pick it up from there. `tests/reel.test.ts` pins the length of the reel
to 900 frames and wants the new number.

What keeps a scene renderable:

- `frame` is the only clock: no `millis()`, no `frameCount`, no `deltaTime`
  and nothing remembered from the frame before.
- `p.random()` and `p.noise()` are fine. Both are reseeded before every frame.
- `p` is a p5 instance, so it is `p.circle()` where a sketch in the p5.js web
  editor says `circle()`.
- `safe` in `src/stage.ts` is the part of the frame that the Reels interface
  leaves free, `stage` the part of it below the headline.

## Layout

```
index.html          preview page: canvas, play button, slider
src/main.ts         starts p5, loads the fonts, runs the preview, sets window.__clip
src/reel.ts         the list of scenes and drawFrame(p, frame)
src/scenes/         one file per scene
src/scene.ts        the Scene interface
src/stage.ts        size, frame rate, seed, colours, safe area
src/timeline.ts     progress, easing, which scene a frame belongs to
src/draw.ts         headline and code lines
src/ruler.ts        the frame ruler at the top of every frame
render/cli.ts       npm run render: the loop
render/session.ts   Vite and headless Chromium
render/encode.ts    ffmpeg, fed through its standard input
render/range.ts     reads --frames
simple/             the simple way: index.html and sketch.js
tests/              npm test
public/fonts/       the two fonts and their licences
Dockerfile          the image of the Docker way: Node.js, Chromium, ffmpeg
compose.yaml        runs it with the project folder mounted
```

## What the pipeline in the post does on top

The post describes the pipeline behind real reels. This repo keeps its core,
the loop, and leaves out the rest:

- Clips are described in YAML files and drawn by templates. Here the reel is a
  list of TypeScript files.
- It takes control of time: `requestAnimationFrame` and the timers are
  replaced, so a sketch written for real time renders frame by frame too.
  Here every scene is written against a frame number from the start and there
  is nothing to replace.
- Every clip is rendered as ProRes 4444 with an alpha channel, so it can sit
  on top of other footage, and a last ffmpeg call puts the reel together as
  H.264 with AAC sound. Here one call writes one silent H.264 file.

## Fonts

The reel is set in [Oxanium](https://github.com/sevmeyer/oxanium) and
[Source Code Pro](https://github.com/adobe-fonts/source-code-pro). Both are
licensed under the SIL Open Font License 1.1. The licence texts are next to
the font files in `public/fonts/`.
