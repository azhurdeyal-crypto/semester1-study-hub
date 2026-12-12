import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { buildCourse, dedupeCards } from '../lib/parser';
import { parseTitleWeeks } from '../lib/textutil';
import type { Course, ModuleCode } from '../lib/types';

function load(): Course {
  const dir = join(process.cwd(), 'content');
  const files: Record<string, string> = {};
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) {
    files[`/content/${f}`] = readFileSync(join(dir, f), 'utf8');
  }
  return buildCourse(files);
}

const course = load();
const mod = (c: ModuleCode) => course.modules[c];

describe('week parsing', () => {
  it('parses (week N)', () => {
    expect(parseTitleWeeks('LU1 Arithmetic (week 1)')).toEqual({ title: 'LU1 Arithmetic', weekStart: 1, weekEnd: 1 });
  });
  it('parses (weeks A–B) with an en dash and a hyphen', () => {
    expect(parseTitleWeeks('Project (weeks 7–8)')).toMatchObject({ weekStart: 7, weekEnd: 8, title: 'Project' });
    expect(parseTitleWeeks('Project (weeks 7-8)')).toMatchObject({ weekStart: 7, weekEnd: 8 });
  });
  it('treats a date range as week 0', () => {
    expect(parseTitleWeeks('Lesson 1: setup (12–13 Dec)')).toEqual({ title: 'Lesson 1: setup', weekStart: 0, weekEnd: 0 });
  });
  it('leaves titles without a bracket alone', () => {
    expect(parseTitleWeeks('Subnetting')).toEqual({ title: 'Subnetting', weekStart: null, weekEnd: null });
  });
});

describe('module structure', () => {
  it('has the expected H2 counts (lessons plus mock)', () => {
    const count = (c: ModuleCode) => mod(c).lessons.length + (mod(c).mock ? 1 : 0);
    expect(count('MAPC5112')).toBe(9);
    expect(count('PROG5121')).toBe(10);
    expect(count('CONE5111')).toBe(9);
    expect(count('INSY5111')).toBe(7);
  });

  it('only Maths, Networks and Info Systems have a mock exam', () => {
    expect(mod('MAPC5112').mock).toBeDefined();
    expect(mod('CONE5111').mock).toBeDefined();
    expect(mod('INSY5111').mock).toBeDefined();
    expect(mod('PROG5121').mock).toBeUndefined();
  });

  it('derives lesson ids and weeks', () => {
    const l1 = mod('MAPC5112').lessons[0];
    expect(l1.id).toBe('mapc5112-lu1-arithmetic');
    expect(l1.title).toBe('LU1 Arithmetic');
    expect([l1.weekStart, l1.weekEnd]).toEqual([1, 1]);
    const java1 = mod('PROG5121').lessons[0];
    expect([java1.weekStart, java1.weekEnd]).toEqual([0, 0]);
    const proj = mod('PROG5121').lessons.find((l) => l.title.startsWith('Project Parts 2 and 3'));
    expect([proj?.weekStart, proj?.weekEnd]).toEqual([7, 8]);
  });

  it('strips the week bracket from the lesson name', () => {
    for (const c of ['MAPC5112', 'PROG5121', 'CONE5111', 'INSY5111'] as ModuleCode[]) {
      for (const l of mod(c).lessons) expect(l.title).not.toMatch(/\(\s*weeks?\b/i);
    }
  });

  it('keeps H3 sub-sections', () => {
    expect(mod('MAPC5112').lessons[0].subSectionCount).toBe(11); // 1.1-1.10 + exercises
  });
});

describe('answer blocks', () => {
  const answers = (c: ModuleCode) => mod(c).lessons.reduce((a, l) => a + l.answerBlockCount, 0);
  it('finds the expected number of answer blocks', () => {
    expect(answers('MAPC5112')).toBe(8);
    expect(answers('PROG5121')).toBe(7);
    expect(answers('CONE5111')).toBe(8);
    expect(answers('INSY5111')).toBe(6);
  });
  it('has one memo each in Maths, Networks and Info Systems', () => {
    for (const c of ['MAPC5112', 'CONE5111', 'INSY5111'] as ModuleCode[]) {
      const memo = mod(c).mock!.sections.find((s) => s.title === 'Memo');
      expect(memo?.chunks[0].kind).toBe('answers');
    }
  });
  it('never leaves answer text in the visible text of a section', () => {
    const l = mod('MAPC5112').lessons[0];
    const ex = l.sections.find((s) => s.title === 'LU1 exercises')!;
    expect(ex.answerText).toContain('7 × 10⁶');
    expect(ex.text).not.toContain('7 × 10⁶ + 3 × 10⁵');
  });
  it('captures code fences inside answer blocks', () => {
    const l2 = mod('PROG5121').lessons[1];
    const ex = l2.sections.find((s) => s.title === 'Lesson 2 exercises')!;
    const ans = ex.chunks.find((c) => c.kind === 'answers');
    expect(ans && ans.kind === 'answers' && ans.label).toBe('Solutions');
    expect(ans && ans.kind === 'answers' && ans.source).toContain('```java');
  });
});

describe('exercises', () => {
  it('detects the exercise list after an exercises / practice / drills heading', () => {
    const lu1 = mod('MAPC5112').lessons[0];
    expect(lu1.exercises).toHaveLength(12);
    expect(lu1.exercises[0].id).toBe('mapc5112-lu1-arithmetic#lu1-exercises#1');
    expect(lu1.exercises[11].n).toBe(12);
    const unit1 = mod('CONE5111').lessons[0];
    expect(unit1.exercises).toHaveLength(6);
    const sub = mod('CONE5111').lessons.find((l) => l.title.startsWith('Subnetting'))!;
    expect(sub.exercises.length).toBe(10); // the Drills list
  });
  it('does not take the numbered answers as exercises', () => {
    for (const l of mod('MAPC5112').lessons) {
      const ids = new Set(l.exercises.map((e) => e.id));
      expect(ids.size).toBe(l.exercises.length);
    }
  });
});

describe('mock exams', () => {
  it('parses marks, duration and reading time', () => {
    const maths = mod('MAPC5112').mock!;
    expect([maths.totalMarks, maths.durationMinutes, maths.readingMinutes, maths.week]).toEqual([120, 120, 10, 8]);
    const net = mod('CONE5111').mock!;
    expect([net.totalMarks, net.durationMinutes, net.readingMinutes]).toEqual([100, 120, 10]);
    const is = mod('INSY5111').mock!;
    expect([is.totalMarks, is.durationMinutes, is.readingMinutes]).toEqual([100, 120, 0]);
  });
  it('question marks sum to the total', () => {
    const sum = (c: ModuleCode) => mod(c).mock!.questions.reduce((a, q) => a + q.marks, 0);
    expect(sum('MAPC5112')).toBe(120);
    expect(sum('CONE5111')).toBe(100);
    expect(sum('INSY5111')).toBe(100);
    expect(mod('MAPC5112').mock!.questions).toHaveLength(7);
    expect(mod('CONE5111').mock!.questions).toHaveLength(7);
    expect(mod('INSY5111').mock!.questions).toHaveLength(4);
  });
  it('parses question numbers, titles and bracketed marks', () => {
    const q1 = mod('MAPC5112').mock!.questions[0];
    expect(q1.n).toBe(1);
    expect(q1.title).toBe('multiple choice');
    expect(q1.marks).toBe(20);
  });
  it('splits the memo per question and keeps the footer', () => {
    const m = mod('MAPC5112').mock!;
    expect(m.memoParts.map((p) => p.n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(m.memoFooter).toContain('Score 60 or more');
    expect(m.memoParts[6].source).not.toContain('Score 60 or more');
  });
});

describe('start here and schedule', () => {
  it('has the three sections', () => {
    expect(course.start.sections.map((s) => s.title)).toEqual(['Week-by-week schedule', 'How to work', 'Sources']);
  });
  it('parses the schedule table', () => {
    expect(course.start.schedule.map((r) => r.week)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect(course.start.schedule[1].cells.MAPC5112).toBe('LU1 Arithmetic');
    expect(course.start.schedule[0].cells.MAPC5112).toBe('—');
  });
  it('finds the setup checklist items', () => {
    expect(course.start.tasks).toHaveLength(7);
  });
});

describe('task lists', () => {
  it('finds the project checklists in the Java project lessons', () => {
    const proj = mod('PROG5121').lessons.filter((l) => l.title.startsWith('Project'));
    expect(proj).toHaveLength(2);
    expect(proj[0].tasks).toHaveLength(8);
    expect(proj[1].tasks).toHaveLength(6);
  });
});

describe('flashcards', () => {
  const all = dedupeCards(Object.values(course.modules).flatMap((m) => m.lessons.flatMap((l) => l.cards)));
  it('generates several hundred cards', () => {
    expect(all.length).toBeGreaterThan(300);
  });
  it('builds the OSI layer cards', () => {
    const c = all.find((x) => x.front.startsWith('OSI layer 7'));
    expect(c).toBeDefined();
    expect(c!.front).toBe('OSI layer 7 — Application');
  });
  it('builds a bold-term bullet card', () => {
    const c = all.find((x) => x.front === 'Absolute value');
    expect(c?.back).toContain('distance from 0');
  });
  it('has unique ids', () => {
    expect(new Set(all.map((c) => c.id)).size).toBe(all.length);
  });
  it('skips exercises, answers and mock exam tables', () => {
    for (const c of all) expect(c.sectionSlug).not.toMatch(/memo|question-/);
  });
});
