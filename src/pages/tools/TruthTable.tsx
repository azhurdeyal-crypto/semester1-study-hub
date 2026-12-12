import { useMemo, useRef, useState } from 'react';
import { equivalent, truthTable, type Mode } from '../../lib/tools/logic';
import { ToolPage } from './shared';

type Tab = 'table' | 'equiv' | 'gate';

const LOGIC_SYMBOLS = ['¬', '∧', '∨', '→', '↔', '⊕', '(', ')'];
const GATE_SYMBOLS = ['NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR', '(', ')'];

function SymbolBar({ symbols, vars, onInsert }: { symbols: string[]; vars: string[]; onInsert: (s: string) => void }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Insert symbols">
      {vars.map((v) => (
        <button key={v} type="button" className="btn btn-sm mono w-9" onClick={() => onInsert(v)}>{v}</button>
      ))}
      <span className="mx-1 w-px self-stretch" style={{ background: 'var(--border-strong)' }} aria-hidden="true" />
      {symbols.map((s) => (
        <button key={s} type="button" className="btn btn-sm mono min-w-9" onClick={() => onInsert(s.length > 1 ? ` ${s} ` : s === '¬' || s === '(' || s === ')' ? s : ` ${s} `)}>{s}</button>
      ))}
    </div>
  );
}

function Cell({ v, mode }: { v: boolean; mode: Mode }) {
  const t = mode === 'logic' ? (v ? 'T' : 'F') : v ? '1' : '0';
  return <td className={`mono text-center font-semibold ${v ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300'}`}>{t}</td>;
}

function TableView({ src, mode }: { src: string; mode: Mode }) {
  const r = useMemo(() => {
    try {
      return { t: truthTable(src, mode) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Could not read that expression.' };
    }
  }, [src, mode]);
  if ('error' in r) return <p role="alert" className="font-medium text-red-700 dark:text-red-300">{r.error}</p>;
  const t = r.t;
  const label = t.classification === 'tautology' ? 'Tautology (always true)' : t.classification === 'contradiction' ? 'Contradiction (always false)' : 'Contingency (sometimes true, sometimes false)';
  const color = t.classification === 'tautology' ? 'bg-green-100 text-green-950 dark:bg-green-950 dark:text-green-100' : t.classification === 'contradiction' ? 'bg-red-100 text-red-950 dark:bg-red-950 dark:text-red-100' : 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-100';
  return (
    <div>
      <p className={`mb-3 inline-block rounded-lg px-3 py-1.5 font-semibold ${color}`} role="status">{label}</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {t.variables.map((v) => (
                <th key={v} className="mono text-center">{v}</th>
              ))}
              {t.columns.map((c, i) => (
                <th key={i} className={`mono text-center ${i === t.columns.length - 1 ? 'bg-indigo-100 dark:bg-indigo-950' : ''}`}>{c.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {t.rows.map((row, i) => (
              <tr key={i}>
                {row.inputs.map((v, j) => (
                  <Cell key={j} v={v} mode={mode} />
                ))}
                {row.outputs.map((v, j) => (
                  <Cell key={j} v={v} mode={mode} />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ExprInput({ id, label, value, setValue, symbols, vars }: { id: string; label: string; value: string; setValue: (s: string) => void; symbols: string[]; vars: string[] }) {
  const ref = useRef<HTMLInputElement>(null);
  const insert = (s: string) => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + s + value.slice(end);
    setValue(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + s.length, start + s.length);
    });
  };
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <input ref={ref} id={id} className="input mono !min-h-12 text-lg" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" spellCheck={false} />
      <SymbolBar symbols={symbols} vars={vars} onInsert={insert} />
    </div>
  );
}

function EquivView({ a, b }: { a: string; b: string }) {
  const r = useMemo(() => {
    try {
      return { e: equivalent(a, b, 'logic') };
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Could not read those expressions.' };
    }
  }, [a, b]);
  if ('error' in r) return <p role="alert" className="font-medium text-red-700 dark:text-red-300">{r.error}</p>;
  const e = r.e;
  const firstDiff = e.rows.find((x) => x.a !== x.b);
  return (
    <div>
      <p className={`mb-3 rounded-lg px-3 py-2 font-semibold ${e.equivalent ? 'bg-green-100 text-green-950 dark:bg-green-950 dark:text-green-100' : 'bg-red-100 text-red-950 dark:bg-red-950 dark:text-red-100'}`} role="status">
        {e.equivalent ? '✓ Logically equivalent: both give the same value in every row.' : '✗ Not equivalent.'}
        {firstDiff && (
          <span className="block text-sm font-normal">
            For example, when {e.variables.map((v, i) => `${v} = ${firstDiff.inputs[i] ? 'T' : 'F'}`).join(', ')}, the first is {firstDiff.a ? 'true' : 'false'} and the second is {firstDiff.b ? 'true' : 'false'}.
          </span>
        )}
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {e.variables.map((v) => (
                <th key={v} className="mono text-center">{v}</th>
              ))}
              <th className="mono text-center">First</th>
              <th className="mono text-center">Second</th>
              <th className="text-center">Same?</th>
            </tr>
          </thead>
          <tbody>
            {e.rows.map((row, i) => (
              <tr key={i}>
                {row.inputs.map((v, j) => (
                  <Cell key={j} v={v} mode="logic" />
                ))}
                <Cell v={row.a} mode="logic" />
                <Cell v={row.b} mode="logic" />
                <td className="text-center">{row.a === row.b ? '✓' : '✗'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function TruthTablePage() {
  const [tab, setTab] = useState<Tab>('table');
  const [expr, setExpr] = useState('(P ∨ Q) → ¬P');
  const [eqA, setEqA] = useState('P → Q');
  const [eqB, setEqB] = useState('¬P ∨ Q');
  const [gate, setGate] = useState('NOT (A AND B)');

  return (
    <ToolPage title="Truth tables and logic gates" sub="Use P, Q, R, S for statements and A, B, C for gate inputs.">
      <div role="tablist" aria-label="Mode" className="mb-4 flex flex-wrap gap-1">
        {([
          ['table', 'Truth table'],
          ['equiv', 'Equivalence'],
          ['gate', 'Logic gates (0/1)'],
        ] as const).map(([k, l]) => (
          <button key={k} role="tab" type="button" aria-selected={tab === k} className={`btn btn-sm ${tab === k ? 'btn-primary' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      <div className="card mb-4 p-4">
        {tab === 'table' && (
          <>
            <ExprInput id="expr" label="Expression" value={expr} setValue={setExpr} symbols={LOGIC_SYMBOLS} vars={['P', 'Q', 'R', 'S']} />
            <div className="mt-2 flex flex-wrap gap-1">
              {['P → Q', '¬(P ∧ Q)', '(P ∧ Q) → P', 'P ∧ ¬P', 'P ↔ Q', 'P ⊕ Q', '(P → Q) ∧ (Q → R) → (P → R)'].map((e) => (
                <button key={e} type="button" className="btn btn-sm mono" onClick={() => setExpr(e)}>{e}</button>
              ))}
            </div>
          </>
        )}
        {tab === 'equiv' && (
          <div className="grid gap-4 md:grid-cols-2">
            <ExprInput id="eq-a" label="First expression" value={eqA} setValue={setEqA} symbols={LOGIC_SYMBOLS} vars={['P', 'Q', 'R']} />
            <ExprInput id="eq-b" label="Second expression" value={eqB} setValue={setEqB} symbols={LOGIC_SYMBOLS} vars={['P', 'Q', 'R']} />
          </div>
        )}
        {tab === 'gate' && (
          <>
            <ExprInput id="gate" label="Gate expression" value={gate} setValue={setGate} symbols={GATE_SYMBOLS} vars={['A', 'B', 'C']} />
            <div className="mt-2 flex flex-wrap gap-1">
              {['A AND B', 'A NAND B', 'A NOR B', 'A XOR B', 'NOT (A AND B)', '(A AND NOT B) OR (NOT A AND B)', 'A·B + C'].map((e) => (
                <button key={e} type="button" className="btn btn-sm mono" onClick={() => setGate(e)}>{e}</button>
              ))}
            </div>
          </>
        )}
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer font-semibold">Accepted symbols</summary>
          {tab === 'gate' ? (
            <p className="mt-1">NOT (¬ ~ !), AND (· * &amp;), OR (+ |), NAND, NOR, XOR (^ ⊕), XNOR, brackets, and the constants 0 and 1. Precedence: NOT, then AND/NAND, then XOR/XNOR, then OR/NOR.</p>
          ) : (
            <p className="mt-1">Not: ¬ ~ ! or “not”. And: ∧ &amp; or “and”. Or: ∨ | or “or”. Implies: → or -&gt;. Iff: ↔ or &lt;-&gt;. Xor: ⊕ or “xor”. Brackets ( ). Precedence from tightest: ¬, ∧, ∨, ⊕, →, ↔. Use brackets when unsure.</p>
          )}
        </details>
      </div>

      {tab === 'table' && <TableView src={expr} mode="logic" />}
      {tab === 'equiv' && <EquivView a={eqA} b={eqB} />}
      {tab === 'gate' && <TableView src={gate} mode="gate" />}
    </ToolPage>
  );
}
