// Number base conversion with working, and 8-bit two's complement.
import { randInt, type Rng } from './subnet';

export type Base = 2 | 8 | 10 | 16;

const DIGITS = '0123456789ABCDEF';

export function toBase(n: number, base: Base): string {
  if (!Number.isInteger(n) || n < 0) throw new Error('Enter a whole number of 0 or more.');
  return n.toString(base).toUpperCase();
}

export function isValidIn(s: string, base: Base): boolean {
  const t = s.trim().toUpperCase();
  if (!t) return false;
  const allowed = DIGITS.slice(0, base);
  return [...t].every((ch) => allowed.includes(ch));
}

export function fromBase(s: string, base: Base): number {
  const t = s.trim().toUpperCase();
  if (!isValidIn(t, base)) throw new Error(`"${s}" is not a valid base ${base} number.`);
  let n = 0;
  for (const ch of t) n = n * base + DIGITS.indexOf(ch);
  if (!Number.isSafeInteger(n)) throw new Error('That number is too large.');
  return n;
}

export interface DivisionStep {
  dividend: number;
  quotient: number;
  remainder: number;
  digit: string;
}

/** Repeated division: read the remainders from the bottom up. */
export function divisionSteps(n: number, base: Base): DivisionStep[] {
  if (n === 0) return [{ dividend: 0, quotient: 0, remainder: 0, digit: '0' }];
  const steps: DivisionStep[] = [];
  let cur = n;
  while (cur > 0) {
    const q = Math.floor(cur / base);
    const r = cur % base;
    steps.push({ dividend: cur, quotient: q, remainder: r, digit: DIGITS[r] });
    cur = q;
  }
  return steps;
}

export interface PlaceValueRow {
  digit: string;
  digitValue: number;
  power: number;
  placeValue: number;
  product: number;
}

/** Place-value table for reading a number in the given base. */
export function placeValues(s: string, base: Base): PlaceValueRow[] {
  const t = s.trim().toUpperCase();
  if (!isValidIn(t, base)) throw new Error(`"${s}" is not a valid base ${base} number.`);
  const len = t.length;
  return [...t].map((ch, i) => {
    const power = len - 1 - i;
    const digitValue = DIGITS.indexOf(ch);
    const placeValue = base ** power;
    return { digit: ch, digitValue, power, placeValue, product: digitValue * placeValue };
  });
}

export function groupBinary(bits: string, size = 4): string {
  const padded = bits.padStart(Math.ceil(bits.length / size) * size, '0');
  return padded.match(new RegExp(`.{${size}}`, 'g'))!.join(' ');
}

// ---------------------------------------------------------------------------
// Two's complement (8-bit)
// ---------------------------------------------------------------------------

export const TC_MIN = -128;
export const TC_MAX = 127;

export interface TwosComplementEncode {
  bits: string;
  steps: string[];
}

export function encodeTwos(n: number): TwosComplementEncode {
  if (!Number.isInteger(n) || n < TC_MIN || n > TC_MAX) {
    throw new Error('8-bit two\'s complement holds whole numbers from −128 to 127.');
  }
  if (n >= 0) {
    const bits = n.toString(2).padStart(8, '0');
    return { bits, steps: [`${n} is not negative, so write it in binary with 8 bits: ${bits}.`] };
  }
  const pos = (-n).toString(2).padStart(8, '0');
  const inv = [...pos].map((b) => (b === '0' ? '1' : '0')).join('');
  const bits = ((parseInt(inv, 2) + 1) & 255).toString(2).padStart(8, '0');
  return {
    bits,
    steps: [
      `Write ${-n} in 8-bit binary: ${pos}.`,
      `Invert every bit: ${inv}.`,
      `Add 1: ${bits}.`,
    ],
  };
}

export interface TwosComplementDecode {
  value: number;
  steps: string[];
}

export function decodeTwos(bits: string): TwosComplementDecode {
  const t = bits.replace(/\s+/g, '');
  if (!/^[01]{8}$/.test(t)) throw new Error('Enter exactly 8 bits, for example 10110100.');
  const raw = parseInt(t, 2);
  if (t[0] === '0') return { value: raw, steps: [`The leading bit is 0, so the number is positive: ${raw}.`] };
  const value = raw - 256;
  const inv = [...t].map((b) => (b === '0' ? '1' : '0')).join('');
  const plus1 = parseInt(inv, 2) + 1;
  return {
    value,
    steps: [
      `The leading bit is 1, so the number is negative.`,
      `Invert every bit: ${inv}.`,
      `Add 1: ${plus1.toString(2).padStart(8, '0')} = ${plus1}.`,
      `So the value is −${plus1}. (Check: ${raw} − 256 = ${value}.)`,
    ],
  };
}

// ---------------------------------------------------------------------------
// Drills
// ---------------------------------------------------------------------------

export type BaseDrill =
  | { kind: 'convert'; from: Base; to: Base; value: number; question: string; answer: string }
  | { kind: 'encode'; value: number; question: string; answer: string }
  | { kind: 'decode'; bits: string; question: string; answer: string };

const BASE_NAME: Record<Base, string> = { 2: 'binary', 8: 'octal', 10: 'decimal', 16: 'hexadecimal' };
export const baseName = (b: Base) => BASE_NAME[b];

export function makeBaseDrill(rng: Rng): BaseDrill {
  const r = rng();
  if (r < 0.6) {
    const pairs: Array<[Base, Base]> = [
      [10, 2], [2, 10], [10, 16], [16, 10], [2, 16], [16, 2], [10, 8], [8, 10],
    ];
    const [from, to] = pairs[Math.floor(rng() * pairs.length)];
    const max = from === 2 || to === 2 ? 255 : 1000;
    const n = randInt(rng, 5, max);
    const src = toBase(n, from);
    return {
      kind: 'convert',
      from,
      to,
      value: n,
      question: `Convert ${src} (${BASE_NAME[from]}) to ${BASE_NAME[to]}.`,
      answer: toBase(n, to),
    };
  }
  if (r < 0.8) {
    const value = randInt(rng, TC_MIN, -1);
    return { kind: 'encode', value, question: `Write ${value} in 8-bit two's complement.`, answer: encodeTwos(value).bits };
  }
  const v = randInt(rng, TC_MIN, TC_MAX);
  const bits = v >= 0 ? v.toString(2).padStart(8, '0') : encodeTwos(v).bits;
  return { kind: 'decode', bits, question: `What decimal number is the 8-bit two's complement pattern ${bits}?`, answer: String(v) };
}

export function checkBaseAnswer(drill: BaseDrill, input: string): boolean {
  const t = input.replace(/\s+/g, '').toUpperCase().replace(/^0+(?=.)/, '');
  const a = drill.answer.toUpperCase().replace(/^0+(?=.)/, '');
  if (drill.kind === 'encode') return input.replace(/\s+/g, '') === drill.answer;
  if (drill.kind === 'decode') return t.replace('−', '-') === a;
  return t === a;
}
