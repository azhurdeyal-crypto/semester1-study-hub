// Handwriting ("working out") storage. Strokes are kept as small vector data in IndexedDB,
// not localStorage: Safari on iPad limits localStorage to about 5 MB, which handwriting would fill.
import { useSyncExternalStore } from 'react';

/** Logical width of every pad. Coordinates are stored in these units so pads resize freely. */
export const INK_WIDTH = 1000;
export const INK_MIN_HEIGHT = 600;
export const INK_MAX_HEIGHT = 12000;

export type InkColor = 'k' | 'b' | 'r' | 'g';
export type InkBackground = 'plain' | 'lined' | 'grid' | 'dots';

export const INK_COLORS: Record<InkColor, { hex: string; name: string }> = {
  k: { hex: '#111827', name: 'Black' },
  b: { hex: '#1d4ed8', name: 'Blue' },
  r: { hex: '#dc2626', name: 'Red' },
  g: { hex: '#15803d', name: 'Green' },
};

export interface Stroke {
  /** colour key */
  c: InkColor;
  /** pen width in logical units */
  w: number;
  /** flat list of x, y, pressure(0-9) triples (older drawings hold whole numbers, newer ones one decimal) */
  p: number[];
}

export interface InkDoc {
  v: 1;
  /** height in logical units */
  h: number;
  bg: InkBackground;
  s: Stroke[];
}

export function emptyDoc(): InkDoc {
  return { v: 1, h: INK_MIN_HEIGHT, bg: 'lined', s: [] };
}

export function isEmpty(doc: InkDoc): boolean {
  return doc.s.length === 0;
}

// ---------------------------------------------------------------------------
// Stroke helpers (pure, unit-tested)
// ---------------------------------------------------------------------------

/** Drops points that are almost on top of the previous one, keeping the first and last. */
export function simplify(points: number[], minDist = 1.5): number[] {
  if (points.length <= 6) return points;
  const out = [points[0], points[1], points[2]];
  let lx = points[0];
  let ly = points[1];
  for (let i = 3; i < points.length - 3; i += 3) {
    const dx = points[i] - lx;
    const dy = points[i + 1] - ly;
    if (dx * dx + dy * dy >= minDist * minDist) {
      out.push(points[i], points[i + 1], points[i + 2]);
      lx = points[i];
      ly = points[i + 1];
    }
  }
  const n = points.length;
  out.push(points[n - 3], points[n - 2], points[n - 1]);
  return out;
}

export function strokeBounds(s: Stroke): { x0: number; y0: number; x1: number; y1: number } {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (let i = 0; i < s.p.length; i += 3) {
    x0 = Math.min(x0, s.p[i]);
    x1 = Math.max(x1, s.p[i]);
    y0 = Math.min(y0, s.p[i + 1]);
    y1 = Math.max(y1, s.p[i + 1]);
  }
  const pad = s.w;
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
}

function segDist2(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx - px;
  const cy = ay + t * dy - py;
  return cx * cx + cy * cy;
}

/** True when the point (x, y) is within `radius` of the stroke. */
export function strokeHit(s: Stroke, x: number, y: number, radius: number): boolean {
  const r = radius + s.w / 2;
  if (s.p.length === 3) return (s.p[0] - x) ** 2 + (s.p[1] - y) ** 2 <= r * r;
  for (let i = 0; i + 5 < s.p.length; i += 3) {
    if (segDist2(x, y, s.p[i], s.p[i + 1], s.p[i + 3], s.p[i + 4]) <= r * r) return true;
  }
  return false;
}

/** Removes every stroke the eraser touches. Returns the same array if nothing was hit. */
export function eraseAt(strokes: Stroke[], x: number, y: number, radius: number): Stroke[] {
  const kept = strokes.filter((s) => {
    const b = strokeBounds(s);
    if (x < b.x0 - radius || x > b.x1 + radius || y < b.y0 - radius || y > b.y1 + radius) return true;
    return !strokeHit(s, x, y, radius);
  });
  return kept.length === strokes.length ? strokes : kept;
}

/** Height needed so the lowest stroke has room below it. */
export function neededHeight(doc: InkDoc, margin = 260): number {
  let maxY = 0;
  for (const s of doc.s) for (let i = 1; i < s.p.length; i += 3) maxY = Math.max(maxY, s.p[i]);
  return Math.min(INK_MAX_HEIGHT, Math.max(INK_MIN_HEIGHT, Math.ceil((maxY + margin) / 100) * 100));
}

// ---------------------------------------------------------------------------
// IndexedDB (with an in-memory fallback, e.g. private browsing)
// ---------------------------------------------------------------------------

const DB_NAME = 's1hub-ink';
const STORE = 'ink';
let dbPromise: Promise<IDBDatabase | null> | null = null;
const memory = new Map<string, InkDoc>();
let usingMemory = false;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') throw new Error('no indexedDB');
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        usingMemory = true;
        resolve(null);
      };
      req.onblocked = () => resolve(null);
    } catch {
      usingMemory = true;
      resolve(null);
    }
  });
  return dbPromise;
}

function wrap<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** True when handwriting can only be kept until the page closes. */
export function inkIsTemporary(): boolean {
  return usingMemory;
}

// Which keys have handwriting, so lists can show a pencil marker without loading drawings.
let keys = new Set<string>();
let snapshot: ReadonlySet<string> = keys;
const listeners = new Set<() => void>();
let loaded: Promise<void> | null = null;

function publish() {
  snapshot = new Set(keys);
  for (const l of listeners) l();
}

export function loadInkIndex(): Promise<void> {
  loaded ??= (async () => {
    const db = await openDb();
    if (!db) {
      keys = new Set(memory.keys());
    } else {
      const all = await wrap(db.transaction(STORE).objectStore(STORE).getAllKeys());
      keys = new Set(all.map(String));
    }
    publish();
  })();
  return loaded;
}

export function useInkKeys(): ReadonlySet<string> {
  void loadInkIndex();
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snapshot,
    () => snapshot,
  );
}

export async function getInk(key: string): Promise<InkDoc | undefined> {
  const db = await openDb();
  if (!db) return memory.get(key);
  return wrap(db.transaction(STORE).objectStore(STORE).get(key)) as Promise<InkDoc | undefined>;
}

export async function putInk(key: string, doc: InkDoc): Promise<void> {
  const db = await openDb();
  if (isEmpty(doc)) return deleteInk(key);
  if (!db) memory.set(key, doc);
  else await wrap(db.transaction(STORE, 'readwrite').objectStore(STORE).put(doc, key));
  if (!keys.has(key)) {
    keys.add(key);
    publish();
  }
}

export async function deleteInk(key: string): Promise<void> {
  const db = await openDb();
  if (!db) memory.delete(key);
  else await wrap(db.transaction(STORE, 'readwrite').objectStore(STORE).delete(key));
  if (keys.delete(key)) publish();
}

export async function deleteInkWithPrefix(prefix: string): Promise<void> {
  await loadInkIndex();
  for (const k of [...keys]) if (k.startsWith(prefix)) await deleteInk(k);
}

export async function exportAllInk(): Promise<Record<string, InkDoc>> {
  await loadInkIndex();
  const out: Record<string, InkDoc> = {};
  for (const k of keys) {
    const d = await getInk(k);
    if (d) out[k] = d;
  }
  return out;
}

export function isInkDoc(x: unknown): x is InkDoc {
  return typeof x === 'object' && x !== null && (x as InkDoc).v === 1 && Array.isArray((x as InkDoc).s) && typeof (x as InkDoc).h === 'number';
}

/** replace = wipe first; otherwise existing drawings on this device are kept. */
export async function importInk(map: Record<string, unknown>, mode: 'replace' | 'combine'): Promise<number> {
  await loadInkIndex();
  if (mode === 'replace') await clearAllInk();
  let n = 0;
  for (const [k, d] of Object.entries(map)) {
    if (!isInkDoc(d)) continue;
    if (mode === 'combine' && keys.has(k)) continue;
    await putInk(k, d);
    n++;
  }
  return n;
}

export async function clearAllInk(): Promise<void> {
  await loadInkIndex();
  for (const k of [...keys]) await deleteInk(k);
}

/** Asks the browser to keep stored data (handwriting, progress) instead of clearing it when space is low. */
export function requestPersistentStorage(): void {
  try {
    void navigator.storage?.persist?.();
  } catch {
    /* not supported */
  }
}
