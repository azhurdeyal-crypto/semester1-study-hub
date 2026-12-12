import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../../lib/store';
import { Crumbs, PageTitle } from '../../components/ui';

export function ToolPage({ title, sub, children }: { title: string; sub?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <Crumbs items={[{ to: '/practice', label: 'Practice' }, { label: title }]} />
      <PageTitle sub={sub}>{title}</PageTitle>
      {children}
    </div>
  );
}

export function Result({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <div
      role="status"
      className={`rounded-xl border-2 p-3 font-medium ${ok ? 'border-green-600 bg-green-50 text-green-950 dark:bg-green-950/40 dark:text-green-100' : 'border-red-600 bg-red-50 text-red-950 dark:bg-red-950/40 dark:text-red-100'}`}
    >
      {children}
    </div>
  );
}

export function useDrillStats(tool: string) {
  const store = useStore();
  const mine = store.drills.filter((d) => d.tool === tool);
  let streak = 0;
  for (let i = mine.length - 1; i >= 0 && mine[i].correct; i--) streak++;
  let best = 0;
  let run = 0;
  for (const d of mine) {
    run = d.correct ? run + 1 : 0;
    best = Math.max(best, run);
  }
  const correct = mine.filter((d) => d.correct).length;
  return { total: mine.length, correct, streak, best, history: mine.slice(-20).reverse() };
}

export function ScoreBoard({ tool }: { tool: string }) {
  const s = useDrillStats(tool);
  return (
    <div className="card mb-4 flex flex-wrap items-center gap-x-6 gap-y-1 p-3 text-sm" aria-label="Score">
      <span>
        Score: <strong>{s.correct}</strong> / {s.total}
        {s.total > 0 && <span className="muted"> ({Math.round((s.correct / s.total) * 100)}%)</span>}
      </span>
      <span>
        Streak: <strong>{s.streak}</strong> <span className="muted">(best {s.best})</span>
      </span>
      <span className="muted flex items-center gap-1" aria-label="Recent results, newest first">
        {s.history.map((h, i) => (
          <span key={i} className={`inline-block h-3 w-3 rounded-full ${h.correct ? 'bg-green-600' : 'bg-red-600'}`} title={h.correct ? 'correct' : 'wrong'} />
        ))}
      </span>
    </div>
  );
}

export function RelatedLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="underline">
      {children}
    </Link>
  );
}

/** Network bits highlighted, host bits plain. */
export function BitString({ bits, prefix }: { bits: string; prefix: number }) {
  // bits is a dotted binary string like 11000000.10101000.00000001.10000010
  let count = 0;
  const out: ReactNode[] = [];
  for (let i = 0; i < bits.length; i++) {
    const ch = bits[i];
    if (ch === '.') {
      out.push(<span key={i} className="muted">.</span>);
      continue;
    }
    const net = count < prefix;
    count++;
    out.push(
      <span key={i} className={net ? 'rounded-sm bg-indigo-200 font-bold text-indigo-950 dark:bg-indigo-900 dark:text-indigo-100' : ''}>
        {ch}
      </span>,
    );
  }
  return <span className="mono tracking-wider">{out}</span>;
}
