import { describe, expect, it } from 'vitest';
import searchDocs from 'virtual:search-docs';
import { makeSnippet, search } from '../lib/search';

describe('search', () => {
  it('indexes every lesson section, the mock exams and the start page', () => {
    expect(searchDocs.length).toBeGreaterThan(250);
    expect(searchDocs.some((d) => d.moduleCode === 'START')).toBe(true);
    expect(searchDocs.some((d) => d.to.startsWith('/mock/'))).toBe(true);
  });

  it('finds sections by title and text', () => {
    const hits = search('subnet mask');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.some((h) => h.doc.moduleCode === 'CONE5111')).toBe(true);
  });

  it('highlights matches in snippets', () => {
    const hits = search('Porter');
    expect(hits[0].snippet.some((p) => p.match)).toBe(true);
  });

  it('does not search for fewer than two characters', () => {
    expect(search('a')).toEqual([]);
  });

  it('never shows answer or memo text in a snippet', () => {
    // Distinctive words that occur only inside answer blocks / memos, never in visible text.
    const allVisible = searchDocs.map((d) => d.text.toLowerCase()).join(' ');
    const probes: Array<{ word: string; lessonId: string }> = [];
    for (const d of searchDocs) {
      if (!d.answerText) continue;
      const words = [...new Set(d.answerText.toLowerCase().match(/[a-z]{9,}/g) ?? [])];
      for (const w of words) if (!allVisible.includes(w) && probes.length < 400) probes.push({ word: w, lessonId: d.lessonId });
    }
    expect(probes.length).toBeGreaterThan(20);
    let checked = 0;
    for (const p of probes.slice(0, 150)) {
      for (const hit of search(p.word)) {
        for (const part of hit.snippet) expect(part.text.toLowerCase()).not.toContain(p.word);
        if (hit.doc.lessonId === p.lessonId && hit.doc.answerText.toLowerCase().includes(p.word)) {
          expect(hit.inAnswers).toBe(true);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(20);
  });

  it('builds a snippet around the match', () => {
    const parts = makeSnippet('x'.repeat(200) + ' target word ' + 'y'.repeat(200), ['target']);
    expect(parts.some((p) => p.match && p.text.toLowerCase() === 'target')).toBe(true);
    expect(parts[0].text).toBe('… ');
  });
});
