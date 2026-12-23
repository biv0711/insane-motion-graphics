// node render.mjs <scene> [--sheet]     Writes PNG frames to out/<scene>/, then encode.py turns them into a looping WebP.
import http from 'node:http';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';
const here = dirname(fileURLToPath(import.meta.url)), root = dirname(here), [name, ...flags] = process.argv.slice(2);
const sheet = flags.includes('--sheet'), fps = sheet ? 4 : 20, samples = sheet ? 1 : 9;
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = http.createServer(async (req, res) => {
  const file = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!file.startsWith(root + sep)) return res.writeHead(403).end();
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body); } catch { res.writeHead(404).end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await puppeteer.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage(); page.on('pageerror', (e) => console.error(name, e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/art/index.html?render&scene=${name}`);
  await page.waitForFunction('window.film', { timeout: 30000 });
  const n = Math.round((await page.evaluate(() => window.film.seconds)) * fps), dir = join(here, 'out', name + (sheet ? '-sheet' : ''));
  await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true });
  for (let i = 0; i < n; i++) {
    const data = await page.evaluate((t, s, h) => { window.draw(t, s, h); return document.getElementById('out').toDataURL('image/png').split(',')[1]; }, i / fps, samples, 0.5 / fps);
    await writeFile(join(dir, String(i).padStart(4, '0') + '.png'), Buffer.from(data, 'base64'));
  }
  console.log(name, n, 'frames');
} finally { await browser.close(); server.close(); }
