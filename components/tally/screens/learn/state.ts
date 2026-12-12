/**
 * Learn Tally progress, kept in this browser (localStorage "tally-learn"): whether the welcome
 * was shown, the lesson panel (open, minimised, current lesson), the finished lessons and the
 * task checks already ticked. A tiny external store read with useSyncExternalStore.
 */
import { useSyncExternalStore } from 'react';
import { LESSONS, lessonById, lessonIndex } from './lessons';

export const LEARN_KEY = 'tally-learn';
/**
 * Automated browsers (navigator.webdriver: the e2e suites) open the Gateway without the
 * welcome, so their tests are not interrupted. A test that wants the welcome sets this to "1".
 */
export const WELCOME_TEST_KEY = 'tally-learn-welcome-test';

export interface LearnState {
  /** The first-visit welcome was shown (or skipped). */
  welcomed: boolean;
  /** The lesson panel is shown. */
  open: boolean;
  /** The lesson panel is folded to its title line. */
  min: boolean;
  /** Lesson shown in the panel. */
  current: string;
  /** Finished lessons. */
  done: string[];
  /** Ticked checks, "lessonId:checkId". */
  passed: string[];
}

const FIRST = LESSONS[0]!.id;
const DEFAULT: LearnState = {
  welcomed: false,
  open: false,
  min: false,
  current: FIRST,
  done: [],
  passed: [],
};

let state: LearnState | null = null;
const listeners = new Set<() => void>();

function strings(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

function read(): LearnState {
  try {
    const raw = JSON.parse(localStorage.getItem(LEARN_KEY) ?? 'null') as Partial<LearnState> | null;
    if (!raw || typeof raw !== 'object') return DEFAULT;
    return {
      welcomed: raw.welcomed === true,
      open: raw.open === true,
      min: raw.min === true,
      current: lessonById(raw.current) ? raw.current! : FIRST,
      done: strings(raw.done).filter((id) => lessonById(id)),
      passed: strings(raw.passed),
    };
  } catch {
    return DEFAULT;
  }
}

export function getLearn(): LearnState {
  if (!state) state = typeof window === 'undefined' ? DEFAULT : read();
  return state;
}

export function setLearn(patch: Partial<LearnState>): void {
  state = { ...getLearn(), ...patch };
  try {
    localStorage.setItem(LEARN_KEY, JSON.stringify(state));
  } catch {
    // Private mode / full storage: progress lasts for this visit only.
  }
  for (const l of listeners) l();
}

export function subscribeLearn(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useLearn(): LearnState {
  return useSyncExternalStore(subscribeLearn, getLearn, () => DEFAULT);
}

/** First lesson not finished yet (the last one when all are done). */
export function nextUnfinished(s: LearnState = getLearn()): string {
  return (LESSONS.find((l) => !s.done.includes(l.id)) ?? LESSONS[LESSONS.length - 1]!).id;
}

/** Show the panel on this lesson. */
export function startLesson(id: string): void {
  if (!lessonById(id)) return;
  setLearn({ open: true, min: false, current: id });
}

/** The lesson `by` places after (+1) or before (−1) the current one. */
export function stepLesson(by: 1 | -1): void {
  const i = lessonIndex(getLearn().current);
  const next = LESSONS[Math.max(0, Math.min(LESSONS.length - 1, i + by))];
  if (next) setLearn({ current: next.id, min: false });
}

export function closeTour(): void {
  setLearn({ open: false });
}

/** Tick a check; when every check of the lesson is ticked the lesson is done. Returns true if that finished it. */
export function passCheck(lessonId: string, checkId: string): boolean {
  const s = getLearn();
  const key = `${lessonId}:${checkId}`;
  const passed = s.passed.includes(key) ? s.passed : [...s.passed, key];
  const lesson = lessonById(lessonId);
  const finished =
    Boolean(lesson) &&
    !s.done.includes(lessonId) &&
    lesson!.checks.every((c) => passed.includes(`${lessonId}:${c.id}`));
  if (passed === s.passed && !finished) return false;
  setLearn({ passed, done: finished ? [...s.done, lessonId] : s.done });
  return finished;
}

export function isPassed(s: LearnState, lessonId: string, checkId: string): boolean {
  return s.passed.includes(`${lessonId}:${checkId}`);
}

/** Start again from lesson 1 (the welcome stays shown). */
export function resetLearn(): void {
  setLearn({ done: [], passed: [], current: FIRST, min: false });
}

/** Should the Gateway greet a first-time visitor? */
export function shouldWelcome(hasCompanies: boolean): boolean {
  if (typeof window === 'undefined' || hasCompanies || getLearn().welcomed) return false;
  try {
    if (navigator.webdriver && localStorage.getItem(WELCOME_TEST_KEY) !== '1') return false;
  } catch {
    return false;
  }
  return true;
}

/** For tests: forget the in-memory copy so the next read comes from localStorage. */
export function reloadLearn(): void {
  state = null;
}
