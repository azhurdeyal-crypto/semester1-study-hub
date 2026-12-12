import { Link, useParams } from 'react-router-dom';
import { getModule } from '../lib/content';
import { accentOf } from '../lib/accent';
import { exercisesAttempted, lessonStatus, moduleProgress, percent } from '../lib/progress';
import { useStore } from '../lib/store';
import { mockWeek } from '../lib/schedule';
import { MODULE_META } from '../lib/types';
import { Crumbs, ModuleBadge, PageTitle, ProgressBar, StatusPill, WeekBadge } from '../components/ui';
import { Markdown } from '../components/Markdown';
import { plural } from '../lib/textutil';

export default function ModulePage() {
  const { code = '' } = useParams();
  const store = useStore();
  const mod = getModule(code);
  if (!mod) return <p>Module not found. <Link to="/modules" className="underline">All modules</Link></p>;
  const a = accentOf(mod.code);
  const p = moduleProgress(store, mod.code);
  const mock = mod.mock;
  const mw = mockWeek(store.settings, mod.code);
  return (
    <div>
      <Crumbs items={[{ to: '/modules', label: 'Modules' }, { label: MODULE_META[mod.code].short }]} />
      <PageTitle sub={<ModuleBadge code={mod.code} full />}>{mod.title}</PageTitle>
      <div className={`card mb-6 border-l-4 p-4 ${a.border}`}>
        <Markdown source={mod.introSource} />
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <span>
            <strong>{p.lessonsComplete}</strong> of {p.lessonsTotal} lessons complete
          </span>
          <span>
            <strong>{p.exercisesAttempted}</strong> of {p.exercisesTotal} exercises attempted
          </span>
          {mod.code === 'PROG5121' && (
            <Link to="/project" className="underline">
              Project checklist →
            </Link>
          )}
        </div>
      </div>

      <h2 className="mb-2 text-xl font-bold">Lessons</h2>
      <ol className="space-y-2">
        {mod.lessons.map((l, i) => {
          const st = lessonStatus(store, l.id);
          const attempted = exercisesAttempted(store, l);
          return (
            <li key={l.id}>
              <Link to={`/lesson/${l.id}`} className="card flex flex-col gap-2 p-4 hover:shadow-md sm:flex-row sm:items-center">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${a.badge}`} aria-hidden="true">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{l.title}</div>
                  <div className="muted mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <WeekBadge start={l.weekStart} end={l.weekEnd} />
                    <span>{plural(l.subSectionCount, 'section')}</span>
                    <span>≈ {l.readingMinutes} min reading</span>
                  </div>
                  {l.exercises.length > 0 && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="w-32 sm:w-40">
                        <ProgressBar value={attempted} max={l.exercises.length} code={mod.code} label="Exercises attempted" />
                      </div>
                      <span className="muted text-xs">
                        {attempted}/{l.exercises.length} exercises
                      </span>
                    </div>
                  )}
                </div>
                <StatusPill status={st} />
              </Link>
            </li>
          );
        })}
        {mock && (
          <li>
            <Link to={`/mock/${mod.code}`} className="card flex flex-col gap-2 p-4 hover:shadow-md sm:flex-row sm:items-center">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg ${a.badge}`} aria-hidden="true">
                📝
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{mock.title}</div>
                <div className="muted mt-0.5 flex flex-wrap items-center gap-x-3 text-sm">
                  {mw !== null && <WeekBadge start={mw} end={mw} />}
                  <span>{mock.questions.length} questions</span>
                  <span>
                    {mock.durationMinutes / 60} h{mock.readingMinutes ? ` + ${mock.readingMinutes} min reading` : ''}
                  </span>
                </div>
                <div className="mt-1 text-sm">
                  {p.attempts > 0 && p.bestMock ? (
                    <>
                      Best score: <strong>{p.bestMock.total}/{p.bestMock.outOf}</strong> ({percent(p.bestMock.total, p.bestMock.outOf)}%) · {plural(p.attempts, 'attempt')}
                    </>
                  ) : (
                    <span className="muted">No attempts yet</span>
                  )}
                </div>
              </div>
            </Link>
          </li>
        )}
      </ol>
    </div>
  );
}
