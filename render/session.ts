import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright';
import { createServer } from 'vite';

export interface Reel {
  frames: number;
  fps: number;
  renderFrame(n: number): Promise<Buffer>;
  close(): Promise<void>;
}

export async function openReel(): Promise<Reel> {
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    logLevel: 'silent',
    server: { hmr: false },
  });
  let browser: Browser | undefined;
  const close = async (): Promise<void> => {
    await browser?.close();
    await server.close();
  };

  try {
    await server.listen();
    const origin = new URL(server.resolvedUrls!.local[0]).origin;
    browser = await chromium.launch({ args: ['--force-color-profile=srgb'] });
    const page = await browser.newPage();
    // renders stay offline: p5 would fetch translations for its friendly errors from a CDN
    await page.route((url) => url.origin !== origin, (route) => route.abort());
    await page.goto(origin);
    await page.waitForFunction(() => '__clip' in window, null, { timeout: 15_000 }).catch(() => {
      throw new Error('the sketch did not start: run `npm run dev` and look at the browser console');
    });
    const { frames, fps } = await page.evaluate(() => ({ frames: window.__clip.frames, fps: window.__clip.fps }));

    return {
      frames,
      fps,
      async renderFrame(n) {
        const png = await page.evaluate((i) => window.__clip.renderFrame(i), n);
        return Buffer.from(png, 'base64');
      },
      close,
    };
  } catch (e) {
    await close();
    throw e;
  }
}
