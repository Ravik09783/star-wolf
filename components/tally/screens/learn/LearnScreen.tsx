'use client';

/**
 * Learn Tally (F1 → Learn Tally, Alt+G → Learn Tally): the lessons in order with a ✓ for the
 * finished ones. The highlighted lesson shows what it teaches and its task; Enter (or a second
 * click) starts it: the lesson panel opens at the bottom of the window and this screen closes,
 * so the user goes on from where they were. Opens on the lesson to do next.
 */
import '../utilities/utilities.css';
import './learn.css';
import { useEffect, useRef, useState } from 'react';
import { useButtons, useNav, useTally } from '../../core/app';
import { useKeys } from '../../core/keys';
import { LESSONS, lessonIndex } from './lessons';
import { isPassed, nextUnfinished, resetLearn, startLesson, useLearn } from './state';

export function LearnScreen() {
  const app = useTally();
  const nav = useNav();
  const learn = useLearn();
  const [active, setActive] = useState(() =>
    Math.max(0, lessonIndex(learn.open ? learn.current : nextUnfinished(learn))),
  );
  const listRef = useRef<HTMLDivElement>(null);
  const doneCount = LESSONS.filter((l) => learn.done.includes(l.id)).length;

  const start = (i: number) => {
    const lesson = LESSONS[i];
    if (!lesson) return;
    startLesson(lesson.id);
    nav.pop();
  };
  const move = (to: number) => setActive(Math.max(0, Math.min(LESSONS.length - 1, to)));

  useKeys((k) => {
    switch (k.combo) {
      case 'Up':
        move(active - 1);
        return true;
      case 'Down':
        move(active + 1);
        return true;
      case 'Home':
      case 'PageUp':
      case 'Ctrl+Home':
        move(0);
        return true;
      case 'End':
      case 'PageDown':
      case 'Ctrl+End':
        move(LESSONS.length - 1);
        return true;
      case 'Enter':
        start(active);
        return true;
    }
    return false;
  });

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('.is-active')?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  useButtons([
    { key: 'F2', label: 'Date' },
    { key: 'F3', label: 'Company' },
    { key: 'Alt+L', label: 'Glossary', action: () => nav.push('help.glossary') },
    {
      key: 'Alt+R',
      label: 'Start Again',
      action: () =>
        void app.confirm('Clear the ticks and start again from lesson 1?').then((yes) => {
          if (!yes) return;
          resetLearn();
          setActive(0);
        }),
    },
  ]);

  return (
    <div className="t-shortcuts" data-testid="t-learn">
      <div className="t-shortcuts-search">
        <span className="t-learn-intro">
          {LESSONS.length} short lessons. Each explains one idea and gives you a small task; the ✓ appears by
          itself when you do it. Enter starts the highlighted lesson.
        </span>
        <span className="t-muted t-shortcuts-count" data-testid="t-learn-progress">
          {doneCount} of {LESSONS.length} done
        </span>
      </div>
      <div className="t-shortcuts-list" ref={listRef}>
        <div className="t-shortcuts-group">
          <div className="t-shortcuts-group-title">Lessons</div>
          {LESSONS.map((lesson, i) => {
            const on = i === active;
            const done = learn.done.includes(lesson.id);
            return (
              <div
                key={lesson.id}
                role="button"
                tabIndex={-1}
                aria-expanded={on}
                className={`t-shortcuts-row t-guide-row t-learn-row ${on ? 'is-active is-open' : ''} ${done ? 'is-done' : ''}`}
                data-testid="t-learn-row"
                data-done={done ? 'yes' : 'no'}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => (on ? start(i) : setActive(i))}
              >
                <span className="t-shortcuts-key">
                  {done ? '✓' : '○'} {i + 1}. {lesson.title}
                </span>
                <span className="t-shortcuts-action">{lesson.summary}</span>
                {on ? (
                  <div className="t-shortcuts-how" data-testid="t-learn-detail">
                    {lesson.explain.map((p, n) => (
                      <p key={n}>{p}</p>
                    ))}
                    <div className="t-shortcuts-where">
                      <span className="t-muted">Your task: </span>
                      {lesson.checks
                        .map((c) => `${isPassed(learn, lesson.id, c.id) ? '✓' : '○'} ${c.label}`)
                        .join('   ')}
                    </div>
                    <div className="t-guide-hint">Press Enter (or click again) to start this lesson.</div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
