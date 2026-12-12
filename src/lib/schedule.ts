import { course, inWeek } from './content';
import { lastWeek, tripDaysInWeek, weekOfDate, weekRange, todayISO, diffDays } from './dates';
import type { Lesson, MockExam, ModuleCode, ScheduleRow, Settings } from './types';

export function mockWeek(settings: Settings, code: ModuleCode): number | null {
  const m = course.modules[code].mock;
  if (!m) return null;
  return settings.mockWeekOverride?.[code] ?? m.week;
}

export interface CellItems {
  lessons: Lesson[];
  mock?: MockExam;
  /** True when the mock sits in this cell only because it was moved here. */
  mockMovedHere: boolean;
}

/** Lessons whose week badge matches (same module, same week), plus the mock if it falls in that week. */
export function cellItems(settings: Settings, code: ModuleCode, week: number): CellItems {
  const m = course.modules[code];
  const lessons = m.lessons.filter((l) => inWeek(l, week));
  const mw = mockWeek(settings, code);
  const mock = m.mock && mw === week ? m.mock : undefined;
  return { lessons, mock, mockMovedHere: !!mock && m.mock!.week !== week };
}

export function scheduleRow(week: number): ScheduleRow | undefined {
  return course.start.schedule.find((r) => r.week === week);
}

export function currentWeek(settings: Settings, today = todayISO()): { week: number | null; state: 'before' | 'during' | 'after' } {
  const w = weekOfDate(today, settings);
  if (w !== null) return { week: w, state: 'during' };
  return { week: null, state: diffDays(today, settings.courseStart) > 0 ? 'before' : 'after' };
}

export interface TripWarning {
  weeks: number[];
  message: string;
}

/** Warns when the trip overlaps week 7 or 8 (or where a mock is now scheduled). */
export function tripWarning(settings: Settings): TripWarning | null {
  if (!settings.tripStart || !settings.tripEnd) return null;
  const last = lastWeek(settings);
  const hit: number[] = [];
  for (const w of [7, last]) {
    if (!hit.includes(w) && tripDaysInWeek(weekRange(settings, w), settings).length > 0) hit.push(w);
  }
  if (hit.length === 0) return null;
  return {
    weeks: hit,
    message: `Your trip overlaps week ${hit.join(' and week ')}. Move the mock exams to before you leave (use the dropdowns below), and keep the trip days for flashcards and subnetting drills only.`,
  };
}
