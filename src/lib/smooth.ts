// Pen smoothing. A "One Euro" filter removes hand wobble when you write slowly, but lets
// fast strokes through almost untouched, so the ink never trails behind the Pencil tip.

export type SmoothLevel = 'off' | 'light' | 'strong';

export const SMOOTH_LEVELS: SmoothLevel[] = ['off', 'light', 'strong'];

interface Params {
  /** Lower = smoother when moving slowly. */
  minCutoff: number;
  /** Higher = follows fast movement more closely. */
  beta: number;
}

const PARAMS: Record<Exclude<SmoothLevel, 'off'>, Params> = {
  light: { minCutoff: 1.2, beta: 0.07 },
  strong: { minCutoff: 0.6, beta: 0.04 },
};

const D_CUTOFF = 1;

function alpha(cutoff: number, dt: number): number {
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / dt);
}

class LowPass {
  private last: number | null = null;
  next(value: number, a: number): number {
    this.last = this.last === null ? value : this.last + a * (value - this.last);
    return this.last;
  }
  get value(): number | null {
    return this.last;
  }
}

/** Smooths one stroke's points as they arrive. Make a new one for every stroke. */
export class PointSmoother {
  private readonly params: Params | null;
  private x = new LowPass();
  private y = new LowPass();
  private dx = new LowPass();
  private dy = new LowPass();
  private pressure = new LowPass();
  private lastRaw: { x: number; y: number; t: number } | null = null;

  constructor(level: SmoothLevel) {
    this.params = level === 'off' ? null : PARAMS[level];
  }

  /** t is a time in milliseconds. Returns the smoothed position and a steadier pressure (0 to 9). */
  filter(x: number, y: number, pressure: number, t: number): { x: number; y: number; pressure: number } {
    if (!this.params) return { x, y, pressure };
    const prev = this.lastRaw;
    this.lastRaw = { x, y, t };
    if (!prev) {
      this.x.next(x, 1);
      this.y.next(y, 1);
      this.dx.next(0, 1);
      this.dy.next(0, 1);
      return { x, y, pressure: this.pressure.next(pressure, 1) };
    }
    // Real pens report about every 4 ms; guard against identical or out-of-order timestamps.
    const dt = Math.max((t - prev.t) / 1000, 0.002);
    const ad = alpha(D_CUTOFF, dt);
    const vx = this.dx.next((x - prev.x) / dt, ad);
    const vy = this.dy.next((y - prev.y) / dt, ad);
    const speed = Math.hypot(vx, vy);
    const a = alpha(this.params.minCutoff + this.params.beta * speed, dt);
    return {
      x: this.x.next(x, a),
      y: this.y.next(y, a),
      pressure: this.pressure.next(pressure, alpha(2.5, dt)),
    };
  }
}

/** Evens out pen widths along a stroke so thickness changes flow instead of stepping. */
export function smoothWidths(widths: number[], radius = 2): number[] {
  const n = widths.length;
  if (n < 3) return widths.slice();
  const out = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    let weight = 0;
    for (let k = -radius; k <= radius; k++) {
      const j = i + k;
      if (j < 0 || j >= n) continue;
      const w = radius + 1 - Math.abs(k);
      sum += widths[j] * w;
      weight += w;
    }
    out[i] = sum / weight;
  }
  return out;
}
