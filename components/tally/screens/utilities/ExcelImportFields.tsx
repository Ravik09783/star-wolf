'use client';

/**
 * The Excel (.xlsx) part of Alt+O Import (ImportExport.tsx): per sheet "Import as" (what the
 * sheet holds) and TallyPrime's "Map Columns" step, then the preview — per-sheet counts
 * (new / altered / skipped) and the row errors. Column maps are remembered per type in
 * localStorage, so the next file with the same headers maps itself.
 */
import './excel-import.css';
import { Fragment } from 'react';
import { ChoiceInput, FieldRow, FormSection, SelectInput, withNone } from '../../ui/Form';
import {
  columnLabel,
  EXCEL_TYPES,
  missingFields,
  planSheet,
  savedMapOf,
  typesFor,
  type ExcelImportResult,
  type ExcelScope,
  type ExcelType,
  type SavedMaps,
  type SheetPlan,
} from './excel-import';

const SAVED_KEY = 'tally-excel-import-maps';

/** Column maps remembered from the last Excel import of each type. */
export function loadSavedMaps(): SavedMaps {
  try {
    const v = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '{}') as unknown;
    return v && typeof v === 'object' ? (v as SavedMaps) : {};
  } catch {
    return {};
  }
}

/** Remember the column maps of the sheets just imported (one map per type). */
export function rememberMaps(plans: SheetPlan[]): void {
  try {
    const saved = loadSavedMaps();
    for (const p of plans) if (p.type) saved[p.type] = savedMapOf(p);
    localStorage.setItem(SAVED_KEY, JSON.stringify(saved));
  } catch {
    // private mode / storage full: the map is simply not remembered
  }
}

type TypeChoice = ExcelType | 'none';

export function ExcelSheets({
  plans,
  scope,
  showMap,
  onChange,
}: {
  plans: SheetPlan[];
  scope: ExcelScope;
  /** Show Map Columns for every sheet (Alt+L), not only those whose headers differ. */
  showMap: boolean;
  onChange: (plans: SheetPlan[]) => void;
}) {
  const set = (i: number, p: SheetPlan) => onChange(plans.map((x, j) => (j === i ? p : x)));
  const choices: { value: TypeChoice; label: string }[] = [
    ...typesFor(scope).map((t) => ({ value: t as TypeChoice, label: EXCEL_TYPES[t].label })),
    { value: 'none', label: 'Do not import' },
  ];
  return (
    <>
      {plans.map((p, i) => {
        const missing = missingFields(p);
        const mapping = Boolean(p.type) && (showMap || !p.exact || missing.length > 0);
        const columns = withNone(
          p.headers
            .map((h, j) => ({ id: String(j), label: columnLabel(p.headers, j), h }))
            .filter((o) => o.h.trim())
            .map(({ id, label }) => ({ id, label })),
          'Not mapped',
        );
        return (
          <FormSection key={`${p.sheet}|${i}`} title={`Sheet: ${p.sheet}`} className="t-xl-sheet">
            <ChoiceInput<TypeChoice>
              label="Import as"
              title="Sheet Holds"
              value={p.type ?? 'none'}
              onChange={(v) =>
                set(i, planSheet({ name: p.sheet, rows: p.rows }, v === 'none' ? null : v, loadSavedMaps()))
              }
              choices={choices}
              labelWidth={220}
              testId={`t-excel-type-${i}`}
            />
            {p.type ? (
              <>
                <FieldRow label="Header row" labelWidth={220}>
                  <b>Row {p.headerRow + 1}</b>
                </FieldRow>
                <FieldRow label="Rows below it" labelWidth={220}>
                  <b>{p.dataRows.toLocaleString('en-IN')}</b>
                </FieldRow>
                {mapping ? null : (
                  <FieldRow label="Columns" labelWidth={220}>
                    <b>Same as the template</b>
                  </FieldRow>
                )}
              </>
            ) : null}
            {p.note ? <p className="t-ut-note">{p.note}</p> : null}
            {mapping && p.type ? (
              <div className="t-xl-map" data-testid={`t-excel-map-${i}`}>
                <div className="t-xl-map-title">
                  Map Columns{p.exact ? '' : ' — the headers differ from the template'}
                </div>
                {EXCEL_TYPES[p.type].fields.map((f) => {
                  const col = p.map[f.key];
                  return (
                    <SelectInput
                      key={f.key}
                      label={f.required ? `${f.label} *` : f.label}
                      title="List of Columns"
                      options={columns}
                      value={col === null || col === undefined ? null : String(col)}
                      emptyLabel="Not mapped"
                      onChange={(v) =>
                        set(i, { ...p, map: { ...p.map, [f.key]: v === null ? null : Number(v) } })
                      }
                      required={f.required ? `Map a column to "${f.label}" (sheet ${p.sheet}).` : undefined}
                      labelWidth={220}
                      testId={`t-excel-col-${i}-${f.key}`}
                    />
                  );
                })}
              </div>
            ) : null}
            {missing.length ? <p className="t-ut-error">Map a column to: {missing.join(', ')}.</p> : null}
          </FormSection>
        );
      })}
    </>
  );
}

const MAX_ERRORS = 500;

export function ExcelSummary({ result }: { result: ExcelImportResult }) {
  const { sheets, errors, totals } = result;
  return (
    <>
      {sheets.length ? (
        <div className="t-xl-summary" data-testid="t-excel-summary">
          <div className="t-xl-head">Sheet</div>
          <div className="t-xl-head">Holds</div>
          <div className="t-xl-head t-xl-num">New</div>
          <div className="t-xl-head t-xl-num">Altered</div>
          <div className="t-xl-head t-xl-num">Skipped</div>
          {sheets.map((s, i) => (
            <Fragment key={`${s.sheet}|${i}`}>
              <div title={s.sheet}>{s.sheet}</div>
              <div>
                {EXCEL_TYPES[s.type].label}
                {s.extra ? ` (+${s.extra} made)` : ''}
              </div>
              <div className="t-xl-num">{s.created.toLocaleString('en-IN')}</div>
              <div className="t-xl-num">{s.altered.toLocaleString('en-IN')}</div>
              <div className="t-xl-num">{s.skipped.toLocaleString('en-IN')}</div>
            </Fragment>
          ))}
          {sheets.length > 1 ? (
            <>
              <div className="t-xl-total">Total</div>
              <div className="t-xl-total" />
              <div className="t-xl-total t-xl-num">{totals.created.toLocaleString('en-IN')}</div>
              <div className="t-xl-total t-xl-num">{totals.altered.toLocaleString('en-IN')}</div>
              <div className="t-xl-total t-xl-num">{totals.skipped.toLocaleString('en-IN')}</div>
            </>
          ) : null}
        </div>
      ) : null}
      {errors.length ? (
        <div
          className="t-ut-warnings t-xl-errors"
          role="log"
          aria-label="Rows with errors"
          data-testid="t-excel-errors"
        >
          {errors.slice(0, MAX_ERRORS).map((e, i) => (
            <div key={i}>
              <b>
                {e.sheet}
                {e.row ? `, row ${e.row}` : ''}:
              </b>{' '}
              {e.message}
            </div>
          ))}
          {errors.length > MAX_ERRORS ? <div>… and {errors.length - MAX_ERRORS} more.</div> : null}
        </div>
      ) : null}
    </>
  );
}
