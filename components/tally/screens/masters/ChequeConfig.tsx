'use client';

/**
 * Bank ledger cheque fields (TallyPrime bank ledger master):
 *
 *   Set cheque books                    : Yes
 *     Cheque range from / to            : 000101 – 000150  (50 cheques)
 *   Enable cheque printing              : Yes
 *     Configure cheque printing         : Yes  ← Enter opens the configuration
 *
 * "Cheque Printing Configuration" (a sub-screen): format name, cheque size and,
 * for each printed field, its distance from the left and top edges (mm) — the
 * CTS-2010 standard cheque (202 × 92 mm) unless changed. The next unused number
 * of the cheque books fills Inst No. in Payment vouchers.
 */
import { useState } from 'react';
import { chequeLayout, chequeLayoutErrors, type ChequeLayout } from '@/lib/tally/engine/cheque';
import type { ChequePrinting, ChequeSpot, Ledger } from '@/lib/tally/types';
import type { TallyApp } from '../../core/app';
import { DialogFrame } from '../../ui/Dialog';
import { NumberInput, TextInput, TForm, useForm, YesNoInput } from '../../ui/Form';
import { useFieldKey } from './common';

/** Number of cheques in a numeric range ("000101" – "000150" → 50), else null. */
export function chequeCount(from: string | undefined, to: string | undefined): number | null {
  const a = (from ?? '').trim();
  const b = (to ?? '').trim();
  if (!/^\d+$/.test(a) || !/^\d+$/.test(b)) return null;
  const n = Number(b) - Number(a) + 1;
  return n > 0 ? n : null;
}

export function ChequeFields({
  app,
  ledgerName,
  data,
  patch,
  ro,
  labelWidth,
}: {
  app: TallyApp;
  ledgerName: string;
  data: Ledger;
  patch: (p: Partial<Ledger>) => void;
  ro: boolean;
  labelWidth: string;
}) {
  const form = useForm();
  const [showBooks, setShowBooks] = useState(() => Boolean(data.chequeBooks?.length));
  const [configNow, setConfigNow] = useState(false);
  const book = data.chequeBooks?.[0] ?? { from: '', to: '' };
  const enabled = Boolean(data.chequePrinting?.enabled);
  const setBook = (p: Partial<typeof book>) =>
    patch({ chequeBooks: [{ ...book, ...p }, ...(data.chequeBooks ?? []).slice(1)] });
  const count = chequeCount(book.from, book.to);
  const layout = chequeLayout(data.chequePrinting);

  // Enter on "Set cheque printing configuration : Yes" opens the configuration sub-screen.
  useFieldKey(
    't-ledger-cheque-config',
    (combo) => {
      if (combo !== 'Enter' || !configNow) return false;
      const el = document.activeElement as HTMLElement | null;
      void app
        .openDialog<ChequePrinting>((close) => (
          <ChequeConfigDialog
            app={app}
            bankName={ledgerName}
            initial={data.chequePrinting}
            onDone={(r) => close(r)}
          />
        ))
        .then((r) => {
          if (r) patch({ chequePrinting: { ...r, enabled: true } });
          setConfigNow(false);
          setTimeout(() => form?.next(el), 0);
        });
      return true;
    },
    !ro,
  );

  return (
    <>
      <YesNoInput
        label="Set cheque books"
        value={showBooks}
        onChange={(v) => {
          setShowBooks(v);
          if (!v && data.chequeBooks?.length) patch({ chequeBooks: undefined });
        }}
        disabled={ro}
        labelWidth={labelWidth}
        testId="t-ledger-cheque-books"
      />
      {showBooks ? (
        <>
          <TextInput
            label="Cheque range from"
            value={book.from}
            onChange={(v) => setBook({ from: v.trim() })}
            disabled={ro}
            indent={1}
            labelWidth={labelWidth}
            testId="t-ledger-cheque-from"
          />
          <TextInput
            label="Cheque range to"
            value={book.to}
            onChange={(v) => setBook({ to: v.trim() })}
            validate={(v) =>
              book.from && v && chequeCount(book.from, v) === null ? 'Cheque range is not valid' : null
            }
            disabled={ro}
            indent={1}
            labelWidth={labelWidth}
            testId="t-ledger-cheque-to"
          />
          {count ? (
            <span className="t-mform-hint" style={{ paddingLeft: `calc(${labelWidth} + 14px)` }}>
              Number of cheques : {count}
            </span>
          ) : null}
        </>
      ) : null}
      <YesNoInput
        label="Enable cheque printing"
        value={enabled}
        onChange={(v) => patch({ chequePrinting: { ...data.chequePrinting, enabled: v } })}
        disabled={ro}
        labelWidth={labelWidth}
        testId="t-ledger-cheque-printing"
      />
      {enabled ? (
        <>
          <YesNoInput
            label="Configure cheque printing"
            value={configNow}
            onChange={setConfigNow}
            disabled={ro}
            indent={1}
            labelWidth={labelWidth}
            testId="t-ledger-cheque-config"
          />
          <span className="t-mform-hint" style={{ paddingLeft: `calc(${labelWidth} + 14px)` }}>
            {layout.format} ({layout.width} × {layout.height} mm)
          </span>
        </>
      ) : null}
    </>
  );
}

/* ---------------------------------------------------------- configuration */

type SpotKey = 'date' | 'payee' | 'words' | 'words2' | 'figures' | 'signatory';

const SPOTS: { key: SpotKey; label: string; width: boolean }[] = [
  { key: 'date', label: 'Cheque date (first box)', width: false },
  { key: 'payee', label: 'Party name (Pay)', width: true },
  { key: 'words', label: 'Amount in words, line 1', width: true },
  { key: 'words2', label: 'Amount in words, line 2', width: true },
  { key: 'figures', label: 'Amount in figures', width: true },
  { key: 'signatory', label: 'Company name / signatory', width: true },
];

export function ChequeConfigDialog({
  app,
  bankName,
  initial,
  onDone,
}: {
  app: TallyApp;
  bankName: string;
  initial: ChequePrinting | undefined;
  onDone: (r: ChequePrinting | undefined) => void;
}) {
  const [l, setL] = useState<ChequeLayout>(() => chequeLayout(initial));
  const [dirty, setDirty] = useState(false);
  const set = (p: Partial<ChequeLayout>) => {
    setL((x) => ({ ...x, ...p }));
    setDirty(true);
  };
  const setSpot = (key: SpotKey, p: Partial<ChequeSpot>) =>
    set({ [key]: { ...l[key], ...p } } as Partial<ChequeLayout>);
  const mm = (v: number | null, fallback: number) => (v === null ? fallback : Math.max(0, v));

  const accept = () => {
    const errors = chequeLayoutErrors(l);
    if (errors.length) {
      app.notify(errors[0]!, 'error');
      return false;
    }
    onDone({
      enabled: true,
      format: l.format,
      width: l.width,
      height: l.height,
      date: { x: l.date.x, y: l.date.y },
      dateSpacing: l.dateSpacing,
      payee: l.payee,
      words: l.words,
      words2: l.words2,
      figures: l.figures,
      signatory: l.signatory,
      accountPayee: l.accountPayee,
      printCompany: l.printCompany,
    });
  };

  return (
    <DialogFrame
      title={`Cheque Printing Configuration for : ${bankName}`}
      width={600}
      onClose={() => onDone(undefined)}
      className="t-chq-config"
    >
      <TForm onAccept={accept} onQuit={() => onDone(undefined)} dirty={dirty} testId="t-chq-config">
        <TextInput
          label="Cheque format"
          value={l.format}
          onChange={(v) => set({ format: v })}
          labelWidth="13em"
          testId="t-chq-format"
        />
        <NumberInput
          label="Cheque width"
          value={l.width}
          onChange={(v) => set({ width: mm(v, l.width) })}
          suffix="mm"
          decimals={1}
          labelWidth="13em"
          testId="t-chq-width"
        />
        <NumberInput
          label="Cheque height"
          value={l.height}
          onChange={(v) => set({ height: mm(v, l.height) })}
          suffix="mm"
          decimals={1}
          labelWidth="13em"
          testId="t-chq-height"
        />
        <NumberInput
          label="Date box width"
          value={l.dateSpacing}
          onChange={(v) => set({ dateSpacing: mm(v, l.dateSpacing) })}
          suffix="mm"
          decimals={1}
          labelWidth="13em"
          testId="t-chq-date-spacing"
        />
        <div className="t-mgrid">
          <div className="t-mgrid-head t-chq-grid">
            <span>Distance (mm) of</span>
            <span style={{ textAlign: 'right' }}>Left</span>
            <span style={{ textAlign: 'right' }}>Top</span>
            <span style={{ textAlign: 'right' }}>Width</span>
          </div>
          {SPOTS.map((s) => {
            const v = l[s.key] as ChequeSpot;
            return (
              <div key={s.key} className="t-mgrid-row t-chq-grid">
                <span>{s.label}</span>
                <NumberInput
                  bare
                  label={`${s.label} from left`}
                  value={v.x}
                  onChange={(x) => setSpot(s.key, { x: mm(x, v.x) })}
                  decimals={1}
                  testId={`t-chq-${s.key}-x`}
                />
                <NumberInput
                  bare
                  label={`${s.label} from top`}
                  value={v.y}
                  onChange={(y) => setSpot(s.key, { y: mm(y, v.y) })}
                  decimals={1}
                  testId={`t-chq-${s.key}-y`}
                />
                {s.width ? (
                  <NumberInput
                    bare
                    label={`${s.label} width`}
                    value={v.width ?? 0}
                    onChange={(w) => setSpot(s.key, { width: mm(w, v.width ?? 0) })}
                    decimals={1}
                    testId={`t-chq-${s.key}-w`}
                  />
                ) : (
                  <span />
                )}
              </div>
            );
          })}
        </div>
        <YesNoInput
          label='Print "A/c Payee" crossing'
          value={l.accountPayee}
          onChange={(v) => set({ accountPayee: v })}
          labelWidth="13em"
          testId="t-chq-crossing"
        />
        <YesNoInput
          label="Print company name"
          value={l.printCompany}
          onChange={(v) => set({ printCompany: v })}
          labelWidth="13em"
          testId="t-chq-company"
        />
      </TForm>
    </DialogFrame>
  );
}
