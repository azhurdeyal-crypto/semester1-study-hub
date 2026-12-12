// The course is parsed from content/*.md at build time (see vite-plugin-course.ts)
// and arrives here as ready-made data.
import course from 'virtual:course';
import {
  MODULE_CODES,
  type AutoCard,
  type Lesson,
  type MockExam,
  type ModuleCode,
  type ModuleDoc,
} from './types';

export { course };

/** Removes duplicate cards by (module, front text); the first occurrence wins. */
function dedupeCards(cards: AutoCard[]): AutoCard[] {
  const seen = new Set<string>();
  const out: AutoCard[] = [];
  for (const c of cards) {
    if (seen.has(c.id)) continue;
    seen.add(c.id);
    out.push(c);
  }
  return out;
}

export const modules: ModuleDoc[] = MODULE_CODES.map((c) => course.modules[c]);

export const allLessons: Lesson[] = modules.flatMap((m) => m.lessons);

const byId = new Map<string, Lesson>(allLessons.map((l) => [l.id, l]));

export function getLesson(id: string): Lesson | undefined {
  return byId.get(id);
}

export function getModule(code: string): ModuleDoc | undefined {
  return (course.modules as Record<string, ModuleDoc | undefined>)[code.toUpperCase()];
}

export function moduleLessonsInOrder(code: ModuleCode): Lesson[] {
  return course.modules[code].lessons;
}

export function prevNext(lesson: Lesson): { prev?: Lesson; next?: Lesson; nextIsMock?: MockExam } {
  const list = course.modules[lesson.moduleCode].lessons;
  const i = list.findIndex((l) => l.id === lesson.id);
  const next = list[i + 1];
  return {
    prev: list[i - 1],
    next,
    nextIsMock: next ? undefined : course.modules[lesson.moduleCode].mock,
  };
}

/** Automatic cards, de-duplicated by module and front text. */
export const autoCards: AutoCard[] = dedupeCards(allLessons.flatMap((l) => l.cards));

export const cardsById = new Map(autoCards.map((c) => [c.id, c]));

export function lessonTitle(id: string): string {
  return byId.get(id)?.title ?? id;
}

export function inWeek(l: { weekStart: number | null; weekEnd: number | null }, week: number): boolean {
  return l.weekStart !== null && l.weekEnd !== null && week >= l.weekStart && week <= l.weekEnd;
}

export function totalExercises(): number {
  return allLessons.reduce((a, l) => a + l.exercises.length, 0);
}
