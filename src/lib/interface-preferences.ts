import { MotionGlobalConfig } from 'motion/react';

/** Personal interface choices, kept in this browser. */

function read(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(`kodapos.${key}`);
  } catch {
    return null;
  }
}

export function asRowsPerPage(value: string | null): number {
  return value === '20' || value === '50' ? Number(value) : 10;
}

/** The day a calendar week starts on: 0 is Sunday, 1 is Monday. */
export function asWeekStart(value: string | null): 0 | 1 {
  return value === 'monday' ? 1 : 0;
}

export const getRowsPerPage = () => asRowsPerPage(read('rowsPerPage'));
export const getWeekStart = () => asWeekStart(read('weekStart'));

/** Puts the motion and cursor choices on the page. Safe to call again. */
export function applyInterfacePreferences() {
  if (typeof document === 'undefined') return;
  const reduced = read('reduceMotion') === 'true';
  MotionGlobalConfig.skipAnimations = reduced;
  document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
  document.documentElement.dataset.pointer = read('pointerCursor') === 'true' ? 'true' : 'false';
}
