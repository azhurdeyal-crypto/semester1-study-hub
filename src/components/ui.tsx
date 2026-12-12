import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { accentOf } from '../lib/accent';
import { MODULE_META, type LessonStatus, type ModuleCode } from '../lib/types';
import { weekLabel } from '../lib/textutil';

export function ModuleBadge({ code, full }: { code: ModuleCode; full?: boolean }) {
  const a = accentOf(code);
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${a.badge}`}>
      {full ? `${code} · ${MODULE_META[code].short}` : MODULE_META[code].short}
    </span>
  );
}

export function WeekBadge({ start, end }: { start: number | null; end: number | null }) {
  if (start === null) return null;
  return (
    <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium" style={{ borderColor: 'var(--border-strong)', color: 'var(--muted)' }}>
      {weekLabel(start, end)}
    </span>
  );
}

const STATUS_TEXT: Record<LessonStatus, string> = {
  not_started: 'Not started',
  in_progress: 'In progress',
  complete: 'Complete',
};

export function statusText(s: LessonStatus): string {
  return STATUS_TEXT[s];
}

export function StatusPill({ status }: { status: LessonStatus }) {
  const cls =
    status === 'complete'
      ? 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200'
      : status === 'in_progress'
        ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'
        : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200';
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${cls}`}>{STATUS_TEXT[status]}</span>;
}

export function ProgressBar({ value, max, code, label }: { value: number; max: number; code?: ModuleCode; label?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const color = code ? accentOf(code).bar : 'bg-indigo-600 dark:bg-indigo-400';
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label ?? 'Progress'}
      className="h-2 w-full overflow-hidden rounded-full"
      style={{ background: 'var(--surface-2)' }}
    >
      <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function ProgressRing({ value, max, code, size = 84, children }: { value: number; max: number; code: ModuleCode; size?: number; children?: ReactNode }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const pct = max > 0 ? value / max : 0;
  const a = accentOf(code);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={`${value} of ${max}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={8} style={{ stroke: 'var(--surface-2)' }} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className={a.stroke}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">{children}</div>
    </div>
  );
}

export function PageTitle({ children, sub, actions }: { children: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{children}</h1>
        {sub && <div className="muted mt-1 text-sm">{sub}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Crumbs({ items }: { items: Array<{ to?: string; label: ReactNode }> }) {
  return (
    <nav aria-label="Breadcrumb" className="muted mb-2 text-sm">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden="true">›</span>}
            {it.to ? (
              <Link to={it.to} className="underline-offset-2 hover:underline">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="card muted p-6 text-center">{children}</div>;
}
