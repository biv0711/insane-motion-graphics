// Timing helpers. Every move in the film is a function of time, so any frame can be drawn on its own.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, k) => a + (b - a) * k;

// Progress of a move that starts at `from` and ends at `to`, in seconds.
export const span = (t, from, to) => clamp((t - from) / (to - from));

// Fast start, long settle. Use it for arrivals.
export const settle = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k));

// Slow, fast, slow. Use it for camera moves and shape changes.
export const swing = (k) => (k < 0.5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2);

// Repeatable random numbers. Math.random() would change every render.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
