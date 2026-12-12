import { useMemo, useState } from 'react';
import {
  decodeTwos,
  divisionSteps,
  encodeTwos,
  fromBase,
  groupBinary,
  isValidIn,
  placeValues,
  toBase,
  type Base,
} from '../../lib/tools/bases';
import { ToolPage } from './shared';

const BASES: Array<{ base: Base; name: string }> = [
  { base: 10, name: 'Decimal' },
  { base: 2, name: 'Binary' },
  { base: 16, name: 'Hexadecimal' },
  { base: 8, name: 'Octal' },
];

function Division({ n, base }: { n: number; base: Base }) {
  const steps = divisionSteps(n, base);
  return (
    <div className="card p-3">
      <h3 className="mb-2 font-semibold">{n} → base {base} by repeated division</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Divide</th>
              <th>Quotient</th>
              <th>Remainder</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((s, i) => (
              <tr key={i}>
                <td className="mono">{s.dividend} ÷ {base}</td>
                <td className="mono">{s.quotient}</td>
                <td className="mono">{s.remainder}{s.remainder > 9 ? ` (${s.digit})` : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm">
        Read the remainders from the bottom up: <strong className="mono">{steps.map((s) => s.digit).reverse().join('')}</strong>
      </p>
    </div>
  );
}

function PlaceTable({ text, base }: { text: string; base: Base }) {
  const rows = placeValues(text, base);
  const sum = rows.reduce((a, r) => a + r.product, 0);
  return (
    <div className="card p-3">
      <h3 className="mb-2 font-semibold">{text.toUpperCase()} (base {base}) by place value</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Digit</th>
              <th>Place value</th>
              <th>Digit × place</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                <td className="mono">{r.digit}{r.digitValue > 9 ? ` (${r.digitValue})` : ''}</td>
                <td className="mono">{base}<sup>{r.power}</sup> = {r.placeValue}</td>
                <td className="mono">{r.digitValue} × {r.placeValue} = {r.product}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm">
        Add them up: {rows.map((r) => r.product).join(' + ')} = <strong>{sum}</strong>
      </p>
    </div>
  );
}

function TwosComplement() {
  const [dec, setDec] = useState('-18');
  const [bits, setBits] = useState('10110100');
  const enc = useMemo(() => {
    try {
      const n = Number(dec);
      if (dec.trim() === '' || Number.isNaN(n)) throw new Error('Enter a whole number from −128 to 127.');
      return { ok: true as const, ...encodeTwos(n) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : 'Invalid input' };
    }
  }, [dec]);
  const dec2 = useMemo(() => {
    try {
      return { ok: true as const, ...decodeTwos(bits) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : 'Invalid input' };
    }
  }, [bits]);

  return (
    <section className="mt-8" aria-labelledby="tc-h">
      <h2 id="tc-h" className="mb-1 text-xl font-bold">8-bit two’s complement</h2>
      <p className="muted mb-3 text-sm">Range −128 to 127. Negative numbers: write the positive value in binary, invert every bit, add 1.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-4">
          <label className="label" htmlFor="tc-dec">Decimal → 8-bit pattern</label>
          <input id="tc-dec" className="input mono" value={dec} onChange={(e) => setDec(e.target.value)} inputMode="numeric" />
          <div className="mt-3" aria-live="polite">
            {enc.ok ? (
              <>
                <p className="text-2xl font-bold mono">{enc.bits.slice(0, 4)} {enc.bits.slice(4)}</p>
                <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">
                  {enc.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="text-sm font-medium text-red-700 dark:text-red-300" role="alert">{enc.error}</p>
            )}
          </div>
        </div>
        <div className="card p-4">
          <label className="label" htmlFor="tc-bits">8-bit pattern → decimal</label>
          <input id="tc-bits" className="input mono" value={bits} onChange={(e) => setBits(e.target.value)} maxLength={9} />
          <div className="mt-3" aria-live="polite">
            {dec2.ok ? (
              <>
                <p className="text-2xl font-bold mono">{dec2.value}</p>
                <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">
                  {dec2.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="text-sm font-medium text-red-700 dark:text-red-300" role="alert">{dec2.error}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function BaseConverter() {
  const [text, setText] = useState('156');
  const [base, setBase] = useState<Base>(10);

  const parsed = useMemo(() => {
    if (!text.trim()) return { error: 'Type a number to convert.' } as const;
    if (!isValidIn(text, base)) return { error: `“${text}” has a digit that is not allowed in base ${base}.` } as const;
    try {
      return { n: fromBase(text, base) } as const;
    } catch (e) {
      return { error: e instanceof Error ? e.message : 'Invalid number' } as const;
    }
  }, [text, base]);

  return (
    <ToolPage title="Number base converter" sub="Binary, decimal, hexadecimal and octal, with the working shown.">
      <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr_auto]">
        <div>
          <label className="label" htmlFor="bc-in">Number</label>
          <input id="bc-in" className="input mono !min-h-12 text-lg" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" spellCheck={false} aria-invalid={'error' in parsed} />
        </div>
        <fieldset>
          <legend className="label">Entered in</legend>
          <div className="flex gap-1" role="radiogroup" aria-label="Base of the number you typed">
            {BASES.map((b) => (
              <button key={b.base} type="button" role="radio" aria-checked={base === b.base} className={`btn btn-sm !min-h-12 ${base === b.base ? 'btn-primary' : ''}`} onClick={() => setBase(b.base)}>
                {b.name}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {'error' in parsed ? (
        <p role="alert" className="font-medium text-red-700 dark:text-red-300">{parsed.error}</p>
      ) : (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            {BASES.map((b) => {
              const v = toBase(parsed.n, b.base);
              return (
                <div key={b.base} className="card p-3">
                  <div className="muted text-xs font-semibold uppercase">{b.name} (base {b.base})</div>
                  <div className="mono break-all text-xl font-bold">{b.base === 2 ? groupBinary(v) : v}</div>
                </div>
              );
            })}
          </div>
          <div className="grid gap-3 lg:grid-cols-2">
            {base !== 10 && <PlaceTable text={text} base={base} />}
            {BASES.filter((b) => b.base !== base).map((b) => (b.base === 10 ? null : <Division key={b.base} n={parsed.n} base={b.base} />))}
          </div>
          {base === 10 && null}
        </>
      )}

      <TwosComplement />
    </ToolPage>
  );
}
