import { useMemo, useState } from 'react';
import { course } from '../../lib/content';
import { logDrill } from '../../lib/store';
import { checkPortAnswer, extractPorts, makePortQuestion, type PortQuestion } from '../../lib/tools/ports';
import { Result, ScoreBoard, ToolPage } from './shared';

type Dir = PortQuestion['direction'] | 'either';
type Fmt = PortQuestion['format'] | 'either';

function Seg<T extends string>({ label, value, set, options }: { label: string; value: T; set: (v: T) => void; options: Array<[T, string]> }) {
  return (
    <fieldset>
      <legend className="label">{label}</legend>
      <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={label}>
        {options.map(([v, l]) => (
          <button key={v} type="button" role="radio" aria-checked={value === v} className={`btn btn-sm ${value === v ? 'btn-primary' : ''}`} onClick={() => set(v)}>{l}</button>
        ))}
      </div>
    </fieldset>
  );
}

export default function PortsQuiz() {
  const entries = useMemo(() => extractPorts(course), []);
  const [dir, setDir] = useState<Dir>('either');
  const [fmt, setFmt] = useState<Fmt>('either');
  const [q, setQ] = useState<PortQuestion>(() => makePortQuestion(Math.random, entries, 'either', 'either'));
  const [input, setInput] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const ok = submitted && checkPortAnswer(q, input);

  const next = (d: Dir = dir, f: Fmt = fmt) => {
    setQ(makePortQuestion(Math.random, entries, d, f));
    setInput('');
    setSubmitted(false);
  };
  const submit = (answer: string) => {
    if (submitted) return;
    setInput(answer);
    setSubmitted(true);
    logDrill('ports', checkPortAnswer(q, answer));
  };

  return (
    <ToolPage title="Ports and protocols quiz" sub={`Built from the ports tables in Networks Units 1 and 3 (${entries.length} entries).`}>
      <ScoreBoard tool="ports" />
      <div className="card mb-4 grid gap-4 p-4 sm:grid-cols-2">
        <Seg<Dir> label="Direction" value={dir} set={(v) => { setDir(v); next(v, fmt); }} options={[['either', 'Mixed'], ['port-to-protocol', 'Port → protocol'], ['protocol-to-port', 'Protocol → port']]} />
        <Seg<Fmt> label="Answer style" value={fmt} set={(v) => { setFmt(v); next(dir, v); }} options={[['either', 'Mixed'], ['choice', 'Multiple choice'], ['typed', 'Typed']]} />
      </div>

      <div className="card p-4">
        <p className="text-xl font-semibold">{q.prompt}</p>
        {q.format === 'choice' ? (
          <div className="mt-3 grid gap-2 sm:grid-cols-2" role="group" aria-label="Choices">
            {q.options.map((o) => {
              const correct = submitted && (q.direction === 'port-to-protocol' ? o === q.entry.display : o === q.entry.port);
              const wrong = submitted && input === o && !correct;
              return (
                <button
                  key={o}
                  type="button"
                  disabled={submitted}
                  className={`btn !min-h-12 justify-start text-left ${correct ? '!border-green-600 !border-2 !bg-green-50 !text-green-950 dark:!bg-green-950 dark:!text-green-100' : wrong ? '!border-red-600 !border-2 !bg-red-50 !text-red-950 dark:!bg-red-950 dark:!text-red-100' : ''}`}
                  onClick={() => submit(o)}
                >
                  {o}
                </button>
              );
            })}
          </div>
        ) : (
          <form
            className="mt-3 flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (input.trim()) submit(input);
            }}
          >
            <label htmlFor="pq-in" className="sr-only">Your answer</label>
            <input id="pq-in" className="input mono !w-64" value={input} onChange={(e) => setInput(e.target.value)} disabled={submitted} autoComplete="off" spellCheck={false} autoFocus />
            {!submitted && <button type="submit" className="btn btn-primary" disabled={!input.trim()}>Check</button>}
          </form>
        )}
        {submitted && (
          <div className="mt-4 space-y-3">
            <Result ok={ok}>
              {ok ? '✓ Correct.' : '✗ Not quite.'} Port <span className="mono">{q.entry.port}</span> is <strong>{q.entry.display}</strong>.
            </Result>
            <button type="button" className="btn btn-primary" onClick={() => next()} autoFocus>Next question →</button>
          </div>
        )}
        {!submitted && <button type="button" className="btn btn-sm mt-3" onClick={() => next()}>Skip</button>}
      </div>

      <details className="mt-6">
        <summary className="cursor-pointer font-semibold">Show the full list ({entries.length})</summary>
        <div className="table-wrap mt-2">
          <table>
            <thead>
              <tr>
                <th>Port</th>
                <th>Protocol</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.port}>
                  <td className="mono">{e.port}</td>
                  <td>{e.display}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </ToolPage>
  );
}
