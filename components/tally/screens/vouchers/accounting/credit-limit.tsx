'use client';

/**
 * "Credit Limit Exceeded" on Accept (TallyPrime): the party, its credit limit,
 * the balance before this voucher, this voucher and the new balance.
 *
 *  · F12 "Allow saving vouchers beyond credit limit" = No (default): the voucher
 *    is not saved; Enter / Esc goes back to it.
 *  · = Yes: "Accept anyway?" — N (default) goes back, Y saves.
 */
import type { Books } from '@/lib/tally/engine/books';
import { creditLimitBreaches, type CreditBreach } from '@/lib/tally/engine/credit-limit';
import { formatAmount, formatDrCr } from '@/lib/tally/format';
import type { TallyRecord, Voucher } from '@/lib/tally/types';
import type { TallyApp } from '../../../core/app';
import { PRIORITY, useKeys } from '../../../core/keys';
import { DialogFrame } from '../../../ui/Dialog';
import { InfoRows } from '../../utilities/fields';

/** Resolves true when the voucher may be saved (no limit crossed, or the user accepted anyway). */
export async function checkCreditLimit(
  app: TallyApp,
  books: Books,
  voucher: Voucher,
  previous?: TallyRecord<'voucher'>,
): Promise<boolean> {
  const breaches = creditLimitBreaches(books, voucher, previous);
  if (!breaches.length) return true;
  const allow = Boolean(books.data.config.allowBeyondCreditLimit);
  const yes = await app.openDialog<boolean>((close) => (
    <CreditLimitBox breaches={breaches} allow={allow} onDone={(v) => close(v)} />
  ));
  return allow && yes === true;
}

function CreditLimitBox({
  breaches,
  allow,
  onDone,
}: {
  breaches: CreditBreach[];
  allow: boolean;
  onDone: (accept: boolean) => void;
}) {
  useKeys(
    (k) => {
      const c = k.combo.toLowerCase();
      if (allow && (c === 'y' || k.combo === 'Ctrl+A')) return (onDone(true), true);
      if (c === 'n' || k.combo === 'Esc' || k.combo === 'Enter' || k.combo === 'Ctrl+Q')
        return (onDone(false), true);
      return true; // the box owns the keyboard
    },
    { modal: true, priority: PRIORITY.dialog },
  );
  return (
    <DialogFrame title="Credit Limit Exceeded" width={440} onClose={() => onDone(false)}>
      <div data-testid="t-credit-limit-box">
        {breaches.map((b) => (
          <div key={b.ledgerId} className="t-credit-box-party">
            <InfoRows
              rows={[
                ['Party', <b key="p">{b.name}</b>],
                ['Credit limit', formatAmount(b.limit)],
                ['Current balance', formatDrCr(b.balance) || '0.00'],
                ['This voucher', formatDrCr(b.amount)],
                ['New balance', <b key="n">{formatDrCr(b.newBalance)}</b>],
                ['Exceeded by', <b key="e">{formatAmount(b.exceededBy)}</b>],
              ]}
            />
          </div>
        ))}
        <p className="t-ut-note">
          {allow
            ? 'Accept anyway?'
            : 'The voucher cannot be saved beyond the credit limit. Raise the limit in the ledger, or allow it in F12: Configure.'}
        </p>
        <div className="t-ut-actions">
          {allow ? (
            <>
              <button
                type="button"
                className="t-ut-btn"
                onClick={() => onDone(true)}
                data-testid="t-credit-limit-yes"
              >
                <span className="t-ut-btn-key">Y</span>Accept
              </button>
              <button
                type="button"
                className="t-ut-btn"
                onClick={() => onDone(false)}
                data-testid="t-credit-limit-no"
              >
                <span className="t-ut-btn-key">N</span>Back to voucher
              </button>
            </>
          ) : (
            <button
              type="button"
              className="t-ut-btn"
              onClick={() => onDone(false)}
              data-testid="t-credit-limit-back"
            >
              <span className="t-ut-btn-key">Enter</span>Back to voucher
            </button>
          )}
        </div>
      </div>
    </DialogFrame>
  );
}
