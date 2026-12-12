// Full-text search indexed by H3 section. Answer blocks and memos are searchable
// but never appear in snippets.
import MiniSearch from 'minisearch';
import searchDocs from 'virtual:search-docs';
import type { SearchDoc } from './searchdocs';

export type { SearchDoc };

export interface SearchHit {
  doc: SearchDoc;
  score: number;
  snippet: SnippetPart[];
  inAnswers: boolean;
}

export interface SnippetPart {
  text: string;
  match: boolean;
}

let docs: SearchDoc[] | null = null;
let index: MiniSearch<SearchDoc> | null = null;

function ensure(): { docs: SearchDoc[]; index: MiniSearch<SearchDoc> } {
  if (!docs || !index) {
    docs = searchDocs;
    index = new MiniSearch<SearchDoc>({
      fields: ['sectionTitle', 'lessonTitle', 'text', 'answerText'],
      storeFields: [],
      searchOptions: {
        prefix: true,
        fuzzy: 0.15,
        boost: { sectionTitle: 3, lessonTitle: 1.5, text: 1, answerText: 0.5 },
        combineWith: 'AND',
      },
      tokenize: (s) => s.split(/[^\p{L}\p{N}_]+/u).filter(Boolean),
    });
    index.addAll(docs);
  }
  return { docs, index };
}

export function queryTerms(q: string): string[] {
  return q
    .toLowerCase()
    .split(/[^\p{L}\p{N}_]+/u)
    .filter((t) => t.length > 0);
}

/** Builds a snippet around the first match in `text` with the matches marked. */
export function makeSnippet(text: string, terms: string[], width = 160): SnippetPart[] {
  if (!text) return [];
  const lower = text.toLowerCase();
  let first = -1;
  for (const t of terms) {
    const i = lower.indexOf(t);
    if (i >= 0 && (first < 0 || i < first)) first = i;
  }
  if (first < 0) return [];
  const start = Math.max(0, first - Math.floor(width / 3));
  const end = Math.min(text.length, start + width);
  const slice = text.slice(start, end);
  const re = new RegExp(`(${terms.filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  const parts: SnippetPart[] = [];
  if (start > 0) parts.push({ text: '… ', match: false });
  slice.split(re).forEach((p, i) => {
    if (p) parts.push({ text: p, match: i % 2 === 1 });
  });
  if (end < text.length) parts.push({ text: ' …', match: false });
  return parts;
}

export function search(query: string, limit = 40): SearchHit[] {
  const q = query.trim();
  if (q.length < 2) return [];
  const { docs: all, index: idx } = ensure();
  const byId = new Map(all.map((d) => [d.id, d]));
  const terms = queryTerms(q);
  return idx
    .search(q)
    .slice(0, limit)
    .map((r) => {
      const doc = byId.get(String(r.id))!;
      const visible = makeSnippet(doc.text, terms);
      const inAnswers = visible.length === 0 && doc.answerText.length > 0;
      let snippet = visible;
      if (snippet.length === 0 && !inAnswers) {
        // Matched on a title only: show the start of the section instead.
        snippet = doc.text ? [{ text: doc.text.slice(0, 140) + (doc.text.length > 140 ? ' …' : ''), match: false }] : [];
      }
      return { doc, score: r.score, snippet, inAnswers };
    });
}
