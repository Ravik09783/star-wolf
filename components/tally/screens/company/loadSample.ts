'use client';

/**
 * "Load Sample Company": adds the sample garment manufacturer (masters and ~300
 * vouchers up to today, see lib/tally/sample.ts) as a new company and opens it.
 * "Load 2-Year Sample": the same manufacturer with books from two financial years
 * back up to today (~500 vouchers a year), for checking reports across years.
 * Used by Select Company (Alt+S / Alt+T) and the Gateway's no-company menu.
 */
import { financialYearStart } from '@/lib/tally/defaults';
import { addDays, formatDate, todayISO } from '@/lib/tally/format';
import {
  createMultiYearSample,
  createSampleCompany,
  MULTI_YEAR_SAMPLE_NAME,
  SAMPLE_COMPANY_NAME,
} from '@/lib/tally/sample';
import type { Company } from '@/lib/tally/types';
import type { Nav, TallyApp } from '../../core/app';

export type SampleSpan = 'year' | 'two-years';

/** First free name: "Sample Garments Pvt. Ltd.", "Sample Garments Pvt. Ltd. (2)", … */
export function sampleCompanyName(app: TallyApp, base: string = SAMPLE_COMPANY_NAME): string {
  const taken = new Set(app.store.companies().map((c) => c.data.name.toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  for (let i = 2; ; i++) {
    const name = `${base} (${i})`;
    if (!taken.has(name.toLowerCase())) return name;
  }
}

export function loadSampleCompany(app: TallyApp, nav: Nav, span: SampleSpan = 'year'): string {
  const twoYears = span === 'two-years';
  const name = sampleCompanyName(app, twoYears ? MULTI_YEAR_SAMPLE_NAME : SAMPLE_COMPANY_NAME);
  const today = todayISO();
  // One year: entries up to today (a whole year when the year has only just begun).
  const until = today >= addDays(financialYearStart(today), 30) ? today : undefined;
  const records = twoYears ? createMultiYearSample({ name }) : createSampleCompany({ name, until });
  app.store.putMany(records);
  const id = records[0]!.id;
  app.selectCompany(id);
  nav.home();
  const count = records.filter((r) => r.kind === 'voucher').length.toLocaleString('en-IN');
  const from = (records[0]!.data as Company).booksFrom;
  const what = twoYears
    ? `${count} vouchers, ${formatDate(from)} to ${formatDate(today)}`
    : `${count} vouchers`;
  app.notify(
    app.mode === 'cloud'
      ? `Sample company "${name}" loaded (${what}). Press Save to share it with your other devices.`
      : `Sample company "${name}" loaded with ${what}.`,
    'success',
  );
  return id;
}
