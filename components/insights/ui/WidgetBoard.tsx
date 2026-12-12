'use client';

import { ArrowDown, ArrowUp, Eye, EyeOff, LayoutGrid, RotateCcw } from 'lucide-react';
import { useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { cx } from './cx';

export interface WidgetDef {
  id: string;
  title: string;
  description?: string;
  /** Columns it spans on wide screens: 1, 2 or 3 (full width). */
  span?: 1 | 2 | 3;
  element: ReactNode;
}

export interface WidgetPreset {
  id: string;
  label: string;
  /** Widgets shown, in order. */
  widgetIds: string[];
}

export interface WidgetLayout {
  order: string[];
  hidden: string[];
  preset?: string | null;
}

const EVENT = 'insights-layout';

function subscribe(cb: () => void): () => void {
  window.addEventListener('storage', cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(EVENT, cb);
  };
}

function presetLayout(widgets: WidgetDef[], preset: WidgetPreset | undefined): WidgetLayout {
  const all = widgets.map((w) => w.id);
  if (!preset) return { order: all, hidden: [], preset: null };
  const shown = preset.widgetIds.filter((id) => all.includes(id));
  return {
    order: [...shown, ...all.filter((id) => !shown.includes(id))],
    hidden: all.filter((id) => !shown.includes(id)),
    preset: preset.id,
  };
}

function normalize(layout: WidgetLayout, widgets: WidgetDef[]): WidgetLayout {
  const all = widgets.map((w) => w.id);
  const order = [
    ...layout.order.filter((id) => all.includes(id)),
    ...all.filter((id) => !layout.order.includes(id)),
  ];
  return { order, hidden: layout.hidden.filter((id) => all.includes(id)), preset: layout.preset ?? null };
}

function parse(raw: string | null): WidgetLayout | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<WidgetLayout>;
    if (!Array.isArray(v.order) || !Array.isArray(v.hidden)) return null;
    return { order: v.order.map(String), hidden: v.hidden.map(String), preset: v.preset ?? null };
  } catch {
    return null;
  }
}

const SPAN: Record<1 | 2 | 3, string> = { 1: '', 2: 'md:col-span-2', 3: 'md:col-span-2 xl:col-span-3' };

/**
 * WidgetBoard — the owner's customisable dashboard: show / hide / reorder widgets, pick a preset
 * (Overview / Money / Sales / Audit …) and "Reset layout". Saved per browser (localStorage `storageKey`)
 * and, when given, through `onSave` (e.g. an insights_settings row per user); `initialLayout` is the saved one.
 * Props: widgets (WidgetDef[]), presets (WidgetPreset[]), storageKey, defaultPreset?, initialLayout?, onSave?.
 */
export function WidgetBoard({
  widgets,
  presets,
  storageKey,
  defaultPreset,
  initialLayout,
  onSave,
}: {
  widgets: WidgetDef[];
  presets: WidgetPreset[];
  storageKey: string;
  defaultPreset?: string;
  initialLayout?: WidgetLayout | null;
  onSave?: (layout: WidgetLayout) => unknown;
}) {
  const [editing, setEditing] = useState(false);
  const raw = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(storageKey),
    () => null,
  );
  const fallback = useMemo(
    () => initialLayout ?? presetLayout(widgets, presets.find((p) => p.id === defaultPreset) ?? presets[0]),
    [initialLayout, widgets, presets, defaultPreset],
  );
  const layout = useMemo(() => normalize(parse(raw) ?? fallback, widgets), [raw, fallback, widgets]);

  const save = useCallback(
    (next: WidgetLayout) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* private mode: the layout still applies to this page view */
      }
      window.dispatchEvent(new Event(EVENT));
      void onSave?.(next);
    },
    [storageKey, onSave],
  );

  const byId = new Map(widgets.map((w) => [w.id, w]));
  const shown = layout.order.filter((id) => !layout.hidden.includes(id));
  const hidden = layout.order.filter((id) => layout.hidden.includes(id));

  const move = (id: string, by: -1 | 1) => {
    const order = [...layout.order];
    const visible = order.filter((x) => !layout.hidden.includes(x));
    const i = visible.indexOf(id);
    const j = i + by;
    if (i < 0 || j < 0 || j >= visible.length) return;
    const a = order.indexOf(visible[i]!);
    const b = order.indexOf(visible[j]!);
    [order[a], order[b]] = [order[b]!, order[a]!];
    save({ ...layout, order, preset: null });
  };
  const setHidden = (id: string, hide: boolean) =>
    save({
      ...layout,
      hidden: hide ? [...layout.hidden, id] : layout.hidden.filter((x) => x !== id),
      preset: null,
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <div role="group" aria-label="Dashboard view" className="flex flex-wrap gap-1.5">
          {presets.map((p) => {
            const on = layout.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={on}
                onClick={() => save(presetLayout(widgets, p))}
                className={cx(
                  'inline-flex min-h-8 items-center rounded-full border px-3 py-1 text-sm transition-colors',
                  on
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-card hover:border-foreground/40',
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={editing}
            onClick={() => setEditing((v) => !v)}
            className={cx(
              'inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium',
              editing
                ? 'border-foreground bg-foreground text-background'
                : 'border-border bg-card hover:border-foreground/40',
            )}
          >
            <LayoutGrid className="size-4" aria-hidden="true" />
            {editing ? 'Done' : 'Customise'}
          </button>
          {editing ? (
            <button
              type="button"
              onClick={() =>
                save(presetLayout(widgets, presets.find((p) => p.id === defaultPreset) ?? presets[0]))
              }
              className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-3 text-sm font-medium hover:border-foreground/40"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset layout
            </button>
          ) : null}
        </div>
      </div>

      {editing && hidden.length ? (
        <div className="rounded-xl border border-dashed border-border bg-card/60 p-3 print:hidden">
          <p className="text-sm font-medium">Hidden widgets</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {hidden.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => setHidden(id, false)}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-sm hover:border-foreground/40"
                >
                  <Eye className="size-4" aria-hidden="true" />
                  Show “{byId.get(id)?.title}”
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((id, i) => {
          const w = byId.get(id)!;
          return (
            <div
              key={id}
              className={cx(
                'flex min-w-0 flex-col [&>:last-child]:flex-1',
                SPAN[w.span ?? 1],
                editing && 'rounded-xl ring-2 ring-brand/50 ring-offset-2 ring-offset-paper-200',
              )}
            >
              {editing ? (
                <div className="mb-2 flex flex-wrap items-center gap-1.5 rounded-lg bg-card px-2 py-1.5 text-sm shadow-soft">
                  <span className="min-w-0 flex-1 truncate font-medium">{w.title}</span>
                  <button
                    type="button"
                    onClick={() => move(id, -1)}
                    disabled={i === 0}
                    aria-label={`Move “${w.title}” up`}
                    className="grid size-8 place-items-center rounded-md border border-border disabled:opacity-40"
                  >
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(id, 1)}
                    disabled={i === shown.length - 1}
                    aria-label={`Move “${w.title}” down`}
                    className="grid size-8 place-items-center rounded-md border border-border disabled:opacity-40"
                  >
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setHidden(id, true)}
                    aria-label={`Hide “${w.title}”`}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2"
                  >
                    <EyeOff className="size-4" aria-hidden="true" />
                    Hide
                  </button>
                </div>
              ) : null}
              {w.element}
            </div>
          );
        })}
      </div>
    </div>
  );
}
