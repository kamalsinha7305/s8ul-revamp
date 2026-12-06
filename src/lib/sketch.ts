/** Small, deterministic random source so hand-drawn shapes look the same on every render. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a hash: turns a string (an id, a title) into a seed. */
export function hashString(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/**
 * A hand-drawn rounded rectangle in pixel units: slightly bowed edges, wobbly corners and a stroke
 * that overshoots where it started, like a pen that didn't quite close the loop.
 */
export function roughRect(w: number, h: number, radius: number, rand: () => number, wobble = 1.3): string {
  const r = Math.max(2, Math.min(radius, w / 2 - 1, h / 2 - 1));
  const J = (s = 1) => (rand() - 0.5) * 2 * wobble * s;
  const over = 4 + rand() * 6;
  const p = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
  return [
    `M ${p(r - over * 0.4, J(0.6))}`,
    `Q ${p(w / 2 + J(6), J(1.8))} ${p(w - r + J(), J(0.6))}`,
    `Q ${p(w + J(0.9), J(0.9))} ${p(w + J(0.6), r + J())}`,
    `Q ${p(w + J(1.8), h / 2 + J(6))} ${p(w + J(0.6), h - r + J())}`,
    `Q ${p(w + J(0.9), h + J(0.9))} ${p(w - r + J(), h + J(0.6))}`,
    `Q ${p(w / 2 + J(6), h + J(1.8))} ${p(r + J(), h + J(0.6))}`,
    `Q ${p(J(0.9), h + J(0.9))} ${p(J(0.6), h - r + J())}`,
    `Q ${p(J(1.8), h / 2 + J(6))} ${p(J(0.6), r + J())}`,
    `Q ${p(J(0.9), J(0.9))} ${p(r + J(), J(0.6))}`,
    `L ${p(r + over, J(0.8))}`,
  ].join(" ");
}

/** A wavy, hand-drawn vertical line (used for timeline spines). */
export function roughVLine(h: number, x: number, rand: () => number, amp = 3, step = 140): string {
  let d = `M ${r1(x)} 0`;
  let y = 0;
  while (y < h) {
    const ny = Math.min(h, y + step * (0.7 + rand() * 0.6));
    const cx = x + (rand() - 0.5) * 2 * amp;
    d += ` Q ${r1(cx)} ${r1((y + ny) / 2)} ${r1(x + (rand() - 0.5) * amp * 0.6)} ${r1(ny)}`;
    y = ny;
  }
  return d;
}
