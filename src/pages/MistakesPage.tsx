import { Link } from 'react-router-dom';
import { markExercise, useStore } from '../lib/store';
import { mistakes } from '../lib/progress';
import { modules } from '../lib/content';
import { accentOf } from '../lib/accent';
import { MODULE_META } from '../lib/types';
import { Empty, PageTitle } from '../components/ui';
import { MarkdownInline } from '../components/Markdown';
import { formatDate } from '../lib/dates';

export default function MistakesPage() {
  const store = useStore();
  const list = mistakes(store);
  return (
    <div>
      <PageTitle sub={`${list.length} ${list.length === 1 ? 'exercise' : 'exercises'} marked ✗`}>Mistakes</PageTitle>
      <div className="card mb-5 border-l-4 border-amber-500 p-4 text-sm">
        <strong>Reread this list every Sunday.</strong> On the seventh day, redo the exercises you got wrong that week. Mark one ✓ once you can do it without looking at the answer.
      </div>
      {list.length === 0 ? (
        <Empty>
          Nothing here. When an exercise goes wrong, press <strong>✗ Got it wrong</strong> next to it in a lesson and it will appear here.
        </Empty>
      ) : (
        modules.map((m) => {
          const inModule = list.filter((x) => x.lesson.moduleCode === m.code);
          if (inModule.length === 0) return null;
          const a = accentOf(m.code);
          const lessonIds = [...new Set(inModule.map((x) => x.lesson.id))];
          return (
            <section key={m.code} className="mb-8" aria-labelledby={`mh-${m.code}`}>
              <h2 id={`mh-${m.code}`} className={`mb-2 text-xl font-bold ${a.text}`}>
                {MODULE_META[m.code].short} <span className="muted text-base font-normal">({inModule.length})</span>
              </h2>
              {lessonIds.map((lid) => {
                const items = inModule.filter((x) => x.lesson.id === lid);
                const lesson = items[0].lesson;
                return (
                  <div key={lid} className="mb-4">
                    <h3 className="mb-1 font-semibold">
                      <Link to={`/lesson/${lid}`} className="underline-offset-2 hover:underline">{lesson.title}</Link>
                    </h3>
                    <ul className="space-y-2">
                      {items.map(({ item, at }) => (
                        <li key={item.id} className={`card flex flex-col gap-2 border-l-4 p-3 sm:flex-row sm:items-start ${a.border}`}>
                          <span className="exercise-num">{item.n}.</span>
                          <div className="min-w-0 flex-1">
                            <MarkdownInline source={item.source} />
                            <div className="muted mt-1 text-xs">
                              Marked wrong {formatDate(at.slice(0, 10))} ·{' '}
                              <Link to={`/lesson/${lid}?ex=${encodeURIComponent(item.id)}`} className="underline">
                                Go to the exercise
                              </Link>
                            </div>
                          </div>
                          <div className="flex shrink-0 gap-2">
                            <button type="button" className="btn btn-sm" style={{ borderColor: '#15803d' }} onClick={() => markExercise(item.id, 'right')} title="Resolved: remove from this list">
                              ✓ Resolved
                            </button>
                            <button type="button" className="btn btn-sm" title="Keep it on the list" aria-pressed="true">
                              Keep
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </section>
          );
        })
      )}
    </div>
  );
}
