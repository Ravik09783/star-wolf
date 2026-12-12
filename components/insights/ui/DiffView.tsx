import { inr } from '@/lib/insights/format';
import { cx } from './cx';

/** A changed field; a missing / null / empty value shows as "—". */
export interface DiffField {
  label: string;
  before?: string | null;
  after?: string | null;
  important?: boolean;
}

export interface DiffLine {
  type: 'added' | 'removed' | 'changed';
  name: string;
  before?: string | null;
  after?: string | null;
}

/** What changed between two versions (structurally the `Diff` of lib/insights/history, JSON-safe). */
export interface DiffData {
  fields?: DiffField[] | null;
  items?: DiffLine[] | null;
  lines?: DiffLine[] | null;
  amountBefore?: number | null;
  amountAfter?: number | null;
  same?: boolean;
}

/** "—" for a missing value. */
function shown(v: string | null | undefined): string {
  return v === null || v === undefined || v.trim() === '' ? '—' : v;
}

const LINE_LABEL: Record<DiffLine['type'], string> = {
  added: 'Added',
  removed: 'Removed',
  changed: 'Changed',
};
const LINE_CLASS: Record<DiffLine['type'], string> = {
  added: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  removed: 'border-red-200 bg-red-50 text-red-800',
  changed: 'border-sky-200 bg-sky-50 text-sky-900',
};

function LineList({
  title,
  lines,
  beforeLabel,
  afterLabel,
}: {
  title: string;
  lines: DiffLine[] | null | undefined;
  beforeLabel: string;
  afterLabel: string;
}) {
  if (!lines?.length) return null;
  return (
    <div>
      <h4 className="mb-1.5 font-sans text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h4>
      <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border text-sm">
        {lines.map((l, i) => (
          <li
            key={`${l.name}-${i}`}
            className="grid gap-1 px-3 py-2 sm:grid-cols-[minmax(8rem,12rem)_1fr_1fr] sm:gap-0 sm:px-0"
          >
            <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 sm:px-3">
              <span
                className={cx('rounded-full border px-2 text-xs font-medium leading-5', LINE_CLASS[l.type])}
              >
                {LINE_LABEL[l.type]}
              </span>
              <span className="min-w-0 break-words font-medium">{l.name}</span>
            </span>
            <span
              className={cx(
                'min-w-0 break-words text-muted-foreground sm:block sm:px-3',
                !l.before && 'hidden',
              )}
            >
              <span className="text-xs sm:hidden">{beforeLabel}: </span>
              {l.before ? (
                <span className={cx(l.type === 'removed' && 'line-through decoration-1')}>{l.before}</span>
              ) : (
                '—'
              )}
            </span>
            <span
              className={cx(
                'min-w-0 break-words sm:block sm:px-3',
                !l.after && 'hidden text-muted-foreground',
              )}
            >
              <span className="text-xs text-muted-foreground sm:hidden">{afterLabel}: </span>
              {shown(l.after)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * DiffView — before and after side by side: the amount first, then changed fields (important ones
 * highlighted), item lines and account lines added / removed / changed. Stacks on phones.
 * Props: diff (DiffData), beforeLabel?, afterLabel?, className?.
 */
export function DiffView({
  diff,
  beforeLabel = 'Before',
  afterLabel = 'After',
  className,
}: {
  diff: DiffData;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
}) {
  const fields = diff.fields ?? [];
  const before = diff.amountBefore ?? null;
  const after = diff.amountAfter ?? null;
  const amountChanged = before !== null && after !== null && Math.abs(before - after) > 0.009;
  if (diff.same || (!fields.length && !diff.items?.length && !diff.lines?.length && !amountChanged)) {
    return <p className={cx('text-sm text-muted-foreground', className)}>Saved again with no change.</p>;
  }
  return (
    <div className={cx('space-y-4', className)}>
      {amountChanged || fields.length ? (
        <div className="overflow-hidden rounded-lg border border-border">
          <div className="hidden grid-cols-[minmax(8rem,12rem)_1fr_1fr] bg-secondary/60 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:grid">
            <span className="px-3 py-2">What</span>
            <span className="px-3 py-2">{beforeLabel}</span>
            <span className="px-3 py-2">{afterLabel}</span>
          </div>
          <dl className="divide-y divide-border text-sm">
            {amountChanged ? (
              <div className="grid gap-1 bg-amber-50/70 px-3 py-2 sm:grid-cols-[minmax(8rem,12rem)_1fr_1fr] sm:gap-0 sm:px-0">
                <dt className="font-semibold sm:px-3">Amount</dt>
                <dd className="text-muted-foreground line-through decoration-1 sm:px-3">
                  <span className="sr-only">{beforeLabel}: </span>
                  {inr(before!)}
                </dd>
                <dd className="font-semibold sm:px-3">
                  <span className="sr-only">{afterLabel}: </span>
                  {inr(after!)}
                </dd>
              </div>
            ) : null}
            {fields.map((f, i) => (
              <div
                key={`${f.label}-${i}`}
                className={cx(
                  'grid gap-1 px-3 py-2 sm:grid-cols-[minmax(8rem,12rem)_1fr_1fr] sm:gap-0 sm:px-0',
                  f.important && 'bg-amber-50/70',
                )}
              >
                <dt className={cx('sm:px-3', f.important ? 'font-semibold' : 'font-medium')}>
                  {f.label}
                  {f.important ? <span className="sr-only"> (important)</span> : null}
                </dt>
                <dd className="min-w-0 break-words text-muted-foreground sm:px-3">
                  <span className="text-xs sm:hidden">{beforeLabel}: </span>
                  {shown(f.before)}
                </dd>
                <dd className="min-w-0 break-words sm:px-3">
                  <span className="text-xs text-muted-foreground sm:hidden">{afterLabel}: </span>
                  {shown(f.after)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
      <LineList title="Items" lines={diff.items} beforeLabel={beforeLabel} afterLabel={afterLabel} />
      <LineList title="Accounts" lines={diff.lines} beforeLabel={beforeLabel} afterLabel={afterLabel} />
    </div>
  );
}
