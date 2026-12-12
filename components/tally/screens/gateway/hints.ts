/**
 * One plain line per Gateway menu item, shown at the foot of the Gateway's left panel while the
 * item is highlighted ("Vouchers — record sales, purchases, payments and receipts"). Keyed by the
 * item's label; items without a line (Group Company menus) show nothing.
 */
export const GATEWAY_HINTS: Record<string, string> = {
  // No company open.
  'Create Company': 'Start the books of your business: its name, state and financial year.',
  'Select Company': 'Open a company you made before.',
  'Restore Backup': 'Bring back your books from a backup file.',
  'Load Sample Company': 'A ready garment business with a year of entries, to practise safely.',
  'Load 2-Year Sample': 'The sample business with two years of entries, to compare years.',
  // A company is open.
  Create: 'Add masters: customers, suppliers, banks (ledgers), stock items, units and groups.',
  Alter: 'Change or delete a master you made earlier.',
  'Chart of Accounts': 'See every group, ledger and stock item in one place.',
  Vouchers: 'Record sales, purchases, payments and receipts (F8, F9, F5, F6).',
  'Day Book': 'Every entry of a day or a period; open one to change or delete it.',
  Banking: 'Match your books with the bank statement, print cheques and deposit slips.',
  'Balance Sheet': 'What the business owns and what it owes, on a date.',
  'Profit & Loss A/c': 'Income minus expenses: did you make a profit?',
  'Stock Summary': 'How much of each item is in stock, and what it is worth.',
  'Ratio Analysis': 'Key health numbers: working capital, money due from customers, margins.',
  'Display More Reports': 'Trial Balance, cash and bank books, GST returns, outstandings and more.',
  Dashboard: 'Sales, purchases, cash and dues at a glance.',
  Quit: 'Leave the accounts app. Your books stay saved.',
};

export function gatewayHint(label: string | undefined): string {
  return (label && GATEWAY_HINTS[label]) || '';
}
