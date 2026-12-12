import {
  Archive,
  Ban,
  CircleCheck,
  Download,
  Eye,
  FileText,
  Info,
  LogIn,
  LogOut,
  OctagonAlert,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Share2,
  ShieldCheck,
  Trash2,
  TriangleAlert,
  Undo2,
  Upload,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { Severity } from '@/lib/insights/flags/types';
import { cx } from './cx';

const SEVERITY: Record<Severity, { label: string; icon: LucideIcon; className: string }> = {
  critical: { label: 'Critical', icon: OctagonAlert, className: 'border-red-200 bg-red-50 text-red-800' },
  warning: {
    label: 'Warning',
    icon: TriangleAlert,
    className: 'border-amber-200 bg-amber-50 text-amber-900',
  },
  info: { label: 'Info', icon: Info, className: 'border-sky-200 bg-sky-50 text-sky-900' },
};

/** SeverityChip — Critical / Warning / Info with its icon (never colour alone). Props: severity, count?, className?. */
export function SeverityChip({
  severity,
  count,
  className,
}: {
  severity: Severity;
  count?: number;
  className?: string;
}) {
  const s = SEVERITY[severity];
  const Icon = s.icon;
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-semibold leading-5',
        s.className,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {s.label}
      {count !== undefined ? <span className="tabular-nums">· {count}</span> : null}
    </span>
  );
}

export type ActionKind =
  | 'create'
  | 'alter'
  | 'delete'
  | 'restore'
  | 'purge'
  | 'cancel'
  | 'uncancel'
  | 'original'
  | 'print'
  | 'export'
  | 'open'
  | 'signout'
  | 'share'
  | 'import'
  | 'backup'
  | 'security'
  | 'sync'
  | 'repair'
  | 'view'
  | 'other';

const ACTIONS: Record<ActionKind, { label: string; icon: LucideIcon; className: string }> = {
  create: { label: 'Created', icon: Plus, className: 'border-emerald-200 bg-emerald-50 text-emerald-900' },
  alter: { label: 'Changed', icon: Pencil, className: 'border-sky-200 bg-sky-50 text-sky-900' },
  delete: { label: 'Deleted', icon: Trash2, className: 'border-red-200 bg-red-50 text-red-800' },
  purge: { label: 'Removed', icon: Trash2, className: 'border-red-200 bg-red-50 text-red-800' },
  restore: {
    label: 'Brought back',
    icon: Undo2,
    className: 'border-violet-200 bg-violet-50 text-violet-900',
  },
  cancel: { label: 'Cancelled', icon: Ban, className: 'border-amber-200 bg-amber-50 text-amber-900' },
  uncancel: {
    label: 'Un-cancelled',
    icon: Undo2,
    className: 'border-violet-200 bg-violet-50 text-violet-900',
  },
  original: {
    label: 'Original',
    icon: FileText,
    className: 'border-border bg-secondary text-secondary-foreground',
  },
  print: {
    label: 'Printed',
    icon: Printer,
    className: 'border-border bg-secondary text-secondary-foreground',
  },
  export: {
    label: 'Exported',
    icon: Download,
    className: 'border-border bg-secondary text-secondary-foreground',
  },
  open: { label: 'Opened', icon: LogIn, className: 'border-border bg-secondary text-secondary-foreground' },
  signout: {
    label: 'Signed out',
    icon: LogOut,
    className: 'border-border bg-secondary text-secondary-foreground',
  },
  share: { label: 'Shared', icon: Share2, className: 'border-border bg-secondary text-secondary-foreground' },
  import: { label: 'Imported', icon: Upload, className: 'border-amber-200 bg-amber-50 text-amber-900' },
  backup: {
    label: 'Backup',
    icon: Archive,
    className: 'border-border bg-secondary text-secondary-foreground',
  },
  security: {
    label: 'Security',
    icon: ShieldCheck,
    className: 'border-amber-200 bg-amber-50 text-amber-900',
  },
  sync: { label: 'Sync', icon: RefreshCw, className: 'border-border bg-secondary text-secondary-foreground' },
  repair: { label: 'Repair', icon: Wrench, className: 'border-amber-200 bg-amber-50 text-amber-900' },
  view: { label: 'Viewed', icon: Eye, className: 'border-border bg-secondary text-secondary-foreground' },
  other: {
    label: 'Done',
    icon: CircleCheck,
    className: 'border-border bg-secondary text-secondary-foreground',
  },
};

/** Map a history op or event name to an ActionKind. */
export function actionOf(name: string): ActionKind {
  if (name in ACTIONS) return name as ActionKind;
  if (name === 'pdf') return 'print';
  if (name.startsWith('share')) return 'share';
  if (name.startsWith('import')) return 'import';
  if (name.startsWith('company') || name === 'insights_view') return 'open';
  if (name.startsWith('sync')) return 'sync';
  if (name.startsWith('security')) return 'security';
  if (name === 'restore') return 'restore';
  if (name === 'split') return 'repair';
  return 'other';
}

/** ActionChip — what someone did (Created / Changed / Deleted / Printed …) with an icon. Props: action, label?, className?. */
export function ActionChip({
  action,
  label,
  className,
}: {
  action: ActionKind | string;
  label?: string;
  className?: string;
}) {
  const a = ACTIONS[actionOf(action)];
  const Icon = a.icon;
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium leading-5',
        a.className,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      {label ?? a.label}
    </span>
  );
}

/** Avatar — initials in a neutral circle, with the name beside it unless `hideName`. Props: name, initials?, size? ('sm' | 'md'), hideName?, className?. */
export function Avatar({
  name,
  initials,
  size = 'sm',
  hideName = false,
  className,
}: {
  name: string;
  initials?: string;
  size?: 'sm' | 'md';
  hideName?: boolean;
  className?: string;
}) {
  const ini =
    initials ??
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  return (
    <span className={cx('inline-flex min-w-0 items-center gap-2', className)}>
      <span
        aria-hidden="true"
        className={cx(
          'grid shrink-0 place-items-center rounded-full bg-ink-800 font-semibold text-paper',
          size === 'sm' ? 'size-7 text-[0.6875rem]' : 'size-9 text-xs',
        )}
      >
        {ini || '?'}
      </span>
      {hideName ? (
        <span className="sr-only">{name}</span>
      ) : (
        <span className="min-w-0 truncate font-medium">{name}</span>
      )}
    </span>
  );
}
