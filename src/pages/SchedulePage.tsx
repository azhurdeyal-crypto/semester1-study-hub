import { Link } from 'react-router-dom';
import { course, modules } from '../lib/content';
import { accentOf } from '../lib/accent';
import { daysInRange, formatDate, isTripDay, lastWeek, todayISO, weekOfDate, weekRange } from '../lib/dates';
import { cellItems, mockWeek, tripWarning } from '../lib/schedule';
import { setScheduleTick, updateSettings, useStore } from '../lib/store';
import { MODULE_META, type ModuleCode } from '../lib/types';
import { PageTitle } from '../components/ui';

export function ScheduleGrid() {
  const store = useStore();
  const { settings } = store;
  const today = todayISO();
  const cur = weekOfDate(today, settings);
  const warning = tripWarning(settings);
  const last = lastWeek(settings);
  const weeks = Array.from({ length: last + 1 }, (_, i) => i);

  const setMock = (code: ModuleCode, w: number) => {
    const m = course.modules[code].mock;
    const next = { ...(settings.mockWeekOverride ?? {}) };
    if (m && w === m.week) delete next[code];
    else next[code] = w;
    updateSettings({ mockWeekOverride: next });
  };

  return (
    <div>
      {warning && (
        <div role="alert" className="mb-4 rounded-xl border border-amber-500 bg-amber-50 p-3 text-sm font-medium text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
          ⚠ {warning.message}
        </div>
      )}

      <div className="card mb-4 p-4">
        <h3 className="mb-2 font-semibold">Move a mock exam earlier</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {modules
            .filter((m) => m.mock)
            .map((m) => (
              <div key={m.code}>
                <label className="label" htmlFor={`mw-${m.code}`}>{MODULE_META[m.code].short} mock in week</label>
                <select id={`mw-${m.code}`} className="input" value={mockWeek(settings, m.code) ?? ''} onChange={(e) => setMock(m.code, Number(e.target.value))}>
                  {weeks.slice(1).map((w) => (
                    <option key={w} value={w}>
                      Week {w}
                      {m.mock && w === m.mock.week ? ' (planned)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            ))}
        </div>
      </div>

      <div className="table-wrap" tabIndex={0} role="region" aria-label="Week-by-week schedule">
        <table className="min-w-[56rem]">
          <thead>
            <tr>
              <th scope="col">Week</th>
              {modules.map((m) => (
                <th key={m.code} scope="col" className={accentOf(m.code).text}>
                  {MODULE_META[m.code].short}
                  <div className="muted text-xs font-normal">{m.code}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) => {
              const row = course.start.schedule.find((r) => r.week === w);
              const range = weekRange(settings, w);
              const tripDays = daysInRange(range.start, range.end).filter((d) => isTripDay(d, settings));
              const isCur = cur === w;
              return (
                <tr key={w} className={isCur ? 'outline outline-2 -outline-offset-2 outline-indigo-500' : ''}>
                  <th scope="row" className="align-top" style={isCur ? { background: 'color-mix(in srgb, #6366f1 18%, var(--surface))' } : { background: 'var(--surface)' }}>
                    <div className="text-base">Week {w}</div>
                    <div className="muted text-xs font-normal">
                      {formatDate(range.start, { day: 'numeric', month: 'short' })} – {formatDate(range.end, { day: 'numeric', month: 'short' })}
                    </div>
                    {row && /light/i.test(row.dates) && <div className="muted text-xs font-normal">(light week)</div>}
                    {isCur && <div className="mt-1 inline-block rounded bg-indigo-600 px-1.5 text-xs font-bold text-white">This week</div>}
                    {tripDays.length > 0 && (
                      <div className="mt-1 rounded bg-amber-200 px-1.5 py-0.5 text-xs font-semibold text-amber-950">
                        ✈ Trip days: {formatDate(tripDays[0], { day: 'numeric', month: 'short' })}
                        {tripDays.length > 1 ? ` – ${formatDate(tripDays[tripDays.length - 1], { day: 'numeric', month: 'short' })}` : ''}
                        <br />
                        Trip: flashcards and subnetting drills only
                      </div>
                    )}
                  </th>
                  {modules.map((m) => {
                    const text = row?.cells[m.code] ?? '';
                    const items = cellItems(settings, m.code, w);
                    const key = `${w}:${m.code}`;
                    const ticked = !!store.scheduleTicks[key];
                    const empty = !text || text === '—';
                    return (
                      <td key={m.code} className="align-top">
                        {empty && !items.mock ? (
                          <span className="muted">—</span>
                        ) : (
                          <label className="flex cursor-pointer items-start gap-2">
                            <input
                              type="checkbox"
                              className="mt-1 h-4 w-4 shrink-0 accent-indigo-600"
                              checked={ticked}
                              onChange={(e) => setScheduleTick(key, e.target.checked)}
                              aria-label={`Mark done: week ${w}, ${MODULE_META[m.code].short}`}
                            />
                            <span className={ticked ? 'muted line-through' : ''}>{empty ? 'Mock exam (moved here)' : text}</span>
                          </label>
                        )}
                        <div className="mt-1 flex flex-wrap gap-1 pl-6">
                          {items.lessons.map((l) => (
                            <Link key={l.id} to={`/lesson/${l.id}`} className="text-xs font-semibold underline" title={l.title}>
                              Open: {l.title.length > 28 ? l.title.slice(0, 26) + '…' : l.title}
                            </Link>
                          ))}
                          {items.mock && (
                            <Link to={`/mock/${m.code}`} className="text-xs font-semibold underline">
                              Mock exam{items.mockMovedHere ? ' (moved)' : ''}
                            </Link>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="muted mt-2 text-xs">
        Weeks follow the course start date ({formatDate(settings.courseStart)}) and finish date ({formatDate(settings.courseEnd)}). Change them, and add your trip dates, in{' '}
        <Link to="/settings" className="underline">Settings</Link>.
      </p>
    </div>
  );
}

export default function SchedulePage() {
  return (
    <div>
      <PageTitle sub="Tick each week's topic when it's done. Open the matching lesson from any cell.">Schedule</PageTitle>
      <ScheduleGrid />
    </div>
  );
}
