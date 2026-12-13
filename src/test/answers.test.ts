import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { answerForQuestion } from '../lib/answers';
import { buildCourse } from '../lib/parser';
import type { Course, Lesson, ModuleCode } from '../lib/types';

function load(): Course {
  const dir = join(process.cwd(), 'content');
  const files: Record<string, string> = {};
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.md'))) files[`/content/${f}`] = readFileSync(join(dir, f), 'utf8');
  return buildCourse(files);
}
const course = load();

function setsOf(lesson: Lesson) {
  const out: Array<{ title: string; n: number[]; label: string; source: string }> = [];
  for (const s of lesson.sections) {
    const ex = s.chunks.find((c) => c.kind === 'exercises');
    const an = s.chunks.find((c) => c.kind === 'answers');
    if (ex && ex.kind === 'exercises' && an && an.kind === 'answers') {
      out.push({ title: s.title ?? '', n: ex.items.map((i) => i.n), label: an.label, source: an.source });
    }
  }
  return out;
}

describe('numbered-list answers (Maths, Networks, Info Systems)', () => {
  for (const code of ['MAPC5112', 'CONE5111', 'INSY5111'] as ModuleCode[]) {
    it(`${code}: every exercise gets its own non-empty answer`, () => {
      let checked = 0;
      for (const l of course.modules[code].lessons) {
        for (const set of setsOf(l)) {
          for (const n of set.n) {
            const a = answerForQuestion(set.label, set.source, n);
            expect(a.kind, `${l.id} Q${n}`).toBe('exact');
            expect(a.markdown.trim().length, `${l.id} Q${n}`).toBeGreaterThan(0);
            checked++;
          }
        }
      }
      expect(checked).toBeGreaterThan(30);
    });
  }

  it('picks the right item, not a neighbour', () => {
    const lu1 = course.modules.MAPC5112.lessons[0];
    const set = setsOf(lu1)[0];
    expect(answerForQuestion(set.label, set.source, 4).markdown).toBe('36 ÷ 6 × 3 − 4 = 6 × 3 − 4 = 18 − 4 = 14');
    expect(answerForQuestion(set.label, set.source, 9).markdown).toBe('8 − 7 = 1');
    expect(answerForQuestion(set.label, set.source, 12).markdown).toContain('LCM = 2³ × 3² = 72');
  });

  it('does not attach the closing paragraph to the last item', () => {
    const sub = course.modules.CONE5111.lessons.find((l) => l.title.startsWith('Subnetting'))!;
    const set = setsOf(sub)[0];
    const last = answerForQuestion(set.label, set.source, 10);
    expect(last.markdown).toContain('192.168.50.95');
    expect(last.markdown).not.toContain('For more drills');
  });

  it('says so when a question has no entry', () => {
    const lu1 = course.modules.MAPC5112.lessons[0];
    const set = setsOf(lu1)[0];
    expect(answerForQuestion(set.label, set.source, 99).kind).toBe('none');
  });
});

describe('Java solutions', () => {
  const java = course.modules.PROG5121.lessons;
  const byNum = (prefix: string) => java.find((l) => l.title.startsWith(prefix))!;
  const kinds = (l: Lesson) => {
    const set = setsOf(l)[0];
    return set.n.map((n) => answerForQuestion(set.label, set.source, n).kind);
  };

  it('Lesson 2: marked solutions for 1–4 and a text answer for 5', () => {
    const l = byNum('Lesson 2');
    const set = setsOf(l)[0];
    expect(kinds(l)).toEqual(['exact', 'exact', 'exact', 'exact', 'exact']);
    expect(answerForQuestion(set.label, set.source, 1).markdown).toContain('Celsius');
    expect(answerForQuestion(set.label, set.source, 1).markdown).not.toContain('Seconds');
    expect(answerForQuestion(set.label, set.source, 2).markdown).toContain('Seconds');
    expect(answerForQuestion(set.label, set.source, 5).markdown).toContain('.equals()');
    expect(answerForQuestion(set.label, set.source, 5).markdown).not.toContain('Celsius');
  });

  it('Lesson 3: key parts only (3 and 4), the others say so', () => {
    const l = byNum('Lesson 3');
    const set = setsOf(l)[0];
    expect(kinds(l)).toEqual(['none', 'none', 'exact', 'exact', 'none', 'none']);
    expect(answerForQuestion(set.label, set.source, 3).markdown).toContain('FizzBuzz');
    const four = answerForQuestion(set.label, set.source, 4).markdown;
    expect(four).toContain('Sentinel');
    expect(four).toContain('prevents integer division'); // the explanation that follows the code
  });

  it('Lesson 4 has one set of solutions, shown whole with a note', () => {
    const l = byNum('Lesson 4');
    expect(new Set(kinds(l))).toEqual(new Set(['shared']));
    const set = setsOf(l)[0];
    expect(answerForQuestion(set.label, set.source, 2).note).toBeTruthy();
  });

  it('Lesson 5: 2, 3, 4 and 5 have solutions', () => {
    expect(kinds(byNum('Lesson 5'))).toEqual(['none', 'exact', 'exact', 'exact', 'exact']);
  });

  it('Lesson 6, 7 and 8: only the questions named in the label', () => {
    expect(kinds(byNum('Lesson 6'))).toEqual(['exact', 'none', 'none', 'none']);
    expect(kinds(byNum('Lesson 7'))).toEqual(['none', 'shared', 'shared', 'none', 'none']);
    expect(kinds(byNum('Lesson 8'))).toEqual(['none', 'none', 'exact', 'none', 'none']);
  });

  it('never returns an empty answer for a question that is not "none"', () => {
    for (const l of java) {
      for (const set of setsOf(l)) {
        for (const n of set.n) {
          const a = answerForQuestion(set.label, set.source, n);
          if (a.kind !== 'none') expect(a.markdown.trim().length, `${l.id} Q${n}`).toBeGreaterThan(5);
        }
      }
    }
  });
});
