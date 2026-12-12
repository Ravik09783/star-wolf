'use client';

/**
 * PrintInvoice — a bill laid out the way it is printed (tax invoice): company, party, consignee, items
 * with HSN, the CGST / SGST / IGST split, totals and the amount in words. When it is on the page, the
 * browser's Print prints only this sheet (see PRINT_CSS).
 */
import { EmptyState } from '@/components/insights/ui';
import { day, inr, num } from '@/lib/insights/format';
import type { PrintVM } from '@/lib/insights/views/record';

/** Print only the invoice sheet: hide everything that neither holds it nor sits inside it. */
const PRINT_CSS = `@media print {
  @page { size: A4; margin: 12mm; }
  body:has(.ins-invoice) *:not(:has(.ins-invoice)):not(.ins-invoice):not(.ins-invoice *) { display: none !important; }
  body:has(.ins-invoice) *:has(.ins-invoice) {
    display: block !important; position: static !important; margin: 0 !important; padding: 0 !important;
    border: 0 !important; box-shadow: none !important; background: transparent !important; max-width: none !important;
  }
  .ins-invoice { border: 0 !important; border-radius: 0 !important; padding: 0 !important; margin: 0 !important; max-width: none !important; font-size: 10pt; }
  .ins-invoice table { page-break-inside: auto; }
  .ins-invoice tr { page-break-inside: avoid; }
}`;

const money = (n: number) => inr(n, { paise: true });

function Block({ heading, who }: { heading: string; who: PrintVM['party'] }) {
  return (
    <div className="min-w-0 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-600">{heading}</p>
      <p className="mt-1 break-words font-semibold">{who.name || '—'}</p>
      {who.address ? <p className="whitespace-pre-line break-words text-neutral-700">{who.address}</p> : null}
      {who.state ? <p className="text-neutral-700">State: {who.state}</p> : null}
      {who.gstin ? <p className="text-neutral-700">GSTIN: {who.gstin}</p> : null}
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-3 sm:block">
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-neutral-600">{label}</dt>
      <dd className="break-all text-right font-medium sm:text-left">{value}</dd>
    </div>
  );
}

/** Props: print (PrintVM | null | undefined), kindWord (for the empty state). */
export function PrintInvoice({ print, kindWord }: { print: PrintVM | null | undefined; kindWord: string }) {
  if (!print) {
    return (
      <EmptyState
        title="No printed layout for this record"
        description={`Only bills and other entries have a printed layout. This ${kindWord.toLowerCase() || 'record'} has none: use the Summary tab instead.`}
      />
    );
  }
  const p = print;
  const stamp = p.deleted ? 'Deleted' : p.cancelled ? 'Cancelled' : null;
  const hasDisc = p.items.some((r) => r.discountPct > 0);
  const hasGst = p.items.some((r) => r.gstRate !== null);
  return (
    <>
      <style>{PRINT_CSS}</style>
      <p className="mb-3 text-sm text-muted-foreground print:hidden">
        Laid out from the saved entry. The look may differ a little from Tally&apos;s own print, but every
        number is the same. Use <strong>Print</strong> at the top to print or save it as a PDF.
      </p>
      <div className="ins-invoice relative mx-auto max-w-4xl overflow-hidden rounded-lg border border-neutral-300 bg-white p-3 text-[13px] leading-5 text-neutral-900 sm:p-6">
        {stamp ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <span className="-rotate-[24deg] select-none rounded-lg border-4 border-red-600/30 px-6 py-1 text-5xl font-black uppercase tracking-widest text-red-600/25 sm:text-8xl">
              {stamp}
            </span>
          </div>
        ) : null}
        {stamp ? (
          <p
            role="note"
            className="mb-3 rounded border border-red-300 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-800"
          >
            {p.deleted
              ? 'This bill was deleted in Tally. It is shown as it was last saved.'
              : 'This bill is cancelled in Tally: it counts for nothing in the books.'}
          </p>
        ) : null}

        <h3 className="text-center font-sans text-base font-bold uppercase tracking-[0.2em]">{p.title}</h3>

        <div className="mt-3 grid border border-neutral-400 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="min-w-0 border-b border-neutral-400 p-3 sm:border-b-0 sm:border-r">
            <p className="break-words font-sans text-lg font-bold leading-6">{p.company.name}</p>
            {p.company.address ? (
              <p className="whitespace-pre-line break-words text-neutral-700">{p.company.address}</p>
            ) : null}
            {p.company.state ? <p className="text-neutral-700">State: {p.company.state}</p> : null}
            {p.company.gstin ? <p className="text-neutral-700">GSTIN: {p.company.gstin}</p> : null}
            {p.company.pan ? <p className="text-neutral-700">PAN: {p.company.pan}</p> : null}
            {p.company.phone || p.company.email ? (
              <p className="break-words text-neutral-700">
                {[p.company.phone, p.company.email].filter(Boolean).join(' · ')}
              </p>
            ) : null}
          </div>
          <dl className="grid min-w-0 content-start gap-2 p-3 sm:grid-cols-2">
            <Meta label="Bill no." value={p.number} />
            <Meta label="Date" value={day(p.date)} />
            <Meta label="Reference" value={p.reference} />
            <Meta label="Place of supply" value={p.placeOfSupply} />
            <Meta label="e-Way bill" value={p.eWayBill} />
          </dl>
        </div>

        <div className="grid border-x border-b border-neutral-400 sm:grid-cols-2 sm:divide-x sm:divide-neutral-400">
          <Block heading="Bill to" who={p.party} />
          {p.consignee ? (
            <div className="border-t border-neutral-400 sm:border-t-0">
              <Block heading="Ship to" who={p.consignee} />
            </div>
          ) : null}
        </div>

        {/* Items — a table from small tablets up and on paper; stacked lines on phones. */}
        <table className="mt-3 hidden w-full border-collapse sm:table print:table">
          <caption className="sr-only">
            Items on {p.title.toLowerCase()} {p.number}
          </caption>
          <thead>
            <tr className="border-y border-neutral-400 bg-neutral-100 text-left text-[11px] uppercase tracking-wide text-neutral-700">
              <th scope="col" className="px-2 py-1.5 font-semibold">
                #
              </th>
              <th scope="col" className="px-2 py-1.5 font-semibold">
                Item
              </th>
              <th scope="col" className="px-2 py-1.5 font-semibold">
                HSN/SAC
              </th>
              <th scope="col" className="px-2 py-1.5 text-right font-semibold">
                Qty
              </th>
              <th scope="col" className="px-2 py-1.5 text-right font-semibold">
                Rate
              </th>
              {hasDisc ? (
                <th scope="col" className="px-2 py-1.5 text-right font-semibold">
                  Disc.
                </th>
              ) : null}
              {hasGst ? (
                <th scope="col" className="px-2 py-1.5 text-right font-semibold">
                  GST
                </th>
              ) : null}
              <th scope="col" className="px-2 py-1.5 text-right font-semibold">
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {p.items.map((r) => (
              <tr key={r.key} className="border-b border-neutral-200 align-top">
                <td className="px-2 py-1.5 tabular-nums">{r.sno}</td>
                <td className="px-2 py-1.5">
                  <span className="font-medium">{r.item}</span>
                  {r.godown ? <span className="block text-xs text-neutral-600">{r.godown}</span> : null}
                </td>
                <td className="px-2 py-1.5 tabular-nums">{r.hsn || '—'}</td>
                <td className="whitespace-nowrap px-2 py-1.5 text-right tabular-nums">
                  {num(r.qty, 2)} {r.unit}
                </td>
                <td className="whitespace-nowrap px-2 py-1.5 text-right tabular-nums">{money(r.rate)}</td>
                {hasDisc ? (
                  <td className="px-2 py-1.5 text-right tabular-nums">
                    {r.discountPct ? `${num(r.discountPct, 2)}%` : '—'}
                  </td>
                ) : null}
                {hasGst ? (
                  <td className="px-2 py-1.5 text-right tabular-nums">
                    {r.gstRate !== null ? `${num(r.gstRate, 2)}%` : '—'}
                  </td>
                ) : null}
                <td className="whitespace-nowrap px-2 py-1.5 text-right font-medium tabular-nums">
                  {money(r.amount)}
                </td>
              </tr>
            ))}
            {p.charges.map((c) => (
              <tr key={`c-${c.name}`} className="border-b border-neutral-200">
                <td />
                <td
                  colSpan={4 + (hasDisc ? 1 : 0) + (hasGst ? 1 : 0)}
                  className="px-2 py-1.5 italic text-neutral-700"
                >
                  {c.name}
                </td>
                <td className="whitespace-nowrap px-2 py-1.5 text-right tabular-nums">{money(c.amount)}</td>
              </tr>
            ))}
            {!p.items.length && !p.charges.length ? (
              <tr>
                <td colSpan={8} className="px-2 py-3 text-center text-neutral-600">
                  No item lines on this entry (it was entered as accounts only).
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
        <ol className="mt-3 divide-y divide-neutral-200 border-y border-neutral-400 sm:hidden print:hidden">
          {p.items.map((r) => (
            <li key={r.key} className="py-2">
              <div className="flex justify-between gap-3">
                <span className="min-w-0 font-medium">
                  {r.sno}. {r.item}
                </span>
                <span className="shrink-0 font-semibold tabular-nums">{money(r.amount)}</span>
              </div>
              <p className="text-xs text-neutral-600">
                {num(r.qty, 2)} {r.unit} × {money(r.rate)}
                {r.discountPct ? ` · ${num(r.discountPct, 2)}% off` : ''}
                {r.gstRate !== null ? ` · GST ${num(r.gstRate, 2)}%` : ''}
                {r.hsn ? ` · HSN ${r.hsn}` : ''}
              </p>
            </li>
          ))}
          {p.charges.map((c) => (
            <li key={`c-${c.name}`} className="flex justify-between gap-3 py-2 italic text-neutral-700">
              <span className="min-w-0">{c.name}</span>
              <span className="shrink-0 tabular-nums">{money(c.amount)}</span>
            </li>
          ))}
          {!p.items.length && !p.charges.length ? (
            <li className="py-3 text-neutral-600">
              No item lines on this entry (it was entered as accounts only).
            </li>
          ) : null}
        </ol>

        <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0 space-y-2">
            <p>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-600">
                Amount in words
              </span>
              <span className="block font-medium">{p.amountInWords}</span>
            </p>
            {p.narration ? (
              <p>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-600">
                  Narration
                </span>
                <span className="block whitespace-pre-line break-words">{p.narration}</span>
              </p>
            ) : null}
            {p.irn ? (
              <p>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-600">
                  IRN (e-invoice)
                </span>
                <span className="block break-all font-mono text-xs">{p.irn}</span>
              </p>
            ) : null}
          </div>
          <dl className="divide-y divide-neutral-200 border border-neutral-400">
            <div className="flex justify-between gap-3 px-3 py-1.5">
              <dt>Taxable value</dt>
              <dd className="tabular-nums">{money(p.taxable)}</dd>
            </div>
            {p.taxes.map((t) => (
              <div key={t.name} className="flex justify-between gap-3 px-3 py-1.5">
                <dt className="min-w-0">
                  {t.name}
                  {t.rate !== null ? ` @ ${num(t.rate, 2)}%` : ''}
                </dt>
                <dd className="tabular-nums">{money(t.amount)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-3 bg-neutral-100 px-3 py-2 text-base font-bold">
              <dt>Total</dt>
              <dd className="tabular-nums">{money(p.total)}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-8 flex justify-end">
          <p className="text-right">
            <span className="block font-semibold">For {p.company.name}</span>
            <span className="mt-10 block border-t border-neutral-400 pt-1 text-xs text-neutral-600">
              Authorised signatory
            </span>
          </p>
        </div>
      </div>
    </>
  );
}
