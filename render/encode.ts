import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export interface Encoder {
  write(png: Buffer): Promise<void>;
  finish(): Promise<void>;
}

export function encode(out: string, fps: number): Encoder {
  mkdirSync(dirname(out), { recursive: true });
  const ffmpeg = spawn(
    process.env.FFMPEG_PATH ?? 'ffmpeg',
    [
      '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'png', '-i', '-',
      // players read HD video as BT.709, so convert with that matrix and say so
      '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709',
      '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out,
    ],
    { stdio: ['pipe', 'ignore', 'pipe'] },
  );

  let stderr = '';
  ffmpeg.stderr.on('data', (chunk: Buffer) => {
    stderr = (stderr + chunk).slice(-2000);
  });
  // a broken pipe says less than the exit of ffmpeg, which `exited` reports
  ffmpeg.stdin.on('error', () => {});

  const exited = new Promise<void>((resolve, reject) => {
    ffmpeg.on('error', (e: NodeJS.ErrnoException) => {
      reject(e.code === 'ENOENT' ? new Error('ffmpeg not found: install it or point FFMPEG_PATH at it') : e);
    });
    ffmpeg.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}\n${stderr.trim()}`));
    });
  });
  exited.catch(() => {});

  return {
    async write(png) {
      if (ffmpeg.stdin.write(png)) return;
      await Promise.race([new Promise((drained) => ffmpeg.stdin.once('drain', drained)), exited]);
    },
    async finish() {
      ffmpeg.stdin.end();
      await exited;
    },
  };
}
