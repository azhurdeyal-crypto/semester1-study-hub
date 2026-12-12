// Ports and protocols quiz data, read from the Networks tables at run time.
import { toString } from 'mdast-util-to-string';
import type { Table } from 'mdast';
import { parseMarkdown } from '../parser';
import type { Course } from '../types';
import type { Rng } from './subnet';

export interface PortEntry {
  /** As written, e.g. "20/21" or "443". */
  port: string;
  /** Protocol names that are accepted as correct (first is the display name). */
  protocols: string[];
  display: string;
}

function cleanProtocol(s: string): string {
  return s
    .split(/[,;]/)
    .pop()!
    .replace(/^\s*(or|e\.g\.)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function protocolAlternatives(display: string): string[] {
  const noParen = display.replace(/\s*\([^)]*\)/g, '').trim();
  const parts = noParen.split(/\s*\/\s*/).map((p) => p.trim()).filter(Boolean);
  const all = new Set<string>([noParen, ...parts]);
  return [...all];
}

function addEntry(map: Map<string, PortEntry>, port: string, protocolText: string): void {
  const display = cleanProtocol(protocolText);
  if (!display || !/^\d+(\/\d+)?$/.test(port)) return;
  const alts = protocolAlternatives(display);
  const hit = map.get(port);
  if (hit) {
    for (const a of alts) if (!hit.protocols.includes(a)) hit.protocols.push(a);
    if (!hit.display.includes(display)) hit.display = `${hit.display} / ${display}`;
  } else {
    map.set(port, { port, protocols: alts, display });
  }
}

function tablesIn(source: string): Table[] {
  return parseMarkdown(source).children.filter((n): n is Table => n.type === 'table');
}

export function extractPorts(course: Course): PortEntry[] {
  const map = new Map<string, PortEntry>();
  const lessons = course.modules.CONE5111.lessons.filter((l) => /^unit\s+[13]\b/i.test(l.title));
  for (const lesson of lessons) {
    for (const section of lesson.sections) {
      for (const chunk of section.chunks) {
        if (chunk.kind !== 'md') continue;
        for (const table of tablesIn(chunk.source)) {
          const header = table.children[0].children.map((c) => toString(c).trim().toLowerCase());
          const body = table.children.slice(1).map((r) => r.children.map((c) => toString(c).trim()));
          // Port | Protocol | Port | Protocol
          header.forEach((h, i) => {
            if (h === 'port' && header[i + 1] === 'protocol') {
              for (const row of body) if (row[i] && row[i + 1]) addEntry(map, row[i], row[i + 1]);
            }
          });
          // Service | What it does | Protocol (port)
          const pi = header.findIndex((h) => /protocol.*\(port\)/.test(h));
          if (pi >= 0) {
            for (const row of body) {
              const text = row[pi] ?? '';
              const re = /([^()]+?)\s*\((\d+(?:\/\d+)?)\)/g;
              let m: RegExpExecArray | null;
              while ((m = re.exec(text))) addEntry(map, m[2], m[1]);
            }
          }
        }
      }
    }
  }
  return [...map.values()].sort((a, b) => parseInt(a.port) - parseInt(b.port));
}

export function normProto(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function checkProtocol(entry: PortEntry, input: string): boolean {
  const n = normProto(input);
  return n.length > 0 && entry.protocols.some((p) => normProto(p) === n);
}

export function checkPort(entry: PortEntry, input: string): boolean {
  const t = input.replace(/\s+/g, '');
  if (!t) return false;
  if (t === entry.port) return true;
  return entry.port.split('/').includes(t);
}

export type PortQuestion = {
  entry: PortEntry;
  direction: 'port-to-protocol' | 'protocol-to-port';
  format: 'choice' | 'typed';
  options: string[];
  prompt: string;
};

function shuffle<T>(rng: Rng, xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function makePortQuestion(
  rng: Rng,
  entries: PortEntry[],
  direction: PortQuestion['direction'] | 'either',
  format: PortQuestion['format'] | 'either',
): PortQuestion {
  const entry = entries[Math.floor(rng() * entries.length)];
  const dir = direction === 'either' ? (rng() < 0.5 ? 'port-to-protocol' : 'protocol-to-port') : direction;
  const fmt = format === 'either' ? (rng() < 0.5 ? 'choice' : 'typed') : format;
  const others = shuffle(rng, entries.filter((e) => e !== entry)).slice(0, 3);
  const options =
    fmt === 'choice'
      ? shuffle(rng, [entry, ...others]).map((e) => (dir === 'port-to-protocol' ? e.display : e.port))
      : [];
  const prompt =
    dir === 'port-to-protocol' ? `Which protocol uses port ${entry.port}?` : `Which port does ${entry.display} use?`;
  return { entry, direction: dir, format: fmt, options, prompt };
}

export function checkPortAnswer(q: PortQuestion, input: string): boolean {
  if (q.direction === 'port-to-protocol') {
    if (q.format === 'choice') return input === q.entry.display;
    return checkProtocol(q.entry, input);
  }
  if (q.format === 'choice') return input === q.entry.port;
  return checkPort(q.entry, input);
}
