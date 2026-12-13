import { useState } from 'react';
import { checkBaseAnswer, decodeTwos, divisionSteps, encodeTwos, makeBaseDrill, placeValues, toBase, type BaseDrill } from '../../lib/tools/bases';
import { logDrill } from '../../lib/store';
import { PadToggle } from '../../components/PadToggle';
import { Result, ScoreBoard, ToolPage } from './shared';

function working(d: BaseDrill): string[] {
  if (d.kind === 'encode') return encodeTwos(d.value).steps;
  if (d.kind === 'decode') return decodeTwos(d.bits).steps;
  const n = d.value;
  if (d.to === 10) {
    const rows = placeValues(toBase(n, d.from), d.from);
    return [`Use place values: ${rows.map((r) => `${r.digit} × ${r.placeValue}`).join(' + ')} = ${rows.map((r) => r.product).join(' + ')} = ${d.answer}.`];
  }
  const steps = divisionSteps(n, d.to);
  return [
    d.from === 10 ? `Divide ${n} by ${d.to} repeatedly:` : `First convert to decimal (${n}), then divide by ${d.to} repeatedly:`,
    ...steps.map((s) => `${s.dividend} ÷ ${d.to} = ${s.quotient} remainder ${s.remainder}${s.remainder > 9 ? ` (${s.digit})` : ''}`),
    `Read the remainders from the bottom up: ${d.answer}.`,
  ];
}

export default function BaseDrills() {
  const [drill, setDrill] = useState<BaseDrill>(() => makeBaseDrill(Math.random));
  const [input, setInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [round, setRound] = useState(0);
  const ok = checkBaseAnswer(drill, input);

  const next = () => {
    setDrill(makeBaseDrill(Math.random));
    setInput('');
    setSubmitted(false);
    setRound((r) => r + 1);
  };

  return (
    <ToolPage title="Base drills" sub="Random conversions and 8-bit two’s complement questions.">
      <ScoreBoard tool="base" />
      <form
        className="card p-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (submitted || !input.trim()) return;
          setSubmitted(true);
          logDrill('base', ok);
        }}
      >
        <p className="text-lg font-medium">{drill.question}</p>
        <label className="label mt-3" htmlFor="bd-in">Your answer</label>
        <input id="bd-in" className="input mono !min-h-12 text-lg" value={input} onChange={(e) => setInput(e.target.value)} disabled={submitted} autoComplete="off" spellCheck={false} autoFocus />
        <div className="mt-3 flex gap-2">
          {!submitted ? (
            <>
              <button type="submit" className="btn btn-primary" disabled={!input.trim()}>Check</button>
              <button type="button" className="btn" onClick={next}>Skip</button>
            </>
          ) : (
            <button type="button" className="btn btn-primary" onClick={next} autoFocus>Next question →</button>
          )}
        </div>
      </form>
      <PadToggle key={round} id="scratch-base" label="base drill" openLabel="Scratch pad" />

      {submitted && (
        <div className="mt-4 space-y-3">
          <Result ok={ok}>{ok ? '✓ Correct!' : <>✗ Not quite. The answer is <span className="mono font-bold">{drill.answer}</span>.</>}</Result>
          <div className="card p-4">
            <h2 className="mb-2 font-bold">Working</h2>
            <ul className="list-disc space-y-1 pl-5">
              {working(drill).map((w, i) => (
                <li key={i} className="mono text-sm">{w}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </ToolPage>
  );
}
