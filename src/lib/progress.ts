// Derived progress numbers, shared by the dashboard, module pages and nav.
import { allLessons, autoCards, course, getLesson } from './content';
import { inRange, weekRange } from './dates';
import { isDue, isMastered } from './leitner';
import type { ExerciseItem, Lesson, LessonId, LessonStatus, MockAttempt, ModuleCode, Store } from './types';

export function lessonStatus(store: Store, id: LessonId): LessonStatus {
  return store.lessons[id]?.status ?? 'not_started';
}

export function exercisesAttempted(store: Store, lesson: Lesson): number {
  return lesson.exercises.filter((e) => store.exercises[e.id]).length;
}

export interface ModuleProgress {
  lessonsComplete: number;
  lessonsTotal: number;
  exercisesAttempted: number;
  exercisesTotal: number;
  latestMock?: MockAttempt;
  bestMock?: MockAttempt;
  attempts: number;
}

export function moduleProgress(store: Store, code: ModuleCode): ModuleProgress {
  const m = course.modules[code];
  const lessonsComplete = m.lessons.filter((l) => lessonStatus(store, l.id) === 'complete').length;
  const attempted = m.lessons.reduce((a, l) => a + exercisesAttempted(store, l), 0);
  const total = m.lessons.reduce((a, l) => a + l.exercises.length, 0);
  const mocks = store.mocks[code] ?? [];
  const best = mocks.reduce<MockAttempt | undefined>((b, x) => (!b || x.total / x.outOf > b.total / b.outOf ? x : b), undefined);
  return {
    lessonsComplete,
    lessonsTotal: m.lessons.length,
    exercisesAttempted: attempted,
    exercisesTotal: total,
    latestMock: mocks[mocks.length - 1],
    bestMock: best,
    attempts: mocks.length,
  };
}

export interface Mistake {
  lesson: Lesson;
  item: ExerciseItem;
  sectionSlug: string;
  at: string;
}

export function mistakes(store: Store): Mistake[] {
  const out: Mistake[] = [];
  for (const [id, rec] of Object.entries(store.exercises)) {
    if (rec.result !== 'wrong') continue;
    const [lessonId, sectionSlug] = id.split('#');
    const lesson = getLesson(lessonId);
    const item = lesson?.exercises.find((e) => e.id === id);
    if (lesson && item) out.push({ lesson, item, sectionSlug, at: rec.at });
  }
  const order = new Map(allLessons.map((l, i) => [l.id, i]));
  out.sort((a, b) => (order.get(a.lesson.id)! - order.get(b.lesson.id)!) || a.item.n - b.item.n);
  return out;
}

export function mistakeCount(store: Store): number {
  return mistakes(store).length;
}

// ---------------------------------------------------------------------------
// Flashcard deck (auto cards + overrides + custom)
// ---------------------------------------------------------------------------

export interface DeckCard {
  id: string;
  moduleCode: ModuleCode;
  lessonId: LessonId;
  front: string;
  back: string;
  custom: boolean;
  edited: boolean;
}

export function buildDeck(store: Store): DeckCard[] {
  const out: DeckCard[] = [];
  for (const c of autoCards) {
    const o = store.flashcards.overrides[c.id];
    if (o?.deleted) continue;
    out.push({
      id: c.id,
      moduleCode: c.moduleCode,
      lessonId: c.lessonId,
      front: o?.front ?? c.front,
      back: o?.back ?? c.back,
      custom: false,
      edited: !!o && (o.front !== undefined || o.back !== undefined),
    });
  }
  for (const c of store.flashcards.custom) {
    const lesson = getLesson(c.lessonId);
    if (!lesson) continue;
    out.push({ id: c.id, moduleCode: lesson.moduleCode, lessonId: c.lessonId, front: c.front, back: c.back, custom: true, edited: false });
  }
  return out;
}

export function deckStats(store: Store, today: string, deck: DeckCard[] = buildDeck(store)) {
  let due = 0;
  let mastered = 0;
  for (const c of deck) {
    const r = store.flashcards.reviews[c.id];
    if (isDue(r, today)) due++;
    if (isMastered(r)) mastered++;
  }
  return { total: deck.length, due, mastered };
}

// ---------------------------------------------------------------------------
// Study time
// ---------------------------------------------------------------------------

export function minutesInWeek(store: Store, module: ModuleCode, week: number): number {
  const r = weekRange(store.settings, week);
  return store.studyLog
    .filter((e) => e.module === module && inRange(e.date, r.start, r.end))
    .reduce((a, e) => a + e.minutes, 0);
}

export function formatHours(minutes: number): string {
  const h = minutes / 60;
  return `${h >= 10 ? h.toFixed(0) : h.toFixed(1)} h`;
}

export function percent(total: number, outOf: number): number {
  return outOf > 0 ? Math.round((total / outOf) * 1000) / 10 : 0;
}
