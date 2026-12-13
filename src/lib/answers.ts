// Finds the answer to ONE exercise inside an answer block, so each question can show its own answer.
//
// Three layouts exist in the course content:
//  1. a numbered list ("1. …", "2. …") where item N answers exercise N (Maths, Networks, Info Systems);
//  2. Java code blocks with "// N" marker comments, plus text such as "For 5: …" or "In 4, …";
//  3. a label such as "Solution for 2 and 3" that says which exercises the block answers.
// Anything else is shared by the whole set and is shown whole, with a note.

export type AnswerKind = 'exact' | 'shared' | 'none';

export interface QuestionAnswer {
  kind: AnswerKind;
  /** Markdown to show. Empty when kind is 'none'. */
  markdown: string;
  /** Plain explanation shown above the answer, if any. */
  note?: string;
}

const FENCE = /^\s{0,3}(```|~~~)/;

interface Line {
  text: string;
  inFence: boolean;
}

function scan(source: string): Line[] {
  const out: Line[] = [];
  let inFence = false;
  for (const text of source.split('\n')) {
    if (FENCE.test(text)) {
      out.push({ text, inFence: true });
      inFence = !inFence;
    } else {
      out.push({ text, inFence });
    }
  }
  return out;
}

function trimBlank(lines: string[]): string[] {
  let a = 0;
  let b = lines.length;
  while (a < b && lines[a].trim() === '') a++;
  while (b > a && lines[b - 1].trim() === '') b--;
  return lines.slice(a, b);
}

function dedent(lines: string[], n = 4): string[] {
  return lines.map((l, i) => (i === 0 ? l : l.replace(new RegExp(`^ {1,${n}}`), '')));
}

/** Layout 1: numbered list items. Returns item n, or null if the list has no item n. */
function fromList(lines: Line[], n: number): string | null {
  let current = -1;
  let afterBlank = false;
  let collecting = false;
  const body: string[] = [];
  for (const l of lines) {
    const m = !l.inFence && l.text.match(/^(\d+)[.)]\s+(.*)$/);
    if (m) {
      current = Number(m[1]);
      afterBlank = false;
      if (collecting) break;
      if (current === n) {
        collecting = true;
        body.push(m[2]);
      }
      continue;
    }
    if (!collecting) continue;
    if (l.inFence || l.text.trim() === '' || /^\s+/.test(l.text)) {
      body.push(l.text);
      afterBlank = l.text.trim() === '';
      continue;
    }
    // An unindented line after a blank line is a paragraph that follows the list, not part of the item.
    if (afterBlank) break;
    body.push(l.text);
  }
  if (!collecting) return null;
  const md = dedent(trimBlank(body)).join('\n').trim();
  return md || null;
}

/** Layout 2: "// N" marker comments inside code blocks, plus "For N:" / "In N," paragraphs. */
function fromMarkers(source: string, n: number): { found: boolean; hasMarkers: boolean; markdown: string } {
  const lines = scan(source);
  const markerRe = /^\s*\/\/\s*(\d+)\b/;
  const hasMarkers = lines.some((l) => l.inFence && markerRe.test(l.text));
  if (!hasMarkers) return { found: false, hasMarkers: false, markdown: '' };

  // Collect code segments per marker number, remembering the fence language.
  let lang = 'java';
  let seg: number | null = null;
  const code: string[] = [];
  const prose: string[] = [];
  let inProseFor = false;
  for (const l of lines) {
    if (FENCE.test(l.text)) {
      const open = l.text.match(/^\s{0,3}(?:```|~~~)\s*(\w+)?/);
      if (open?.[1]) lang = open[1];
      seg = null;
      continue;
    }
    if (l.inFence) {
      const m = l.text.match(markerRe);
      if (m) seg = Number(m[1]);
      if (seg === n) code.push(l.text);
      continue;
    }
    // Prose after the code: paragraphs starting "For 5:" or "In 4," belong to that question.
    const p = l.text.match(/^(?:For|In)\s+(\d+)\b/);
    if (p) inProseFor = Number(p[1]) === n;
    else if (l.text.trim() === '') {
      if (inProseFor) prose.push('');
      continue;
    }
    if (inProseFor) prose.push(l.text);
  }
  const codeLines = trimBlank(code);
  const proseLines = trimBlank(prose);
  if (codeLines.length === 0 && proseLines.length === 0) return { found: false, hasMarkers: true, markdown: '' };
  const parts: string[] = [];
  if (codeLines.length) parts.push('```' + lang + '\n' + codeLines.join('\n') + '\n```');
  if (proseLines.length) parts.push(proseLines.join('\n'));
  return { found: true, hasMarkers: true, markdown: parts.join('\n\n') };
}

/** Layout 3: a label like "Solution for 2 and 3" or "Sample solution for 1". */
function labelNumbers(label: string): number[] | null {
  const m = label.match(/\bfor\s+([\d\s,and&]+)$/i);
  if (!m) return null;
  const nums = m[1].match(/\d+/g);
  return nums ? nums.map(Number) : null;
}

/** The answer to exercise `n` from the answer block `source` that has the given bold `label`. */
export function answerForQuestion(label: string, source: string, n: number): QuestionAnswer {
  const lines = scan(source);

  // 1. Numbered list.
  const hasList = lines.some((l) => !l.inFence && /^\d+[.)]\s/.test(l.text));
  if (hasList) {
    const item = fromList(lines, n);
    return item ? { kind: 'exact', markdown: item } : { kind: 'none', markdown: '', note: 'No answer is given for this question.' };
  }

  // 2. Marker comments.
  const mk = fromMarkers(source, n);
  if (mk.found) return { kind: 'exact', markdown: mk.markdown };
  if (mk.hasMarkers) {
    return { kind: 'none', markdown: '', note: 'Only key parts are solved in the course (“' + label + '”), and this question is not one of them. Try it, then ask for help or compare with the lesson examples.' };
  }

  // 3. Label names the questions.
  const named = labelNumbers(label);
  if (named) {
    if (named.includes(n)) {
      const note = named.length > 1 ? `This one solution covers questions ${named.join(' and ')}.` : undefined;
      return { kind: named.length > 1 ? 'shared' : 'exact', markdown: source.trim(), note };
    }
    return { kind: 'none', markdown: '', note: `The course only gives “${label.toLowerCase()}”, so there is no worked solution for this question.` };
  }

  // Otherwise the block answers the whole set.
  return { kind: 'shared', markdown: source.trim(), note: 'The course gives one set of solutions for all the questions here. Find the one for this question below.' };
}
