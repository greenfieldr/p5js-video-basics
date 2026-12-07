import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { encode } from '../render/encode';

// 16×16, one colour
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAACXBIWXMAAAABAAAAAQBPJcTWAAAAGUlEQVR4nGNk2P+SgRTAQpLqUQ2jGoaUBgBwkgHmaLpYWwAAAABJRU5ErkJggg==',
  'base64',
);

const dir = mkdtempSync(join(tmpdir(), 'encode-'));
after(() => rmSync(dir, { recursive: true }));

test('frames written to the encoder become a video', async () => {
  const out = join(dir, 'made', 'on', 'demand.mp4');
  const encoder = encode(out, 30);
  for (let i = 0; i < 3; i++) await encoder.write(PNG);
  await encoder.finish();

  const probe = execFileSync('ffprobe', [
    '-v', 'error', '-count_frames', '-select_streams', 'v:0',
    '-show_entries', 'stream=codec_name,pix_fmt,r_frame_rate,nb_read_frames', '-of', 'json', out,
  ]);
  assert.deepEqual(JSON.parse(probe.toString()).streams, [
    { codec_name: 'h264', pix_fmt: 'yuv420p', r_frame_rate: '30/1', nb_read_frames: '3' },
  ]);
});

test('a missing ffmpeg is named in the error', async () => {
  const before = process.env.FFMPEG_PATH;
  process.env.FFMPEG_PATH = join(dir, 'no-ffmpeg-here');
  try {
    const encoder = encode(join(dir, 'never.mp4'), 30);
    await assert.rejects(encoder.finish(), /ffmpeg not found.*FFMPEG_PATH/);
  } finally {
    if (before === undefined) delete process.env.FFMPEG_PATH;
    else process.env.FFMPEG_PATH = before;
  }
});
