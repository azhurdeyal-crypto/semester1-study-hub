import { describe, expect, it } from 'vitest';
import { closeBrackets, evaluate, formatNumber } from '../lib/calc';

const val = (s: string, o: Parameters<typeof evaluate>[1] = {}) => {
  const r = evaluate(s, o);
  if (!r.ok) throw new Error(`"${s}" failed: ${r.error}`);
  return r.value;
};
const err = (s: string, o: Parameters<typeof evaluate>[1] = {}) => {
  const r = evaluate(s, o);
  return r.ok ? null : r.error;
};

describe('calculator: arithmetic', () => {
  it('follows the order of operations', () => {
    expect(val('2+3×4')).toBe(14);
    expect(val('(2+3)×4')).toBe(20);
    expect(val('36 ÷ (2 + 4) × 3 − 2^2')).toBe(14);
    expect(val('10-4-3')).toBe(3);
    expect(val('100/5/2')).toBe(10);
  });

  it('handles powers, negatives and right-to-left exponents', () => {
    expect(val('2^3^2')).toBe(512);
    expect(val('-2^2')).toBe(-4);
    expect(val('2^-1')).toBe(0.5);
    expect(val('(-2)^2')).toBe(4);
    expect(val('3--2')).toBe(5);
    expect(val('2^0.5')).toBeCloseTo(Math.SQRT2, 12);
  });

  it('multiplies when you write things side by side', () => {
    expect(val('2(3+4)')).toBe(14);
    expect(val('3π')).toBeCloseTo(9.42477796, 6);
    expect(val('2√9')).toBe(6);
    expect(val('(1+1)(2+2)')).toBe(8);
  });

  it('supports percent and factorial', () => {
    expect(val('50%')).toBe(0.5);
    expect(val('200×10%')).toBe(20);
    expect(val('5!')).toBe(120);
    expect(val('0!')).toBe(1);
    expect(val('3!+2')).toBe(8);
  });

  it('closes missing brackets', () => {
    expect(closeBrackets('(2+(3')).toBe('(2+(3))');
    expect(val('(2+3')).toBe(5);
    expect(val('2×(3+4')).toBe(14);
  });

  it('uses the previous answer', () => {
    expect(val('Ans×2', { ans: 21 })).toBe(42);
  });
});

describe('calculator: functions', () => {
  it('square roots, cube roots and absolute value', () => {
    expect(val('√(16)')).toBe(4);
    expect(val('√16')).toBe(4);
    expect(val('√(2)^2')).toBeCloseTo(2, 12);
    expect(val('cbrt(27)')).toBeCloseTo(3, 12);
    expect(val('abs(-7)')).toBe(7);
  });

  it('works in degrees by default and in radians when asked', () => {
    expect(val('sin(30)')).toBeCloseTo(0.5, 12);
    expect(val('cos(60)')).toBeCloseTo(0.5, 12);
    expect(val('tan(45)')).toBeCloseTo(1, 12);
    expect(val('sin(180)')).toBe(0);
    expect(val('cos(90)')).toBe(0);
    expect(val('sin(π/6)', { angle: 'rad' })).toBeCloseTo(0.5, 12);
    expect(val('asin(0.5)')).toBeCloseTo(30, 10);
    expect(val('atan(1)', { angle: 'rad' })).toBeCloseTo(Math.PI / 4, 12);
  });

  it('logarithms', () => {
    expect(val('ln(e)')).toBeCloseTo(1, 12);
    expect(val('log(1000)')).toBe(3);
    expect(val('log(2)')).toBeCloseTo(0.30103, 5);
    expect(val('ln(1)')).toBe(0);
  });
});

describe('calculator: mistakes give a friendly message', () => {
  it('rejects divide by zero, bad maths and unfinished input', () => {
    expect(err('1/0')).toBe("Can't divide by zero");
    expect(err('√(-4)')).toBe('Not a real number');
    expect(err('ln(0)')).toBe('Not a real number');
    expect(err('tan(90)')).toBe('Undefined');
    expect(err('asin(2)')).toBe('Not a real number');
    expect(err('2.5!')).toBe('Factorial needs a whole number');
    expect(err('(-1)!')).toBe('Factorial needs a whole number');
    expect(err('2+')).not.toBeNull();
    expect(err('')).not.toBeNull();
    expect(err('2)')).not.toBeNull();
    expect(err('1.2.3')).not.toBeNull();
    expect(err('2 $ 3')).not.toBeNull();
    expect(err('hello(2)')).not.toBeNull();
  });

  it('never runs code', () => {
    expect(err('alert(1)')).not.toBeNull();
    expect(err('process.exit()')).not.toBeNull();
    expect(err('constructor')).not.toBeNull();
  });
});

describe('calculator: number display', () => {
  it('removes floating-point noise', () => {
    expect(formatNumber(0.1 + 0.2)).toBe('0.3');
    expect(formatNumber(1 / 3)).toBe('0.333333333333');
    expect(formatNumber(14)).toBe('14');
    expect(formatNumber(-0.5)).toBe('-0.5');
    expect(formatNumber(0)).toBe('0');
  });

  it('uses E notation for very large and very small numbers', () => {
    expect(formatNumber(1.5e15)).toBe('1.5E15');
    expect(formatNumber(2e-12)).toBe('2E-12');
    expect(formatNumber(1e12)).toBe('1E12');
  });
});
