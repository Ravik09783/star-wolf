/**
 * "Help — what these words mean": accounting words in one plain line each, what each kind of Tally entry
 * is, and every red-flag rule with why it matters, its legal basis and its thresholds.
 */
import type { VoucherBase } from '@/lib/tally/types';
import { CATEGORY_LABELS, FLAG_RULES, SEVERITY_LABELS, thresholdOf } from '../flags';
import { buildFrame, type FrameVM } from '../frame';
import { inr } from '../format';
import { BASE_HELP, BASE_WORDS } from '../ledgers';
import type { Dataset, InsightsQuery } from '../types';

export interface GlossaryTermVM {
  term: string;
  /** Also called (Tally / accountant words). */
  aka: string;
  meaning: string;
}

export interface HelpRuleVM {
  id: string;
  title: string;
  severity: string;
  category: string;
  why: string;
  law: string | null;
  needsHistory: boolean;
  thresholds: { label: string; value: string; help: string }[];
}

export interface HelpVM {
  frame: FrameVM;
  glossary: GlossaryTermVM[];
  entries: { word: string; tally: string; meaning: string }[];
  rules: HelpRuleVM[];
  notes: string[];
}

export const GLOSSARY: GlossaryTermVM[] = [
  {
    term: 'Bill / invoice',
    aka: 'Sales voucher, purchase voucher',
    meaning: 'A paper that says who bought what, at what price, and how much tax.',
  },
  {
    term: 'Customer owes you',
    aka: 'Receivable, Sundry Debtor, debit balance',
    meaning: 'Money a customer still has to pay you for goods already sold.',
  },
  {
    term: 'You owe a supplier',
    aka: 'Payable, Sundry Creditor, credit balance',
    meaning: 'Money you still have to pay for goods or services you already received.',
  },
  { term: 'Overdue', aka: 'Past due', meaning: 'A bill whose last date for payment has passed.' },
  {
    term: 'Credit days',
    aka: 'Credit period',
    meaning: 'How many days after the bill date the party may pay.',
  },
  { term: 'Credit limit', aka: '', meaning: 'The most a customer may owe you at one time.' },
  {
    term: 'Ageing',
    aka: 'Outstanding ageing',
    meaning: 'How old the unpaid bills are: 0–30, 31–60, 61–90 or more than 90 days.',
  },
  {
    term: 'Ledger',
    aka: 'Account',
    meaning: 'One account in the books: a party, a bank, an expense head (like Rent) or an income head.',
  },
  {
    term: 'Voucher',
    aka: 'Entry',
    meaning: 'One entry in Tally: a bill, a payment, a receipt, a transfer or an adjustment.',
  },
  {
    term: 'Debit (Dr) / Credit (Cr)',
    aka: '',
    meaning:
      'The two sides of every entry. For a customer, Dr means they owe you; for a supplier, Cr means you owe them.',
  },
  {
    term: 'Narration',
    aka: 'Note',
    meaning: 'The free text the accountant writes on an entry to explain it.',
  },
  { term: 'Taxable value', aka: 'Value before GST', meaning: 'The price of goods or services without tax.' },
  {
    term: 'GST',
    aka: 'CGST + SGST, IGST',
    meaning:
      'Goods and Services Tax. Inside your state it is split into CGST and SGST; to another state it is IGST.',
  },
  {
    term: 'Output GST',
    aka: 'GST collected',
    meaning: 'GST you charged customers on your sales; you must pay it to the government.',
  },
  {
    term: 'Input GST',
    aka: 'ITC, input tax credit',
    meaning: 'GST you paid suppliers on purchases; it reduces the GST you have to pay.',
  },
  {
    term: 'GSTR-1 / GSTR-3B',
    aka: 'GST returns',
    meaning: 'Monthly GST forms: GSTR-1 lists your sales bills, GSTR-3B is where you pay the tax.',
  },
  {
    term: 'TDS',
    aka: 'Tax deducted at source',
    meaning:
      'Income tax you cut from certain payments (rent, contractors, professionals) and deposit with the government.',
  },
  {
    term: 'Credit note',
    aka: 'Sales return',
    meaning: 'Reduces what a customer owes you — usually goods returned or a price correction.',
  },
  {
    term: 'Debit note',
    aka: 'Purchase return',
    meaning: 'Reduces what you owe a supplier — usually goods you sent back.',
  },
  {
    term: 'Contra',
    aka: 'Cash deposit / withdrawal',
    meaning: 'Money moved between your own cash and bank accounts. It is not income or expense.',
  },
  {
    term: 'Journal',
    aka: 'Adjustment',
    meaning:
      'An entry that moves an amount between accounts without cash or bank — for example writing off a bad debt.',
  },
  {
    term: 'Cancelled entry',
    aka: '',
    meaning: 'An entry kept in the books with its number but counted as zero.',
  },
  {
    term: 'Deleted entry',
    aka: '',
    meaning: 'An entry removed from the books. These pages still keep its last content in the history.',
  },
  { term: 'Opening balance', aka: '', meaning: 'The balance an account started with when the books began.' },
  {
    term: 'Drawings',
    aka: 'Owner withdrawals',
    meaning: 'Money the owner or partners took out of the business for personal use.',
  },
  {
    term: 'Suspense account',
    aka: '',
    meaning:
      'A temporary place for amounts the accountant could not yet classify. It should be cleared quickly.',
  },
  {
    term: 'Bank reconciliation',
    aka: 'BRS',
    meaning: 'Matching your bank entries with the bank statement; "unreconciled" means not yet matched.',
  },
  {
    term: 'Stock value',
    aka: 'Closing stock',
    meaning: 'How much the goods lying in your godowns cost you.',
  },
  {
    term: 'Average cost',
    aka: 'Weighted average rate',
    meaning: 'What one unit of an item has cost you on average across your purchases.',
  },
  {
    term: 'Gross profit',
    aka: '',
    meaning: 'Sales minus what the goods sold cost you (before running expenses like rent and salaries).',
  },
  {
    term: 'Net profit',
    aka: 'Profit',
    meaning: 'What is left after every expense. A negative figure is a loss.',
  },
  { term: 'Financial year (FY)', aka: '', meaning: 'The accounting year: 1 April to 31 March.' },
  {
    term: 'Post-dated',
    aka: '',
    meaning: 'An entry dated in the future (for example a cheque for next month). It counts from its date.',
  },
  {
    term: 'Local mode',
    aka: 'Not signed in',
    meaning:
      'Tally used without signing in keeps entries on that computer only; they never reach these pages.',
  },
];

export function buildHelpVM(ds: Dataset, q: InsightsQuery): HelpVM {
  const entries = (Object.keys(BASE_HELP) as VoucherBase[]).map((base) => ({
    word: BASE_WORDS[base],
    tally: base,
    meaning: BASE_HELP[base]!,
  }));
  const rules: HelpRuleVM[] = FLAG_RULES.map((r) => ({
    id: r.id,
    title: r.title,
    severity: SEVERITY_LABELS[r.severity],
    category: CATEGORY_LABELS[r.category],
    why: r.why,
    law: r.law ?? null,
    needsHistory: Boolean(r.needsHistory),
    thresholds: r.thresholds.map((t) => {
      const v = thresholdOf(ds, r, t.key);
      const value =
        t.unit === 'rupees'
          ? inr(v)
          : t.unit === 'percent'
            ? `${v}%`
            : t.unit === 'factor'
              ? `${v}×`
              : `${v} ${t.unit === 'count' ? '' : t.unit}`.trim();
      return { label: t.label, value, help: t.help };
    }),
  }));
  return {
    frame: buildFrame(ds, q, 'help'),
    glossary: GLOSSARY,
    entries,
    rules,
    notes: [
      'Numbers on these pages come from the same cloud copy of the books that Tally saves, worked out by the same engine, so they match Tally’s own reports.',
      'Entries appear here a few seconds after your accountant saves them in Tally while signed in (cloud mode). Entries made in local mode stay on that computer.',
      'Every save is recorded by the server with who saved it and when. Nobody — not even an admin — can change or delete that history.',
      'Times are India time. "Entered on" is when the cloud received the save, not the date typed on the entry.',
    ],
  };
}
