import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { getModule } from '../lib/content';
import { addMockAttempt, useStore } from '../lib/store';
import { formatClock } from '../lib/timer';
import { formatDate } from '../lib/dates';
import { percent } from '../lib/progress';
import { mockWeek } from '../lib/schedule';
import { MODULE_META, type MockExam, type MockAttempt } from '../lib/types';
import { Crumbs, ModuleBadge, PageTitle, WeekBadge } from '../components/ui';
import { Markdown } from '../components/Markdown';
import { PadToggle } from '../components/PadToggle';
import { deleteInkWithPrefix } from '../lib/ink';

const PASS = 50;
const TARGET = 70;

interface ExamRun {
  /** ms timestamps */
  startedAt: number;
  readingEndsAt: number;
  writingStartsAt: number;
  writingEndsAt: number;
  finishedAt?: number;
}

const key = (code: string) => `s1hub.exam.${code}`;

function loadRun(code: string): ExamRun | null {
  try {
    const raw = sessionStorage.getItem(key(code));
    return raw ? (JSON.parse(raw) as ExamRun) : null;
  } catch {
    return null;
  }
}
function saveRun(code: string, run: ExamRun | null) {
  try {
    if (run) sessionStorage.setItem(key(code), JSON.stringify(run));
    else sessionStorage.removeItem(key(code));
  } catch {
    /* sessionStorage unavailable */
  }
}

function useNow(active: boolean): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [active]);
  return now;
}

function ScoreBar({ pct }: { pct: number }) {
  return (
    <div className="relative mt-6 h-5 rounded-full" style={{ background: 'var(--surface-2)' }} role="img" aria-label={`${pct}% — pass line ${PASS}%, target ${TARGET}%`}>
      <div className={`h-full rounded-full ${pct >= TARGET ? 'bg-green-600' : pct >= PASS ? 'bg-amber-500' : 'bg-red-600'}`} style={{ width: `${Math.min(100, pct)}%` }} />
      <div className="absolute -top-5 text-xs font-semibold text-amber-700 dark:text-amber-300" style={{ left: `${PASS}%`, transform: 'translateX(-50%)' }}>
        Pass {PASS}%
      </div>
      <div className="absolute -top-0.5 h-6 w-0.5 bg-amber-600" style={{ left: `${PASS}%` }} />
      <div className="absolute -bottom-5 text-xs font-semibold text-green-700 dark:text-green-300" style={{ left: `${TARGET}%`, transform: 'translateX(-50%)' }}>
        Target {TARGET}%
      </div>
      <div className="absolute -top-0.5 h-6 w-0.5 bg-green-700" style={{ left: `${TARGET}%` }} />
    </div>
  );
}

function History({ attempts, outOf }: { attempts: MockAttempt[]; outOf: number }) {
  if (attempts.length === 0) return <p className="muted text-sm">No attempts saved yet.</p>;
  const best = Math.max(...attempts.map((a) => a.total / a.outOf));
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Time used</th>
            <th>Marks</th>
            <th>%</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {[...attempts].reverse().map((a, i) => {
            const pct = percent(a.total, a.outOf);
            return (
              <tr key={a.at + i}>
                <td>{formatDate(a.at.slice(0, 10))} {new Date(a.at).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })}</td>
                <td>{Math.round(a.minutesUsed)} min</td>
                <td>{a.total} / {a.outOf || outOf}</td>
                <td>{pct}%{a.total / a.outOf === best && attempts.length > 1 ? ' ★ best' : ''}</td>
                <td>{pct >= TARGET ? 'Target reached' : pct >= PASS ? 'Pass' : 'Below pass'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Questions({ code, mock, practice, revealed, setRevealed }: { code: string; mock: MockExam; practice: boolean; revealed: Record<number, boolean>; setRevealed: (n: number, v: boolean) => void }) {
  return (
    <div className="space-y-8">
      {mock.questions.map((q) => {
        const memo = mock.memoParts.find((p) => p.n === q.n);
        const open = !!revealed[q.n];
        return (
          <section key={q.n} id={q.slug} className="scroll-mt-24">
            <div className="md">
              <h2 className="!mt-0 text-xl">{q.heading}</h2>
            </div>
            <Markdown source={q.source} />
            <PadToggle id={`mock:${code}:q${q.n}`} inkKey={`mock:${code}:q${q.n}`} label={`question ${q.n}`} openLabel="Write your working" />
            {practice && memo && (
              <div className="answer-block">
                <div className="flex items-center justify-between gap-2">
                  <span className="answer-label">Memo: question {q.n}</span>
                  <button type="button" className="btn btn-sm answer-toggle" aria-expanded={open} onClick={() => setRevealed(q.n, !open)}>
                    {open ? 'Hide memo' : 'Show memo'}
                  </button>
                </div>
                <div className={`answer-body ${open ? '' : 'collapsed'}`} aria-hidden={!open}>
                  <Markdown source={memo.source} />
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

export default function MockPage() {
  const { code = '' } = useParams();
  const [params] = useSearchParams();
  const mod = getModule(code);
  const store = useStore();
  const [run, setRun] = useState<ExamRun | null>(() => loadRun(code));
  const [practice, setPractice] = useState(false);
  const [revealed, setRevealedState] = useState<Record<number, boolean>>({});
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const warned = useRef(false);
  const [warning, setWarning] = useState(false);
  const sParam = params.get('s');

  const mock = mod?.mock;
  const finished = !!run?.finishedAt;
  const now = useNow(!!run && !finished);

  // Reset when switching module pages.
  useEffect(() => {
    setRun(loadRun(code));
    setPractice(false);
    setMarks({});
    setSaved(false);
    warned.current = false;
    setWarning(false);
  }, [code]);

  // Arriving from search at a specific question opens practice mode.
  useEffect(() => {
    if (!sParam || !mock) return;
    setPractice(true);
    const t = setTimeout(() => document.getElementById(sParam)?.scrollIntoView({ block: 'start' }), 80);
    return () => clearTimeout(t);
  }, [sParam, mock]);

  const phase: 'idle' | 'reading' | 'writing' | 'finished' | 'practice' = useMemo(() => {
    if (!run) return practice ? 'practice' : 'idle';
    if (run.finishedAt) return 'finished';
    if (now < run.readingEndsAt) return 'reading';
    if (now < run.writingEndsAt) return 'writing';
    return 'finished';
  }, [run, now, practice]);

  // Time is up: finish automatically.
  useEffect(() => {
    if (run && !run.finishedAt && now >= run.writingEndsAt) {
      const next = { ...run, finishedAt: run.writingEndsAt };
      setRun(next);
      saveRun(code, next);
    }
  }, [now, run, code]);

  const remainingMs = run ? (phase === 'reading' ? run.readingEndsAt - now : run.writingEndsAt - now) : 0;
  useEffect(() => {
    if (phase === 'writing' && remainingMs <= 10 * 60000 && !warned.current) {
      warned.current = true;
      setWarning(true);
    }
  }, [phase, remainingMs]);

  if (!mod || !mock) {
    return (
      <div>
        <p>There is no mock exam for this module.</p>
        {mod?.code === 'PROG5121' && (
          <p className="mt-2">Java is assessed by the project. <Link to="/project" className="underline">Open the project checklist</Link>.</p>
        )}
      </div>
    );
  }

  const attempts = store.mocks[mod.code] ?? [];
  const week = mockWeek(store.settings, mod.code);
  const total = mock.questions.reduce((a, q) => a + (parseFloat(marks[q.n] ?? '') || 0), 0);
  const pct = percent(total, mock.totalMarks);

  const start = () => {
    const t = Date.now();
    const readingEndsAt = t + mock.readingMinutes * 60000;
    const r: ExamRun = {
      startedAt: t,
      readingEndsAt,
      writingStartsAt: readingEndsAt,
      writingEndsAt: readingEndsAt + mock.durationMinutes * 60000,
    };
    warned.current = false;
    setWarning(false);
    setSaved(false);
    setMarks({});
    void deleteInkWithPrefix(`mock:${code}:`); // a fresh attempt starts with blank working
    saveRun(code, r);
    setRun(r);
  };
  const skipReading = () => {
    if (!run) return;
    const t = Date.now();
    const next = { ...run, readingEndsAt: t, writingStartsAt: t, writingEndsAt: t + mock.durationMinutes * 60000 };
    saveRun(code, next);
    setRun(next);
  };
  const finish = () => {
    if (!run) return;
    const next = { ...run, finishedAt: Date.now() };
    saveRun(code, next);
    setRun(next);
  };
  const reset = () => {
    saveRun(code, null);
    setRun(null);
    setMarks({});
    setSaved(false);
  };
  const minutesUsed = run ? Math.min(mock.durationMinutes, Math.max(0, ((run.finishedAt ?? now) - run.writingStartsAt) / 60000)) : 0;

  const saveAttempt = () => {
    const m: Record<string, number> = {};
    for (const q of mock.questions) m[String(q.n)] = Math.min(q.marks, Math.max(0, parseFloat(marks[q.n] ?? '') || 0));
    const t = Object.values(m).reduce((a, b) => a + b, 0);
    addMockAttempt(mod.code, { at: new Date().toISOString(), minutesUsed: Math.round(minutesUsed * 10) / 10, marks: m, total: t, outOf: mock.totalMarks });
    setSaved(true);
  };

  const timerBox = run && (phase === 'reading' || phase === 'writing') && (
    <div
      className={`sticky top-14 z-10 mb-4 rounded-xl border p-3 text-center lg:top-14 ${phase === 'reading' ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40' : remainingMs <= 10 * 60000 ? 'border-red-600 bg-red-50 dark:bg-red-950/40' : 'card'}`}
      role="timer"
      aria-label={phase === 'reading' ? 'Reading time left' : 'Writing time left'}
    >
      <div className="text-xs font-semibold uppercase tracking-wider">{phase === 'reading' ? 'Reading time' : 'Writing time left'}</div>
      <div className="text-5xl font-extrabold tabular-nums sm:text-6xl">{formatClock(Math.max(0, remainingMs))}</div>
      {phase === 'writing' && warning && remainingMs > 0 && (
        <p className="mt-1 font-semibold text-red-700 dark:text-red-300" role="alert">⚠ 10 minutes or less left. Wrap up and check your working.</p>
      )}
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {phase === 'reading' && (
          <button type="button" className="btn" onClick={skipReading}>Start writing now</button>
        )}
        {phase === 'writing' && (
          <button type="button" className="btn btn-primary" onClick={finish}>Finish and show the memo</button>
        )}
      </div>
    </div>
  );

  return (
    <div>
      <Crumbs items={[{ to: `/module/${mod.code}`, label: MODULE_META[mod.code].short }, { label: 'Mock exam' }]} />
      <PageTitle
        sub={
          <span className="flex flex-wrap items-center gap-2">
            <ModuleBadge code={mod.code} full />
            {week !== null && <WeekBadge start={week} end={week} />}
            <span>{mock.totalMarks} marks · {mock.durationMinutes / 60} hours{mock.readingMinutes ? ` + ${mock.readingMinutes} min reading` : ''}</span>
          </span>
        }
      >
        {mock.title}
      </PageTitle>

      {timerBox}

      {(phase === 'idle' || phase === 'practice') && (
        <div className="mb-6">
          <div className="card mb-4 p-4">
            <Markdown source={mock.introSource} />
            <p className="muted text-sm">
              Write your answers on paper, as in the real exam. The memo and a self-marking form appear when the time is up or you press Finish.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-primary !min-h-12" onClick={start}>
              ▶ Start the timed exam{mock.readingMinutes ? ` (${mock.readingMinutes} min reading, then ${mock.durationMinutes / 60} h)` : ` (${mock.durationMinutes / 60} h)`}
            </button>
            {phase === 'idle' ? (
              <button type="button" className="btn !min-h-12" onClick={() => setPractice(true)}>Practice mode (no timer)</button>
            ) : (
              <button type="button" className="btn !min-h-12" onClick={() => setPractice(false)}>Leave practice mode</button>
            )}
          </div>
          <h2 className="mb-2 mt-6 text-lg font-bold">Attempt history</h2>
          <History attempts={attempts} outOf={mock.totalMarks} />
        </div>
      )}

      {(phase === 'reading' || phase === 'writing' || phase === 'practice') && (
        <>
          {phase === 'practice' && <p className="muted mb-3 text-sm">Practice mode: no timer, and the memo for each question can be revealed.</p>}
          {phase === 'reading' && <p className="mb-3 font-medium">Reading time: you may read the paper but not write yet.</p>}
          {phase !== 'practice' && (
            <details className="card mb-4 p-3">
              <summary className="cursor-pointer font-semibold">Instructions</summary>
              <Markdown source={mock.introSource} />
            </details>
          )}
          <Questions code={mod.code} mock={mock} practice={phase === 'practice'} revealed={revealed} setRevealed={(n, v) => setRevealedState((r) => ({ ...r, [n]: v }))} />
        </>
      )}

      {phase === 'finished' && (
        <div>
          <div className="card mb-4 p-4">
            <h2 className="text-xl font-bold">Time to mark your paper</h2>
            <p className="muted text-sm">
              You used about {Math.round(minutesUsed)} of {mock.durationMinutes} minutes. Compare each answer with the memo below, then enter your marks.
            </p>
          </div>

          <section aria-labelledby="mark-h" className="card mb-6 p-4">
            <h2 id="mark-h" className="mb-3 text-lg font-bold">Self-marking</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {mock.questions.map((q) => (
                <div key={q.n} className="flex items-center justify-between gap-3 rounded-lg border p-2" style={{ borderColor: 'var(--border)' }}>
                  <label htmlFor={`mark-${q.n}`} className="text-sm">
                    <span className="font-semibold">Q{q.n}</span> {q.title}
                  </label>
                  <div className="flex shrink-0 items-center gap-1">
                    <input
                      id={`mark-${q.n}`}
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={q.marks}
                      step={0.5}
                      className="input !w-20 text-right"
                      value={marks[q.n] ?? ''}
                      placeholder="0"
                      onChange={(e) => {
                        const v = e.target.value;
                        const n = parseFloat(v);
                        setSaved(false);
                        setMarks({ ...marks, [q.n]: v === '' ? '' : String(Math.min(q.marks, Math.max(0, Number.isNaN(n) ? 0 : n))) });
                      }}
                    />
                    <span className="muted text-sm">/ {q.marks}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-center">
              <div className="text-4xl font-extrabold tabular-nums">{total} <span className="muted text-xl font-semibold">/ {mock.totalMarks}</span></div>
              <div className="text-lg font-semibold">{pct}% — {pct >= TARGET ? 'target reached' : pct >= PASS ? 'a pass; aim for 70%' : 'below the pass line'}</div>
            </div>
            <ScoreBar pct={pct} />
            <div className="mt-10 flex flex-wrap items-center gap-2">
              <button type="button" className="btn btn-primary" onClick={saveAttempt} disabled={saved}>{saved ? '✓ Attempt saved' : 'Save this attempt'}</button>
              <button type="button" className="btn" onClick={reset}>Back to the start</button>
              <button type="button" className="btn" onClick={start}>Sit it again</button>
            </div>
          </section>

          <h2 className="mb-2 text-xl font-bold">Memo</h2>
          <div className="space-y-4">
            {mock.questions.map((q) => {
              const part = mock.memoParts.find((p) => p.n === q.n);
              return (
                <section key={q.n} className="card p-4">
                  <h3 className="mb-1 font-bold">{q.heading}</h3>
                  {part ? <Markdown source={part.source} /> : <p className="muted">No memo entry found for this question.</p>}
                </section>
              );
            })}
            {mock.memoFooter && (
              <div className="card p-4">
                <Markdown source={mock.memoFooter} />
              </div>
            )}
          </div>

          <h2 className="mb-2 mt-8 text-lg font-bold">Attempt history</h2>
          <History attempts={attempts} outOf={mock.totalMarks} />
          <details className="mt-6">
            <summary className="cursor-pointer font-semibold">Show the question paper again</summary>
            <div className="mt-3">
              <Questions code={mod.code} mock={mock} practice={false} revealed={revealed} setRevealed={() => undefined} />
            </div>
          </details>
        </div>
      )}
    </div>
  );
}
