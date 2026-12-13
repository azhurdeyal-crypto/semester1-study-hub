import { describe, expect, it } from 'vitest';
import { PointSmoother, smoothWidths } from '../lib/smooth';

/** Deterministic wobble so the test never flakes. */
const wobble = (i: number) => Math.sin(i * 12.9898) * 2.5;

function run(level: 'off' | 'light' | 'strong', speedPerMs: number) {
  const s = new PointSmoother(level);
  const raw: number[] = [];
  const out: number[] = [];
  for (let i = 0; i < 200; i++) {
    const x = i * 4 * speedPerMs; // 4 ms between samples, like Apple Pencil
    const y = 300 + wobble(i);
    raw.push(y);
    out.push(s.filter(x, y, 5, i * 4).y);
  }
  return { raw, out, last: s.filter(200 * 4 * speedPerMs, 300, 5, 800) };
}

const spread = (a: number[]) => {
  const mean = a.reduce((s, v) => s + v, 0) / a.length;
  return Math.sqrt(a.reduce((s, v) => s + (v - mean) ** 2, 0) / a.length);
};

describe('pen smoothing', () => {
  it('off passes points straight through', () => {
    const s = new PointSmoother('off');
    expect(s.filter(10.5, 20.5, 7, 0)).toEqual({ x: 10.5, y: 20.5, pressure: 7 });
    expect(s.filter(50, 60, 3, 4)).toEqual({ x: 50, y: 60, pressure: 3 });
  });

  it('the first point is never moved', () => {
    for (const level of ['light', 'strong'] as const) {
      expect(new PointSmoother(level).filter(100, 200, 5, 0)).toEqual({ x: 100, y: 200, pressure: 5 });
    }
  });

  it('removes wobble from a slow, careful line', () => {
    const { raw, out } = run('light', 0.05);
    expect(spread(out.slice(20))).toBeLessThan(spread(raw.slice(20)) * 0.6);
    const strong = run('strong', 0.05);
    expect(spread(strong.out.slice(20))).toBeLessThan(spread(out.slice(20)));
  });

  it('barely lags behind on a fast stroke', () => {
    const s = new PointSmoother('strong');
    let last = { x: 0, y: 0, pressure: 5 };
    let rawX = 0;
    for (let i = 0; i < 100; i++) {
      rawX = i * 4 * 1.5; // 1500 units per second
      last = s.filter(rawX, 100, 5, i * 4);
    }
    expect(rawX - last.x).toBeLessThan(14);
    expect(rawX - last.x).toBeGreaterThanOrEqual(0);
  });

  it('copes with identical or backwards timestamps', () => {
    const s = new PointSmoother('light');
    s.filter(0, 0, 5, 100);
    const a = s.filter(5, 5, 5, 100);
    const b = s.filter(9, 9, 5, 90);
    for (const p of [a, b]) {
      expect(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.pressure)).toBe(true);
    }
  });

  it('smooths pressure so widths do not jump', () => {
    const s = new PointSmoother('light');
    s.filter(0, 0, 1, 0);
    const p = s.filter(1, 0, 9, 4).pressure;
    expect(p).toBeGreaterThan(1);
    expect(p).toBeLessThan(9);
  });
});

describe('smoothWidths', () => {
  it('keeps the length and softens steps', () => {
    const w = [4, 4, 4, 8, 8, 8, 8];
    const out = smoothWidths(w);
    expect(out).toHaveLength(w.length);
    expect(out[3]).toBeGreaterThan(4);
    expect(out[3]).toBeLessThan(8);
  });

  it('leaves very short lists alone', () => {
    expect(smoothWidths([3, 5])).toEqual([3, 5]);
  });
});
