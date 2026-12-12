import { describe, expect, it } from 'vitest';
import { INTERVAL_DAYS, isDue, isMastered, nextBox, review } from '../lib/leitner';
import { addDays, diffDays, todayISO, weekOfDate, weekRange } from '../lib/dates';
import { defaultStore, migrate, parseImport } from '../lib/store';

describe('Leitner scheduler', () => {
  it('uses intervals of 1, 2, 4, 8 and 16 days', () => {
    expect(INTERVAL_DAYS).toEqual({ 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 });
  });
  it('Again returns to box 1 from anywhere', () => {
    for (const b of [1, 2, 3, 4, 5] as const) expect(nextBox(b, 'again')).toBe(1);
  });
  it('Hard stays in the same box', () => {
    for (const b of [1, 2, 3, 4, 5] as const) expect(nextBox(b, 'hard')).toBe(b);
  });
  it('Good moves up one box and stops at 5', () => {
    expect(nextBox(1, 'good')).toBe(2);
    expect(nextBox(4, 'good')).toBe(5);
    expect(nextBox(5, 'good')).toBe(5);
  });
  it('Easy skips one box and stops at 5', () => {
    expect(nextBox(1, 'easy')).toBe(3);
    expect(nextBox(3, 'easy')).toBe(5);
    expect(nextBox(4, 'easy')).toBe(5);
  });
  it('treats a new card as box 1', () => {
    expect(nextBox(undefined, 'good')).toBe(2);
    expect(nextBox(undefined, 'again')).toBe(1);
    expect(nextBox(undefined, 'easy')).toBe(3);
  });
  it('sets the due date from the new box', () => {
    const r = review({ box: 2, due: '2026-12-10' }, 'good', '2026-12-14');
    expect(r).toEqual({ box: 3, due: '2026-12-18', lastReviewed: '2026-12-14' });
    expect(review(undefined, 'again', '2026-12-14').due).toBe('2026-12-15');
  });
  it('is due when new, or on and after the due date', () => {
    expect(isDue(undefined, '2026-12-14')).toBe(true);
    expect(isDue({ box: 2, due: '2026-12-14' }, '2026-12-14')).toBe(true);
    expect(isDue({ box: 2, due: '2026-12-15' }, '2026-12-14')).toBe(false);
    expect(isDue({ box: 2, due: '2026-12-10' }, '2026-12-14')).toBe(true);
  });
  it('box 5 is mastered', () => {
    expect(isMastered({ box: 5, due: '2027-01-01' })).toBe(true);
    expect(isMastered({ box: 4, due: '2027-01-01' })).toBe(false);
    expect(isMastered(undefined)).toBe(false);
  });
});

describe('course weeks', () => {
  const s = { courseStart: '2026-12-14', courseEnd: '2027-02-05' };
  it('week 0 is Sat 12 – Sun 13 Dec; week 1 starts Mon 14 Dec', () => {
    expect(weekRange(s, 0)).toEqual({ week: 0, start: '2026-12-12', end: '2026-12-13' });
    expect(weekRange(s, 1)).toEqual({ week: 1, start: '2026-12-14', end: '2026-12-20' });
    expect(weekRange(s, 2).start).toBe('2026-12-21');
  });
  it('week 8 is Mon 1 – Thu 5 Feb 2027', () => {
    expect(weekRange(s, 8)).toEqual({ week: 8, start: '2027-02-01', end: '2027-02-05' });
  });
  it('finds the week of a date', () => {
    expect(weekOfDate('2026-12-11', s)).toBeNull();
    expect(weekOfDate('2026-12-12', s)).toBe(0);
    expect(weekOfDate('2026-12-14', s)).toBe(1);
    expect(weekOfDate('2026-12-20', s)).toBe(1);
    expect(weekOfDate('2026-12-21', s)).toBe(2);
    expect(weekOfDate('2027-02-05', s)).toBe(8);
    expect(weekOfDate('2027-02-06', s)).toBeNull();
  });
  it('does date arithmetic across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(diffDays('2026-12-14', '2027-02-05')).toBe(53);
  });
  it('returns Africa/Johannesburg dates', () => {
    // 23:30 UTC on 31 Dec is already 1 Jan in South Africa (UTC+2).
    expect(todayISO(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
  });
});

describe('store', () => {
  it('fills defaults when migrating partial data', () => {
    const s = migrate({ version: 1, settings: { theme: 'dark' }, lessons: { x: { status: 'complete' } } });
    expect(s.settings.theme).toBe('dark');
    expect(s.settings.courseStart).toBe('2026-12-14');
    expect(s.settings.weeklyTargetsHours.PROG5121).toBe(12);
    expect(s.mocks.MAPC5112).toEqual([]);
    expect(s.lessons.x.status).toBe('complete');
  });
  it('round-trips through JSON export and import unchanged', () => {
    const s = defaultStore();
    s.lessons.a = { status: 'in_progress', notes: 'hello' };
    s.exercises['a#b#1'] = { result: 'wrong', at: '2026-12-14T08:00:00.000Z' };
    s.studyLog.push({ date: '2026-12-14', module: 'PROG5121', minutes: 30 });
    s.mocks.MAPC5112.push({ at: 'x', minutesUsed: 90, marks: { '1': 10 }, total: 10, outOf: 120 });
    const back = parseImport(JSON.stringify(s));
    expect(back).toEqual(s);
  });
  it('rejects files that are not exports', () => {
    expect(() => parseImport('not json')).toThrow();
    expect(() => parseImport('{"version":2}')).toThrow();
  });
});
