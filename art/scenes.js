// Every moving picture in the README. Each scene is a pure function of time and loops cleanly.
import { mix, span, settle, swing, seeded } from '../skills/motion-director/template/src/time.js';
import { word } from '../skills/motion-director/template/src/shapes.js';

export const INK = { coral: '#ff5a36', amber: '#ffb020', cream: '#f4f1ea', teal: '#2ec4b6', night: '#2b3444' };
const MIXED = [INK.coral, INK.amber, INK.cream, INK.teal];
const TAU = Math.PI * 2;
const luck = (n, seed) => { const r = seeded(seed); return Array.from({ length: n }, () => ({ a: r(), b: r(), c: r(), d: r() })); };
const smooth = (k) => k * k * (3 - 2 * k);
const bump = (k) => Math.sin(Math.PI * k);

// ---------- hero: INSANE > ocean > MOTION > towers > GRAPHICS > galaxy > INSANE ----------
function hero() {
  const count = 1600, L = luck(count, 11);
  const words = [['INSANE', INK.coral], ['MOTION', INK.amber], ['GRAPHICS', INK.teal]].map(([w, ink]) => ({ ...word(count, w, 10.4), ink }));
  const asWord = (w) => (i) => { const p = w.points[i]; return p ? { p, s: w.size * 0.94, ink: w.ink } : { p: [(L[i].a - 0.5) * 16, (L[i].b - 0.5) * 9, -6], s: 0, ink: w.ink }; };
  const cols = 52;
  const ocean = (i, t) => {
    const x = ((i % cols) - cols / 2) * 0.46, z = (Math.floor(i / cols) - 15) * 0.46;
    return { p: [x, Math.sin(x * 0.8 + t * 3) * 0.5 + Math.sin(z * 1.1 - t * 2.2) * 0.4 - 0.6, z], s: 0.4, ink: MIXED[Math.floor(L[i].d * 4)] };
  };
  const towers = (i, t) => {
    const [from, per, x0, z0, h] = i < 720 ? [0, 36, 0, 0, 0] : i < 1184 ? [720, 32, -4.3, -1.6, 1] : [1184, 32, 4.4, -1.2, 2];
    const side = per / 4, n = (i - from) % per, ring = Math.floor((i - from) / per), g = 0.3;
    const wall = Math.floor(n / side), a = ((n % side) - side / 2) * g, b = (side * g) / 2;
    const [x, z] = [[a, -b], [b, a], [-a, b], [-b, -a]][wall];
    const r = ring * 0.07 * (h === 1 ? -1 : 1) + t * 0.5;
    return { p: [x0 + x * Math.cos(r) - z * Math.sin(r), ring * 0.3 - 3.0, z0 + x * Math.sin(r) + z * Math.cos(r)], s: 0.275, ry: -r, ink: MIXED[Math.floor(L[i].d * 4)] };
  };
  const galaxy = (i, t) => {
    const r = 0.5 + Math.sqrt(L[i].a) * 6.4, arm = Math.floor(L[i].b * 3) / 3 * TAU, a = arm + r * 0.75 + (L[i].c - 0.5) * 0.95 + t * 1.5;
    return { p: [Math.cos(a) * r, (L[i].d - 0.5) * 1.5 * Math.exp(-r * 0.35), Math.sin(a) * r], s: 0.13 + L[i].c * 0.2, ry: a, ink: r < 2.6 ? INK.cream : MIXED[Math.floor(L[i].d * 4)] };
  };
  const stops = [asWord(words[0]), ocean, asWord(words[1]), towers, asWord(words[2]), galaxy];
  const eyes = [[-1.1, 0.4, 9.7], [2.2, 1.5, 6.0], [1.2, -0.4, 9.7], [-3.4, -2.3, 11.4], [-0.9, 0.5, 9.7], [1.5, 6.8, 9.4]];
  const aims = [[0, 0, 0], [0, -0.3, 0], [0, 0, 0], [0, 0.1, 0], [0, 0, 0], [0, -0.3, 0]];
  return {
    size: [1000, 400], seconds: 12, count, fov: 30, path: { eyes, aims },
    block(i, t, o) {
      const k = Math.floor(t / 2) % 6, late = L[i].a * 0.3;
      const go = swing(span(t - k * 2, 0.95 + late, 1.68 + late));
      const a = stops[k](i, t), b = stops[(k + 1) % 6](i, t), air = bump(go);
      o.x = mix(a.p[0], b.p[0], go) + air * (L[i].b - 0.5) * 2.4;
      o.y = mix(a.p[1], b.p[1], go) + air * (L[i].c - 0.35) * 2.6;
      o.z = mix(a.p[2], b.p[2], go) + air * (L[i].d - 0.3) * 2.6;
      o.s = mix(a.s, b.s, go);
      o.ry = mix(a.ry ?? 0, b.ry ?? 0, go) + go * TAU; o.rx = go * TAU * (L[i].b > 0.5 ? 1 : -1);
      o.ink = a.ink; o.ink2 = b.ink; o.k = go;
      if (k % 2 === 0) { // light runs across each finished word
        const run = span(t - k * 2, 0.1 + (a.p[0] + 5.2) * 0.055, 0.42 + (a.p[0] + 5.2) * 0.055);
        o.flash = bump(run) * 0.9; o.z += bump(run) * 0.5;
      }
    },
  };
}

// ---------- a split-flap board, used for the headings and the HyperFrames tile ----------
const GLYPH = {
  A: '01110100011000111111100011000110001', E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000',
  H: '10001100011000111111100011000110001', I: '11111001000010000100001000010011111', K: '10001100101010011000101001001010001',
  L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001', N: '10001110011010110011100011000110001',
  P: '11110100011000111110100001000010000', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110',
  T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110', Y: '10001100010101000100001000010000100', ' ': '0'.repeat(35),
};
const lit = (text, c, r) => { // is this cell part of the text?
  const g = Math.floor(c / 6), x = c - g * 6;
  return c >= 0 && x < 5 && r >= 0 && r < 7 && g < text.length && GLYPH[text[g]].replace(/ /g, '')[r * 5 + x] === '1';
};
function board({ size, cols, rows, pages, inks, seconds, eye, fov = 30, sway = 0.5 }) {
  const at = (n, c, r) => { const w = pages[n].length * 6 - 1; return lit(pages[n], c - Math.floor((cols - w) / 2), r - Math.floor((rows - 7) / 2)); };
  const each = seconds / pages.length;
  return {
    size, seconds, count: cols * rows, fov,
    camera: (t) => ({ eye: [Math.sin((t / seconds) * TAU) * sway, Math.cos((t / seconds) * TAU) * sway * 0.4 + 0.2, eye], aim: [0, 0, 0] }),
    block(i, t, o) {
      const c = i % cols, r = Math.floor(i / cols), n = Math.floor(t / each) % pages.length, next = (n + 1) % pages.length;
      const from = each - 1.25 + (c / cols) * 0.6 + r * 0.02, go = swing(span(t - n * each, from, from + 0.5));
      const now = at(n, c, r), then = at(next, c, r);
      o.x = c - (cols - 1) / 2; o.y = (rows - 1) / 2 - r; o.s = 0.9; o.rx = go * Math.PI;
      const up = go < 0.5 ? now : then;
      o.z = (up ? 0.45 : 0) + bump(go) * 1.1;
      o.ink = up ? inks[go < 0.5 ? n : next] : INK.night;
    },
  };
}

// ---------- one small scene per tool ----------
const tile = { size: [480, 270], seconds: 4 };

function clapper() { // Motion Director
  const W = 14, H = 8, count = W * (H + 2);
  return { ...tile, count, fov: 30, camera: (t) => ({ eye: [2.5 + Math.sin(t * TAU / 4) * 1.5, 2.6, 33], aim: [0, 3.0, 0] }),
    block(i, t, o) {
      const c = i % W, r = Math.floor(i / W), x = c - (W - 1) / 2;
      const open = smooth(span(t, 0.7, 2.2)) * (1 - span(t, 2.45, 2.6) ** 3), hit = t > 2.6 ? Math.exp(-(t - 2.6) * 4.5) * Math.sin((t - 2.6) * 26) : 0;
      o.s = 0.92; o.x = x; o.z = 0;
      if (r === 0) { // the arm swings on a hinge at the left end
        const a = open * 0.46; o.x = -W / 2 + 0.5 + c * Math.cos(a); o.y = 5.2 + c * Math.sin(a) + Math.abs(hit) * 0.3; o.rz = a;
        o.ink = Math.floor((c + 1) / 2) % 2 ? INK.cream : INK.coral;
      } else if (r === 1) { o.y = 4.15 - Math.abs(hit) * 0.2; o.ink = Math.floor(c / 2) % 2 ? INK.coral : INK.cream; }
      else {
        const wave = t > 2.6 ? Math.exp(-(t - 2.6) * 3) * Math.sin((t - 2.6) * 18 - (r + Math.abs(x)) * 0.7) * span(t, 2.6, 2.75) : 0;
        o.y = 4.6 - r; o.z = wave * 1.6;
        o.ink = (r === 4 && c > 1 && c < 9) || (r === 6 && c > 1 && c < 12) || (r === 8 && c > 1 && c < 6) ? INK.cream : INK.teal;
      }
    } };
}

function globe() { // Atlas Motion
  const count = 620;
  return { ...tile, count, fov: 30, camera: () => ({ eye: [0, 1.6, 12.5], aim: [0, 0, 0] }),
    block(i, t, o) {
      const y = 1 - (i / (count - 1)) * 2, ring = Math.sqrt(1 - y * y), a = i * 2.39996 + (t / 4) * TAU;
      const base = i * 2.39996, wave = Math.sin(base * 3 % TAU + y * 5 - (t / 4) * TAU * 2);
      const r = 2.45 + Math.max(0, wave) * 0.45;
      o.x = Math.cos(a) * ring * r; o.y = y * r; o.z = Math.sin(a) * ring * r; o.s = 0.2 + Math.max(0, wave) * 0.09;
      o.ry = -a; o.rz = Math.asin(y); o.ink = wave > 0.35 ? INK.amber : wave > -0.3 ? INK.coral : INK.teal;
    } };
}

function strip() { // FFmpeg: a clip is cut out and the ends join
  const A = 7, C = 5, rows = 7, segs = 9, count = segs * (A + C) * rows;
  return { ...tile, seconds: 3, count, fov: 30, camera: () => ({ eye: [-3.2, 2.6, 24], aim: [0, 0.5, 0] }),
    block(i, t, o) {
      const col = Math.floor(i / rows), r = i % rows, seg = Math.floor(col / (A + C)) - 4, inner = col % (A + C), cut = inner < C;
      const g = 1 - swing(span(t, 0.75, 1.45)), c0 = -(C / 2 + A) * swing(span(t, 1.05, 2.3));
      let x = 0; o.s = 0.92; o.y = 3 - r; o.z = 0; // each group is [cut clip][kept clip]
      if (seg === 0 && cut) { const lift = swing(span(t, 0.35, 1.2)); x = c0 + (inner - (C - 1) / 2); o.y += lift * 8; o.rz = lift * 0.5 * (inner - 2) * 0.3; o.s *= 1 - span(t, 0.95, 1.25); }
      else if (seg >= 0) x = c0 + g * C / 2 + seg * (A + C) - (cut ? C : 0) + (cut ? inner : inner - C) + 0.5;
      else if (cut) { o.s = 0; }
      else x = c0 - g * C / 2 + (seg + 1) * A - A + (inner - C) + 0.5;
      o.x = x; o.z = Math.sin(x * 0.22) * 1.6; o.ry = -Math.cos(x * 0.22) * 0.32;
      const hole = r === 0 || r === 6;
      if (hole && inner % 2) o.s = 0;
      o.ink = hole ? INK.cream : cut ? INK.coral : INK.teal;
    } };
}

function voice() { // Whisper: a voice turns into a word
  const cols = 30, rows = 9, count = cols * rows, w = word(count, 'HELLO', 9), L = luck(count, 5);
  return { ...tile, count, fov: 30, camera: (t) => ({ eye: [Math.sin(t * TAU / 4) * 1.2, 0.5, 14.6], aim: [0, 0, 0] }),
    block(i, t, o) {
      const c = i % cols, r = Math.floor(i / cols) - 4, late = (c / cols) * 0.35;
      const go = swing(span(t, 1.15 + late, 1.7 + late)) * (1 - swing(span(t, 3.1 + late, 3.6 + late)));
      const loud = (1.2 + 3.1 * Math.abs(Math.sin(c * 0.9 + t * TAU * 1.5) * Math.cos(c * 0.37 - t * TAU * 0.5))) * bump((c + 0.5) / cols);
      const p = w.points[i], x = (c - (cols - 1) / 2) * 0.33, on = Math.max(0, Math.min(1, loud - Math.abs(r) + 0.5));
      o.x = mix(x, p ? p[0] : x, go); o.y = mix(r * 0.33, p ? p[1] : 0, go) + bump(go) * (L[i].a - 0.5); o.z = (p ? p[2] : 0) * go + bump(go) * L[i].b * 2;
      o.s = mix(0.3 * on, p ? w.size * 0.94 : 0, go); o.rx = go * TAU; o.ink = Math.abs(r) > 2 ? INK.coral : INK.amber; o.ink2 = INK.cream; o.k = go;
    } };
}

function ripple() { // Earshot: one hit, and the sound spreads
  const cols = 30, rows = 22, count = cols * rows + 1;
  return { ...tile, seconds: 2.4, count, fov: 30, camera: () => ({ eye: [0, 8.6, 14.5], aim: [0, 0.1, 0.4] }),
    block(i, t, o) {
      if (i === count - 1) { const k = t / 2.4, h = 4 * k * (1 - k); o.y = 0.75 + h * 3.0; o.s = 0.85; o.rx = k * Math.PI; o.rz = k * Math.PI / 2; o.ink = INK.cream; return; }
      const x = ((i % cols) - (cols - 1) / 2) * 0.46, z = (Math.floor(i / cols) - (rows - 1) / 2) * 0.46, d = Math.hypot(x, z);
      let y = 0;
      for (const age of [t, t + 2.4]) { const e = d - age * 3.3; y += Math.exp(-e * e * 1.6) * Math.exp(-age * 0.75) * 1.5; }
      y -= Math.exp(-d * d * 1.5) * Math.exp(-t * 5) * 0.7;
      o.x = x; o.z = z; o.y = y; o.s = 0.42; o.ink = INK.night; o.ink2 = y > 0.75 ? INK.amber : INK.teal; o.k = Math.min(1, Math.max(0, y * 2.2));
    } };
}

function frames() { // YT-DLP: a video becomes a sheet of frames
  const tri = [], sheet = [];
  for (let r = 0; r < 15; r++) for (let c = 0; c < 14; c++) if (Math.abs(r - 7) <= 7 - c * 0.5 + 0.01) tri.push([c - 5, 7 - r]);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) sheet.push([(x - 1.5) * 5.1 + c - 1.5, (1 - y) * 4.3 + 1 - r, y * 4 + x]);
  const count = Math.max(tri.length, sheet.length), L = luck(count, 9);
  return { ...tile, count, fov: 30, camera: (t) => ({ eye: [Math.sin(t * TAU / 4) * 3, 1.5, 34], aim: [0, 0, 0] }),
    block(i, t, o) {
      const a = tri[i], b = sheet[i], n = b ? b[2] : 0, late = n * 0.045 + L[i].a * 0.1;
      const go = swing(span(t, 0.7 + late, 1.35 + late)) * (1 - swing(span(t, 2.9 + late * 0.6, 3.5 + late * 0.6)));
      const beat = t < 0.7 ? bump(span(t, 0.15, 0.6)) * 0.12 : 0, A2 = a ?? [0, 0], B2 = b ?? [A2[0], A2[1]];
      const pulse = bump(span(t, 1.95 + n * 0.06, 2.3 + n * 0.06));
      o.x = mix(A2[0] * (1 + beat), B2[0], go); o.y = mix(A2[1] * (1 + beat), B2[1], go); o.z = bump(go) * (2 + L[i].b * 6) + pulse * 1.3;
      o.s = mix(a ? 0.92 : 0, b ? 0.92 : 0, go); o.ry = go * TAU; o.rx = go * TAU * (L[i].c > 0.5 ? 1 : 0);
      o.ink = INK.coral; o.ink2 = MIXED[(n * 7 + Math.floor(n / 4)) % 4]; o.k = go; o.flash = pulse * 0.6;
    } };
}

const heading = (text) => board({ size: [1000, 116], cols: 78, rows: 9, pages: [text, text], inks: [INK.coral, INK.amber], seconds: 5, eye: 19.5, sway: 0 });
export const scenes = {
  hero,
  hyperframes: () => board({ ...tile, cols: 43, rows: 25, pages: ['HYPER', 'FRAMES'], inks: [INK.coral, INK.amber], eye: 43, sway: 5 }),
  'motion-director': clapper, 'atlas-motion': globe, ffmpeg: strip, whisper: voice, earshot: ripple, 'yt-dlp': frames,
  'heading-install': () => heading('INSTALL'), 'heading-skills': () => heading('THE SKILLS'), 'heading-use': () => heading('USE IT'),
};
