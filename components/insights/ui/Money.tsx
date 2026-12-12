'use client';

import { useState } from 'react';
import { inr, inrShort } from '@/lib/insights/format';
import { cx } from './cx';

export type MoneyTone = 'in' | 'out' | 'auto' | 'none';

const MINUS = '−';

/**
 * Money — ₹ in Indian style. `short` shows "₹4.2 lakh" with the exact amount on hover (title) and on tap
 * (set `toggle`; leave it off inside links). The sign shown is always the VALUE's own sign (`sign` also
 * shows "+" on positive values); `tone` only sets the colour: 'in' green, 'out' red, 'auto' by the sign. Pass
 * money out as a negative value. A receipt that lowers a balance can read "−₹5,000" in green (value −5000,
 * tone 'in'). Colour always comes with the sign or words, never alone.
 * Props: value, short?, sign?, tone? ('in' | 'out' | 'auto' | 'none'), toggle?, className?.
 */
export function Money({
  value,
  short = false,
  sign = false,
  tone = 'none',
  toggle = false,
  className,
}: {
  value: number;
  short?: boolean;
  sign?: boolean;
  tone?: MoneyTone;
  toggle?: boolean;
  className?: string;
}) {
  const [exactShown, setExactShown] = useState(false);
  const dir = tone === 'auto' ? (value > 0.004 ? 'in' : value < -0.004 ? 'out' : 'none') : tone;
  const magnitude = Math.abs(value);
  // The sign is the value's own; the tone is colour only.
  const negative = value <= -0.005;
  const prefix = negative ? MINUS : sign && magnitude >= 0.005 ? '+' : '';
  const exact = `${prefix}${inr(magnitude)}`;
  const shown = short && !exactShown ? `${prefix}${inrShort(magnitude)}` : exact;
  const toneClass = dir === 'in' ? 'text-success' : dir === 'out' ? 'text-destructive' : undefined;
  const words = `${negative ? 'minus ' : sign && magnitude >= 0.005 ? 'plus ' : ''}${inr(magnitude)}`;

  if (toggle && short && shown !== exact) {
    return (
      <button
        type="button"
        title={exact}
        aria-label={`${words}. Tap for the exact amount.`}
        onClick={() => setExactShown((v) => !v)}
        className={cx(
          'whitespace-nowrap rounded-sm text-left underline decoration-dotted decoration-1 underline-offset-4',
          toneClass,
          className,
        )}
      >
        {shown}
      </button>
    );
  }
  return (
    <span
      title={shown !== exact ? exact : undefined}
      aria-label={words}
      className={cx('whitespace-nowrap', toneClass, className)}
    >
      {shown}
    </span>
  );
}
