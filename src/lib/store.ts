// All progress lives in localStorage under one versioned key (spec section 5).
import { useSyncExternalStore } from 'react';
import {
  MODULE_CODES,
  MODULE_META,
  type CardId,
  type ExerciseId,
  type LessonId,
  type MockAttempt,
  type ModuleCode,
  type Settings,
  type Store,
} from './types';
import { todayISO } from './dates';
import { review, type Rating } from './leitner';

export const STORE_KEY = 's1hub.v1';

export function defaultSettings(): Settings {
  return {
    theme: 'system',
    fontSize: 'M',
    courseStart: '2026-12-14',
    courseEnd: '2027-02-05',
    weeklyTargetsHours: {
      MAPC5112: MODULE_META.MAPC5112.defaultTargetHours,
      PROG5121: MODULE_META.PROG5121.defaultTargetHours,
      CONE5111: MODULE_META.CONE5111.defaultTargetHours,
      INSY5111: MODULE_META.INSY5111.defaultTargetHours,
    },
  };
}

export function defaultStore(): Store {
  return {
    version: 1,
    settings: defaultSettings(),
    lessons: {},
    exercises: {},
    scheduleTicks: {},
    checklists: {},
    studyLog: [],
    mocks: { MAPC5112: [], PROG5121: [], CONE5111: [], INSY5111: [] },
    flashcards: { reviews: {}, overrides: {}, custom: [] },
    drills: [],
  };
}

function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

/** Fills in anything missing, so older or partial data still loads. Future versions migrate here. */
export function migrate(input: unknown): Store {
  const base = defaultStore();
  if (!isObject(input)) return base;
  const d = input as Partial<Store> & Record<string, unknown>;
  const s: Store = {
    ...base,
    ...(d as Partial<Store>),
    version: 1,
    settings: {
      ...base.settings,
      ...(isObject(d.settings) ? (d.settings as Partial<Settings>) : {}),
      weeklyTargetsHours: {
        ...base.settings.weeklyTargetsHours,
        ...(isObject(d.settings) && isObject((d.settings as Settings).weeklyTargetsHours)
          ? (d.settings as Settings).weeklyTargetsHours
          : {}),
      },
    },
    lessons: isObject(d.lessons) ? (d.lessons as Store['lessons']) : {},
    exercises: isObject(d.exercises) ? (d.exercises as Store['exercises']) : {},
    scheduleTicks: isObject(d.scheduleTicks) ? (d.scheduleTicks as Store['scheduleTicks']) : {},
    checklists: isObject(d.checklists) ? (d.checklists as Store['checklists']) : {},
    studyLog: Array.isArray(d.studyLog) ? (d.studyLog as Store['studyLog']) : [],
    drills: Array.isArray(d.drills) ? (d.drills as Store['drills']) : [],
    mocks: { ...base.mocks },
    flashcards: {
      reviews: isObject(d.flashcards) && isObject((d.flashcards as Store['flashcards']).reviews) ? (d.flashcards as Store['flashcards']).reviews : {},
      overrides: isObject(d.flashcards) && isObject((d.flashcards as Store['flashcards']).overrides) ? (d.flashcards as Store['flashcards']).overrides : {},
      custom: isObject(d.flashcards) && Array.isArray((d.flashcards as Store['flashcards']).custom) ? (d.flashcards as Store['flashcards']).custom : [],
    },
  };
  delete (s as unknown as Record<string, unknown>).ink; // handwriting lives in IndexedDB, not here
  if (isObject(d.mocks)) {
    for (const c of MODULE_CODES) {
      const m = (d.mocks as Record<string, unknown>)[c];
      if (Array.isArray(m)) s.mocks[c] = m as MockAttempt[];
    }
  }
  return s;
}

function read(): Store {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? migrate(JSON.parse(raw)) : defaultStore();
  } catch {
    return defaultStore();
  }
}

let state: Store = typeof localStorage === 'undefined' ? defaultStore() : read();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be full or blocked; progress then lasts for this session only.
  }
}

function emit() {
  for (const l of listeners) l();
}

export function getStore(): Store {
  return state;
}

export function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Applies a mutation to a copy of the store, saves it and notifies subscribers. */
export function update(fn: (draft: Store) => void): void {
  const draft = structuredClone(state);
  fn(draft);
  state = draft;
  persist();
  emit();
}

export function replaceStore(next: Store): void {
  state = migrate(next);
  persist();
  emit();
}

export function useStore(): Store {
  return useSyncExternalStore(subscribe, getStore, getStore);
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORE_KEY) {
      state = read();
      emit();
    }
  });
}

// ---------------------------------------------------------------------------
// Export / import / reset
// ---------------------------------------------------------------------------

export function exportJSON(): string {
  return JSON.stringify(state, null, 2);
}

export function parseImport(text: string): Store {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  if (!isObject(parsed) || parsed.version !== 1 || !isObject(parsed.settings)) {
    throw new Error('That file is not a Study Hub progress export (version 1).');
  }
  return migrate(parsed);
}

export function resetAll(): void {
  replaceStore(defaultStore());
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export function openLesson(id: LessonId): void {
  update((s) => {
    const cur = s.lessons[id] ?? { status: 'not_started' as const };
    if (cur.status === 'not_started') cur.status = 'in_progress';
    cur.lastOpened = new Date().toISOString();
    s.lessons[id] = cur;
    s.lastLessonId = id;
  });
}

export function setLessonStatus(id: LessonId, status: 'not_started' | 'in_progress' | 'complete'): void {
  update((s) => {
    const cur = s.lessons[id] ?? { status };
    cur.status = status;
    s.lessons[id] = cur;
  });
}

export function setNotes(id: LessonId, notes: string): void {
  update((s) => {
    const cur = s.lessons[id] ?? { status: 'not_started' as const };
    cur.notes = notes;
    s.lessons[id] = cur;
  });
}

/** result null clears the mark. */
export function markExercise(id: ExerciseId, result: 'right' | 'wrong' | null): void {
  update((s) => {
    if (result === null) delete s.exercises[id];
    else s.exercises[id] = { result, at: new Date().toISOString() };
  });
}

export function setScheduleTick(key: string, on: boolean): void {
  update((s) => {
    if (on) s.scheduleTicks[key] = true;
    else delete s.scheduleTicks[key];
  });
}

export function setChecklist(id: string, on: boolean): void {
  update((s) => {
    if (on) s.checklists[id] = true;
    else delete s.checklists[id];
  });
}

export function logStudy(module: ModuleCode, minutes: number, date: string = todayISO()): void {
  if (minutes <= 0) return;
  update((s) => {
    const hit = s.studyLog.find((e) => e.date === date && e.module === module);
    if (hit) hit.minutes = Math.round((hit.minutes + minutes) * 100) / 100;
    else s.studyLog.push({ date, module, minutes: Math.round(minutes * 100) / 100 });
  });
}

export function addMockAttempt(module: ModuleCode, attempt: MockAttempt): void {
  update((s) => {
    s.mocks[module].push(attempt);
  });
}

export function reviewCard(id: CardId, rating: Rating, today: string = todayISO()): void {
  update((s) => {
    s.flashcards.reviews[id] = review(s.flashcards.reviews[id], rating, today);
  });
}

export function setCardOverride(id: CardId, patch: { front?: string; back?: string; deleted?: boolean }): void {
  update((s) => {
    s.flashcards.overrides[id] = { ...s.flashcards.overrides[id], ...patch };
  });
}

export function clearCardOverride(id: CardId): void {
  update((s) => {
    delete s.flashcards.overrides[id];
  });
}

export function addCustomCard(lessonId: LessonId, front: string, back: string): void {
  update((s) => {
    s.flashcards.custom.push({ id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, lessonId, front, back });
  });
}

export function deleteCustomCard(id: string): void {
  update((s) => {
    s.flashcards.custom = s.flashcards.custom.filter((c) => c.id !== id);
    delete s.flashcards.reviews[id];
  });
}

export function logDrill(tool: string, correct: boolean): void {
  update((s) => {
    s.drills.push({ at: new Date().toISOString(), tool, correct });
    if (s.drills.length > 2000) s.drills = s.drills.slice(-2000);
  });
}

export function updateSettings(patch: Partial<Settings>): void {
  update((s) => {
    s.settings = { ...s.settings, ...patch };
  });
}
