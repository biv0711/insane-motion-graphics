// node render.mjs --proof | --sheet | --final   [--vertical] [--from 2 --to 4] [--at 2.4,5.6] [--serve]
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const root = dirname(fileURLToPath(import.meta.url));
const has = (f) => process.argv.includes('--' + f);
const val = (f) => { const i = process.argv.indexOf('--' + f); return i < 0 ? undefined : process.argv[i + 1]; };

const mode = has('final') ? 'final' : has('sheet') ? 'sheet' : has('at') ? 'at' : 'proof';
const set = {
  proof: { long: 960, fps: 24, samples: 1 },
  sheet: { long: 480, fps: 2, samples: 1 },
  at: { long: 1920, fps: 1, samples: 8 },
  final: { long: 1920, fps: 60, samples: 8 },
}[mode];
const short = Math.round((set.long * 9) / 16 / 2) * 2;
const [w, h] = has('vertical') ? [short, set.long] : [set.long, short];

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = normalize(join(root, path === '/' ? 'index.html' : path));
  if (!file.startsWith(root + sep)) return res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(has('serve') ? 4173 : 0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}`;

if (has('serve')) {
  console.log(`Live preview: ${url}/${has('vertical') ? '?w=720&h=1280' : ''}   (Ctrl+C to stop)`);
} else {
  const browser = await puppeteer.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    const problems = [];
    page.on('pageerror', (e) => problems.push(e.message));
    await page.goto(`${url}/?render&w=${w}&h=${h}`);
    await page.waitForFunction('window.film', { timeout: 60000 }).catch(() => {
      throw new Error('The film did not load. ' + problems.join(' | '));
    });
    const seconds = await page.evaluate(() => window.film.seconds);
    const grab = async (t) => Buffer.from(await page.evaluate((t, n, sh) => {
      window.draw(t, n, sh);
      return document.getElementById('out').toDataURL('image/jpeg', 0.96).split(',')[1];
    }, t, set.samples, 0.5 / set.fps), 'base64');

    await mkdir(join(root, 'out'), { recursive: true });
    const name = (n) => join(root, 'out', n + (has('vertical') ? '-vertical' : ''));

    let times, target, filters;
    if (mode === 'at') {
      times = val('at').split(',').map(Number);
      target = name('still') + '-%02d.png'; filters = [];
    } else {
      const from = +(val('from') ?? 0), to = Math.min(seconds, +(val('to') ?? seconds));
      const fps = +(val('fps') ?? set.fps);
      times = Array.from({ length: Math.max(1, Math.round((to - from) * fps)) }, (_, i) => from + i / fps);
      set.fps = fps;
      if (mode === 'sheet') {
        const cols = has('vertical') ? 8 : 4;
        target = name('sheet') + '.png';
        filters = ['-vf', `tile=${cols}x${Math.ceil(times.length / cols)}:padding=6`, '-frames:v', '1'];
      } else {
        target = name(mode) + '.mp4';
        filters = ['-c:v', 'libx264', '-crf', mode === 'final' ? '15' : '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
      }
    }
    if (times.some((t) => !Number.isFinite(t))) throw new Error('Times must be numbers, for example --at 2.4,5.6');

    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(set.fps), '-i', '-', ...filters, target], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((ok, no) => {
      ff.on('error', () => no(new Error('FFmpeg is missing. Install it first (macOS: brew install ffmpeg).')));
      ff.on('close', (c) => (c ? no(new Error('FFmpeg stopped with code ' + c)) : ok()));
    });
    done.catch(() => {});
    ff.stdin.on('error', () => {});
    const began = Date.now();
    for (const [i, t] of times.entries()) {
      const frame = await grab(t);
      if (ff.exitCode !== null) break;
      if (!ff.stdin.write(frame)) await Promise.race([new Promise((ok) => ff.stdin.once('drain', ok)), done]);
      if (i === 9) console.log(`About ${Math.ceil(((Date.now() - began) / 10) * times.length / 1000)} s for ${times.length} frames`);
    }
    ff.stdin.end();
    await done;
    console.log('Saved', target.replace('%02d', '01'), `(${w}x${h}, ${times.length} frames)`);
  } finally {
    await browser.close();
    server.close();
  }
}
