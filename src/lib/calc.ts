// A small scientific calculator engine. It reads what you type with its own parser, so no
// eval() is involved and nothing outside the maths can run.

export type AngleMode = 'deg' | 'rad';

export type CalcResult = { ok: true; value: number } | { ok: false; error: string };

interface Options {
  angle?: AngleMode;
  /** The answer from the previous calculation, used by "Ans". */
  ans?: number;
}

type Token =
  | { t: 'num'; v: number }
  | { t: 'id'; v: string }
  | { t: 'op'; v: string };

class CalcError extends Error {}

const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'ln', 'log', 'sqrt', 'cbrt', 'abs']);
const CONSTANTS = new Set(['pi', 'e', 'ans']);

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
    } else if (/[0-9.]/.test(ch)) {
      let j = i;
      while (j < src.length && /[0-9.]/.test(src[j])) j++;
      const text = src.slice(i, j);
      if ((text.match(/\./g) ?? []).length > 1 || text === '.') throw new CalcError('Bad number');
      out.push({ t: 'num', v: Number(text) });
      i = j;
    } else if (/[a-zA-Z]/.test(ch)) {
      let j = i;
      while (j < src.length && /[a-zA-Z]/.test(src[j])) j++;
      const word = src.slice(i, j).toLowerCase();
      if (!FUNCTIONS.has(word) && !CONSTANTS.has(word)) throw new CalcError(`Unknown "${src.slice(i, j)}"`);
      out.push({ t: 'id', v: word });
      i = j;
    } else if (ch === 'π') {
      out.push({ t: 'id', v: 'pi' });
      i++;
    } else if (ch === '√') {
      out.push({ t: 'id', v: 'sqrt' });
      i++;
    } else if (ch === '∛') {
      out.push({ t: 'id', v: 'cbrt' });
      i++;
    } else if ('+-−–×÷*/^()!%'.includes(ch)) {
      const op = ch === '−' || ch === '–' ? '-' : ch === '×' || ch === '*' ? '*' : ch === '÷' || ch === '/' ? '/' : ch;
      out.push({ t: 'op', v: op });
      i++;
    } else {
      throw new CalcError(`Can't use "${ch}"`);
    }
  }
  return out;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0) throw new CalcError('Factorial needs a whole number');
  if (n > 170) throw new CalcError('Too big');
  let r = 1;
  for (let k = 2; k <= n; k++) r *= k;
  return r;
}

/** Tiny leftovers such as sin(180°) = 1.2e-16 are really zero. */
const clean = (n: number) => (Math.abs(n) < 1e-14 ? 0 : n);

class Parser {
  private pos = 0;
  constructor(
    private readonly tokens: Token[],
    private readonly opts: Required<Options>,
  ) {}

  parse(): number {
    if (this.tokens.length === 0) throw new CalcError('Nothing to calculate');
    const v = this.expr();
    if (this.pos < this.tokens.length) throw new CalcError('Check the brackets');
    return v;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }
  private isOp(v: string): boolean {
    const t = this.peek();
    return !!t && t.t === 'op' && t.v === v;
  }
  private eatOp(v: string): boolean {
    if (this.isOp(v)) {
      this.pos++;
      return true;
    }
    return false;
  }

  private expr(): number {
    let left = this.term();
    for (;;) {
      if (this.eatOp('+')) left += this.term();
      else if (this.eatOp('-')) left -= this.term();
      else return left;
    }
  }

  /** True when the next token can start a value, so "2π" and "3(4+5)" multiply. */
  private startsValue(): boolean {
    const t = this.peek();
    if (!t) return false;
    return t.t === 'num' || t.t === 'id' || (t.t === 'op' && t.v === '(');
  }

  private term(): number {
    let left = this.unary();
    for (;;) {
      if (this.eatOp('*')) left *= this.unary();
      else if (this.eatOp('/')) {
        const d = this.unary();
        if (d === 0) throw new CalcError("Can't divide by zero");
        left /= d;
      } else if (this.startsValue()) left *= this.unary();
      else return left;
    }
  }

  private unary(): number {
    if (this.eatOp('-')) return -this.unary();
    if (this.eatOp('+')) return this.unary();
    return this.power();
  }

  private power(): number {
    const base = this.postfix();
    if (this.eatOp('^')) {
      const exp = this.unary(); // right to left: 2^3^2 = 2^(3^2); also allows 2^-1
      const r = Math.pow(base, exp);
      if (Number.isNaN(r)) throw new CalcError('Not a real number');
      return r;
    }
    return base;
  }

  private postfix(): number {
    let v = this.primary();
    for (;;) {
      if (this.eatOp('!')) v = factorial(v);
      else if (this.eatOp('%')) v /= 100;
      else return v;
    }
  }

  private primary(): number {
    const t = this.peek();
    if (!t) throw new CalcError('Unfinished');
    this.pos++;
    if (t.t === 'num') return t.v;
    if (t.t === 'op') {
      if (t.v === '(') {
        const v = this.expr();
        if (!this.eatOp(')')) throw new CalcError('Check the brackets');
        return v;
      }
      throw new CalcError('Unfinished');
    }
    if (t.v === 'pi') return Math.PI;
    if (t.v === 'e') return Math.E;
    if (t.v === 'ans') return this.opts.ans;
    // function: sin(30) or sin 30 or √9
    const arg = this.isOp('(') ? this.primary() : this.unaryArgument();
    return this.apply(t.v, arg);
  }

  /** The argument of a function written without brackets, such as √9 or sin 30. */
  private unaryArgument(): number {
    if (this.eatOp('-')) return -this.unaryArgument();
    return this.primary();
  }

  private apply(name: string, x: number): number {
    const toRad = this.opts.angle === 'deg' ? Math.PI / 180 : 1;
    const fromRad = this.opts.angle === 'deg' ? 180 / Math.PI : 1;
    switch (name) {
      case 'sin':
        return clean(Math.sin(x * toRad));
      case 'cos':
        return clean(Math.cos(x * toRad));
      case 'tan': {
        if (Math.abs(Math.cos(x * toRad)) < 1e-14) throw new CalcError('Undefined');
        return clean(Math.tan(x * toRad));
      }
      case 'asin':
        if (x < -1 || x > 1) throw new CalcError('Not a real number');
        return clean(Math.asin(x) * fromRad);
      case 'acos':
        if (x < -1 || x > 1) throw new CalcError('Not a real number');
        return clean(Math.acos(x) * fromRad);
      case 'atan':
        return clean(Math.atan(x) * fromRad);
      case 'ln':
        if (x <= 0) throw new CalcError('Not a real number');
        return Math.log(x);
      case 'log':
        if (x <= 0) throw new CalcError('Not a real number');
        return (() => {
          const r = Math.log10(x);
          return Math.abs(r - Math.round(r)) < 1e-12 ? Math.round(r) : r;
        })();
      case 'sqrt':
        if (x < 0) throw new CalcError('Not a real number');
        return Math.sqrt(x);
      case 'cbrt':
        return Math.cbrt(x);
      case 'abs':
        return Math.abs(x);
      default:
        throw new CalcError('Unknown function');
    }
  }
}

/** Adds the missing closing brackets, so "2×(3+4" still gives an answer. */
export function closeBrackets(src: string): string {
  let depth = 0;
  for (const ch of src) {
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
  }
  return src + ')'.repeat(depth);
}

export function evaluate(source: string, options: Options = {}): CalcResult {
  const opts: Required<Options> = { angle: options.angle ?? 'deg', ans: options.ans ?? 0 };
  try {
    const value = new Parser(tokenize(closeBrackets(source.trim())), opts).parse();
    if (!Number.isFinite(value)) return { ok: false, error: value > 0 ? 'Too big' : value < 0 ? 'Too big' : 'Not a number' };
    return { ok: true, value };
  } catch (e) {
    return { ok: false, error: e instanceof CalcError ? e.message : 'Error' };
  }
}

/** Shows a result with at most 12 significant digits and no floating-point noise (0.1 + 0.2 shows 0.3). */
export function formatNumber(n: number): string {
  if (n === 0 || Object.is(n, -0)) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e12 || abs < 1e-9) {
    const [m, exp] = n.toExponential(9).split('e');
    const mant = m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m;
    return `${mant}E${exp.replace('+', '')}`;
  }
  return String(Number(n.toPrecision(12)));
}
