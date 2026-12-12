import { dayWithWeekday, ist, istToday, relative, relativeDay, time } from '@/lib/insights/format';
import { cx } from './cx';

/**
 * When — a date ("3 Dec 2026 (Thu)") or a timestamp ("3 Dec 2026 (Thu), 6:42 pm"), India time, with the
 * relative time ("2 hours ago", "yesterday") when `now` is given (pass frame.now; never computed here so
 * server and browser render the same text).
 * Props: value (ISO date or timestamp), now?, showRelative? (default true), showTime? (default true), compact?, className?.
 */
export function When({
  value,
  now,
  showRelative = true,
  showTime = true,
  compact = false,
  className,
}: {
  value: string | null | undefined;
  now?: string;
  showRelative?: boolean;
  showTime?: boolean;
  compact?: boolean;
  className?: string;
}) {
  if (!value) return <span className={cx('text-muted-foreground', className)}>—</span>;
  const isDate = value.length <= 10;
  const date = isDate ? value : ist(value).date;
  const main = isDate || !showTime ? dayWithWeekday(date) : `${dayWithWeekday(date)}, ${time(value)}`;
  const rel =
    now && showRelative ? (isDate ? relativeDay(value, istToday(now)) : relative(value, now)) : null;
  return (
    <time dateTime={value} title={main} className={className}>
      <span className="whitespace-nowrap">{compact && rel ? rel : main}</span>
      {rel && !compact ? (
        <>
          {' '}
          <span className="whitespace-nowrap text-muted-foreground">· {rel}</span>
        </>
      ) : null}
    </time>
  );
}
