// Parses the course Markdown files into lessons, sections, answer blocks,
// exercises, mock exams, the schedule and flashcards. Everything is derived
// from the text, so replacing a content file needs no code changes.
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import type { Heading, List, ListItem, Paragraph, Root, RootContent, Table } from 'mdast';
import { toString } from 'mdast-util-to-string';
import { extractCards } from './cards.ts';
import { countWords, hashString, parseTitleWeeks, slugify } from './textutil.ts';
import {
  isModuleCode,
  MODULE_CODES,
  type AutoCard,
  type Chunk,
  type Course,
  type ExerciseItem,
  type Lesson,
  type MockExam,
  type MockMemoPart,
  type MockQuestion,
  type ModuleCode,
  type ModuleDoc,
  type ScheduleRow,
  type Section,
  type StartHere,
  type TaskItem,
} from './types.ts';

export const ANSWER_LABEL_RE =
  /^(Answers|Model answers|Solutions|Solutions \(key parts\)|Solution for .+|Sample solution for .+)$/i;
const EXERCISE_TITLE_RE = /exercises|practice questions|drills/i;

const processor = unified().use(remarkParse).use(remarkGfm);

export function parseMarkdown(raw: string): Root {
  return processor.parse(raw) as Root;
}

function off(node: RootContent | Root | ListItem): { s: number; e: number } {
  const s = node.position?.start.offset;
  const e = node.position?.end.offset;
  if (s === undefined || e === undefined) throw new Error('Node without position');
  return { s, e };
}

function sliceNodes(raw: string, nodes: RootContent[]): string {
  if (nodes.length === 0) return '';
  const s = off(nodes[0]).s;
  const e = off(nodes[nodes.length - 1]).e;
  return raw.slice(s, e);
}

function isHeading(n: RootContent, depth: number): n is Heading {
  return n.type === 'heading' && n.depth === depth;
}

/** The label of an answer block paragraph, or null if the node is not one. */
export function answerLabel(n: RootContent): string | null {
  if (n.type !== 'paragraph') return null;
  const p = n as Paragraph;
  if (p.children.length !== 1 || p.children[0].type !== 'strong') return null;
  const text = toString(p.children[0]).trim();
  return ANSWER_LABEL_RE.test(text) ? text : null;
}

const BLOCK_TYPES = new Set(['root', 'list', 'listItem', 'table', 'tableRow', 'tableCell', 'blockquote', 'paragraph', 'heading']);

/** Plain text of a node, with a space between blocks, list items and table cells. */
export function nodeText(node: RootContent | Root): string {
  if ('value' in node && typeof node.value === 'string') return node.value;
  if (node.type === 'break') return ' ';
  if ('children' in node) {
    const parts = (node.children as RootContent[]).map(nodeText);
    return BLOCK_TYPES.has(node.type) ? parts.join(' ') : parts.join('');
  }
  return '';
}

function plain(nodes: RootContent[]): string {
  return nodes
    .map((n) => nodeText(n))
    .join('\n')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------------------------------------------------------------------------
// Sections
// ---------------------------------------------------------------------------

interface SectionBuildOptions {
  raw: string;
  idPrefix: string; // lessonId used for exercise / task / answer ids
  allowAnswers: boolean;
  /** Called with each plain markdown run of a non-exercise section (for flashcards). */
  onMarkdownRun?: (nodes: RootContent[], sectionSlug: string, sectionTitle: string) => void;
}

function collectTasks(
  nodes: RootContent[],
  baseLine: number,
  idPrefix: string,
  sectionSlug: string,
  counter: { n: number },
  raw: string,
): TaskItem[] {
  const tasks: TaskItem[] = [];
  const walk = (list: List) => {
    for (const item of list.children) {
      if (item.checked !== null && item.checked !== undefined) {
        counter.n += 1;
        const startLine = item.position?.start.line ?? baseLine;
        const o = off(item as unknown as RootContent);
        tasks.push({
          id: `${idPrefix}#${sectionSlug || 'intro'}#task#${counter.n}`,
          text: raw.slice(o.s, o.e).replace(/^[-*+]\s+\[[ xX]\]\s*/, '').trim(),
          line: startLine - baseLine + 1,
        });
      }
      for (const child of item.children) if (child.type === 'list') walk(child);
    }
  };
  for (const n of nodes) if (n.type === 'list') walk(n);
  return tasks;
}

function exerciseItems(
  list: List,
  raw: string,
  baseLine: number,
  idPrefix: string,
  sectionSlug: string,
): ExerciseItem[] {
  const start = list.start ?? 1;
  return list.children.map((li, i) => {
    const o = off(li as unknown as RootContent);
    const n = start + i;
    const text = nodeText(li as unknown as RootContent).replace(/\s+/g, ' ').trim();
    const src = raw
      .slice(o.s, o.e)
      .replace(/^\s*\d+[.)]\s+/, '')
      .split('\n')
      .map((l, idx) => (idx === 0 ? l : l.replace(/^ {1,4}/, '')))
      .join('\n')
      .trim();
    return {
      id: `${idPrefix}#${sectionSlug}#${n}`,
      n,
      line: (li.position?.start.line ?? baseLine) - baseLine + 1,
      text,
      source: src,
    };
  });
}

function buildSection(
  nodes: RootContent[],
  title: string | null,
  slug: string,
  opts: SectionBuildOptions,
  taskCounter: { n: number },
): { section: Section; exercises: ExerciseItem[]; answerCount: number; tasks: TaskItem[] } {
  const { raw, idPrefix } = opts;
  const isExerciseSection = title !== null && EXERCISE_TITLE_RE.test(title);
  const chunks: Chunk[] = [];
  const exercises: ExerciseItem[] = [];
  const tasks: TaskItem[] = [];
  let answerCount = 0;
  let run: RootContent[] = [];
  let exerciseListDone = false;
  const textParts: string[] = [];
  const answerParts: string[] = [];

  const flush = () => {
    if (run.length === 0) return;
    const source = sliceNodes(raw, run);
    const baseLine = run[0].position?.start.line ?? 1;
    const t = collectTasks(run, baseLine, idPrefix, slug, taskCounter, raw);
    tasks.push(...t);
    chunks.push({ kind: 'md', source, tasks: t });
    textParts.push(plain(run));
    if (!isExerciseSection && opts.onMarkdownRun) opts.onMarkdownRun(run, slug, title ?? '');
    run = [];
  };

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const label = opts.allowAnswers ? answerLabel(node) : null;
    if (label !== null) {
      flush();
      const body = nodes.slice(i + 1);
      answerCount += 1;
      const source = sliceNodes(raw, body);
      const text = plain(body);
      chunks.push({
        kind: 'answers',
        id: `${idPrefix}#${slug || 'intro'}#answers#${answerCount}`,
        label,
        source,
        text,
      });
      answerParts.push(text);
      break;
    }
    if (isExerciseSection && !exerciseListDone && node.type === 'list' && node.ordered) {
      flush();
      exerciseListDone = true;
      const baseLine = node.position?.start.line ?? 1;
      const items = exerciseItems(node, raw, baseLine, idPrefix, slug);
      exercises.push(...items);
      const o = off(node);
      chunks.push({ kind: 'exercises', source: raw.slice(o.s, o.e), items });
      textParts.push(plain([node]));
      continue;
    }
    run.push(node);
  }
  flush();

  return {
    section: {
      slug,
      title,
      chunks,
      text: textParts.join(' '),
      answerText: answerParts.join(' '),
    },
    exercises,
    answerCount,
    tasks,
  };
}

/** Splits a run of nodes (after an H2) into an intro run and one run per H3. */
function splitByH3(nodes: RootContent[]): Array<{ heading: Heading | null; nodes: RootContent[] }> {
  const groups: Array<{ heading: Heading | null; nodes: RootContent[] }> = [{ heading: null, nodes: [] }];
  for (const n of nodes) {
    if (isHeading(n, 3)) groups.push({ heading: n, nodes: [] });
    else groups[groups.length - 1].nodes.push(n);
  }
  return groups;
}

function uniqueSlug(base: string, used: Set<string>): string {
  let slug = base || 'section';
  let k = 2;
  while (used.has(slug)) slug = `${base}-${k++}`;
  used.add(slug);
  return slug;
}

// ---------------------------------------------------------------------------
// Lessons
// ---------------------------------------------------------------------------

function buildLesson(
  raw: string,
  moduleCode: ModuleCode,
  index: number,
  rawTitle: string,
  nodes: RootContent[],
): Lesson {
  const { title, weekStart, weekEnd } = parseTitleWeeks(rawTitle);
  const id = slugify(`${moduleCode} ${title}`);
  const groups = splitByH3(nodes);
  const used = new Set<string>();
  const sections: Section[] = [];
  const exercises: ExerciseItem[] = [];
  const tasks: TaskItem[] = [];
  const cards: AutoCard[] = [];
  const taskCounter = { n: 0 };
  let answerBlockCount = 0;

  for (const g of groups) {
    if (g.heading === null && g.nodes.length === 0) continue;
    const gTitle = g.heading ? toString(g.heading).trim() : null;
    const slug = g.heading ? uniqueSlug(slugify(gTitle ?? ''), used) : '';
    const built = buildSection(
      g.nodes,
      gTitle,
      slug,
      {
        raw,
        idPrefix: id,
        allowAnswers: true,
        onMarkdownRun: (run, sSlug, sTitle) => {
          cards.push(
            ...extractCards(run, {
              raw,
              moduleCode,
              lessonId: id,
              sectionSlug: sSlug,
              sectionTitle: sTitle,
            }),
          );
        },
      },
      taskCounter,
    );
    sections.push(built.section);
    exercises.push(...built.exercises);
    tasks.push(...built.tasks);
    answerBlockCount += built.answerCount;
  }

  const text = sections.map((s) => `${s.text} ${s.answerText}`).join(' ');
  const wordCount = countWords(text);
  return {
    id,
    moduleCode,
    index,
    title,
    rawTitle,
    weekStart,
    weekEnd,
    sections,
    subSectionCount: sections.filter((s) => s.title !== null).length,
    wordCount,
    readingMinutes: Math.max(1, Math.ceil(wordCount / 200)),
    exercises,
    answerBlockCount,
    tasks,
    cards,
  };
}

// ---------------------------------------------------------------------------
// Mock exams
// ---------------------------------------------------------------------------

export function isMockTitle(rawTitle: string): boolean {
  return /^mock exam/i.test(rawTitle.trim());
}

function questionNumberOfMemoNode(n: RootContent): number | null {
  if (n.type !== 'paragraph') return null;
  const first = n.children[0];
  if (!first || first.type !== 'strong') return null;
  const m = toString(first).match(/^Question\s+(\d+)/i);
  return m ? Number(m[1]) : null;
}

function buildMock(raw: string, moduleCode: ModuleCode, rawTitle: string, nodes: RootContent[]): MockExam {
  const { title, weekStart } = parseTitleWeeks(rawTitle);
  const id = `${slugify(moduleCode)}-mock-exam`;
  const marksM = title.match(/(\d+)\s*marks/i);
  const hoursM = title.match(/(\d+(?:\.\d+)?)\s*hours?/i);
  const minsM = title.match(/(\d+)\s*(?:minutes|mins)/i);
  const durationMinutes = hoursM ? Math.round(Number(hoursM[1]) * 60) : minsM ? Number(minsM[1]) : 0;

  const groups = splitByH3(nodes);
  const introNodes = groups[0].nodes;
  const introSource = sliceNodes(raw, introNodes);
  const readM = plain(introNodes).match(/(\d+)\s*minutes?['’]?\s*reading/i);

  const questions: MockQuestion[] = [];
  let memoSource = '';
  const memoParts: MockMemoPart[] = [];
  let memoFooter = '';
  const sections: Section[] = [];
  const used = new Set<string>();

  if (introNodes.length) {
    sections.push({ slug: '', title: null, chunks: [{ kind: 'md', source: introSource, tasks: [] }], text: plain(introNodes), answerText: '' });
  }

  for (const g of groups.slice(1)) {
    const heading = g.heading as Heading;
    const hText = toString(heading).trim();
    const slug = uniqueSlug(slugify(hText), used);
    const source = sliceNodes(raw, g.nodes);
    if (/^memo$/i.test(hText)) {
      memoSource = source;
      // Split the memo per question; trailing non-list paragraphs after a list form the footer.
      let current: { n: number; nodes: RootContent[]; hasList: boolean } | null = null;
      const footer: RootContent[] = [];
      const finished: Array<{ n: number; nodes: RootContent[] }> = [];
      for (const n of g.nodes) {
        const qn = questionNumberOfMemoNode(n);
        if (qn !== null) {
          if (current) finished.push(current);
          current = { n: qn, nodes: [n], hasList: false };
        } else if (current) {
          if (current.hasList && n.type !== 'list') {
            finished.push(current);
            current = null;
            footer.push(n);
          } else {
            current.nodes.push(n);
            if (n.type === 'list') current.hasList = true;
          }
        } else {
          footer.push(n);
        }
      }
      if (current) finished.push(current);
      for (const f of finished) memoParts.push({ n: f.n, source: sliceNodes(raw, f.nodes) });
      memoFooter = sliceNodes(raw, footer);
      sections.push({
        slug,
        title: hText,
        chunks: [{ kind: 'answers', id: `${id}#memo`, label: 'Memo', source, text: plain(g.nodes) }],
        text: '',
        answerText: plain(g.nodes),
      });
      continue;
    }
    const qm = hText.match(/^Question\s+(\d+)\s*[:.]?\s*(.*)$/i);
    if (qm) {
      const bracket = hText.match(/\((\d+)\s*marks?/i);
      const qTitle = qm[2].replace(/\s*\([^)]*\)\s*$/, '').trim();
      questions.push({
        n: Number(qm[1]),
        title: qTitle,
        marks: bracket ? Number(bracket[1]) : 0,
        heading: hText,
        slug,
        source,
      });
    }
    sections.push({
      slug,
      title: hText,
      chunks: [{ kind: 'md', source, tasks: [] }],
      text: plain(g.nodes),
      answerText: '',
    });
  }

  const wordCount = countWords(sections.map((s) => `${s.text} ${s.answerText}`).join(' '));
  return {
    id,
    moduleCode,
    title,
    rawTitle,
    week: weekStart,
    totalMarks: marksM ? Number(marksM[1]) : questions.reduce((a, q) => a + q.marks, 0),
    durationMinutes,
    readingMinutes: readM ? Number(readM[1]) : 0,
    introSource,
    questions,
    memoSource,
    memoParts,
    memoFooter,
    sections,
    wordCount,
  };
}

// ---------------------------------------------------------------------------
// Modules
// ---------------------------------------------------------------------------

export function parseModule(raw: string, fileName: string): ModuleDoc {
  const tree = parseMarkdown(raw);
  const h1 = tree.children.find((n) => isHeading(n, 1)) as Heading | undefined;
  if (!h1) throw new Error(`${fileName}: no H1 title`);
  const title = toString(h1).trim();
  const code = title.split(/\s+/)[0];
  if (!isModuleCode(code)) throw new Error(`${fileName}: unknown module code "${code}"`);

  const h2Groups: Array<{ heading: Heading | null; nodes: RootContent[] }> = [{ heading: null, nodes: [] }];
  for (const n of tree.children) {
    if (isHeading(n, 1)) continue;
    if (isHeading(n, 2)) h2Groups.push({ heading: n, nodes: [] });
    else h2Groups[h2Groups.length - 1].nodes.push(n);
  }

  const introSource = sliceNodes(raw, h2Groups[0].nodes);
  const lessons: Lesson[] = [];
  let mock: MockExam | undefined;
  for (const g of h2Groups.slice(1)) {
    const rawTitle = toString(g.heading as Heading).trim();
    if (isMockTitle(rawTitle)) mock = buildMock(raw, code, rawTitle, g.nodes);
    else lessons.push(buildLesson(raw, code, lessons.length, rawTitle, g.nodes));
  }
  return { code, title, fileName, introSource, lessons, mock };
}

// ---------------------------------------------------------------------------
// Start here + schedule
// ---------------------------------------------------------------------------

function parseScheduleTable(table: Table): ScheduleRow[] {
  const headerCells = table.children[0].children.map((c) => toString(c));
  const colModule: Array<ModuleCode | null> = headerCells.map((h) => {
    const m = h.match(/[A-Z]{4}\d{4}/);
    return m && isModuleCode(m[0]) ? m[0] : null;
  });
  const rows: ScheduleRow[] = [];
  for (const r of table.children.slice(1)) {
    const cells = r.children.map((c) => toString(c).trim());
    const week = Number(cells[0]);
    if (Number.isNaN(week)) continue;
    const row: ScheduleRow = {
      week,
      dates: cells[1] ?? '',
      cells: { MAPC5112: '', PROG5121: '', CONE5111: '', INSY5111: '' },
    };
    colModule.forEach((m, i) => {
      if (m) row.cells[m] = cells[i] ?? '';
    });
    rows.push(row);
  }
  return rows;
}

export function parseStartHere(raw: string): StartHere {
  const tree = parseMarkdown(raw);
  const h1 = tree.children.find((n) => isHeading(n, 1)) as Heading | undefined;
  const title = h1 ? toString(h1).trim() : 'Start here';
  const groups: Array<{ heading: Heading | null; nodes: RootContent[] }> = [{ heading: null, nodes: [] }];
  for (const n of tree.children) {
    if (isHeading(n, 1)) continue;
    if (isHeading(n, 2)) groups.push({ heading: n, nodes: [] });
    else groups[groups.length - 1].nodes.push(n);
  }
  const used = new Set<string>();
  const sections: Section[] = [];
  const tasks: TaskItem[] = [];
  let schedule: ScheduleRow[] = [];
  const taskCounter = { n: 0 };
  for (const g of groups) {
    if (g.heading === null) continue; // the intro is exposed as introSource
    const hTitle = g.heading ? toString(g.heading).trim() : null;
    const slug = g.heading ? uniqueSlug(slugify(hTitle ?? ''), used) : '';
    // The schedule table becomes its own chunk so the UI can render it as an interactive grid.
    const scheduleTable = g.nodes.find((n): n is Table => n.type === 'table' && /week/i.test(toString(n.children[0])));
    const isSchedule = !!scheduleTable && !!hTitle && /schedule/i.test(hTitle);
    let nodes = g.nodes;
    let built;
    if (isSchedule && scheduleTable) {
      schedule = parseScheduleTable(scheduleTable);
      const idx = g.nodes.indexOf(scheduleTable);
      const before = g.nodes.slice(0, idx);
      const after = g.nodes.slice(idx + 1);
      const b1 = buildSection(before, hTitle, slug, { raw, idPrefix: 'start-here', allowAnswers: false }, taskCounter);
      const b2 = buildSection(after, hTitle, slug, { raw, idPrefix: 'start-here', allowAnswers: false }, taskCounter);
      const o = off(scheduleTable);
      built = {
        section: {
          slug,
          title: hTitle,
          chunks: [...b1.section.chunks, { kind: 'schedule' as const, source: raw.slice(o.s, o.e) }, ...b2.section.chunks],
          text: `${b1.section.text} ${plain([scheduleTable])} ${b2.section.text}`,
          answerText: '',
        },
        tasks: [...b1.tasks, ...b2.tasks],
      };
    } else {
      nodes = g.nodes;
      built = buildSection(nodes, hTitle, slug, { raw, idPrefix: 'start-here', allowAnswers: false }, taskCounter);
    }
    sections.push(built.section);
    tasks.push(...built.tasks);
  }
  const first = groups[0];
  return {
    title,
    introSource: sliceNodes(raw, first.nodes),
    sections,
    schedule,
    tasks,
  };
}

// ---------------------------------------------------------------------------
// Whole course
// ---------------------------------------------------------------------------

/** Builds the course from a map of file path -> raw Markdown. */
export function buildCourse(files: Record<string, string>): Course {
  const entries = Object.entries(files).sort(([a], [b]) => a.localeCompare(b));
  let start: StartHere | undefined;
  const modules = {} as Record<ModuleCode, ModuleDoc>;
  for (const [path, raw] of entries) {
    const fileName = path.split('/').pop() ?? path;
    if (/^00-/.test(fileName)) {
      start = parseStartHere(raw);
      continue;
    }
    const doc = parseModule(raw, fileName);
    modules[doc.code] = doc;
  }
  if (!start) throw new Error('00-start-here.md not found in content/');
  for (const c of MODULE_CODES) if (!modules[c]) throw new Error(`Missing content file for ${c}`);
  return { start, modules };
}

/** Removes duplicate cards by (module, front text); the first occurrence wins. */
export function dedupeCards(cards: AutoCard[]): AutoCard[] {
  const seen = new Set<string>();
  const out: AutoCard[] = [];
  for (const c of cards) {
    if (seen.has(c.id)) continue;
    seen.add(c.id);
    out.push(c);
  }
  return out;
}

export { hashString };
