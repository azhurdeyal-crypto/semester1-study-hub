// A global study timer that keeps running while you move between pages.
// Start/pause logs the minutes to the module for today; it also checkpoints every minute.
import { useSyncExternalStore } from 'react';
import { logStudy } from './store';
import type { ModuleCode } from './types';

interface TimerState {
  running: boolean;
  module: ModuleCode | null;
  runStart: number;
  /** Finished run time in this session, ms. */
  accMs: number;
  /** Part of the session already written to the study log, ms. */
  loggedMs: number;
}

const idle: TimerState = { running: false, module: null, runStart: 0, accMs: 0, loggedMs: 0 };
let state: TimerState = idle;
let snapshot = { ...state, elapsedMs: 0 };
const listeners = new Set<() => void>();
let tick: ReturnType<typeof setInterval> | null = null;

function elapsed(now = Date.now()): number {
  return state.accMs + (state.running ? now - state.runStart : 0);
}

function refresh() {
  snapshot = { ...state, elapsedMs: elapsed() };
  for (const l of listeners) l();
}

function checkpoint() {
  if (!state.module) return;
  const unlogged = elapsed() - state.loggedMs;
  if (unlogged >= 1000) {
    logStudy(state.module, unlogged / 60000);
    state = { ...state, loggedMs: state.loggedMs + unlogged };
  }
}

export function startTimer(module: ModuleCode) {
  if (state.running && state.module === module) return;
  if (state.module && state.module !== module) resetTimer();
  state = { ...state, running: true, module, runStart: Date.now() };
  if (tick) clearInterval(tick);
  tick = setInterval(() => {
    if (state.running && elapsed() - state.loggedMs >= 60000) checkpoint();
    refresh();
  }, 1000);
  refresh();
}

export function pauseTimer() {
  if (!state.running) return;
  state = { ...state, running: false, accMs: elapsed(), runStart: 0 };
  checkpoint();
  if (tick) clearInterval(tick);
  tick = null;
  refresh();
}

export function resetTimer() {
  if (state.running) pauseTimer();
  checkpoint();
  state = idle;
  refresh();
}

if (typeof window !== 'undefined') {
  const flush = () => {
    if (state.running) checkpoint();
  };
  window.addEventListener('pagehide', flush);
  window.addEventListener('beforeunload', flush);
}

export function useTimer() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snapshot,
    () => snapshot,
  );
}

export function formatClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const p = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${p(m)}:${p(sec)}` : `${p(m)}:${p(sec)}`;
}
