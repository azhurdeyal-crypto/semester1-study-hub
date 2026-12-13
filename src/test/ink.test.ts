import { describe, expect, it } from 'vitest';
import { INK_MIN_HEIGHT, emptyDoc, eraseAt, isEmpty, isInkDoc, neededHeight, simplify, strokeBounds, strokeHit, type Stroke } from '../lib/ink';

const line = (x0: number, y0: number, x1: number, y1: number, steps = 10): Stroke => {
  const p: number[] = [];
  for (let i = 0; i <= steps; i++) p.push(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), 5);
  return { c: 'k', w: 4, p };
};

describe('ink strokes', () => {
  it('simplify keeps the ends and drops near-duplicate points', () => {
    const pts = [0, 0, 5, 0, 0, 5, 1, 0, 5, 100, 100, 5, 100, 101, 5, 200, 200, 5];
    const out = simplify(pts, 5);
    expect(out.slice(0, 3)).toEqual([0, 0, 5]);
    expect(out.slice(-3)).toEqual([200, 200, 5]);
    expect(out.length).toBeLessThan(pts.length);
    expect(out.length % 3).toBe(0);
  });

  it('simplify leaves tiny strokes alone', () => {
    expect(simplify([1, 2, 3, 4, 5, 6])).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('computes bounds including the pen width', () => {
    const b = strokeBounds(line(10, 20, 110, 220));
    expect(b.x0).toBe(6);
    expect(b.y1).toBe(224);
  });

  it('hits strokes near the eraser and misses far ones', () => {
    const s = line(0, 0, 100, 0);
    expect(strokeHit(s, 50, 10, 12)).toBe(true);
    expect(strokeHit(s, 50, 60, 12)).toBe(false);
    expect(strokeHit({ c: 'k', w: 4, p: [10, 10, 5] }, 12, 12, 5)).toBe(true); // a single dot
  });

  it('erases only the strokes touched, and returns the same array if none are', () => {
    const a = line(0, 0, 100, 0);
    const b = line(0, 300, 100, 300);
    const all = [a, b];
    expect(eraseAt(all, 50, 4, 10)).toEqual([b]);
    expect(eraseAt(all, 500, 500, 10)).toBe(all);
  });

  it('grows the page to fit low strokes, never below the minimum', () => {
    const doc = emptyDoc();
    expect(neededHeight(doc)).toBe(INK_MIN_HEIGHT);
    doc.s.push(line(0, 700, 100, 900));
    expect(neededHeight(doc)).toBeGreaterThanOrEqual(1100);
  });

  it('knows empty and valid documents', () => {
    expect(isEmpty(emptyDoc())).toBe(true);
    expect(isInkDoc(emptyDoc())).toBe(true);
    expect(isInkDoc({ v: 2 })).toBe(false);
    expect(isInkDoc(null)).toBe(false);
  });
});
