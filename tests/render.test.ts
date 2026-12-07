import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { openReel, type Reel } from '../render/session';
import { FRAMES, scenes } from '../src/reel';
import { FPS, HEIGHT, WIDTH } from '../src/stage';
import { spans } from '../src/timeline';

let reel: Reel;

before(async () => {
  reel = await openReel();
});

after(() => reel?.close());

test('the page reports the length and frame rate of the reel', () => {
  assert.equal(reel.frames, FRAMES);
  assert.equal(reel.fps, FPS);
});

test('a frame is a PNG in reel format', async () => {
  const png = await reel.renderFrame(0);
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(png.readUInt32BE(16), WIDTH);
  assert.equal(png.readUInt32BE(20), HEIGHT);
});

test('frame 42 always looks like frame 42', async () => {
  const first = await reel.renderFrame(42);
  const next = await reel.renderFrame(43);
  const again = await reel.renderFrame(42);
  assert.ok(first.equals(again));
  assert.ok(!first.equals(next));
});

// frame 400 is in the scene that draws with random() and noise()
test('a frame with random() and noise() does not depend on the frames before it', async () => {
  const first = await reel.renderFrame(400);
  await reel.renderFrame(42);
  assert.ok(first.equals(await reel.renderFrame(400)));
});

test('every scene draws the same picture as the first frame of a fresh page', async () => {
  const middles = spans(scenes.map((s) => s.seconds), FPS).map((s) => s.start + Math.floor(s.frames / 2));
  for (const n of middles) {
    const fresh = await openReel();
    try {
      assert.ok((await fresh.renderFrame(n)).equals(await reel.renderFrame(n)), `frame ${n}`);
    } finally {
      await fresh.close();
    }
  }
});
