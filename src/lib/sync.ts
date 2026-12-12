// Moving progress between devices without a server.
// The progress is compressed into a short text "sync code", which can be sent as a link
// (the code travels after the "#", so it is never sent to any web server) or pasted.
import { migrate } from './store.ts';
import { MODULE_CODES, type LessonStatus, type MockAttempt, type Store } from './types.ts';

const VERSION_DEFLATE = 'z';
const VERSION_PLAIN = 'p';

function toBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

/** Turns the progress into one compact line of text. */
export async function encodeProgress(store: Store): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(store));
  if (typeof CompressionStream !== 'undefined') {
    return VERSION_DEFLATE + toBase64Url(await pipe(bytes, new CompressionStream('deflate-raw')));
  }
  return VERSION_PLAIN + toBase64Url(bytes);
}

export async function decodeProgress(code: string): Promise<Store> {
  const clean = code.replace(/\s+/g, '');
  const kind = clean[0];
  try {
    const raw = fromBase64Url(clean.slice(1));
    let bytes: Uint8Array;
    if (kind === VERSION_DEFLATE) bytes = await pipe(raw, new DecompressionStream('deflate-raw'));
    else if (kind === VERSION_PLAIN) bytes = raw;
    else throw new Error('unknown');
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (typeof parsed !== 'object' || parsed === null || (parsed as { version?: unknown }).version !== 1) throw new Error('bad');
    return migrate(parsed);
  } catch {
    throw new Error('That does not look like a sync code from the Study Hub. Copy the whole link or code again and paste it.');
  }
}

/** The sync link for this site. The code sits after the "#", so servers never see it. */
export function makeLink(code: string, origin = location.origin, pathname = location.pathname): string {
  return `${origin}${pathname}#/sync?d=${code}`;
}

/** Accepts a full sync link or just the code. */
export function extractCode(text: string): string {
  const t = text.trim();
  const m = t.match(/[?&]d=([A-Za-z0-9_-]+)/);
  return (m ? m[1] : t).replace(/\s+/g, '');
}

// ---------------------------------------------------------------------------
// Merging two devices' progress
// ---------------------------------------------------------------------------

const RANK: Record<LessonStatus, number> = { not_started: 0, in_progress: 1, complete: 2 };

function newer(a: string | undefined, b: string | undefined): boolean {
  return (a ?? '') >= (b ?? '');
}

/**
 * Combines progress from two devices without losing either side's work.
 * Lessons keep the furthest status, exercises the most recent mark, ticks are unioned,
 * flashcards the most recent review, and study time the larger figure for each day.
 * Settings stay as they are on this device (trip dates and mock weeks are filled in if missing).
 */
export function mergeStores(local: Store, incoming: Store): Store {
  const out: Store = structuredClone(local);

  // Settings: keep local, fill gaps.
  out.settings.tripStart ??= incoming.settings.tripStart;
  out.settings.tripEnd ??= incoming.settings.tripEnd;
  if (incoming.settings.mockWeekOverride) {
    out.settings.mockWeekOverride = { ...incoming.settings.mockWeekOverride, ...(local.settings.mockWeekOverride ?? {}) };
  }

  // Lessons.
  for (const [id, inc] of Object.entries(incoming.lessons)) {
    const loc = out.lessons[id];
    if (!loc) {
      out.lessons[id] = structuredClone(inc);
      continue;
    }
    if (RANK[inc.status] > RANK[loc.status]) loc.status = inc.status;
    if (newer(inc.lastOpened, loc.lastOpened)) loc.lastOpened = inc.lastOpened ?? loc.lastOpened;
    const a = loc.notes ?? '';
    const b = inc.notes ?? '';
    if (b && !a) loc.notes = b;
    else if (a && b && a !== b && !a.includes(b) && !b.includes(a)) {
      loc.notes = `${a}\n\n--- from your other device ---\n\n${b}`;
    } else if (b.length > a.length && b.includes(a)) loc.notes = b;
  }

  // Exercises: the most recent mark wins.
  for (const [id, inc] of Object.entries(incoming.exercises)) {
    const loc = out.exercises[id];
    if (!loc || inc.at > loc.at) out.exercises[id] = { ...inc };
  }

  // Ticks stay ticked if either device ticked them.
  Object.assign(out.scheduleTicks, incoming.scheduleTicks, local.scheduleTicks);
  Object.assign(out.checklists, incoming.checklists, local.checklists);

  // Study time: take the larger figure per day and module (never double-count a shared history).
  for (const e of incoming.studyLog) {
    const hit = out.studyLog.find((x) => x.date === e.date && x.module === e.module);
    if (!hit) out.studyLog.push({ ...e });
    else hit.minutes = Math.max(hit.minutes, e.minutes);
  }

  // Mock attempts: union by timestamp.
  for (const code of MODULE_CODES) {
    const have = new Set(out.mocks[code].map((m) => m.at));
    const extra: MockAttempt[] = incoming.mocks[code].filter((m) => !have.has(m.at));
    out.mocks[code] = [...out.mocks[code], ...extra].sort((x, y) => x.at.localeCompare(y.at));
  }

  // Flashcards.
  for (const [id, inc] of Object.entries(incoming.flashcards.reviews)) {
    const loc = out.flashcards.reviews[id];
    if (!loc || (inc.lastReviewed ?? '') > (loc.lastReviewed ?? '')) out.flashcards.reviews[id] = { ...inc };
  }
  out.flashcards.overrides = { ...incoming.flashcards.overrides, ...local.flashcards.overrides };
  const haveCards = new Set(out.flashcards.custom.map((c) => c.id));
  for (const c of incoming.flashcards.custom) if (!haveCards.has(c.id)) out.flashcards.custom.push({ ...c });

  // Drill history.
  const seen = new Set(out.drills.map((d) => `${d.at}|${d.tool}`));
  for (const d of incoming.drills) if (!seen.has(`${d.at}|${d.tool}`)) out.drills.push({ ...d });
  out.drills.sort((x, y) => x.at.localeCompare(y.at));
  if (out.drills.length > 2000) out.drills = out.drills.slice(-2000);

  // Continue button: whichever lesson was opened most recently.
  const lastOpened = (id?: string) => (id ? out.lessons[id]?.lastOpened ?? '' : '');
  if (incoming.lastLessonId && lastOpened(incoming.lastLessonId) > lastOpened(out.lastLessonId)) {
    out.lastLessonId = incoming.lastLessonId;
  }
  return out;
}

export interface Summary {
  lessonsComplete: number;
  lessonsStarted: number;
  exercises: number;
  mistakes: number;
  mockAttempts: number;
  customCards: number;
  cardReviews: number;
  studyMinutes: number;
}

export function summarise(s: Store): Summary {
  const lessons = Object.values(s.lessons);
  return {
    lessonsComplete: lessons.filter((l) => l.status === 'complete').length,
    lessonsStarted: lessons.filter((l) => l.status !== 'not_started').length,
    exercises: Object.keys(s.exercises).length,
    mistakes: Object.values(s.exercises).filter((e) => e.result === 'wrong').length,
    mockAttempts: MODULE_CODES.reduce((a, c) => a + s.mocks[c].length, 0),
    customCards: s.flashcards.custom.length,
    cardReviews: Object.keys(s.flashcards.reviews).length,
    studyMinutes: Math.round(s.studyLog.reduce((a, e) => a + e.minutes, 0)),
  };
}
