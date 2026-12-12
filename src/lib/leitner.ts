// Leitner spaced repetition: 5 boxes with intervals of 1, 2, 4, 8 and 16 days.
import { addDays } from './dates';

export type Box = 1 | 2 | 3 | 4 | 5;
export type Rating = 'again' | 'hard' | 'good' | 'easy';

export const INTERVAL_DAYS: Record<Box, number> = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 };

export interface ReviewState {
  box: Box;
  due: string;
  lastReviewed?: string;
}

function clampBox(n: number): Box {
  return Math.max(1, Math.min(5, n)) as Box;
}

/** Again -> box 1; Hard -> same box; Good -> next box; Easy -> skip one box. */
export function nextBox(current: Box | undefined, rating: Rating): Box {
  const box = current ?? 1;
  switch (rating) {
    case 'again':
      return 1;
    case 'hard':
      return box;
    case 'good':
      return clampBox(current === undefined ? 2 : box + 1);
    case 'easy':
      return clampBox(current === undefined ? 3 : box + 2);
  }
}

export function review(state: ReviewState | undefined, rating: Rating, today: string): ReviewState {
  const box = nextBox(state?.box, rating);
  return { box, due: addDays(today, INTERVAL_DAYS[box]), lastReviewed: today };
}

/** A card with no review history is new and counts as due today. */
export function isDue(state: ReviewState | undefined, today: string): boolean {
  if (!state) return true;
  return state.due <= today;
}

export function isMastered(state: ReviewState | undefined): boolean {
  return state?.box === 5;
}
