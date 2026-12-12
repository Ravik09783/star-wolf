/**
 * Glossary data (F1 → Glossary; the screen is ./Glossary.tsx): accounting and Tally words in
 * plain English, with everyday examples from a garment business. Pure data;
 * tests/unit/tally-learn.test.ts checks the terms are unique.
 */

export interface GlossaryTerm {
  term: string;
  /** What it means, in one or two short sentences. */
  means: string;
  /** An everyday example. */
  example?: string;
  /** Extra search words. */
  tags?: string;
}

export const GLOSSARY: GlossaryTerm[] = [
  /* ------------------------------------------------------------- the basics */
  {
    term: 'Company',
    means: 'One set of books for one business. It has its own ledgers, vouchers and financial year.',
    example: 'Your garment factory is one company; a separate shop could be another.',
  },
  {
    term: 'Gateway of Tally',
    means: 'The home screen. Its menu leads to everything; Esc on other screens brings you back to it.',
    tags: 'home menu start',
  },
  {
    term: 'Masters',
    means:
      'The lists you set up once and use again and again: ledgers, groups, stock items, units, voucher types.',
    example: 'Create the customer once; every invoice to them then just picks the name.',
  },
  {
    term: 'Ledger',
    means: 'One account for one person or thing you deal with. Every amount you record goes to a ledger.',
    example: 'Sharma Fashions (a customer), Ravi Textiles (a supplier), HDFC Bank, Sales, Rent.',
    tags: 'account party',
  },
  {
    term: 'Group',
    means: 'A heading that holds ledgers of one kind, so reports can add them up.',
    example: 'All customers go under Sundry Debtors; all expenses like rent go under Indirect Expenses.',
  },
  {
    term: 'Primary group',
    means:
      'A ready-made top-level group such as Current Assets, Capital Account or Sales Accounts. Every other group sits under one.',
  },
  {
    term: 'Sundry Debtors',
    means: 'The group for customers who owe you money because you sold to them on credit.',
    example: 'A boutique that will pay for 50 shirts next month.',
    tags: 'customer receivable party',
  },
  {
    term: 'Sundry Creditors',
    means: 'The group for suppliers you owe money to because you bought from them on credit.',
    example: 'The fabric mill whose bill you will pay in 30 days.',
    tags: 'supplier payable vendor party',
  },
  {
    term: 'Sales Accounts',
    means: 'The group for your sales ledgers: the income from what you sell.',
    tags: 'income revenue',
  },
  {
    term: 'Purchase Accounts',
    means: 'The group for your purchase ledgers: the cost of goods you buy to sell or to make things.',
    tags: 'cost buying',
  },
  {
    term: 'Cash-in-Hand and Bank Accounts',
    means: 'The groups for your money: cash in the drawer, and each bank account.',
    tags: 'cash bank money',
  },
  {
    term: 'Direct and Indirect Expenses',
    means:
      'Direct expenses are the costs of making your goods (job work, factory wages, freight in). Indirect expenses are running costs (office rent, electricity, phone).',
    tags: 'cost overhead',
  },
  {
    term: 'Capital Account',
    means: 'Money the owners put into the business (and take out as drawings).',
    tags: 'owner investment drawings',
  },
  {
    term: 'Opening balance',
    means: 'What an account held on the day your books start in this app.',
    example: 'The ₹40,000 in the bank and the ₹1,20,000 customers owed you on 1 April.',
  },
  {
    term: 'Financial year',
    means: 'The 12-month accounting year. In India it runs from 1 April to 31 March.',
    tags: 'fy year period',
  },
  {
    term: 'Books beginning from',
    means: 'The date from which you keep your books in this app. Older balances come in as opening balances.',
  },
  /* -------------------------------------------------------- entries / vouchers */
  {
    term: 'Voucher',
    means: 'One entry for one transaction: a sale, a purchase, money paid or received.',
    example: 'Invoice no. 12 to Sharma Fashions is one Sales voucher.',
    tags: 'entry transaction',
  },
  {
    term: 'Voucher type',
    means:
      'The kind of voucher: Sales (F8), Purchase (F9), Payment (F5), Receipt (F6), Contra (F4), Journal (F7), Debit Note (Alt+F5), Credit Note (Alt+F6).',
  },
  {
    term: 'Debit (Dr) and Credit (Cr)',
    means:
      'The two sides of every entry. One ledger is debited and another is credited with the same amount, so the books always balance.',
    example: 'A cash sale of ₹1,000: Cash is debited ₹1,000, Sales is credited ₹1,000.',
    tags: 'dr cr double entry',
  },
  {
    term: 'Rules of debit and credit',
    means:
      'People (customers, suppliers): debit the one who receives, credit the one who gives. Things (cash, stock): debit what comes in, credit what goes out. Income and expenses: debit expenses and losses, credit income and gains.',
    example: 'You pay rent in cash: debit Rent (an expense), credit Cash (it goes out).',
    tags: 'golden rules dr cr',
  },
  {
    term: 'Narration',
    means: 'A short note on a voucher saying what it was for.',
    example: '“Payment for buttons, bill 455, by UPI”.',
    tags: 'note remark',
  },
  {
    term: 'Sales voucher (invoice)',
    means: 'Records goods or services you sold (F8). It is the invoice you give the customer.',
    tags: 'bill f8',
  },
  {
    term: 'Purchase voucher',
    means: 'Records a bill from your supplier for things you bought (F9).',
    tags: 'bill f9',
  },
  {
    term: 'Payment voucher',
    means: 'Records money you paid out from cash or bank (F5).',
    example: 'Paying the fabric supplier, the rent or the electricity bill.',
    tags: 'f5 paid',
  },
  {
    term: 'Receipt voucher',
    means: 'Records money you received into cash or bank (F6).',
    example: 'A customer pays an invoice by UPI.',
    tags: 'f6 received',
  },
  {
    term: 'Contra',
    means:
      'Money moved between your own cash and bank, or between two of your banks (F4). No one outside is involved.',
    example: 'Depositing the day’s cash into the bank.',
    tags: 'f4 deposit withdrawal',
  },
  {
    term: 'Journal',
    means: 'An adjustment that does not involve cash or bank (F7).',
    example: 'Depreciation on the sewing machines, or writing off a bad debt.',
    tags: 'f7 adjustment',
  },
  {
    term: 'Credit Note',
    means: 'Reduces what a customer owes you, for goods they returned or a discount after the sale (Alt+F6).',
    example: 'A shop returns 5 shirts with a stitching fault.',
    tags: 'sales return',
  },
  {
    term: 'Debit Note',
    means:
      'Reduces what you owe a supplier, for goods you sent back or a price cut after the purchase (Alt+F5).',
    example: 'You return 20 metres of faded fabric to the mill.',
    tags: 'purchase return',
  },
  {
    term: 'Optional voucher',
    means: 'An entry kept aside that does not change your books until you make it regular, like a draft.',
    tags: 'draft',
  },
  {
    term: 'Post-dated voucher',
    means:
      'An entry with a future date, such as a post-dated cheque. It changes the books only from that date.',
    tags: 'pdc cheque future',
  },
  {
    term: 'Alteration',
    means: 'Changing a master or a voucher that was already saved. Open it, change it, Ctrl+A saves.',
    tags: 'alter edit change modify',
  },
  {
    term: 'Accept (Ctrl+A)',
    means: 'Save the form or voucher you are on. Tally calls saving “accepting”.',
    tags: 'save',
  },
  /* ------------------------------------------------------------------ bills */
  {
    term: 'Bill-wise details',
    means:
      'Keeping each invoice of a customer or supplier separately, so you know which bills are still unpaid and for how long.',
    tags: 'bill by bill outstanding',
  },
  {
    term: 'New Ref',
    means: 'Starts a new bill in the bill-wise box, usually the invoice itself.',
    tags: 'new reference bill',
  },
  {
    term: 'Agst Ref',
    means: '“Against reference”: money or a note for a bill that already exists. It reduces that bill.',
    example: 'A receipt of ₹9,450 against invoice 12.',
    tags: 'against reference bill',
  },
  {
    term: 'Advance',
    means: 'Money paid or received before the invoice is made. It is adjusted when the invoice comes.',
    tags: 'bill',
  },
  {
    term: 'On Account',
    means: 'Money paid or received that is not for any one bill.',
    tags: 'bill',
  },
  {
    term: 'Outstanding',
    means:
      'Bills not paid yet. Bills Receivable: what customers owe you. Bills Payable: what you owe suppliers.',
    tags: 'receivable payable due pending',
  },
  /* -------------------------------------------------------------- inventory */
  {
    term: 'Stock item',
    means: 'A thing you buy, make or sell. The app counts its quantity and value.',
    example: 'Cotton Shirt – Blue – M; Denim Fabric; Buttons.',
    tags: 'product goods item inventory',
  },
  {
    term: 'Unit of measure',
    means: 'How a stock item is counted.',
    example: 'Pcs for shirts, Mtr for fabric, Kg for thread, Box of 12 Pcs.',
    tags: 'uom pcs nos mtr kg',
  },
  {
    term: 'Stock group',
    means: 'A heading for stock items, so the Stock Summary is easy to read.',
    example: 'Shirts, Trousers, Fabric, Trims.',
  },
  {
    term: 'Godown',
    means: 'A place where stock is kept.',
    example: 'The factory store room, the cutting floor, the retail shop.',
    tags: 'location warehouse store',
  },
  {
    term: 'Opening and closing stock',
    means: 'The value of goods in hand at the start and at the end of a period.',
    tags: 'inventory value',
  },
  /* ---------------------------------------------------------------- reports */
  {
    term: 'Day Book',
    means: 'The list of all vouchers of a day or a period: the diary of your entries.',
    tags: 'daybook entries list',
  },
  {
    term: 'Trial Balance',
    means: 'Every ledger’s balance in one list. If the books are in order, total debits equal total credits.',
    tags: 'tb',
  },
  {
    term: 'Balance Sheet',
    means:
      'What the business owns (cash, stock, money owed to you) and what it owes (suppliers, loans, capital) on one date.',
    tags: 'assets liabilities',
  },
  {
    term: 'Profit & Loss A/c',
    means: 'Income minus expenses for a period. It shows whether you made a profit or a loss.',
    tags: 'p&l pl income statement',
  },
  {
    term: 'Drill down',
    means: 'Press Enter on a report line to see what makes it up, step by step down to the voucher.',
    tags: 'details enter',
  },
  {
    term: 'Cost centre',
    means: 'A part of the business whose income and costs you want to see on their own.',
    example: 'A branch, a production line, or one big export order.',
    tags: 'project branch department',
  },
  /* --------------------------------------------------------------------- tax */
  {
    term: 'GST',
    means:
      'Goods and Services Tax: the tax on the goods and services you sell. You collect it from customers and pay it to the government after taking credit for the GST on your purchases.',
    example: 'Garments: 5% up to ₹2,500 a piece, 18% above (since 22 Sep 2025). Fabric: 5%.',
    tags: 'tax',
  },
  {
    term: 'CGST and SGST',
    means: 'Central and State GST, charged together on a sale inside your own state, half the rate each.',
    example: 'At 5%: 2.5% CGST + 2.5% SGST.',
    tags: 'intra state tax',
  },
  {
    term: 'IGST',
    means: 'Integrated GST, charged on a sale to another state, at the full rate.',
    example: 'At 5%: 5% IGST on a sale from Gujarat to Maharashtra.',
    tags: 'inter state tax',
  },
  {
    term: 'GSTIN',
    means: 'The 15-character GST number of a registered business. The first two digits are the state code.',
    tags: 'gst number registration',
  },
  {
    term: 'HSN / SAC code',
    means:
      'A code for the kind of goods (HSN) or services (SAC). It goes on the invoice, and the GST rate follows from it (for garments the price per piece matters too: 5% up to ₹2,500, 18% above).',
    tags: 'hsn sac code tax rate',
  },
  {
    term: 'Place of supply',
    means: 'The state where the goods are delivered or the service is given. It decides CGST + SGST or IGST.',
    tags: 'pos state',
  },
  {
    term: 'Input tax credit (ITC)',
    means: 'The GST you paid on purchases, which you can take off the GST you collected on sales.',
    tags: 'itc credit',
  },
  {
    term: 'Reverse charge',
    means: 'For some purchases named by law, the buyer pays the GST to the government instead of the seller.',
    tags: 'rcm',
  },
  {
    term: 'GSTR-1',
    means: 'The GST return that lists your sales invoices for the month or quarter.',
    tags: 'gst return sales',
  },
  {
    term: 'GSTR-3B',
    means: 'The summary GST return: tax on sales, minus input tax credit, gives the tax to pay.',
    tags: 'gst return summary',
  },
  {
    term: 'TDS',
    means:
      'Tax Deducted at Source: when you pay certain bills (a contractor, rent, a professional), you keep back part as income tax and pay it to the government.',
    tags: 'tax deducted',
  },
  {
    term: 'TCS',
    means:
      'Tax Collected at Source: on certain sales the seller collects extra tax from the buyer and pays it to the government.',
    tags: 'tax collected',
  },
];

/** Terms matching the query: those whose name matches first, then the rest, in glossary order. */
export function findTerms(query: string, terms: GlossaryTerm[] = GLOSSARY): GlossaryTerm[] {
  const q = query.trim().toLowerCase();
  const hits = terms.filter((t) => matchesTerm(t, q));
  if (!q) return hits;
  const inName = (t: GlossaryTerm) => q.split(/\s+/).every((w) => t.term.toLowerCase().includes(w));
  return [...hits.filter(inName), ...hits.filter((t) => !inName(t))];
}

/** Does a term match the (trimmed) query? Every word must appear in it. */
export function matchesTerm(t: GlossaryTerm, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const text = `${t.term} ${t.means} ${t.example ?? ''} ${t.tags ?? ''}`.toLowerCase();
  return q.split(/\s+/).every((w) => text.includes(w));
}
