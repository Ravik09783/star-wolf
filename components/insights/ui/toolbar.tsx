'use client';

import {
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  Download,
  FileSpreadsheet,
  Menu,
  Printer,
  Search,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { FrameVM, NavItemVM } from '@/lib/insights/frame';
import { cx } from './cx';
import { exportTables } from './export-registry';
import { SectionIcon } from './icons';
import { useNavigate } from './navigate';

/* ------------------------------------------------------------------ popover --- */

/** Popover — a button that opens a panel under it; closes on outside click and Escape.
 * Props: label (spoken before the button text and names the panel), button, children(close), align?, panelClassName?, buttonClassName?. */
export function Popover({
  label,
  button,
  children,
  align = 'left',
  panelClassName,
  buttonClassName,
}: {
  label: string;
  button: ReactNode;
  children: (close: () => void) => ReactNode;
  align?: 'left' | 'right';
  panelClassName?: string;
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  // Horizontal nudge that keeps the open panel inside the screen (an Export button at the left of a
  // phone row would otherwise open its right-aligned panel off the left edge).
  useLayoutEffect(() => {
    const el = panel.current;
    if (!open || !el) return;
    el.style.transform = '';
    const r = el.getBoundingClientRect();
    const margin = 8;
    let shift = 0;
    if (r.right > window.innerWidth - margin) shift = window.innerWidth - margin - r.right;
    if (r.left + shift < margin) shift = margin - r.left;
    if (shift) el.style.transform = `translateX(${Math.round(shift)}px)`;
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={cx(
          'inline-flex h-10 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm font-medium hover:border-foreground/40',
          buttonClassName,
        )}
      >
        {/* Accessible name = "<label>: <visible text>", so the visible words stay part of it (WCAG 2.5.3). */}
        <span className="sr-only">{label}: </span>
        {button}
        <ChevronDown
          className={cx('size-4 text-muted-foreground transition-transform', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <div
          ref={panel}
          id={id}
          role="group"
          aria-label={label}
          data-popover-panel=""
          className={cx(
            'absolute top-full z-40 mt-1.5 max-h-[70vh] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lift',
            align === 'right' ? 'right-0' : 'left-0',
            panelClassName,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------- search bar --- */

/**
 * SearchBar — the always-visible "Find anything" box (Ctrl+K or "/" focuses it). A GET form to the
 * search page that keeps company + period. Props: frame.
 */
export function SearchBar({ frame, className }: { frame: FrameVM; className?: string }) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing =
        t &&
        (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
      } else if (e.key === '/' && !typing) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const action = frame.searchHref.split('?')[0];
  return (
    <form role="search" action={action} method="get" className={cx('relative min-w-0', className)}>
      {Object.entries(frame.keep).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <label className="block">
        <span className="sr-only">Find anything: a bill number, party, amount, item or note</span>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          ref={input}
          type="search"
          name="q"
          defaultValue={frame.searchQuery}
          placeholder="Find a bill, party, amount, item…"
          autoComplete="off"
          className="h-10 w-full rounded-md border border-input bg-card pl-9 pr-16 text-sm placeholder:text-muted-foreground"
        />
      </label>
      <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-border bg-secondary px-1.5 text-[0.6875rem] font-medium text-muted-foreground sm:block">
        Ctrl K
      </kbd>
    </form>
  );
}

/* ----------------------------------------------------------- company picker --- */

/** CompanyPicker — switch company (hidden when there is only one). Props: frame. */
export function CompanyPicker({ frame }: { frame: FrameVM }) {
  const navigate = useNavigate();
  if (frame.companies.length <= 1) return null;
  return (
    <label className="relative inline-flex min-w-0 items-center">
      <span className="sr-only">Company</span>
      <Building2
        className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
        aria-hidden="true"
      />
      <select
        value={frame.companyId}
        onChange={(e) => {
          const c = frame.companies.find((x) => x.id === e.target.value);
          if (c) navigate(c.href);
        }}
        className="h-10 w-full max-w-[16rem] truncate rounded-md border border-border bg-card pl-9 pr-8 text-sm font-medium"
      >
        {frame.companies.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </label>
  );
}

/* ------------------------------------------------------------ period picker --- */

/**
 * PeriodPicker — Today / This week / This month / This quarter / This FY / Last FY as rows with a check,
 * and a custom date range under a hairline (GET form). Props: frame.
 */
export function PeriodPicker({ frame }: { frame: FrameVM }) {
  const action = frame.path;
  const keep = Object.entries(frame.keep).filter(([k]) => k !== 'period' && k !== 'from' && k !== 'to');
  const current = frame.periods.find((p) => p.active)?.label ?? 'Custom dates';
  return (
    <Popover
      label="Change the period"
      align="right"
      button={
        <>
          <CalendarDays className="size-4 text-muted-foreground" aria-hidden="true" />
          <span className="max-w-[11rem] truncate">{current}</span>
        </>
      }
    >
      {(close) => (
        <div>
          <p className="px-2.5 pb-1 pt-1.5 text-xs text-muted-foreground">{frame.period.label}</p>
          <ul>
            {frame.periods.map((p) => (
              <li key={p.key}>
                <Link
                  href={p.href}
                  onClick={close}
                  aria-current={p.active ? 'true' : undefined}
                  className="flex min-h-9 items-center gap-2 rounded-md px-2.5 text-sm hover:bg-secondary"
                >
                  <span className="grid size-4 place-items-center">
                    {p.active ? <Check className="size-4 stroke-[3]" aria-hidden="true" /> : null}
                  </span>
                  <span className={cx(p.active && 'font-semibold')}>{p.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <form action={action} method="get" className="mt-1.5 border-t border-border px-2.5 pb-1.5 pt-2.5">
            {keep.map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
            <input type="hidden" name="period" value="custom" />
            <p className="text-xs font-semibold text-muted-foreground">Custom dates</p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <label className="text-xs">
                From
                <input
                  type="date"
                  name="from"
                  required
                  defaultValue={frame.period.from}
                  className="mt-0.5 block h-9 w-full rounded-md border border-input bg-card px-2 text-sm"
                />
              </label>
              <label className="text-xs">
                To
                <input
                  type="date"
                  name="to"
                  required
                  defaultValue={frame.period.to}
                  className="mt-0.5 block h-9 w-full rounded-md border border-input bg-card px-2 text-sm"
                />
              </label>
            </div>
            <button
              type="submit"
              className="mt-2 inline-flex h-9 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground"
            >
              Show these dates
            </button>
          </form>
        </div>
      )}
    </Popover>
  );
}

/* ------------------------------------------------------------ sections menu --- */

function NavBadge({ item }: { item: NavItemVM }) {
  if (!item.badge) return null;
  return (
    <span
      className={cx(
        'ml-auto shrink-0 rounded-full px-1.5 text-xs font-semibold tabular-nums leading-5',
        item.badgeTone === 'critical' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-900',
      )}
    >
      {item.badge}
      <span className="sr-only"> not checked</span>
    </span>
  );
}

/** One side-rail / menu entry: icon, the owner's question, a one-line description, badge. Props: item (NavItemVM), onClick?, compact?. */
export function NavEntry({
  item,
  onClick,
  compact = false,
}: {
  item: NavItemVM;
  onClick?: () => void;
  compact?: boolean;
}) {
  return (
    <Link
      href={item.href}
      onClick={onClick}
      aria-current={item.active ? 'page' : undefined}
      className={cx(
        'group relative flex gap-2.5 rounded-lg px-2.5 py-2 transition-colors',
        item.active ? 'bg-card shadow-soft ring-1 ring-border' : 'hover:bg-card/70',
      )}
    >
      {item.active ? (
        <span className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-brand" aria-hidden="true" />
      ) : null}
      <SectionIcon
        name={item.icon}
        className={cx(
          'mt-0.5 size-4 shrink-0',
          item.active ? 'text-brand-strong' : 'text-muted-foreground group-hover:text-foreground',
        )}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-start gap-2">
          <span className={cx('text-sm leading-5', item.active ? 'font-semibold' : 'font-medium')}>
            {item.question}
          </span>
          <NavBadge item={item} />
        </span>
        {!compact ? (
          <span className="mt-0.5 block text-xs leading-4 text-muted-foreground">{item.description}</span>
        ) : null}
      </span>
    </Link>
  );
}

/** SectionsMenu — the side rail as a menu on screens narrower than 1280px. Props: frame. */
export function SectionsMenu({ frame }: { frame: FrameVM }) {
  const open = frame.nav.reduce((n, i) => n + (i.badge ?? 0), 0);
  return (
    <Popover
      label="Go to another section"
      button={
        <>
          <Menu className="size-4" aria-hidden="true" />
          <span>Sections</span>
          {open ? (
            <span className="rounded-full bg-red-100 px-1.5 text-xs font-semibold leading-5 text-red-800">
              {open}
              <span className="sr-only"> need a look</span>
            </span>
          ) : null}
        </>
      }
      panelClassName="w-[min(24rem,calc(100vw-2rem))]"
    >
      {(close) => (
        <nav aria-label="Insights sections">
          <ul className="space-y-0.5">
            {frame.nav.map((item) => (
              <li key={item.id}>
                <NavEntry item={item} onClick={close} />
              </li>
            ))}
          </ul>
        </nav>
      )}
    </Popover>
  );
}

/* ------------------------------------------------------------ export / print --- */

/** ExportMenu — Excel (.xlsx) of every list on the page, or PDF via the print dialog. Props: frame. */
export function ExportMenu({ frame }: { frame: FrameVM }) {
  const [message, setMessage] = useState<string | null>(null);
  const excel = async () => {
    const tables = exportTables();
    if (!tables.length) {
      setMessage('There is no list on this page to export.');
      return;
    }
    setMessage('Preparing the Excel file…');
    try {
      const { tablesToXlsx, XLSX_MIME } = await import('@/lib/tally/export/xlsx');
      const bytes = await tablesToXlsx(
        tables.map((table) => ({ table: { ...table, subtitle: frame.period.label } })),
        { company: frame.companyName },
      );
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: XLSX_MIME }));
      const a = document.createElement('a');
      a.href = url;
      a.download =
        `${frame.title} - ${frame.companyName} - ${frame.period.from} to ${frame.period.to}.xlsx`.replace(
          /[\\/:*?"<>|]/g,
          '-',
        );
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setMessage(null);
    } catch {
      setMessage('Could not make the Excel file. Please try again.');
    }
  };
  return (
    <div className="relative">
      <Popover
        label="Download this page as Excel or PDF"
        align="right"
        button={
          <>
            <Download className="size-4" aria-hidden="true" />
            Export
          </>
        }
        buttonClassName="h-9"
        panelClassName="w-60"
      >
        {(close) => (
          <ul>
            <li>
              <button
                type="button"
                onClick={() => {
                  close();
                  void excel();
                }}
                className="flex min-h-9 w-full items-center gap-2 rounded-md px-2.5 text-left text-sm hover:bg-secondary"
              >
                <FileSpreadsheet className="size-4 text-muted-foreground" aria-hidden="true" />
                Excel file (.xlsx)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => {
                  close();
                  window.print();
                }}
                className="flex min-h-9 w-full items-center gap-2 rounded-md px-2.5 text-left text-sm hover:bg-secondary"
              >
                <Printer className="size-4 text-muted-foreground" aria-hidden="true" />
                PDF (choose “Save as PDF”)
              </button>
            </li>
          </ul>
        )}
      </Popover>
      {message ? (
        <p
          role="status"
          className="absolute right-0 top-full z-30 mt-1 w-max max-w-[16rem] rounded-md bg-ink-900 px-2.5 py-1.5 text-xs text-paper"
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}

/** PrintButton — prints the page (the chrome is hidden in print). Props: none. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm font-medium hover:border-foreground/40"
    >
      <Printer className="size-4" aria-hidden="true" />
      Print
    </button>
  );
}

/* -------------------------------------------------------------- auto refresh --- */

/** AutoRefresh — re-renders the page with fresh data every `seconds` (60) while the tab is visible. Props: seconds?. */
export function AutoRefresh({ seconds = 60 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    let last = Date.now();
    const tick = () => {
      if (document.visibilityState !== 'visible') return;
      last = Date.now();
      router.refresh();
    };
    const timer = window.setInterval(tick, seconds * 1000);
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - last > seconds * 1000) tick();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [router, seconds]);
  return null;
}
