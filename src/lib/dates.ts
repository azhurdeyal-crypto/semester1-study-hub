// Date helpers. All dates are 'YYYY-MM-DD' strings in Africa/Johannesburg time.
import type { Settings } from './types';

export const TZ = 'Africa/Johannesburg';
export const COURSE_END_DEFAULT = '2027-02-05';
export const SEMESTER_START_APPROX = '2027-02-16';

const DAY_MS = 86_400_000;

export function todayISO(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function toUTC(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function fromUTC(ms: number): string {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
}

export function addDays(iso: string, n: number): string {
  return fromUTC(toUTC(iso) + n * DAY_MS);
}

/** b - a in whole days. */
export function diffDays(a: string, b: string): number {
  return Math.round((toUTC(b) - toUTC(a)) / DAY_MS);
}

export function isValidISO(s: string | undefined): s is string {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toUTC(s));
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }): string {
  return new Intl.DateTimeFormat('en-ZA', { ...opts, timeZone: 'UTC' }).format(new Date(toUTC(iso)));
}

export function formatLong(iso: string): string {
  return formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export interface WeekRange {
  week: number;
  start: string;
  end: string;
}

/** Week 0 is the two days before the course start; week k starts 7(k-1) days after it. */
export function weekRange(settings: Pick<Settings, 'courseStart' | 'courseEnd'>, week: number): WeekRange {
  if (week === 0) {
    return { week, start: addDays(settings.courseStart, -2), end: addDays(settings.courseStart, -1) };
  }
  const start = addDays(settings.courseStart, (week - 1) * 7);
  let end = addDays(start, 6);
  if (diffDays(end, settings.courseEnd) < 0 && diffDays(start, settings.courseEnd) >= 0) end = settings.courseEnd;
  return { week, start, end };
}

export function lastWeek(settings: Pick<Settings, 'courseStart' | 'courseEnd'>): number {
  return Math.floor(diffDays(settings.courseStart, settings.courseEnd) / 7) + 1;
}

/** Course week containing the date, or null before week 0 or after the course. */
export function weekOfDate(iso: string, settings: Pick<Settings, 'courseStart' | 'courseEnd'>): number | null {
  const d = diffDays(settings.courseStart, iso);
  if (d < -2) return null;
  if (d < 0) return 0;
  if (diffDays(iso, settings.courseEnd) < 0) return null;
  return Math.floor(d / 7) + 1;
}

export function daysInRange(start: string, end: string): string[] {
  const out: string[] = [];
  for (let d = start; diffDays(d, end) >= 0; d = addDays(d, 1)) out.push(d);
  return out;
}

export function isTripDay(iso: string, settings: Pick<Settings, 'tripStart' | 'tripEnd'>): boolean {
  if (!isValidISO(settings.tripStart) || !isValidISO(settings.tripEnd)) return false;
  return diffDays(settings.tripStart, iso) >= 0 && diffDays(iso, settings.tripEnd) >= 0;
}

export function tripDaysInWeek(week: WeekRange, settings: Pick<Settings, 'tripStart' | 'tripEnd'>): string[] {
  return daysInRange(week.start, week.end).filter((d) => isTripDay(d, settings));
}

export function inRange(iso: string, start: string, end: string): boolean {
  return diffDays(start, iso) >= 0 && diffDays(iso, end) >= 0;
}
