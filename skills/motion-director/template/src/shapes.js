// Each shape returns one [x, y, z] target per block. The film moves the same blocks from shape to shape.
export function wave(count) {
  const cols = Math.ceil(Math.sqrt(count * 1.8));
  const rows = Math.ceil(count / cols);
  return Array.from({ length: count }, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols);
    return [(c - cols / 2) * 0.34, 0, (r - rows / 2) * 0.34];
  });
}

// A square tower that twists as it rises. The 4th number is the angle each block faces.
export function tower(count) {
  const side = 15, perRing = side * 4, rings = count / perRing, gap = 0.25;
  return Array.from({ length: count }, (_, i) => {
    const ring = Math.floor(i / perRing), n = i % perRing;
    const wall = Math.floor(n / side), along = ((n % side) - side / 2) * gap, half = (side * gap) / 2;
    const [x, z] = [[along, -half], [half, along], [-along, half], [-half, -along]][wall];
    const twist = ring * 0.032, taper = 1 - (ring / rings) * 0.28;
    return [(x * Math.cos(twist) - z * Math.sin(twist)) * taper, (ring - rings / 2) * 0.25,
            (x * Math.sin(twist) + z * Math.cos(twist)) * taper, -twist];
  });
}

// Turns a word into block positions: draw it on a canvas, then keep the filled cells.
export function word(count, text, width) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d', { willReadFrequently: true });
  const font = '900 200px "Arial Black", "Helvetica Neue", Arial, sans-serif';
  g.font = font;
  c.width = Math.ceil(g.measureText(text).width) + 20;
  c.height = 220;
  g.font = font;
  g.textBaseline = 'middle';
  g.fillText(text, 10, 112);
  const px = g.getImageData(0, 0, c.width, c.height).data;

  // Find the finest grid whose cells fit in the number of blocks we have (two layers deep).
  let cells = [], step = 3;
  for (; step < 40; step += 0.25) {
    cells = [];
    for (let y = step / 2; y < c.height; y += step)
      for (let x = step / 2; x < c.width; x += step)
        if (px[(Math.floor(y) * c.width + Math.floor(x)) * 4 + 3] > 128) cells.push([x, y]);
    if (cells.length * 2 <= count) break;
  }
  const scale = width / c.width;
  const size = step * scale;
  const out = Array.from({ length: count }, (_, i) => {
    const cell = cells[i % cells.length];
    const layer = Math.floor(i / cells.length);
    if (layer > 1) return null; // spare block: main.js shrinks it away
    return [(cell[0] - c.width / 2) * scale, (c.height / 2 - cell[1]) * scale, (0.5 - layer) * size];
  });
  return { points: out, size };
}
