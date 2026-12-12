import { Link } from 'react-router-dom';
import { modules } from '../lib/content';
import { accentOf } from '../lib/accent';
import { moduleProgress } from '../lib/progress';
import { useStore } from '../lib/store';
import { MODULE_META } from '../lib/types';
import { PageTitle, ProgressBar } from '../components/ui';

export default function ModulesPage() {
  const store = useStore();
  return (
    <div>
      <PageTitle sub="Pick a module to see its lessons.">Modules</PageTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        {modules.map((m) => {
          const p = moduleProgress(store, m.code);
          const a = accentOf(m.code);
          return (
            <Link key={m.code} to={`/module/${m.code}`} className={`card border-l-4 p-4 hover:shadow-md ${a.border}`}>
              <div className={`text-lg font-bold ${a.text}`}>{MODULE_META[m.code].short}</div>
              <div className="muted mb-2 text-sm">{m.title}</div>
              <ProgressBar value={p.lessonsComplete} max={p.lessonsTotal} code={m.code} label={`${m.code} lessons complete`} />
              <div className="muted mt-1 text-sm">
                {p.lessonsComplete} of {p.lessonsTotal} lessons complete
              </div>
            </Link>
          );
        })}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Link to="/start" className="card p-4 hover:shadow-md">
          <div className="font-semibold">Start here</div>
          <div className="muted text-sm">Schedule, how to work and sources</div>
        </Link>
        <Link to="/project" className="card p-4 hover:shadow-md">
          <div className="font-semibold">Java project checklist</div>
          <div className="muted text-sm">Part 1 and Parts 2–3 self-marking lists</div>
        </Link>
      </div>
    </div>
  );
}
