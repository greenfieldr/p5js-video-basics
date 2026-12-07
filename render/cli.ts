import { parseArgs } from 'node:util';
import { encode } from './encode';
import { UsageError, parseRange } from './range';
import { openReel } from './session';

async function render(): Promise<void> {
  const { values } = parseArgs({
    options: { out: { type: 'string', default: 'out/reel.mp4' }, frames: { type: 'string' } },
  });
  const reel = await openReel();
  try {
    const [start, end] = parseRange(values.frames, reel.frames);
    const started = performance.now();
    const encoder = encode(values.out, reel.fps);
    try {
      for (let n = start; n < end; n++) {
        await encoder.write(await reel.renderFrame(n));
        if (process.stdout.isTTY) process.stdout.write(`\rframe ${n + 1 - start} / ${end - start}`);
      }
    } finally {
      await encoder.finish();
    }
    if (process.stdout.isTTY) process.stdout.write('\r');
    const seconds = ((end - start) / reel.fps).toFixed(2);
    const wall = ((performance.now() - started) / 1000).toFixed(1);
    console.log(`${end - start} frames  ${seconds} s  rendered in ${wall} s  ${values.out}`);
  } finally {
    await reel.close();
  }
}

try {
  await render();
} catch (e) {
  const { message, code } = e as Error & { code?: string };
  const usage = e instanceof UsageError || code?.startsWith('ERR_PARSE_ARGS') === true;
  console.error(usage ? `${message}\nusage: npm run render -- [--frames a:b] [--out file.mp4]` : `render failed: ${message}`);
  process.exitCode = usage ? 1 : 2;
}
