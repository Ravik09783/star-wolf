'use client';

import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import type { Cell, ReportTable } from '@/lib/tally/export/table';
import { cx } from './cx';
import { registerExport } from './export-registry';
import { EmptyState } from './feedback';
import { InfoTip } from './InfoTip';
import { useNavigate } from './navigate';

export interface DataColumn<T> {
  key: string;
  header: string;
  /** Rendered cell. With `rowHref`, the title column (mobile 'title', else the first) is wrapped in the row's link: return plain text there. */
  cell: (row: T) => ReactNode;
  /** Value to sort by (omit → not sortable). */
  sortValue?: (row: T) => number | string | null | undefined;
  /** Value written to Excel (default: sortValue). */
  exportValue?: (row: T) => Cell;
  align?: 'left' | 'right';
  /** How the column shows on a phone card: title (top line), subtitle, value (right), meta (label: value), action (a link at the foot, no label), hidden. Default meta. */
  mobile?: 'title' | 'subtitle' | 'value' | 'meta' | 'action' | 'hidden';
  info?: string;
  /** Classes for the column on desktop: body, header and totals cells (e.g. "hidden xl:table-cell", "min-w-[14rem]"). */
  className?: string;
  /** Header-only classes (default: className). */
  headerClassName?: string;
}

export interface DataChip<T> {
  id: string;
  label: string;
  test: (row: T) => boolean;
}

export interface DataListState {
  sort?: string | null;
  dir?: 'asc' | 'desc';
  q?: string;
  chip?: string | null;
  page?: number;
}

/**
 * DataList — the one list component: a table on desktop (sticky header, sortable columns) and stacked
 * cards on phones; quick filter chips, a text filter and pages of 50. With `exportName` the header's
 * Export menu writes it to Excel. With `urlKey` the sort / filter / page are kept in the URL
 * (`<urlKey>.sort`, `.dir`, `.q`, `.chip`, `.page`) — pass the parsed values back as `initialState`.
 * Put it in a padded Card (cells drop their outer padding to line up with the card's title).
 * Props: rows, columns, rowKey, rowHref?, pageSize? (50), defaultSort?, searchText?, searchPlaceholder?, chips?,
 * empty?, exportName?, caption?, totals? (per column key), urlKey?, initialState?, className?.
 */
export function DataList<T>({
  rows,
  columns,
  rowKey,
  rowHref,
  pageSize = 50,
  defaultSort,
  searchText,
  searchPlaceholder = 'Filter this list…',
  chips,
  empty,
  exportName,
  caption,
  totals,
  urlKey,
  initialState,
  className,
}: {
  rows: readonly T[];
  columns: DataColumn<T>[];
  rowKey: (row: T) => string;
  rowHref?: (row: T) => string | null | undefined;
  pageSize?: number;
  defaultSort?: { key: string; dir: 'asc' | 'desc' };
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  chips?: DataChip<T>[];
  empty?: ReactNode;
  exportName?: string;
  caption?: string;
  totals?: Partial<Record<string, ReactNode>>;
  urlKey?: string;
  initialState?: DataListState;
  className?: string;
}) {
  const id = useId();
  const navigate = useNavigate();
  const [sort, setSort] = useState<string | null>(initialState?.sort ?? defaultSort?.key ?? null);
  const [dir, setDir] = useState<'asc' | 'desc'>(initialState?.dir ?? defaultSort?.dir ?? 'desc');
  const [q, setQ] = useState(initialState?.q ?? '');
  const [chip, setChip] = useState<string | null>(initialState?.chip ?? null);
  const [page, setPage] = useState(Math.max(1, initialState?.page ?? 1));

  const syncUrl = (patch: DataListState) => {
    if (!urlKey || typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    for (const [k, v] of Object.entries(patch)) {
      const key = `${urlKey}.${k}`;
      if (v === null || v === undefined || v === '' || (k === 'page' && v === 1))
        url.searchParams.delete(key);
      else url.searchParams.set(key, String(v));
    }
    window.history.replaceState(window.history.state, '', url);
  };

  const filtered = useMemo(() => {
    let list = [...rows];
    const c = chips?.find((x) => x.id === chip);
    if (c) list = list.filter(c.test);
    const needle = q.trim().toLowerCase();
    if (needle && searchText) list = list.filter((r) => searchText(r).toLowerCase().includes(needle));
    const col = columns.find((x) => x.key === sort);
    if (col?.sortValue) {
      const get = col.sortValue;
      list.sort((a, b) => {
        const va = get(a);
        const vb = get(b);
        if (va === vb) return 0;
        if (va === null || va === undefined) return 1;
        if (vb === null || vb === undefined) return -1;
        const r =
          typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb));
        return dir === 'asc' ? r : -r;
      });
    }
    return list;
  }, [rows, chips, chip, q, searchText, columns, sort, dir]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);

  useEffect(() => {
    if (!exportName) return;
    return registerExport(id, (): ReportTable => {
      const cols = columns.filter((c) => c.exportValue || c.sortValue);
      return {
        title: exportName,
        columns: cols.map((c) => c.header),
        rows: filtered.map((r) =>
          cols.map((c) => {
            const v = c.exportValue ? c.exportValue(r) : c.sortValue!(r);
            return v === undefined ? null : (v as Cell);
          }),
        ),
      };
    });
  }, [id, exportName, columns, filtered]);

  const toggleSort = (key: string) => {
    const nextDir: 'asc' | 'desc' = sort === key ? (dir === 'asc' ? 'desc' : 'asc') : 'desc';
    setSort(key);
    setDir(nextDir);
    setPage(1);
    syncUrl({ sort: key, dir: nextDir, page: 1 });
  };

  if (!rows.length) {
    return <div className={className}>{empty ?? <EmptyState title="Nothing here yet" />}</div>;
  }

  const titleCol = columns.find((c) => c.mobile === 'title') ?? columns[0]!;
  const valueCol = columns.find((c) => c.mobile === 'value');
  const subtitleCols = columns.filter((c) => c.mobile === 'subtitle');
  const metaCols = columns.filter((c) => c !== titleCol && c !== valueCol && (c.mobile ?? 'meta') === 'meta');
  const actionCols = columns.filter((c) => c.mobile === 'action');

  const goRow = (row: T, target: EventTarget | null) => {
    const href = rowHref?.(row);
    if (!href) return;
    if (target instanceof Element && target.closest('a,button,input,select,textarea,label,summary')) return;
    navigate(href);
  };

  const cellTitle = (row: T) => {
    const href = rowHref?.(row);
    const content = titleCol.cell(row);
    return href ? (
      <Link href={href} className="font-medium text-foreground underline-offset-4 hover:underline">
        {content}
      </Link>
    ) : (
      content
    );
  };

  return (
    <div className={cx('min-w-0', className)} data-export={exportName || undefined}>
      {(chips?.length || searchText) && (
        <div className="mb-3 flex flex-wrap items-center gap-2 print:hidden">
          {chips?.length ? (
            <div role="group" aria-label="Quick filters" className="flex flex-wrap gap-2">
              {[{ id: '', label: 'All' }, ...chips].map((c) => {
                const on = (chip ?? '') === c.id;
                const count = c.id ? rows.filter(chips.find((x) => x.id === c.id)!.test).length : rows.length;
                return (
                  <button
                    key={c.id || 'all'}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setChip(c.id || null);
                      setPage(1);
                      syncUrl({ chip: c.id || null, page: 1 });
                    }}
                    className={cx(
                      'inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors',
                      on
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border bg-card hover:border-foreground/40',
                    )}
                  >
                    {c.label}
                    <span
                      className={cx(
                        'text-xs tabular-nums',
                        on ? 'text-background/80' : 'text-muted-foreground',
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}
          {searchText ? (
            <label className="relative ml-auto w-full sm:w-64">
              <span className="sr-only">{searchPlaceholder}</span>
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={q}
                placeholder={searchPlaceholder}
                onChange={(e) => {
                  setQ(e.target.value);
                  setPage(1);
                  syncUrl({ q: e.target.value, page: 1 });
                }}
                className="h-9 w-full rounded-md border border-input bg-card pl-8 pr-3 text-sm placeholder:text-muted-foreground"
              />
            </label>
          ) : null}
        </div>
      )}

      {!filtered.length ? (
        <EmptyState
          title="Nothing matches this filter"
          description="Clear the filter to see the whole list."
          icon={<X className="size-5" />}
        />
      ) : (
        <>
          {/* Desktop / tablet: a table with a sticky header. */}
          <div className="hidden overflow-x-clip md:block">
            <table className="w-full border-separate border-spacing-0 text-sm">
              {caption ? <caption className="sr-only">{caption}</caption> : null}
              <thead>
                <tr>
                  {columns.map((c) => {
                    const sorted = sort === c.key;
                    return (
                      <th
                        key={c.key}
                        scope="col"
                        aria-sort={sorted ? (dir === 'asc' ? 'ascending' : 'descending') : undefined}
                        className={cx(
                          'sticky top-[var(--insights-sticky,0px)] z-10 border-b border-border bg-card px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground first:pl-0 last:pr-0',
                          c.align === 'right' ? 'text-right' : 'text-left',
                          c.headerClassName ?? c.className,
                        )}
                      >
                        <span
                          className={cx(
                            'inline-flex items-center gap-1',
                            c.align === 'right' && 'flex-row-reverse',
                          )}
                        >
                          {c.sortValue ? (
                            <button
                              type="button"
                              onClick={() => toggleSort(c.key)}
                              className="inline-flex items-center gap-1 rounded-sm uppercase hover:text-foreground"
                            >
                              {c.header}
                              {sorted ? (
                                dir === 'asc' ? (
                                  <ArrowUp className="size-3.5" aria-hidden="true" />
                                ) : (
                                  <ArrowDown className="size-3.5" aria-hidden="true" />
                                )
                              ) : (
                                <ArrowUpDown className="size-3.5 opacity-40" aria-hidden="true" />
                              )}
                            </button>
                          ) : (
                            c.header
                          )}
                          {c.info ? <InfoTip text={c.info} /> : null}
                        </span>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr
                    key={rowKey(row)}
                    onClick={rowHref ? (e) => goRow(row, e.target) : undefined}
                    className={cx('group', rowHref && 'cursor-pointer hover:bg-secondary/60')}
                  >
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        className={cx(
                          'border-b border-border px-3 py-2.5 align-top first:pl-0 last:pr-0',
                          c.align === 'right' && 'text-right tabular-nums',
                          c.className,
                        )}
                      >
                        {c === titleCol ? cellTitle(row) : c.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              {totals ? (
                <tfoot>
                  <tr>
                    {columns.map((c, i) => (
                      <td
                        key={c.key}
                        className={cx(
                          'px-3 py-2.5 font-semibold first:pl-0 last:pr-0',
                          c.align === 'right' && 'text-right tabular-nums',
                          c.className,
                        )}
                      >
                        {totals[c.key] ?? (i === 0 ? 'Total' : null)}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              ) : null}
            </table>
          </div>

          {/* Phone: stacked cards. */}
          <ul className="space-y-2 md:hidden" aria-label={caption}>
            {visible.map((row) => (
              <li
                key={rowKey(row)}
                onClick={rowHref ? (e) => goRow(row, e.target) : undefined}
                className="rounded-lg border border-border bg-card p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 text-sm">
                    <div className="break-words">{cellTitle(row)}</div>
                    {subtitleCols.map((c) => (
                      <div key={c.key} className="mt-0.5 text-xs text-muted-foreground">
                        {c.cell(row)}
                      </div>
                    ))}
                  </div>
                  {valueCol ? (
                    <div className="shrink-0 text-right text-sm font-semibold tabular-nums">
                      {valueCol.cell(row)}
                    </div>
                  ) : null}
                </div>
                {metaCols.length ? (
                  <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                    {metaCols.map((c) => (
                      <div key={c.key} className="contents">
                        <dt className="text-muted-foreground">{c.header}</dt>
                        <dd className="min-w-0 break-words text-right">{c.cell(row)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                {actionCols.length ? (
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-2 text-xs">
                    {actionCols.map((c) => (
                      <span key={c.key}>{c.cell(row)}</span>
                    ))}
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
          {totals ? (
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg border border-border bg-secondary/50 p-3 text-sm md:hidden">
              {columns
                .filter((c) => totals[c.key] !== undefined && totals[c.key] !== null)
                .map((c) => (
                  <div key={c.key} className="contents">
                    <dt className="text-muted-foreground">Total {c.header.toLowerCase()}</dt>
                    <dd className="text-right font-semibold tabular-nums">{totals[c.key]}</dd>
                  </div>
                ))}
            </dl>
          ) : null}

          {pages > 1 ? (
            <nav
              aria-label="Pages"
              className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm print:hidden"
            >
              <p className="text-muted-foreground">
                Showing {(current - 1) * pageSize + 1}–{Math.min(current * pageSize, filtered.length)} of{' '}
                {filtered.length}
              </p>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={current <= 1}
                  onClick={() => {
                    setPage(current - 1);
                    syncUrl({ page: current - 1 });
                  }}
                  className="inline-flex h-9 items-center gap-1 rounded-md border border-border bg-card px-3 disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  Previous
                </button>
                <span className="px-2 tabular-nums text-muted-foreground">
                  {current} / {pages}
                </span>
                <button
                  type="button"
                  disabled={current >= pages}
                  onClick={() => {
                    setPage(current + 1);
                    syncUrl({ page: current + 1 });
                  }}
                  className="inline-flex h-9 items-center gap-1 rounded-md border border-border bg-card px-3 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}
