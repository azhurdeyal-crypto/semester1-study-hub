// Builds the list of searchable documents (one per H3 section) from the parsed course.
import { MODULE_CODES, type Course, type ModuleCode } from './types.ts';

export interface SearchDoc {
  id: string;
  moduleCode: ModuleCode | 'START';
  lessonId: string;
  lessonTitle: string;
  sectionSlug: string;
  sectionTitle: string;
  /** Visible text only (never answers or memos). */
  text: string;
  /** Text inside answer blocks and memos: searchable, never shown. */
  answerText: string;
  /** Route to open. */
  to: string;
}

export function buildSearchDocs(course: Course): SearchDoc[] {
  const out: SearchDoc[] = [];
  for (const code of MODULE_CODES) {
    const m = course.modules[code];
    for (const l of m.lessons) {
      for (const s of l.sections) {
        out.push({
          id: `${l.id}#${s.slug || 'intro'}`,
          moduleCode: code,
          lessonId: l.id,
          lessonTitle: l.title,
          sectionSlug: s.slug,
          sectionTitle: s.title ?? l.title,
          text: s.text,
          answerText: s.answerText,
          to: `/lesson/${l.id}${s.slug ? `?s=${s.slug}` : ''}`,
        });
      }
    }
    if (m.mock) {
      for (const s of m.mock.sections) {
        out.push({
          id: `${m.mock.id}#${s.slug || 'intro'}`,
          moduleCode: code,
          lessonId: m.mock.id,
          lessonTitle: m.mock.title,
          sectionSlug: s.slug,
          sectionTitle: s.title ?? m.mock.title,
          text: s.text,
          answerText: s.answerText,
          to: `/mock/${code}${s.slug ? `?s=${s.slug}` : ''}`,
        });
      }
    }
  }
  for (const s of course.start.sections) {
    out.push({
      id: `start#${s.slug}`,
      moduleCode: 'START',
      lessonId: 'start',
      lessonTitle: 'Start here',
      sectionSlug: s.slug,
      sectionTitle: s.title ?? 'Start here',
      text: s.text,
      answerText: '',
      to: `/start?s=${s.slug}`,
    });
  }
  return out;
}
