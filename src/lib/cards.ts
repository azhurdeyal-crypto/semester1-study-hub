// Automatic flashcard generation from parsed Markdown (spec 4.6).
import type { List, Paragraph, RootContent, Strong, Table } from 'mdast';
import { toString } from 'mdast-util-to-string';
import type { AutoCard, CardSource, LessonId, ModuleCode } from './types.ts';
import { hashString } from './textutil.ts';

export interface CardContext {
  raw: string;
  moduleCode: ModuleCode;
  lessonId: LessonId;
  sectionSlug: string;
  sectionTitle: string;
}

const JUNK_TERM = /^(worked\s+example|example|examples|note|tip|watch|exam|answers?|solutions?|memo|question|rule|rules|step|steps|check|remember|warning|trap)\b/i;

function slice(raw: string, node: { position?: { start: { offset?: number }; end: { offset?: number } } }): string {
  const s = node.position?.start.offset;
  const e = node.position?.end.offset;
  if (s === undefined || e === undefined) return '';
  return raw.slice(s, e);
}

export function cardId(moduleCode: ModuleCode, front: string): string {
  return `fc-${hashString(moduleCode + '|' + front.toLowerCase().replace(/\s+/g, ' ').trim())}`;
}

function make(
  ctx: CardContext,
  frontMd: string,
  backMd: string,
  source: CardSource,
): AutoCard | null {
  const front = frontMd.trim();
  const back = backMd.trim();
  const plain = front.replace(/[*_`]/g, '').trim();
  if (plain.length < 2 || back.length < 2) return null;
  if (/^(t|f|true|false|0|1)$/i.test(plain)) return null;
  // Pure arithmetic working such as "156 ÷ 2" makes a poor flashcard.
  if (/^[\d\s÷×+−*/=.,()^²³-]+$/.test(plain)) return null;
  return {
    id: cardId(ctx.moduleCode, plain),
    moduleCode: ctx.moduleCode,
    lessonId: ctx.lessonId,
    sectionSlug: ctx.sectionSlug,
    front,
    back,
    source,
  };
}

const TRIVIAL_CELL = /^(t|f|0|1|✓|✗|x|—|-|–|yes|no|)$/i;

interface Cell {
  md: string;
  text: string;
}

function tableCards(table: Table, ctx: CardContext): AutoCard[] {
  const rows: Cell[][] = table.children.map((r) =>
    r.children.map((c) => ({
      md: slice(ctx.raw, c).replace(/^\s*\|/, '').replace(/\|\s*$/, '').trim(),
      text: toString(c).trim(),
    })),
  );
  if (rows.length < 2) return [];
  let headers = rows[0];
  let body = rows.slice(1);
  if (headers.length < 2) return [];

  // Tables such as "Port | Protocol | Port | Protocol" repeat a block of columns: split them.
  const n = headers.length;
  if (n >= 4 && n % 2 === 0) {
    const half = n / 2;
    const same = headers.slice(0, half).every((h, i) => h.text.toLowerCase() === headers[half + i].text.toLowerCase());
    if (same) {
      const split: Cell[][] = [];
      for (const r of body) {
        const a = r.slice(0, half);
        const b = r.slice(half);
        if (a.some((c) => c.text)) split.push(a);
        if (b.some((c) => c.text)) split.push(b);
      }
      body = split;
      headers = headers.slice(0, half);
    }
  }

  // Skip truth tables and other tables made mostly of T/F/0/1 cells.
  const allCells = body.flat();
  const trivial = allCells.filter((c) => TRIVIAL_CELL.test(c.text)).length;
  if (allCells.length > 0 && trivial / allCells.length >= 0.6) return [];

  const out: AutoCard[] = [];
  const acronym = ctx.sectionTitle.match(/\b[A-Z]{2,5}\b/)?.[0];
  const labelRaw = /^#?$/.test(headers[0].text) ? headers[1]?.text ?? '' : headers[0].text;
  const label = labelRaw.replace(/\s*\(.*\)\s*$/, '');

  for (const r of body) {
    if (!r[0] || !r[0].text) continue;
    const first = r[0];
    const numericFirst = /^[\d/.–-]+$/.test(first.text);
    let front: string;
    let rest: Array<{ h: string; c: Cell }>;
    if (numericFirst) {
      if (headers.length === 2) {
        const lab = label ? `${label} ` : '';
        front = `${lab}${first.text}`;
        rest = [{ h: '', c: r[1] ?? { md: '', text: '' } }];
      } else {
        const second = r[1];
        if (!second || !second.text) continue;
        const lab = label ? label.toLowerCase() : '';
        const prefix = acronym ? `${acronym} ` : '';
        const labelled = lab ? (prefix ? `${prefix}${lab}` : lab.charAt(0).toUpperCase() + lab.slice(1)) : prefix.trim();
        front = `${labelled ? labelled + ' ' : ''}${first.text} — ${second.md}`;
        rest = r.slice(2).map((c, i) => ({ h: headers[i + 2]?.text ?? '', c }));
      }
    } else {
      front = first.md;
      rest = r.slice(1).map((c, i) => ({ h: headers[i + 1]?.text ?? '', c }));
    }
    const lines = rest
      .filter(({ c }) => c.text && !/^[—–-]$/.test(c.text))
      .map(({ h, c }) => (h && headers.length > 2 ? `${h}: ${c.md}` : c.md));
    if (lines.length === 0) continue;
    const card = make(ctx, front, lines.join('  \n'), 'table');
    if (card) out.push(card);
  }
  return out;
}

function isLetter(ch: string | undefined): boolean {
  return !!ch && /[A-Za-z]/.test(ch);
}

function paragraphBoldCard(p: Paragraph, ctx: CardContext): AutoCard | null {
  const first = p.children[0];
  if (!first || first.type !== 'strong') return null;
  const strong = first as Strong;
  const term = toString(strong).trim().replace(/[:：]\s*$/, '').trim();
  if (term.length < 2 || JUNK_TERM.test(term)) return null;
  const endOff = strong.position?.end.offset;
  const pEnd = p.position?.end.offset;
  if (endOff === undefined || pEnd === undefined) return null;
  const after = ctx.raw.slice(endOff, pEnd);
  const strongTextEndsColon = /[:：]\s*$/.test(toString(strong));
  if (!strongTextEndsColon && isLetter(after[0])) return null; // e.g. **B**rackets
  const startsColon = strongTextEndsColon || /^\s*[:：]/.test(after);
  const isAre = /^\s*(\S+\s+){0,3}?(is|are)\s/.test(after);
  if (!(startsColon || isAre)) return null;
  const rest = after.replace(/^\s*[:：]\s*/, '').trim();
  if (rest.length < 6) return null;
  return make(ctx, term, rest, 'bullet');
}

function listCards(list: List, ctx: CardContext, out: AutoCard[]): void {
  for (const item of list.children) {
    if (item.checked !== null && item.checked !== undefined) continue;
    const p = item.children[0];
    if (p && p.type === 'paragraph') {
      const card = paragraphBoldCard(p, ctx);
      if (card) out.push(card);
    }
    for (const child of item.children) {
      if (child.type === 'list') listCards(child, ctx, out);
    }
  }
}

function definitionParagraph(p: Paragraph, ctx: CardContext): AutoCard | null {
  const ch = p.children;
  let idx = 0;
  const lead = ch[0];
  if (lead && lead.type === 'text' && /^(A|An)\s$/.test(lead.value)) idx = 1;
  const strong = ch[idx];
  if (!strong || strong.type !== 'strong') return null;
  const next = ch[idx + 1];
  if (!next || next.type !== 'text' || !/^\s+(is|are)\s/.test(next.value)) return null;
  const term = toString(strong).trim();
  if (term.length < 2 || JUNK_TERM.test(term)) return null;
  return make(ctx, term, slice(ctx.raw, p), 'paragraph');
}

/** Applies the three automatic generation rules to a run of top-level nodes. */
export function extractCards(nodes: RootContent[], ctx: CardContext): AutoCard[] {
  const out: AutoCard[] = [];
  for (const node of nodes) {
    if (node.type === 'table') out.push(...tableCards(node, ctx));
    else if (node.type === 'list') listCards(node, ctx, out);
    else if (node.type === 'paragraph') {
      const c = definitionParagraph(node, ctx);
      if (c) out.push(c);
    }
  }
  return out;
}
