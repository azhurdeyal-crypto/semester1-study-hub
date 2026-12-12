import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { search } from '../lib/search';
import { PageTitle, ModuleBadge } from '../components/ui';

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initial = params.get('q') ?? '';
  const [q, setQ] = useState(initial);
  const [deferred, setDeferred] = useState(initial);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    input.current?.focus();
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setDeferred(q), 150);
    return () => clearTimeout(t);
  }, [q]);

  const hits = useMemo(() => (deferred.trim().length >= 2 ? search(deferred) : []), [deferred]);

  return (
    <div>
      <PageTitle sub="Searches every lesson, section and mock exam. Matches inside answers and memos are flagged but never shown.">Search</PageTitle>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          setParams(q ? { q } : {}, { replace: true });
        }}
      >
        <label htmlFor="search-input" className="sr-only">Search the course</label>
        <input
          id="search-input"
          ref={input}
          type="search"
          className="input !min-h-12 text-lg"
          placeholder="Search, for example: subnet mask, two's complement, Porter…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoComplete="off"
        />
      </form>
      <p className="muted mt-2 text-sm" role="status" aria-live="polite">
        {deferred.trim().length < 2 ? 'Type at least two letters. Tip: press / or Ctrl+K anywhere to search.' : `${hits.length} ${hits.length === 1 ? 'result' : 'results'}`}
      </p>
      <ul className="mt-3 space-y-2">
        {hits.map((h) => (
          <li key={h.doc.id}>
            <Link to={h.doc.to} className="card block p-3 hover:shadow-md">
              <div className="flex flex-wrap items-center gap-2">
                {h.doc.moduleCode !== 'START' ? <ModuleBadge code={h.doc.moduleCode} /> : <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-900 dark:bg-slate-700 dark:text-slate-100">Start here</span>}
                <span className="muted text-sm">{h.doc.lessonTitle}</span>
              </div>
              <div className="mt-1 font-semibold">{h.doc.sectionTitle}</div>
              <p className="muted mt-1 text-sm">
                {h.inAnswers ? (
                  <em>(in answers)</em>
                ) : (
                  h.snippet.map((p, i) => (p.match ? <mark key={i} className="hit">{p.text}</mark> : <span key={i}>{p.text}</span>))
                )}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
