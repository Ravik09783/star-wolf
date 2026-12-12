'use client';

/**
 * First-visit welcome (Gateway, no company yet, once per browser — see shouldWelcome in
 * ./state): what the app is, the four ideas a beginner needs, and where to start.
 */
import './learn.css';
import { useMemo } from 'react';
import type { Nav, TallyApp } from '../../core/app';
import { useKeys } from '../../core/keys';
import { DialogFrame } from '../../ui/Dialog';
import { MenuPanel, type MenuItem } from '../../ui/MenuPanel';
import { loadSampleCompany } from '../company/loadSample';
import { LESSONS } from './lessons';
import { startLesson } from './state';

type Choice = 'tour' | 'sample' | 'create' | 'close';

function WelcomeBox({ onDone }: { onDone: (choice: Choice) => void }) {
  useKeys((k) => {
    if (k.combo !== 'Esc') return false;
    onDone('close');
    return true;
  });
  const items = useMemo<MenuItem[]>(
    () => [
      { label: 'Take the guided tour', hotkey: 't', action: () => onDone('tour') },
      { label: 'Load sample company to practise', hotkey: 'l', action: () => onDone('sample') },
      { label: 'Create my company', hotkey: 'c', action: () => onDone('create') },
      { label: 'Not now', hotkey: 'n', action: () => onDone('close') },
    ],
    [onDone],
  );
  return (
    <DialogFrame title="Welcome" width={540} className="t-learn-welcome" onClose={() => onDone('close')}>
      <div data-testid="t-welcome">
        <p>
          This app keeps your <b>books of accounts</b>, the way TallyPrime does. You write down each sale,
          purchase, payment and receipt once, and the reports (profit, stock, GST) are made for you.
        </p>
        <p>Four ideas are all you need:</p>
        <ol className="t-learn-ideas">
          <li>
            <b>Company</b>: the business whose books you keep.
          </li>
          <li>
            <b>Ledgers</b>: one account for each customer, supplier, bank or expense.
          </li>
          <li>
            <b>Vouchers</b>: one entry for each sale, purchase, payment or receipt.
          </li>
          <li>
            <b>Reports</b>: Balance Sheet, Profit &amp; Loss, Stock and GST, made from your vouchers.
          </li>
        </ol>
        <p className="t-muted">
          Use the keyboard (arrow keys, Enter, Esc, the highlighted letters) or the mouse. Help is always on
          F1.
        </p>
        <MenuPanel
          title="What would you like to do?"
          items={items}
          className="t-learn-welcome-menu"
          testId="t-welcome-menu"
        />
      </div>
    </DialogFrame>
  );
}

/** Show the welcome; act on the choice. */
export async function openWelcome(app: TallyApp, nav: Nav): Promise<void> {
  const choice = await app.openDialog<Choice>((close) => <WelcomeBox onDone={(c) => close(c)} />);
  switch (choice) {
    case 'tour':
      startLesson(LESSONS[0]!.id);
      app.notify('Lesson 1 is open at the bottom of the screen.', 'info');
      return;
    case 'sample':
      loadSampleCompany(app, nav);
      return;
    case 'create':
      nav.push('company.create');
      return;
    default:
      app.notify('Press F1 → Learn Tally any time for short lessons.', 'info');
  }
}
