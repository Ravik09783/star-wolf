'use client';

import { Info } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { cx } from './cx';

/**
 * InfoTip — the ⓘ "What does this mean?" tip: one simple sentence on hover, focus or tap.
 * Props: text, label? (accessible name, default "What does this mean?"), className?.
 * The bubble opens on the side with room, so it never leaves the screen.
 */
export function InfoTip({
  text,
  label = 'What does this mean?',
  className,
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const id = useId();
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  // A click / tap pins the tip open (hover alone would open it and the click would then close it).
  const [pinned, setPinned] = useState(false);
  const [align, setAlign] = useState<'center' | 'left' | 'right'>('center');

  const show = () => {
    const r = ref.current?.getBoundingClientRect();
    if (r) {
      const half = Math.min(144, (window.innerWidth - 32) / 2);
      setAlign(r.left < half + 8 ? 'left' : window.innerWidth - r.right < half + 8 ? 'right' : 'center');
    }
    setOpen(true);
  };

  return (
    <span className={cx('relative inline-flex align-middle print:hidden', className)}>
      <button
        ref={ref}
        type="button"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onMouseEnter={show}
        onMouseLeave={() => {
          if (!pinned) setOpen(false);
        }}
        onFocus={show}
        onBlur={() => {
          setPinned(false);
          setOpen(false);
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (pinned) {
            setPinned(false);
            setOpen(false);
          } else {
            setPinned(true);
            show();
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setPinned(false);
            setOpen(false);
          }
        }}
        className="inline-grid size-5 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground"
      >
        <Info className="size-3.5" aria-hidden="true" />
      </button>
      {open ? (
        <span
          id={id}
          role="tooltip"
          className={cx(
            'absolute top-full z-50 mt-1.5 w-max max-w-[min(18rem,calc(100vw-2rem))] whitespace-normal rounded-lg border border-border bg-popover px-3 py-2 text-left text-xs font-normal normal-case leading-5 tracking-normal text-popover-foreground shadow-lift',
            align === 'center' && 'left-1/2 -translate-x-1/2',
            align === 'left' && 'left-0',
            align === 'right' && 'right-0',
          )}
        >
          {text}
        </span>
      ) : null}
    </span>
  );
}
