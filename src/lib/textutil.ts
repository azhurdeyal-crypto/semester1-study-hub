export function slugify(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** 32-bit FNV-1a hash, base 36. Stable across rebuilds. */
export function hashString(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

export function countWords(s: string): number {
  const m = s.match(/\S+/g);
  return m ? m.length : 0;
}

export interface TitleWeeks {
  title: string;
  weekStart: number | null;
  weekEnd: number | null;
}

const WEEK_RE = /\s*\(\s*weeks?\s+(\d+)(?:\s*[–-]\s*(\d+))?\s*\)\s*$/i;
const DATE_RE = /\s*\(\s*\d{1,2}\s*[–-]\s*\d{1,2}\s+[A-Za-z]{3,9}\s*\)\s*$/;

/** Splits "Lesson 3 (weeks 7–8)" into the title and its week range. */
export function parseTitleWeeks(raw: string): TitleWeeks {
  const w = raw.match(WEEK_RE);
  if (w) {
    const a = Number(w[1]);
    const b = w[2] !== undefined ? Number(w[2]) : a;
    return { title: raw.replace(WEEK_RE, '').trim(), weekStart: a, weekEnd: b };
  }
  if (DATE_RE.test(raw)) {
    return { title: raw.replace(DATE_RE, '').trim(), weekStart: 0, weekEnd: 0 };
  }
  return { title: raw.trim(), weekStart: null, weekEnd: null };
}

export function weekLabel(start: number | null, end: number | null): string {
  if (start === null) return '';
  if (end !== null && end !== start) return `Weeks ${start}–${end}`;
  return `Week ${start}`;
}

export function plural(n: number, one: string, many?: string): string {
  return `${n} ${n === 1 ? one : (many ?? one + 's')}`;
}

export function stripMarkdown(s: string): string {
  return s
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`#>]/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
