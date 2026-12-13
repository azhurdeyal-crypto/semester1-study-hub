import { Link } from 'react-router-dom';
import { allLessons, course, getLesson, modules } from '../lib/content';
import { accentOf } from '../lib/accent';
import { diffDays, formatDate, formatLong, SEMESTER_START_APPROX, todayISO, weekRange } from '../lib/dates';
import { deckStats, formatHours, lessonStatus, minutesInWeek, mistakeCount, moduleProgress, percent } from '../lib/progress';
import { cellItems, currentWeek, scheduleRow } from '../lib/schedule';
import { useStore } from '../lib/store';
import { useInkKeys } from '../lib/ink';
import { MODULE_META } from '../lib/types';
import { ModuleBadge, PageTitle, ProgressBar, ProgressRing, StatusPill } from '../components/ui';

function Countdown({ label, date, note }: { label: string; date: string; note?: string }) {
  const days = diffDays(todayISO(), date);
  return (
    <div className="card p-4">
      <div className="muted text-sm">{label}</div>
      <div className="mt-1 text-3xl font-bold tabular-nums">
        {days > 0 ? days : days === 0 ? 'Today' : 0}
        {days > 0 && <span className="muted ml-1 text-base font-medium">{days === 1 ? 'day' : 'days'}</span>}
      </div>
      <div className="muted text-sm">{formatLong(date)}</div>
      {note && <div className="muted text-xs">{note}</div>}
      {days < 0 && <div className="mt-1 text-sm font-medium">This date has passed.</div>}
    </div>
  );
}

export default function Dashboard() {
  const store = useStore();
  const inkKeys = useInkKeys();
  const today = todayISO();
  const { settings } = store;
  const cw = currentWeek(settings, today);
  const shownWeek = cw.week ?? (cw.state === 'before' ? 0 : null);
  const row = shownWeek !== null ? scheduleRow(shownWeek) : undefined;
  const stats = deckStats(store, today);
  const mistakes = mistakeCount(store);
  const last = store.lastLessonId ? getLesson(store.lastLessonId) : undefined;
  const range = shownWeek !== null ? weekRange(settings, shownWeek) : null;

  return (
    <div>
      <PageTitle sub={formatLong(today)}>Hi Azariah</PageTitle>

      {last && (
        <Link to={`/lesson/${last.id}`} className="btn btn-primary mb-5 !min-h-12 w-full justify-between sm:w-auto">
          <span>Continue: {last.title}</span> <span aria-hidden="true">→</span>
        </Link>
      )}

      <section aria-labelledby="count-h" className="mb-6 grid gap-3 sm:grid-cols-2">
        <h2 id="count-h" className="sr-only">Countdowns</h2>
        <Countdown label="Until the course finishes" date={settings.courseEnd} />
        <Countdown label="Until the semester starts (approx., based on the 2026 calendar)" date={SEMESTER_START_APPROX} />
      </section>

      <section aria-labelledby="week-h" className="mb-6">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="week-h" className="text-xl font-bold">
            {cw.state === 'during' ? `This week: week ${cw.week}` : cw.state === 'before' ? 'Coming up: week 0' : 'The course has finished'}
          </h2>
          {range && (
            <span className="muted text-sm">
              {formatDate(range.start, { day: 'numeric', month: 'short' })} – {formatDate(range.end, { day: 'numeric', month: 'short' })}
              {cw.state === 'before' && ` · starts in ${diffDays(today, range.start)} ${diffDays(today, range.start) === 1 ? 'day' : 'days'}`}
            </span>
          )}
        </div>
        {shownWeek === null || !row ? (
          <div className="card muted p-4">There is no planned week right now. Browse the modules to keep revising.</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {modules.map((m) => {
              const a = accentOf(m.code);
              const text = row.cells[m.code];
              const items = cellItems(settings, m.code, shownWeek);
              const targets = [...items.lessons.map((l) => l.id), ...(items.mock ? [items.mock.id] : [])];
              const statuses = items.lessons.map((l) => lessonStatus(store, l.id));
              const status = statuses.length === 0 ? null : statuses.every((s) => s === 'complete') ? 'complete' : statuses.some((s) => s !== 'not_started') ? 'in_progress' : 'not_started';
              return (
                <div key={m.code} className={`card border-l-4 p-4 ${a.border}`}>
                  <div className="flex items-center justify-between gap-2">
                    <ModuleBadge code={m.code} full />
                    {status && <StatusPill status={status} />}
                  </div>
                  <p className="mt-2 font-medium">{text && text !== '—' ? text : 'Nothing planned this week'}</p>
                  {items.mockMovedHere && items.mock && <p className="muted text-sm">Mock exam moved to this week.</p>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {items.lessons.map((l) => (
                      <Link key={l.id} to={`/lesson/${l.id}`} className="btn btn-sm">
                        Open: {l.title.length > 34 ? l.title.slice(0, 32) + '…' : l.title}
                      </Link>
                    ))}
                    {items.mock && (
                      <Link to={`/mock/${m.code}`} className="btn btn-sm">
                        Mock exam
                      </Link>
                    )}
                    {targets.length === 0 && <span className="muted text-sm">No matching lesson</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="prog-h" className="mb-6">
        <h2 id="prog-h" className="mb-2 text-xl font-bold">Progress</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {modules.map((m) => {
            const p = moduleProgress(store, m.code);
            const a = accentOf(m.code);
            return (
              <Link key={m.code} to={`/module/${m.code}`} className="card flex items-center gap-4 p-4 hover:shadow-md">
                <ProgressRing value={p.lessonsComplete} max={p.lessonsTotal} code={m.code}>
                  <span className="text-lg font-bold">{p.lessonsComplete}/{p.lessonsTotal}</span>
                  <span className="muted text-[10px]">lessons</span>
                </ProgressRing>
                <div className="min-w-0 flex-1">
                  <div className={`font-semibold ${a.text}`}>{MODULE_META[m.code].short}</div>
                  <div className="muted text-sm">{m.code}</div>
                  <div className="mt-1 text-sm">
                    Exercises attempted: <strong>{p.exercisesAttempted}</strong> / {p.exercisesTotal}
                  </div>
                  <div className="text-sm">
                    {m.mock ? (
                      p.latestMock ? (
                        <>Latest mock: <strong>{p.latestMock.total}/{p.latestMock.outOf}</strong> ({percent(p.latestMock.total, p.latestMock.outOf)}%)</>
                      ) : (
                        <span className="muted">No mock attempts yet</span>
                      )
                    ) : (
                      <span className="muted">Assessed by the project</span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="time-h" className="mb-6">
        <h2 id="time-h" className="mb-2 text-xl font-bold">Study time {cw.state === 'during' ? 'this week' : cw.state === 'before' ? 'in week 0' : ''}</h2>
        <div className="card space-y-3 p-4">
          {modules.map((m) => {
            const week = shownWeek ?? 0;
            const mins = shownWeek === null ? 0 : minutesInWeek(store, m.code, week);
            const target = settings.weeklyTargetsHours[m.code] * 60;
            return (
              <div key={m.code}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium">{MODULE_META[m.code].short}</span>
                  <span className="muted">
                    {formatHours(mins)} of {settings.weeklyTargetsHours[m.code]} h
                  </span>
                </div>
                <ProgressBar value={Math.min(mins, target)} max={target} code={m.code} label={`${MODULE_META[m.code].short} study time`} />
              </div>
            );
          })}
          <p className="muted text-xs">Start the timer on any lesson page to log study time.</p>
        </div>
      </section>

      <section aria-labelledby="rev-h" className="mb-6">
        <h2 id="rev-h" className="mb-2 text-xl font-bold">Due for review</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/flashcards" className="card p-4 hover:shadow-md">
            <div className="text-3xl font-bold tabular-nums">{stats.due}</div>
            <div className="muted text-sm">flashcards due today (of {stats.total}; {stats.mastered} mastered)</div>
          </Link>
          <Link to="/mistakes" className="card p-4 hover:shadow-md">
            <div className="text-3xl font-bold tabular-nums">{mistakes}</div>
            <div className="muted text-sm">mistakes to redo</div>
          </Link>
        </div>
      </section>

      {(() => {
        const has = Object.keys(store.lessons).length + Object.keys(store.exercises).length + inkKeys.size > 0;
        const last = store.settings.lastBackupAt;
        const stale = !last || diffDays(last.slice(0, 10), today) >= 7;
        if (!has || !stale) return null;
        return (
          <Link to="/settings" className="card mb-4 flex items-center justify-between gap-3 border-l-4 border-amber-500 p-4 hover:shadow-md">
            <span>
              <span className="block font-semibold">Back up your work</span>
              <span className="muted block text-sm">{last ? 'It has been a week or more since your last backup.' : 'You have not made a backup yet.'} Your progress and handwriting live only on this device.</span>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        );
      })()}

      <Link to="/sync" className="card mb-6 flex items-center justify-between gap-3 p-4 hover:shadow-md">
        <span>
          <span className="block font-semibold">Using your phone and laptop?</span>
          <span className="muted block text-sm">Your progress is saved separately on each. Sync them in one minute.</span>
        </span>
        <span aria-hidden="true">→</span>
      </Link>

      <p className="muted text-sm">
        {allLessons.length} lessons · {course.start.schedule.length} planned weeks · <Link to="/start" className="underline">How to work</Link>
      </p>
    </div>
  );
}
