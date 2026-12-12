import { MODULE_META, type ModuleCode } from './types';

export interface AccentClasses {
  badge: string;
  text: string;
  bar: string;
  dot: string;
  border: string;
  soft: string;
  stroke: string;
  hex: string;
  hexDark: string;
}

// Full class names are written out so Tailwind can see them.
const ACCENTS: Record<'indigo' | 'orange' | 'teal' | 'rose', AccentClasses> = {
  indigo: {
    badge: 'bg-indigo-100 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200',
    text: 'text-indigo-700 dark:text-indigo-300',
    bar: 'bg-indigo-600 dark:bg-indigo-400',
    dot: 'bg-indigo-600 dark:bg-indigo-400',
    border: 'border-indigo-500',
    soft: 'bg-indigo-50 dark:bg-indigo-950/40',
    stroke: 'stroke-indigo-600 dark:stroke-indigo-400',
    hex: '#4f46e5',
    hexDark: '#818cf8',
  },
  orange: {
    badge: 'bg-orange-100 text-orange-900 dark:bg-orange-950 dark:text-orange-200',
    text: 'text-orange-700 dark:text-orange-300',
    bar: 'bg-orange-600 dark:bg-orange-400',
    dot: 'bg-orange-600 dark:bg-orange-400',
    border: 'border-orange-500',
    soft: 'bg-orange-50 dark:bg-orange-950/40',
    stroke: 'stroke-orange-600 dark:stroke-orange-400',
    hex: '#ea580c',
    hexDark: '#fb923c',
  },
  teal: {
    badge: 'bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200',
    text: 'text-teal-700 dark:text-teal-300',
    bar: 'bg-teal-600 dark:bg-teal-400',
    dot: 'bg-teal-600 dark:bg-teal-400',
    border: 'border-teal-500',
    soft: 'bg-teal-50 dark:bg-teal-950/40',
    stroke: 'stroke-teal-600 dark:stroke-teal-400',
    hex: '#0d9488',
    hexDark: '#2dd4bf',
  },
  rose: {
    badge: 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200',
    text: 'text-rose-700 dark:text-rose-300',
    bar: 'bg-rose-600 dark:bg-rose-400',
    dot: 'bg-rose-600 dark:bg-rose-400',
    border: 'border-rose-500',
    soft: 'bg-rose-50 dark:bg-rose-950/40',
    stroke: 'stroke-rose-600 dark:stroke-rose-400',
    hex: '#e11d48',
    hexDark: '#fb7185',
  },
};

export function accentOf(code: ModuleCode): AccentClasses {
  return ACCENTS[MODULE_META[code].accent];
}
