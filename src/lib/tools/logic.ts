// Propositional logic and logic-gate expression engine: tokenizer, parser, truth tables.

export type Mode = 'logic' | 'gate';

export type BinOp = 'and' | 'or' | 'xor' | 'implies' | 'iff' | 'nand' | 'nor' | 'xnor';

export type Expr =
  | { t: 'var'; name: string }
  | { t: 'const'; value: boolean }
  | { t: 'not'; arg: Expr }
  | { t: 'bin'; op: BinOp; left: Expr; right: Expr };

export class LogicError extends Error {}

type Tok =
  | { k: 'var'; v: string }
  | { k: 'const'; v: boolean }
  | { k: 'not' }
  | { k: 'bin'; op: BinOp }
  | { k: 'lp' }
  | { k: 'rp' };

const WORD_OPS: Record<string, BinOp | 'not'> = {
  and: 'and',
  or: 'or',
  xor: 'xor',
  nand: 'nand',
  nor: 'nor',
  xnor: 'xnor',
  implies: 'implies',
  iff: 'iff',
  not: 'not',
};

export const LOGIC_VARS = ['P', 'Q', 'R', 'S'];
export const GATE_VARS = ['A', 'B', 'C'];

function tokenize(src: string, mode: Mode): Tok[] {
  const out: Tok[] = [];
  const vars = mode === 'logic' ? LOGIC_VARS : GATE_VARS;
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '(' || ch === '[') {
      out.push({ k: 'lp' });
      i++;
      continue;
    }
    if (ch === ')' || ch === ']') {
      out.push({ k: 'rp' });
      i++;
      continue;
    }
    if (src.startsWith('<->', i) || src.startsWith('<=>', i)) {
      out.push({ k: 'bin', op: 'iff' });
      i += 3;
      continue;
    }
    if (src.startsWith('->', i) || src.startsWith('=>', i)) {
      out.push({ k: 'bin', op: 'implies' });
      i += 2;
      continue;
    }
    if (src.startsWith('&&', i)) {
      out.push({ k: 'bin', op: 'and' });
      i += 2;
      continue;
    }
    if (src.startsWith('||', i)) {
      out.push({ k: 'bin', op: 'or' });
      i += 2;
      continue;
    }
    if ('¬~!'.includes(ch)) {
      out.push({ k: 'not' });
      i++;
      continue;
    }
    if ('∧&'.includes(ch) || (mode === 'gate' && '·*'.includes(ch))) {
      out.push({ k: 'bin', op: 'and' });
      i++;
      continue;
    }
    if ('∨|'.includes(ch) || (mode === 'gate' && ch === '+')) {
      out.push({ k: 'bin', op: 'or' });
      i++;
      continue;
    }
    if (ch === '→') {
      out.push({ k: 'bin', op: 'implies' });
      i++;
      continue;
    }
    if (ch === '↔') {
      out.push({ k: 'bin', op: 'iff' });
      i++;
      continue;
    }
    if (ch === '⊕' || (mode === 'gate' && ch === '^')) {
      out.push({ k: 'bin', op: 'xor' });
      i++;
      continue;
    }
    if (mode === 'gate' && (ch === '0' || ch === '1')) {
      out.push({ k: 'const', v: ch === '1' });
      i++;
      continue;
    }
    if (/[A-Za-z]/.test(ch)) {
      let j = i;
      while (j < src.length && /[A-Za-z]/.test(src[j])) j++;
      const word = src.slice(i, j);
      const lower = word.toLowerCase();
      if (word.length === 1) {
        const up = word.toUpperCase();
        if (!vars.includes(up)) {
          throw new LogicError(`Unknown variable "${word}". Use ${vars.join(', ')}.`);
        }
        out.push({ k: 'var', v: up });
      } else if (WORD_OPS[lower]) {
        const op = WORD_OPS[lower];
        out.push(op === 'not' ? { k: 'not' } : { k: 'bin', op });
      } else {
        throw new LogicError(`Unknown word "${word}".`);
      }
      i = j;
      continue;
    }
    throw new LogicError(`Unexpected character "${ch}".`);
  }
  return out;
}

// Precedence, lowest to highest. Logic: iff < implies < xor < or < and < not.
// Gate: or/nor < xor/xnor < and/nand < not (standard Boolean algebra).
function prec(op: BinOp, mode: Mode): number {
  if (mode === 'logic') {
    return { iff: 1, implies: 2, xor: 3, xnor: 3, or: 4, nor: 4, and: 5, nand: 5 }[op];
  }
  return { iff: 1, implies: 2, or: 3, nor: 3, xor: 4, xnor: 4, and: 5, nand: 5 }[op];
}

const RIGHT_ASSOC: BinOp[] = ['implies'];

export function parseExpression(src: string, mode: Mode = 'logic'): Expr {
  const toks = tokenize(src, mode);
  if (toks.length === 0) throw new LogicError('Type an expression, for example P → Q.');
  let pos = 0;

  const parseUnary = (): Expr => {
    const t = toks[pos];
    if (!t) throw new LogicError('The expression ends too early.');
    if (t.k === 'not') {
      pos++;
      return { t: 'not', arg: parseUnary() };
    }
    if (t.k === 'lp') {
      pos++;
      const e = parseBin(0);
      if (toks[pos]?.k !== 'rp') throw new LogicError('Missing closing bracket.');
      pos++;
      return e;
    }
    if (t.k === 'var') {
      pos++;
      return { t: 'var', name: t.v };
    }
    if (t.k === 'const') {
      pos++;
      return { t: 'const', value: t.v };
    }
    throw new LogicError('Expected a variable, ¬ or a bracket here.');
  };

  const parseBin = (minPrec: number): Expr => {
    let left = parseUnary();
    for (;;) {
      const t = toks[pos];
      if (!t || t.k !== 'bin') break;
      const p = prec(t.op, mode);
      if (p < minPrec) break;
      pos++;
      const right = parseBin(RIGHT_ASSOC.includes(t.op) ? p : p + 1);
      left = { t: 'bin', op: t.op, left, right };
    }
    return left;
  };

  const e = parseBin(0);
  if (pos < toks.length) {
    throw new LogicError(toks[pos].k === 'rp' ? 'Unmatched closing bracket.' : 'Two operands in a row: an operator is missing.');
  }
  return e;
}

export function evaluate(e: Expr, env: Record<string, boolean>): boolean {
  switch (e.t) {
    case 'var':
      return env[e.name] ?? false;
    case 'const':
      return e.value;
    case 'not':
      return !evaluate(e.arg, env);
    case 'bin': {
      const a = evaluate(e.left, env);
      const b = evaluate(e.right, env);
      switch (e.op) {
        case 'and':
          return a && b;
        case 'or':
          return a || b;
        case 'xor':
          return a !== b;
        case 'implies':
          return !a || b;
        case 'iff':
          return a === b;
        case 'nand':
          return !(a && b);
        case 'nor':
          return !(a || b);
        case 'xnor':
          return a === b;
      }
    }
  }
}

export function variablesOf(e: Expr, acc = new Set<string>()): Set<string> {
  if (e.t === 'var') acc.add(e.name);
  else if (e.t === 'not') variablesOf(e.arg, acc);
  else if (e.t === 'bin') {
    variablesOf(e.left, acc);
    variablesOf(e.right, acc);
  }
  return acc;
}

const SYMBOL: Record<Mode, Record<BinOp, string>> = {
  logic: { and: '∧', or: '∨', xor: '⊕', implies: '→', iff: '↔', nand: 'NAND', nor: 'NOR', xnor: 'XNOR' },
  gate: { and: 'AND', or: 'OR', xor: 'XOR', implies: '→', iff: '↔', nand: 'NAND', nor: 'NOR', xnor: 'XNOR' },
};

/** Prints an expression with full brackets around binary sub-expressions (except the top). */
export function print(e: Expr, mode: Mode = 'logic', top = true): string {
  switch (e.t) {
    case 'var':
      return e.name;
    case 'const':
      return e.value ? '1' : '0';
    case 'not': {
      const inner = print(e.arg, mode, false);
      return mode === 'logic' ? `¬${inner}` : `NOT ${inner}`;
    }
    case 'bin': {
      const s = `${print(e.left, mode, false)} ${SYMBOL[mode][e.op]} ${print(e.right, mode, false)}`;
      return top ? s : `(${s})`;
    }
  }
}

/** Distinct compound sub-expressions in evaluation order, ending with the whole expression. */
export function subExpressions(e: Expr): Expr[] {
  const seen = new Set<string>();
  const out: Expr[] = [];
  const walk = (x: Expr) => {
    if (x.t === 'not') walk(x.arg);
    else if (x.t === 'bin') {
      walk(x.left);
      walk(x.right);
    }
    if (x.t === 'not' || x.t === 'bin') {
      const key = print(x, 'logic');
      if (!seen.has(key)) {
        seen.add(key);
        out.push(x);
      }
    }
  };
  walk(e);
  return out;
}

export type Classification = 'tautology' | 'contradiction' | 'contingency';

export interface TruthTable {
  variables: string[];
  columns: { label: string; expr: Expr }[];
  /** Each row holds the variable values then the column values. */
  rows: { inputs: boolean[]; outputs: boolean[] }[];
  classification: Classification;
}

/** Rows start with every variable true (logic) or false (gates), as in the course tables. */
export function assignments(n: number, trueFirst: boolean): boolean[][] {
  const rows: boolean[][] = [];
  for (let i = 0; i < 2 ** n; i++) {
    const row: boolean[] = [];
    for (let j = n - 1; j >= 0; j--) {
      const bit = ((i >> j) & 1) === 1;
      row.push(trueFirst ? !bit : bit);
    }
    rows.push(row);
  }
  return rows;
}

export function truthTable(src: string, mode: Mode = 'logic'): TruthTable {
  const expr = parseExpression(src, mode);
  const variables = [...variablesOf(expr)].sort();
  const subs = subExpressions(expr);
  const columns = (subs.length ? subs : [expr]).map((x) => ({ label: print(x, mode), expr: x }));
  const rows = assignments(variables.length, mode === 'logic').map((inputs) => {
    const env: Record<string, boolean> = {};
    variables.forEach((v, i) => (env[v] = inputs[i]));
    return { inputs, outputs: columns.map((c) => evaluate(c.expr, env)) };
  });
  const finals = rows.map((r) => r.outputs[r.outputs.length - 1]);
  const classification: Classification = finals.every(Boolean) ? 'tautology' : finals.every((v) => !v) ? 'contradiction' : 'contingency';
  return { variables, columns, rows, classification };
}

export interface Equivalence {
  equivalent: boolean;
  variables: string[];
  rows: { inputs: boolean[]; a: boolean; b: boolean }[];
}

export function equivalent(srcA: string, srcB: string, mode: Mode = 'logic'): Equivalence {
  const a = parseExpression(srcA, mode);
  const b = parseExpression(srcB, mode);
  const variables = [...new Set([...variablesOf(a), ...variablesOf(b)])].sort();
  const rows = assignments(variables.length, mode === 'logic').map((inputs) => {
    const env: Record<string, boolean> = {};
    variables.forEach((v, i) => (env[v] = inputs[i]));
    return { inputs, a: evaluate(a, env), b: evaluate(b, env) };
  });
  return { equivalent: rows.every((r) => r.a === r.b), variables, rows };
}
