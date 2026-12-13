// Backup files: all progress, plus (optionally) your handwriting.
import { exportAllInk } from './ink.ts';
import { getStore, parseImport } from './store.ts';
import type { Store } from './types.ts';

/** The whole backup as JSON text. Handwriting is stored under an "ink" key. */
export async function buildBackup(includeInk: boolean): Promise<string> {
  const payload: Record<string, unknown> = { ...getStore() };
  if (includeInk) {
    const ink = await exportAllInk();
    if (Object.keys(ink).length > 0) payload.ink = ink;
  }
  return JSON.stringify(payload);
}

export interface ParsedBackup {
  store: Store;
  ink?: Record<string, unknown>;
}

export function parseBackup(text: string): ParsedBackup {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new Error('That file is not a Study Hub progress export (version 1).');
  const { ink, ...rest } = raw as Record<string, unknown>;
  const store = parseImport(JSON.stringify(rest));
  const inkMap = typeof ink === 'object' && ink !== null && !Array.isArray(ink) ? (ink as Record<string, unknown>) : undefined;
  return { store, ink: inkMap };
}
