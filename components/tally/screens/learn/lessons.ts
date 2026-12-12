/**
 * Learn Tally: the guided lessons (F1 → Learn Tally). Pure data, no React, so
 * tests/unit/tally-learn.test.ts can check every screen id, Go To label and key against the app.
 *
 * Each lesson explains one idea in plain words (with an example from a garment business), lists
 * the exact steps and keys, and gives a small task. The task's checks are ticked by themselves
 * (./progress.ts watches the books and the screens opened while the lesson is on).
 */
import type { VoucherBase } from '@/lib/tally/types';

export type LessonCheck = { id: string; label: string } & (
  | /** A screen other than the Gateway was opened. */ { type: 'left-home' }
  | /** After opening another screen, the user came back to the Gateway. */ { type: 'back-home' }
  | /** One of these screens was on top while the lesson was on. */ { type: 'visit'; screens: string[] }
  | /** A company is open. */ { type: 'company' }
  | /** A new ledger under this group (or one of its sub-groups). */ { type: 'new-ledger'; under: string }
  | /** A new master of this kind. */ { type: 'new-record'; kind: 'stockItem' | 'unit' }
  | /** A new voucher of this base type. */ { type: 'new-voucher'; base: VoucherBase }
  | /** A voucher that was already there was changed, cancelled or deleted. */ { type: 'changed-voucher' }
);

export interface Lesson {
  id: string;
  title: string;
  /** One line for the lesson list. */
  summary: string;
  /** What it is, in 2–4 short sentences. */
  explain: string[];
  /** An everyday example from a garment business. */
  example: string;
  /** Exact steps, with the keys. */
  steps: string[];
  /** Keys the steps use (combo names as the keyboard core names them). */
  keys: string[];
  /** Screens the lesson is about (ids from the screen registry). */
  screens: string[];
  /** Go To (Alt+G) entries the steps name. */
  goto?: string[];
  /** "Open it for me": the screen to start the task on. */
  open?: { label: string; screen: string; params?: Record<string, unknown> };
  /** The task: every check must be ticked to finish the lesson. */
  checks: LessonCheck[];
}

export const LESSONS: Lesson[] = [
  {
    id: 'move',
    title: 'Moving around',
    summary: 'The Gateway, Enter and Esc, the mouse, and Go To.',
    explain: [
      'The Gateway of Tally is the home screen. The menu on the right leads to every part of the app.',
      'Each menu line has one highlighted letter: press it to open that line. Enter opens the yellow line, Esc goes back one screen. The mouse works too.',
      'Alt+G (Go To) finds any screen by its name.',
    ],
    example: 'Think of a shop: the Gateway is the front door and each menu line is a counter inside.',
    steps: [
      'Move the yellow highlight on the Gateway menu with the Up and Down arrow keys.',
      'Press Enter (or click a line) to open it, for example Balance Sheet.',
      'Press Esc to come back to the Gateway.',
      'Press Alt+G, type a screen name such as “day book”, then Enter to jump there.',
      'F1 opens Help at any time. Ctrl+F1 explains the screen you are on.',
    ],
    keys: ['Up', 'Down', 'Enter', 'Esc', 'Alt+G', 'F1', 'Ctrl+F1'],
    screens: ['gateway'],
    checks: [
      { id: 'open', label: 'Open any screen from the Gateway', type: 'left-home' },
      { id: 'back', label: 'Come back to the Gateway with Esc', type: 'back-home' },
    ],
  },
  {
    id: 'company',
    title: 'Your company',
    summary: 'Create your company, or load the sample company to practise.',
    explain: [
      'A company is one set of books: the business whose accounts you keep. You can keep more than one, for example the factory and the shop.',
      'You give its name, its state and the financial year. In India the year runs from 1 April to 31 March.',
      'Not ready yet? Load the Sample Company: a garment business with a year of entries. Practise on it without fear.',
    ],
    example: 'Your garment factory is one company; a retail shop with its own books could be a second one.',
    steps: [
      'To practise: on the Gateway with no company open, press L (Load Sample Company).',
      'For your own books: Alt+K (Company) → C: Create. Type the name, choose the State, check the financial year.',
      'Ctrl+A saves. The next screen (F11 Company Features) asks what you want to keep, such as stock and GST. Ctrl+A again.',
      'F3 switches between open companies. Alt+F3 opens another one. Ctrl+F3 closes one.',
    ],
    keys: ['Alt+K', 'Ctrl+A', 'F11', 'F3', 'Alt+F3', 'Ctrl+F3'],
    screens: ['company.create', 'company.select', 'features'],
    open: { label: 'Create Company', screen: 'company.create' },
    checks: [{ id: 'open', label: 'Open a company (the sample or your own)', type: 'company' }],
  },
  {
    id: 'ledger',
    title: 'Groups and ledgers',
    summary: 'What a ledger is, the main groups, and making a customer.',
    explain: [
      'A ledger is one account: a customer, a supplier, your bank, Sales, Rent. Every rupee you record goes to a ledger.',
      'Each ledger sits under a group that tells the reports what it is. Sundry Debtors: customers who owe you. Sundry Creditors: suppliers you owe. Sales Accounts and Purchase Accounts: what you sell and buy. Cash-in-Hand and Bank Accounts: your money.',
    ],
    example:
      'The boutique “Sharma Fashions” buys shirts from you on credit, so it is a ledger under Sundry Debtors.',
    steps: [
      'Gateway → C: Create → L: Ledger.',
      'Name: type the customer’s name, for example Sharma Fashions. Press Enter.',
      'Under: choose Sundry Debtors from the list on the right (type “sun” to find it). Press Enter.',
      'Maintain balances bill-by-bill: Yes keeps track of each unpaid invoice.',
      'Add the address, State and GSTIN if you have them. Ctrl+A saves.',
    ],
    keys: ['Enter', 'Ctrl+A'],
    screens: ['masters.create', 'ledger.create'],
    goto: ['Create Ledger'],
    open: { label: 'Create Ledger', screen: 'ledger.create' },
    checks: [
      {
        id: 'customer',
        label: 'Create a customer ledger under Sundry Debtors',
        type: 'new-ledger',
        under: 'Sundry Debtors',
      },
    ],
  },
  {
    id: 'stock',
    title: 'Stock items and units',
    summary: 'The goods you buy, make and sell, and how you count them.',
    explain: [
      'A stock item is a thing you buy, make or sell. The app counts how many you have and what they are worth.',
      'A unit is how you count it: Pcs for shirts, Mtr for fabric, Kg for thread. Make the unit first, then the items that use it.',
    ],
    example: '“Cotton Shirt – Blue – M” counted in Pcs; “Denim Fabric” counted in Mtr.',
    steps: [
      'Gateway → C: Create → U: Unit. Symbol: Pcs. Formal name: Pieces. Ctrl+A saves.',
      'Gateway → C: Create → I: Stock Item. Name: Cotton Shirt.',
      'Under: Primary (or a stock group such as Shirts). Units: choose Pcs.',
      'Fill the GST details and the opening quantity if you already have stock. Ctrl+A saves.',
      'No Stock Item in the list? Press F11 and set “Maintain Inventory” to Yes.',
    ],
    keys: ['Ctrl+A', 'F11'],
    screens: ['unit.create', 'stockItem.create'],
    goto: ['Create Unit', 'Create Stock Item'],
    open: { label: 'Create Stock Item', screen: 'stockItem.create' },
    checks: [{ id: 'item', label: 'Create a stock item', type: 'new-record', kind: 'stockItem' }],
  },
  {
    id: 'sales',
    title: 'Sales invoice',
    summary: 'Record a sale with F8 and save it with Ctrl+A.',
    explain: [
      'A voucher is one entry in your books. A Sales voucher is your invoice: what you sold, to whom, at what price, with GST.',
      'Saving it does several jobs at once: the customer owes you more, sales go up, stock goes down and the GST is worked out.',
    ],
    example: '20 shirts at ₹450 each sold to Sharma Fashions on credit.',
    steps: [
      'Gateway → V: Vouchers, then F8: Sales. The voucher type shows at the top.',
      'Party A/c name: choose the customer (or Cash for a cash sale). Sales ledger: your sales ledger.',
      'Name of Item: choose the item, type the Quantity and Rate. An empty item line ends the items.',
      'The GST lines (CGST + SGST, or IGST) are added for you.',
      'Ctrl+A saves (Accept). Ctrl+H switches item invoice / accounting invoice.',
    ],
    keys: ['F8', 'Ctrl+A', 'Ctrl+H'],
    screens: ['voucher.entry'],
    goto: ['Sales Voucher'],
    open: { label: 'Open Sales', screen: 'voucher.entry', params: { base: 'Sales' } },
    checks: [{ id: 'sale', label: 'Save a sales invoice', type: 'new-voucher', base: 'Sales' }],
  },
  {
    id: 'receipt',
    title: 'Receiving money',
    summary: 'Record money from a customer with F6 and match it to the invoice.',
    explain: [
      'When a customer pays you, record a Receipt (F6). The money goes into Cash or Bank and the customer owes you less.',
      'The bill-wise box says which invoice the money is for. Agst Ref: for an invoice you already made. New Ref: a new bill. Advance: money before the invoice. On Account: not for any one bill.',
    ],
    example: 'Sharma Fashions pays ₹9,450 by bank for invoice 12: Agst Ref, invoice 12.',
    steps: [
      'Gateway → V: Vouchers, then F6: Receipt.',
      'Account: choose Cash or your bank ledger (where the money comes in).',
      'Particulars: choose the customer and type the amount received.',
      'In the bill-wise box choose Agst Ref and pick the invoice from the list of unpaid bills.',
      'Narration: a short note, for example “UPI received”. Ctrl+A saves.',
    ],
    keys: ['F6', 'Ctrl+A'],
    screens: ['voucher.entry'],
    goto: ['Receipt Voucher'],
    open: { label: 'Open Receipt', screen: 'voucher.entry', params: { base: 'Receipt' } },
    checks: [{ id: 'receipt', label: 'Save a receipt', type: 'new-voucher', base: 'Receipt' }],
  },
  {
    id: 'purchase',
    title: 'Buying and paying',
    summary: 'A supplier’s bill with F9, and paying money out with F5.',
    explain: [
      'A Purchase (F9) records a bill from your supplier. The supplier’s ledger is under Sundry Creditors, so now you owe them.',
      'A Payment (F5) records money you pay out: to a supplier, or for rent, wages or electricity.',
    ],
    example: 'Buy 200 metres of denim from Ravi Textiles on credit, then pay them by cheque next week.',
    steps: [
      'Gateway → V: Vouchers, then F9: Purchase.',
      'Supplier invoice no. and date: copy them from the supplier’s bill. Party A/c name: choose the supplier.',
      'Choose the purchase ledger, then the items with quantity and rate. Ctrl+A saves.',
      'Now F5: Payment. Account: Cash or Bank. Particulars: the supplier (Agst Ref their bill) or an expense like Rent.',
      'Ctrl+A saves the payment.',
    ],
    keys: ['F9', 'F5', 'Ctrl+A'],
    screens: ['voucher.entry'],
    goto: ['Purchase Voucher', 'Payment Voucher'],
    open: { label: 'Open Purchase', screen: 'voucher.entry', params: { base: 'Purchase' } },
    checks: [
      { id: 'purchase', label: 'Save a purchase', type: 'new-voucher', base: 'Purchase' },
      { id: 'payment', label: 'Save a payment', type: 'new-voucher', base: 'Payment' },
    ],
  },
  {
    id: 'daybook',
    title: 'Day Book: check and correct',
    summary: 'See your entries, then change or delete one.',
    explain: [
      'The Day Book lists every voucher of a day or a period: the diary of your entries. Use it to check your work and fix mistakes.',
      'Open a voucher to change it, then save it again. Alt+D deletes it. Alt+X cancels it (the number stays, the amounts go).',
    ],
    example:
      'You typed 20 shirts but sent 25: open that invoice from the Day Book, change the quantity, Ctrl+A.',
    steps: [
      'Gateway → K: Day Book. F2 changes the date; Alt+F2 shows a whole period.',
      'Move to a voucher with Up and Down, then press Enter to open it.',
      'Change what is wrong and press Ctrl+A to save. Or press Alt+D to delete it and answer Yes.',
      'Esc goes back to the Day Book.',
    ],
    keys: ['F2', 'Alt+F2', 'Up', 'Down', 'Enter', 'Ctrl+A', 'Alt+D', 'Alt+X', 'Esc'],
    screens: ['report.daybook', 'voucher.entry'],
    goto: ['Day Book'],
    open: { label: 'Open Day Book', screen: 'report.daybook' },
    checks: [
      { id: 'open', label: 'Open the Day Book', type: 'visit', screens: ['report.daybook'] },
      { id: 'edit', label: 'Change and save a voucher, or delete one', type: 'changed-voucher' },
    ],
  },
  {
    id: 'reports',
    title: 'Reports',
    summary: 'Balance Sheet, Profit & Loss and Stock Summary: what they tell you.',
    explain: [
      'Reports are made from your vouchers; you never type them. Balance Sheet: what the business owns (cash, stock, money owed to you) and what it owes (suppliers, loans, capital) on a date.',
      'Profit & Loss: income minus expenses for the period. Did you make a profit? Stock Summary: how much of each item you have and its value.',
      'Enter on any line opens the details behind it, all the way down to the voucher.',
    ],
    example: 'Profit & Loss shows this year’s shirt sales, minus fabric, wages and rent: your profit.',
    steps: [
      'Gateway → B: Balance Sheet. Enter on a line shows what makes it up; Esc goes back.',
      'Gateway → P: Profit & Loss A/c.',
      'Gateway → S: Stock Summary.',
      'Alt+F2 changes the period. Alt+F1 shows more detail. Ctrl+P prints, Ctrl+E saves to Excel or PDF.',
    ],
    keys: ['Enter', 'Esc', 'Alt+F2', 'Alt+F1', 'Ctrl+P', 'Ctrl+E'],
    screens: ['report.balance-sheet', 'report.profit-loss', 'report.stock-summary'],
    goto: ['Balance Sheet', 'Profit & Loss A/c', 'Stock Summary'],
    checks: [
      { id: 'bs', label: 'Open the Balance Sheet', type: 'visit', screens: ['report.balance-sheet'] },
      { id: 'pl', label: 'Open Profit & Loss', type: 'visit', screens: ['report.profit-loss'] },
      { id: 'stock', label: 'Open the Stock Summary', type: 'visit', screens: ['report.stock-summary'] },
    ],
  },
  {
    id: 'gst',
    title: 'GST basics',
    summary: 'CGST + SGST or IGST, and the GSTR-1 and GSTR-3B returns.',
    explain: [
      'GST is a tax on the goods and services you sell. You collect it from customers and pay it to the government, minus the GST you paid on purchases (input tax credit).',
      'Sale inside your own state: CGST + SGST, half the rate each. Sale to another state: IGST, the full rate. The app chooses from the party’s state.',
      'Garments are taxed by the price of each piece: 5% up to ₹2,500 a piece, 18% above (since 22 Sep 2025). Fabric is 5%.',
      'Each month or quarter you file GSTR-1 (your sales invoices) and GSTR-3B (tax on sales minus tax credit = tax to pay).',
    ],
    example: 'At 5% GST a ₹1,000 sale in your state has ₹25 CGST + ₹25 SGST; to another state, ₹50 IGST.',
    steps: [
      'Turn GST on: F11 (Company Features), set the GST option to Yes, then fill your GSTIN and state.',
      'Give customers and suppliers their GSTIN and state; give items their HSN code and GST rate.',
      'Alt+G, type GSTR-1, Enter: the invoices of the period.',
      'Alt+G, type GSTR-3B, Enter: the tax to pay.',
    ],
    keys: ['F11', 'Alt+G', 'Enter'],
    screens: ['features', 'report.gstr1', 'report.gstr3b'],
    goto: ['GSTR-1', 'GSTR-3B'],
    checks: [
      { id: 'gstr1', label: 'Open GSTR-1', type: 'visit', screens: ['report.gstr1'] },
      { id: 'gstr3b', label: 'Open GSTR-3B', type: 'visit', screens: ['report.gstr3b'] },
    ],
  },
  {
    id: 'save',
    title: 'Saving, sync and backup',
    summary: 'Where your books are kept, and how to keep a copy.',
    explain: [
      'Every entry is saved on this computer as soon as you accept it (Ctrl+A). In Local mode the books live only in this browser.',
      'In Cloud mode the changes also go to the cloud by themselves, so your other computers get them. Ctrl+S sends them at once. The bottom bar shows Local mode, Synced or Saving.',
      'Take a backup often, most of all in Local mode: it is a file you can keep. Restore brings it back.',
    ],
    example: 'Before clearing the browser or changing the computer, take a backup and keep the file safe.',
    steps: [
      'Look at the bottom bar: it says Local mode, or when the books were last synced.',
      'Alt+Y (Data) → B: Backup, then download the backup file.',
      'Alt+Y → S: Synchronisation Status shows what is still waiting to go to the cloud.',
      'Ctrl+S saves to the cloud now (Cloud mode only).',
    ],
    keys: ['Ctrl+A', 'Ctrl+S', 'Alt+Y'],
    screens: ['data.backup', 'data.sync', 'data.restore'],
    goto: ['Backup', 'Data Synchronisation'],
    open: { label: 'Open Backup', screen: 'data.backup' },
    checks: [
      { id: 'backup', label: 'Open Backup', type: 'visit', screens: ['data.backup'] },
      { id: 'sync', label: 'Open Synchronisation Status', type: 'visit', screens: ['data.sync'] },
    ],
  },
];

export function lessonById(id: string | null | undefined): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

export function lessonIndex(id: string | null | undefined): number {
  return LESSONS.findIndex((l) => l.id === id);
}
