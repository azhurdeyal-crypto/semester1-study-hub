// Whether the pop-up calculator is showing. Kept outside React so any writing pad can open it.
import { useSyncExternalStore } from 'react';

let open = false;
const listeners = new Set<() => void>();

export function setCalcOpen(value: boolean): void {
  if (open === value) return;
  open = value;
  for (const l of listeners) l();
}

export function toggleCalc(): void {
  setCalcOpen(!open);
}

export function useCalcOpen(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => open,
    () => false,
  );
}
