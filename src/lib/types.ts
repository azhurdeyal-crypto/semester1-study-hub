// Shared types for the content model and the stored progress.

export type ModuleCode = 'MAPC5112' | 'PROG5121' | 'CONE5111' | 'INSY5111';
export type LessonId = string;
export type ExerciseId = string;
export type CardId = string;

export const MODULE_CODES: ModuleCode[] = ['MAPC5112', 'PROG5121', 'CONE5111', 'INSY5111'];

export interface ModuleMeta {
  code: ModuleCode;
  short: string;
  accent: 'indigo' | 'orange' | 'teal' | 'rose';
  defaultTargetHours: number;
}

export const MODULE_META: Record<ModuleCode, ModuleMeta> = {
  MAPC5112: { code: 'MAPC5112', short: 'Maths', accent: 'indigo', defaultTargetHours: 9 },
  PROG5121: { code: 'PROG5121', short: 'Java', accent: 'orange', defaultTargetHours: 12 },
  CONE5111: { code: 'CONE5111', short: 'Networks', accent: 'teal', defaultTargetHours: 6 },
  INSY5111: { code: 'INSY5111', short: 'Info Systems', accent: 'rose', defaultTargetHours: 3 },
};

export function isModuleCode(s: string): s is ModuleCode {
  return (MODULE_CODES as string[]).includes(s);
}

// ---------------------------------------------------------------------------
// Parsed content
// ---------------------------------------------------------------------------

export interface TaskItem {
  id: string;
  text: string;
  /** 1-based line of the item inside its chunk's markdown source. */
  line: number;
}

export interface ExerciseItem {
  id: ExerciseId;
  /** Number as written in the source (1, 2, 3 ...). */
  n: number;
  /** 1-based line of the item inside the chunk's markdown source. */
  line: number;
  text: string;
  /** Markdown of the item with the list marker removed. */
  source: string;
}

export type Chunk =
  | { kind: 'md'; source: string; tasks: TaskItem[] }
  | { kind: 'exercises'; source: string; items: ExerciseItem[] }
  | { kind: 'schedule'; source: string }
  | { kind: 'answers'; id: string; label: string; source: string; text: string };

export interface Section {
  /** Anchor slug; '' for the intro before the first H3. */
  slug: string;
  /** Heading text; null for the intro. */
  title: string | null;
  chunks: Chunk[];
  /** Plain text outside answer blocks (for search). */
  text: string;
  /** Plain text inside answer blocks (for search, never shown in snippets). */
  answerText: string;
}

export type CardSource = 'table' | 'bullet' | 'paragraph';

export interface AutoCard {
  id: CardId;
  moduleCode: ModuleCode;
  lessonId: LessonId;
  sectionSlug: string;
  front: string;
  back: string;
  source: CardSource;
}

export interface Lesson {
  id: LessonId;
  moduleCode: ModuleCode;
  index: number;
  title: string;
  rawTitle: string;
  /** Week range from the bracket in the title; null if none. */
  weekStart: number | null;
  weekEnd: number | null;
  sections: Section[];
  subSectionCount: number;
  wordCount: number;
  readingMinutes: number;
  exercises: ExerciseItem[];
  answerBlockCount: number;
  tasks: TaskItem[];
  cards: AutoCard[];
}

export interface MockQuestion {
  n: number;
  title: string;
  marks: number;
  heading: string;
  slug: string;
  source: string;
}

export interface MockMemoPart {
  n: number;
  source: string;
}

export interface MockExam {
  id: string;
  moduleCode: ModuleCode;
  title: string;
  rawTitle: string;
  week: number | null;
  totalMarks: number;
  durationMinutes: number;
  readingMinutes: number;
  introSource: string;
  questions: MockQuestion[];
  memoSource: string;
  memoParts: MockMemoPart[];
  memoFooter: string;
  sections: Section[];
  wordCount: number;
}

export interface ModuleDoc {
  code: ModuleCode;
  title: string;
  fileName: string;
  introSource: string;
  lessons: Lesson[];
  mock?: MockExam;
}

export interface ScheduleRow {
  week: number;
  dates: string;
  cells: Record<ModuleCode, string>;
}

export interface StartHere {
  title: string;
  introSource: string;
  sections: Section[];
  schedule: ScheduleRow[];
  tasks: TaskItem[];
}

export interface Course {
  start: StartHere;
  modules: Record<ModuleCode, ModuleDoc>;
}

// ---------------------------------------------------------------------------
// Stored progress (section 5 of the spec)
// ---------------------------------------------------------------------------

export type LessonStatus = 'not_started' | 'in_progress' | 'complete';

export interface MockAttempt {
  at: string;
  minutesUsed: number;
  marks: Record<string, number>;
  total: number;
  outOf: number;
}

export interface Settings {
  theme: 'system' | 'light' | 'dark';
  fontSize: 'S' | 'M' | 'L';
  courseStart: string;
  courseEnd: string;
  tripStart?: string;
  tripEnd?: string;
  weeklyTargetsHours: Record<ModuleCode, number>;
  mockWeekOverride?: Partial<Record<ModuleCode, number>>;
  /** When the last backup file was made (ISO time). */
  lastBackupAt?: string;
}

export interface Store {
  version: 1;
  settings: Settings;
  lessons: Record<LessonId, { status: LessonStatus; lastOpened?: string; notes?: string }>;
  exercises: Record<ExerciseId, { result: 'right' | 'wrong'; at: string }>;
  scheduleTicks: Record<string, boolean>;
  checklists: Record<string, boolean>;
  studyLog: Array<{ date: string; module: ModuleCode; minutes: number }>;
  mocks: Record<ModuleCode, MockAttempt[]>;
  flashcards: {
    reviews: Record<CardId, { box: 1 | 2 | 3 | 4 | 5; due: string; lastReviewed?: string }>;
    overrides: Record<CardId, { front?: string; back?: string; deleted?: boolean }>;
    custom: Array<{ id: string; lessonId: LessonId; front: string; back: string }>;
  };
  drills: Array<{ at: string; tool: string; correct: boolean }>;
  lastLessonId?: LessonId;
}
