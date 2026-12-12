import { describe, expect, it } from 'vitest';
import { decodeProgress, encodeProgress, extractCode, makeLink, mergeStores, summarise } from '../lib/sync';
import { defaultStore } from '../lib/store';
import { autoCards, allLessons } from '../lib/content';

describe('sync code', () => {
  it('round-trips progress through a code, unchanged', async () => {
    const s = defaultStore();
    s.lessons.a = { status: 'complete', notes: 'héllo ✓ — notes', lastOpened: '2026-12-14T08:00:00.000Z' };
    s.exercises['a#b#1'] = { result: 'wrong', at: '2026-12-14T08:00:00.000Z' };
    const code = await encodeProgress(s);
    expect(code).toMatch(/^[zp][A-Za-z0-9_-]+$/);
    expect(await decodeProgress(code)).toEqual(s);
  });

  it('survives being sent as a link and pasted back (with stray whitespace)', async () => {
    const s = defaultStore();
    s.lessons.x = { status: 'in_progress' };
    const code = await encodeProgress(s);
    const link = makeLink(code, 'https://me.github.io', '/semester1-study-hub/');
    expect(link).toBe(`https://me.github.io/semester1-study-hub/#/sync?d=${code}`);
    expect(extractCode(`  ${link}\n`)).toBe(code);
    expect(extractCode(code.slice(0, 20) + '\n' + code.slice(20))).toBe(code);
    expect(await decodeProgress(extractCode(link))).toEqual(s);
  });

  it('rejects text that is not a sync code', async () => {
    await expect(decodeProgress('hello world')).rejects.toThrow(/sync code/);
    await expect(decodeProgress('')).rejects.toThrow();
  });

  it('keeps a heavily used progress file to a short, shareable code', async () => {
    const s = defaultStore();
    const now = '2027-01-10T10:00:00.000Z';
    for (const l of allLessons) {
      s.lessons[l.id] = { status: 'complete', lastOpened: now, notes: 'a few lines of notes '.repeat(10) };
      for (const e of l.exercises) s.exercises[e.id] = { result: 'right', at: now };
    }
    for (const c of autoCards) s.flashcards.reviews[c.id] = { box: 3, due: '2027-01-14', lastReviewed: '2027-01-10' };
    for (let i = 0; i < 60; i++) s.studyLog.push({ date: `2027-01-${String((i % 28) + 1).padStart(2, '0')}`, module: 'PROG5121', minutes: 120 + i });
    const code = await encodeProgress(s);
    console.log('heavy progress: JSON', JSON.stringify(s).length, 'chars -> code', code.length, 'chars');
    expect(code.length).toBeLessThan(30000);
    expect(await decodeProgress(code)).toEqual(s);
  });
});

describe('merging two devices', () => {
  const t1 = '2026-12-14T08:00:00.000Z';
  const t2 = '2026-12-15T08:00:00.000Z';

  it('keeps the furthest lesson status from either side', () => {
    const a = defaultStore();
    const b = defaultStore();
    a.lessons.l1 = { status: 'complete', lastOpened: t1 };
    b.lessons.l1 = { status: 'in_progress', lastOpened: t2 };
    b.lessons.l2 = { status: 'in_progress', lastOpened: t2 };
    const m = mergeStores(a, b);
    expect(m.lessons.l1.status).toBe('complete');
    expect(m.lessons.l1.lastOpened).toBe(t2);
    expect(m.lessons.l2.status).toBe('in_progress');
  });

  it('never loses notes written on either device', () => {
    const a = defaultStore();
    const b = defaultStore();
    a.lessons.l1 = { status: 'in_progress', notes: 'laptop notes' };
    b.lessons.l1 = { status: 'in_progress', notes: 'phone notes' };
    const m = mergeStores(a, b);
    expect(m.lessons.l1.notes).toContain('laptop notes');
    expect(m.lessons.l1.notes).toContain('phone notes');
    // Notes that only grew keep the longer version, without duplicating.
    const c = defaultStore();
    const d = defaultStore();
    c.lessons.l1 = { status: 'in_progress', notes: 'abc' };
    d.lessons.l1 = { status: 'in_progress', notes: 'abc def' };
    expect(mergeStores(c, d).lessons.l1.notes).toBe('abc def');
  });

  it('keeps the most recent exercise mark', () => {
    const a = defaultStore();
    const b = defaultStore();
    a.exercises.e1 = { result: 'wrong', at: t1 };
    b.exercises.e1 = { result: 'right', at: t2 };
    a.exercises.e2 = { result: 'right', at: t2 };
    b.exercises.e2 = { result: 'wrong', at: t1 };
    b.exercises.e3 = { result: 'wrong', at: t1 };
    const m = mergeStores(a, b);
    expect(m.exercises.e1.result).toBe('right');
    expect(m.exercises.e2.result).toBe('right');
    expect(m.exercises.e3.result).toBe('wrong');
  });

  it('unions ticks, checklists, mock attempts and custom cards', () => {
    const a = defaultStore();
    const b = defaultStore();
    a.scheduleTicks['1:MAPC5112'] = true;
    b.scheduleTicks['2:PROG5121'] = true;
    a.checklists.c1 = true;
    b.checklists.c2 = true;
    a.mocks.MAPC5112.push({ at: t1, minutesUsed: 90, marks: {}, total: 50, outOf: 120 });
    b.mocks.MAPC5112.push({ at: t1, minutesUsed: 90, marks: {}, total: 50, outOf: 120 });
    b.mocks.MAPC5112.push({ at: t2, minutesUsed: 100, marks: {}, total: 70, outOf: 120 });
    a.flashcards.custom.push({ id: 'custom-1', lessonId: 'l', front: 'f', back: 'b' });
    b.flashcards.custom.push({ id: 'custom-1', lessonId: 'l', front: 'f', back: 'b' }, { id: 'custom-2', lessonId: 'l', front: 'g', back: 'h' });
    const m = mergeStores(a, b);
    expect(Object.keys(m.scheduleTicks).sort()).toEqual(['1:MAPC5112', '2:PROG5121']);
    expect(Object.keys(m.checklists).sort()).toEqual(['c1', 'c2']);
    expect(m.mocks.MAPC5112.map((x) => x.total)).toEqual([50, 70]);
    expect(m.flashcards.custom.map((c) => c.id)).toEqual(['custom-1', 'custom-2']);
  });

  it('takes the most recent flashcard review and the larger study time per day', () => {
    const a = defaultStore();
    const b = defaultStore();
    a.flashcards.reviews.c1 = { box: 2, due: '2026-12-16', lastReviewed: '2026-12-14' };
    b.flashcards.reviews.c1 = { box: 4, due: '2026-12-23', lastReviewed: '2026-12-15' };
    a.studyLog.push({ date: '2026-12-14', module: 'PROG5121', minutes: 60 });
    b.studyLog.push({ date: '2026-12-14', module: 'PROG5121', minutes: 90 }, { date: '2026-12-15', module: 'MAPC5112', minutes: 30 });
    const m = mergeStores(a, b);
    expect(m.flashcards.reviews.c1.box).toBe(4);
    expect(m.studyLog.find((e) => e.date === '2026-12-14')!.minutes).toBe(90);
    expect(m.studyLog).toHaveLength(2);
  });

  it('merging the same progress twice changes nothing', () => {
    const a = defaultStore();
    a.lessons.l1 = { status: 'complete', notes: 'n', lastOpened: t1 };
    a.exercises.e1 = { result: 'wrong', at: t1 };
    a.studyLog.push({ date: '2026-12-14', module: 'PROG5121', minutes: 60 });
    expect(mergeStores(a, a)).toEqual(a);
  });

  it('keeps this device’s settings but fills in missing trip dates', () => {
    const a = defaultStore();
    const b = defaultStore();
    a.settings.theme = 'dark';
    b.settings.theme = 'light';
    b.settings.tripStart = '2027-01-30';
    b.settings.tripEnd = '2027-02-10';
    const m = mergeStores(a, b);
    expect(m.settings.theme).toBe('dark');
    expect(m.settings.tripStart).toBe('2027-01-30');
  });

  it('summarises progress', () => {
    const s = defaultStore();
    s.lessons.a = { status: 'complete' };
    s.lessons.b = { status: 'in_progress' };
    s.exercises.e1 = { result: 'wrong', at: t1 };
    const sum = summarise(s);
    expect(sum).toMatchObject({ lessonsComplete: 1, lessonsStarted: 2, exercises: 1, mistakes: 1 });
  });
});
