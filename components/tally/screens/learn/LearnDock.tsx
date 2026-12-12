'use client';

/**
 * The Learn Tally lesson panel: a row of the window between the work area and the bottom bar
 * (like the calculator pane), so it shrinks the screen above instead of covering any field.
 * It shows the current lesson (what it means, how to do it, the task) while the user works,
 * and ticks the task's checks by itself (./progress). Mounted once by GlobalUtilityKeys, as a
 * direct child of the Shell's `.t-body` grid; hidden while the tour is closed.
 *
 *   ┌ LEARN TALLY  Lesson 3 of 11: Groups and ledgers ─────── ‹ Back  Next ›  All lessons  ▾  ✕ ┐
 *   │ What it means …            │ How to do it 1. 2. 3. …        │ Your task ○ Create a …     │
 *   └─────────────────────────────────────────────────────────────────────────────────────────┘
 */
import './learn.css';
import { useEffect, useRef, type ReactNode } from 'react';
import { useNav, useStoreVersion, useTally } from '../../core/app';
import { LESSONS, lessonById, lessonIndex, type Lesson } from './lessons';
import { checkPassed, takeBaseline, type Baseline } from './progress';
import { closeTour, getLearn, isPassed, passCheck, setLearn, stepLesson, useLearn } from './state';

/** What the panel has seen since the lesson began (not saved: ticks are). */
interface Tracker {
  lesson: string;
  visited: Set<string>;
  bases: Map<string, Baseline>;
}

export function LearnDock() {
  const learn = useLearn();
  const lesson = learn.open ? lessonById(learn.current) : undefined;
  return lesson ? <Dock lesson={lesson} /> : null;
}

function DockButton({
  icon,
  text,
  title,
  onClick,
  disabled,
  testId,
}: {
  icon: string;
  text?: string;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  testId?: string;
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      className="t-learn-btn"
      title={title}
      aria-label={title}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      data-testid={testId}
    >
      <span aria-hidden="true">{icon}</span>
      {text ? <span className="t-learn-btn-text">{text}</span> : null}
    </button>
  );
}

function Dock({ lesson }: { lesson: Lesson }) {
  const app = useTally();
  const nav = useNav();
  const version = useStoreVersion();
  const learn = useLearn();
  const top = nav.stack[nav.stack.length - 1]!;
  const tracker = useRef<Tracker | null>(null);
  const index = lessonIndex(lesson.id);
  const { notify } = app;

  // Watch the screens and the books; tick what the user has done.
  useEffect(() => {
    let t = tracker.current;
    if (!t || t.lesson !== lesson.id) {
      t = { lesson: lesson.id, visited: new Set(), bases: new Map() };
      tracker.current = t;
    }
    t.visited.add(top.screen);
    const companyId = app.companyId && app.store.get(app.companyId) ? app.companyId : null;
    let baseline: Baseline | null = null;
    if (companyId) {
      baseline = t.bases.get(companyId) ?? null;
      if (!baseline) {
        baseline = takeBaseline(app.store, companyId);
        t.bases.set(companyId, baseline);
      }
    }
    const ctx = { store: app.store, companyId, top: top.screen, visited: t.visited, baseline };
    for (const check of lesson.checks) {
      if (isPassed(getLearn(), lesson.id, check.id) || !checkPassed(check, ctx)) continue;
      if (passCheck(lesson.id, check.id))
        notify(`Well done! Lesson ${index + 1} (${lesson.title}) is complete.`, 'success');
    }
  }, [lesson, index, top.screen, top.instance, app.companyId, app.store, version, notify]);

  const ticks = lesson.checks.map((c) => isPassed(learn, lesson.id, c.id));
  const done = learn.done.includes(lesson.id);
  const last = index === LESSONS.length - 1;
  const min = learn.min;
  const progress = done ? ' ✓' : min ? ` (${ticks.filter(Boolean).length} of ${ticks.length})` : '';

  let task: ReactNode;
  if (done)
    task = (
      <p className="t-learn-done" data-testid="t-learn-done">
        Well done! {last ? 'You have finished the last lesson.' : 'Click Next for the next lesson.'}
      </p>
    );
  else task = <p className="t-muted">The ✓ appears by itself when you do it.</p>;

  return (
    <aside className={`t-learn-dock ${min ? 'is-min' : ''}`} data-testid="t-learn-dock" aria-label="Lesson">
      <div className="t-learn-bar">
        <span className="t-learn-title" data-testid="t-learn-title">
          <span className="t-learn-tag">Learn Tally</span>
          Lesson {index + 1} of {LESSONS.length}: {lesson.title}
          {progress}
        </span>
        <span className="t-learn-btns">
          <DockButton
            icon="‹"
            text="Back"
            title="Previous lesson"
            disabled={index === 0}
            onClick={() => stepLesson(-1)}
            testId="t-learn-back"
          />
          <DockButton
            icon="›"
            text="Next"
            title="Next lesson"
            disabled={last}
            onClick={() => stepLesson(1)}
            testId="t-learn-next"
          />
          <DockButton
            icon="☰"
            text="All lessons"
            title="All lessons (F1 → Learn Tally)"
            onClick={() => nav.push('help.learn')}
            testId="t-learn-all"
          />
          <DockButton
            icon={min ? '▴' : '▾'}
            title={min ? 'Show the lesson' : 'Fold the lesson away'}
            onClick={() => setLearn({ min: !min })}
            testId="t-learn-fold"
          />
          <DockButton
            icon="✕"
            title="Close the tour (keyboard: F1 → Learn Tally → Alt+X; F1 → Learn Tally opens it again)"
            onClick={closeTour}
            testId="t-learn-close"
          />
        </span>
      </div>
      {min ? null : (
        <div className="t-learn-body">
          <section className="t-learn-col">
            <h3 className="t-learn-h">What it means</h3>
            {lesson.explain.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <p>
              <span className="t-muted">Example: </span>
              {lesson.example}
            </p>
          </section>
          <section className="t-learn-col">
            <h3 className="t-learn-h">How to do it</h3>
            <ol className="t-learn-steps">
              {lesson.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </section>
          <section className="t-learn-col t-learn-task">
            <h3 className="t-learn-h">Your task</h3>
            <ul className="t-learn-checks">
              {lesson.checks.map((c, i) => (
                <li
                  key={c.id}
                  className={ticks[i] ? 'is-done' : ''}
                  data-testid="t-learn-check"
                  data-done={ticks[i] ? 'yes' : 'no'}
                >
                  <span className="t-learn-tick" aria-hidden="true">
                    {ticks[i] ? '✓' : '○'}
                  </span>
                  {c.label}
                </li>
              ))}
            </ul>
            {task}
            {lesson.open ? (
              <button
                type="button"
                tabIndex={-1}
                className="t-learn-open"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => nav.push(lesson.open!.screen, lesson.open!.params)}
                data-testid="t-learn-open"
              >
                Open it for me: {lesson.open.label}
              </button>
            ) : null}
          </section>
        </div>
      )}
    </aside>
  );
}
