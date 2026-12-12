/**
 * Keyboard Shortcuts data: reports (moving, views, F-keys, selecting lines, voucher lists,
 * columns), GST / TDS / payroll screens and the Dashboard.
 */
import type { ShortcutGroup } from './types';

const VOUCHER_LISTS = ['report.daybook', 'report.register-vouchers', 'report.exception-vouchers'];
const STOCK_SUMMARIES = ['report.stock-summary', 'report.godown-summary', 'report.stock-category-summary'];

export const REPORT_GROUPS: ShortcutGroup[] = [
  {
    id: 'report-move',
    title: 'Reports: moving and drilling down',
    contexts: ['report'],
    where: 'Every report.',
    items: [
      {
        keys: ['Up', 'Down'],
        action: 'Move the highlight one line',
        how: ['Moves the highlighted line up or down.'],
      },
      {
        keys: ['PageUp', 'PageDown'],
        action: 'Move one page',
        how: [
          'Moves the highlight one page.',
          'On Pay Slip and Form 16 they show the previous / next employee; in an Edit Log version, the previous / next version.',
        ],
      },
      {
        keys: ['Home', 'End'],
        action: 'First / last line',
        how: ['Home goes to the first line, End to the last (Ctrl+Home / Ctrl+End too).'],
      },
      {
        keys: ['Left', 'Right'],
        action: 'Jump to the other side (Balance Sheet, P&L)',
        where: 'Balance Sheet and Profit & Loss in the side-by-side form, Ratio Analysis.',
        how: ['Moves the highlight to the nearest line on the other half of the report.'],
      },
      {
        keys: ['Enter'],
        label: 'Enter (report)',
        action: 'Drill down',
        how: [
          'Opens the details of the highlighted line: a group opens its Group Summary, a ledger its Ledger Vouchers, a month its vouchers.',
          'On a voucher line it opens the voucher, where you can change it. Esc comes back to the same line.',
        ],
      },
      {
        keys: ['Ctrl+Enter'],
        label: 'Ctrl+Enter (report)',
        action: 'Alter the highlighted voucher',
        where: 'Day Book and voucher lists, Budget Variance, Challan Reconciliation, Stock Query.',
        how: ['Opens the highlighted voucher (or the budget) for alteration straight away.'],
      },
      {
        keys: ['Esc'],
        label: 'Esc (report)',
        action: 'Clear the selection, then go back',
        how: [
          'In Day Book and the account books the first Esc clears selected lines; in Day Book the next one clears a filter.',
          'Then Esc goes back one screen.',
        ],
      },
      {
        keys: ['+', '-'],
        label: '+ / −',
        action: 'Next / previous period, ledger or item',
        tags: 'next previous date',
        how: [
          'Day Book: next / previous day. Period reports: the next / previous period of the same length.',
          'Ledger Vouchers: next / previous ledger. Stock item reports: next / previous item. Form 16: next / previous year.',
          'Not used on Trial Balance, Balance Sheet, P&L, Stock Summary and GST returns.',
        ],
      },
      {
        keys: ['F2', 'Alt+F2'],
        label: 'F2 / Alt+F2 (report)',
        action: 'Change the report period or “as on” date',
        how: [
          'Day Book: F2 picks one date, Alt+F2 a period. Period reports: Change Period.',
          'Outstandings, ageing and negative balance reports: the “as on” date.',
          'Financial statements and Stock Summary also make the new period the current period.',
        ],
      },
    ],
  },
  {
    id: 'report-view',
    title: 'Reports: views and details',
    contexts: ['report'],
    where: 'Most reports (each report shows its keys on the right).',
    items: [
      {
        keys: ['Alt+F1', 'Alt+F5'],
        action: 'Detailed / condensed',
        tags: 'expand collapse',
        how: [
          'Switches between the short report and the detailed one (groups opened up, voucher lines shown).',
          'List of Accounts: ledgers or groups only.',
        ],
      },
      {
        keys: ['Shift+Enter'],
        action: 'Expand / collapse the highlighted line',
        where:
          'Trial Balance, Group Summary, Balance Sheet, P&L, Cash / Funds Flow, Stock / Godown / Category Summary.',
        how: ['Opens or closes only the highlighted group, leaving the rest of the report as it is.'],
      },
      {
        keys: ['Ctrl+B'],
        action: 'Basis of values',
        tags: 'opening optional cancelled zero valuation',
        how: [
          'Opens Yes / No choices for what the report includes: optional and cancelled vouchers (Day Book), opening balances, transactions and zero balances (Trial Balance), detailed or vertical form (Balance Sheet).',
          'On Stock Summary and stock item reports it is the valuation method (same as F8).',
        ],
      },
      {
        keys: ['Ctrl+H'],
        action: 'Change view',
        how: [
          'Shows the other views of this report (for example Day Book → Statistics, Cash/Bank Books, registers).',
          'The chosen view replaces the report and keeps the period. On Cash/Bank Books it switches Detailed / Condensed.',
        ],
      },
      {
        keys: ['Ctrl+J'],
        action: 'Exception reports',
        tags: 'errors problems negative',
        how: [
          'Lists the exception reports for this area (negative balances, optional, cancelled and post-dated vouchers …).',
          'e-Invoice, e-Way Bill and Challan Reconciliation open their “Pending” view; GST filing opens its issues.',
        ],
      },
      {
        keys: ['Ctrl+F'],
        label: 'Ctrl+F (report)',
        action: 'Apply a filter',
        tags: 'search filter',
        how: [
          'Opens the filter box (for example vouchers of one ledger, above an amount, or one item). An empty filter clears it.',
          'Alt+F shows the active filter again (Filter Details). Alt+F12 and Ctrl+F12 open the same filter in Day Book.',
        ],
      },
      {
        keys: ['Ctrl+L'],
        label: 'Ctrl+L (report)',
        action: 'Save the view',
        where: 'Day Book family, Stock Summary, Reorder Status, Order Outstandings, job work reports.',
        how: ['Remembers the current options of the report, so it opens the same way next time.'],
      },
      {
        keys: ['F12'],
        label: 'F12 (report)',
        action: 'Report options',
        where:
          'Day Book, Trial Balance, Balance Sheet, P&L, Ledger Vouchers, Stock Summary, ageing and batch reports.',
        how: [
          'Opens the options of this report (show narrations, running balance, inventory details …).',
          'On reports without options F12 opens the company Configure screen.',
        ],
      },
    ],
  },
  {
    id: 'report-fkeys',
    title: 'Reports: F4 – F9',
    contexts: ['all'],
    where: 'Reports. Each report shows its own F-keys on the right side.',
    items: [
      {
        keys: ['F4'],
        label: 'F4 (report)',
        action: 'Change what the report is about',
        tags: 'voucher type ledger group item godown',
        how: [
          'Day Book and registers: the voucher type. Ledger Vouchers: another ledger. Group Summary: another group.',
          'Stock reports: the item, stock group, godown or category. Outstandings: receivables ↔ payables or a ledger.',
          'Payroll: the employee or group. TDS: TDS ↔ TCS. GST filing: the return.',
        ],
      },
      {
        keys: ['F5'],
        label: 'F5 (report)',
        action: 'Switch the view (ledger-wise, monthly, item-wise …)',
        how: [
          'Trial Balance: ledger-wise ↔ group-wise. Ledger / Group Vouchers: monthly summary and back.',
          'Stock Summary: item-wise. Stock item reports: the godown. Order Outstandings: item-wise ↔ party-wise.',
          'HSN/SAC: outward ↔ inward. GST Filing: Return Filing Status. Job work: out ↔ in.',
        ],
      },
      {
        keys: ['F6'],
        label: 'F6 (report)',
        action: 'Monthly, ageing or parameters',
        how: [
          'Stock Summary: the monthly summary of the highlighted item. Outstandings: ageing of the same bills.',
          'Interest reports: Interest Parameters. TDS returns: the challans.',
        ],
      },
      {
        keys: ['F7'],
        label: 'F7 (report)',
        action: 'Stock Summary: show profit',
        how: ['Stock Summary: shows gross profit on outward stock. TDS returns: the exceptions view.'],
      },
      {
        keys: ['F8'],
        label: 'F8 (report)',
        action: 'Valuation, overdue only, filing status, files',
        how: [
          'Stock reports: valuation method. Outstandings: overdue bills only ↔ all. Order Outstandings: pending only ↔ all.',
          'GST Filing: filing status; Return Status: mark the month filed.',
          'PF Monthly: the ECR file. ESI Monthly: the MC template. Form 24Q: Annexure I ↔ II.',
        ],
      },
      {
        keys: ['F9'],
        label: 'F9 (report)',
        action: 'Stock Summary: pending orders',
        how: ['Stock Summary: adds the pending sales and purchase order quantities.'],
      },
    ],
  },
  {
    id: 'report-lines',
    title: 'Reports: selecting and hiding lines',
    contexts: ['report'],
    where: 'Account books, Day Book, Trial Balance, Balance Sheet, P&L, inventory, GST and job work reports.',
    items: [
      {
        keys: ['Space'],
        label: 'Space (report)',
        action: 'Select / deselect the line',
        tags: 'mark',
        how: [
          'Marks the highlighted line and moves down. Selected lines can then be deleted, hidden or exported together.',
        ],
      },
      {
        keys: ['Shift+Up', 'Shift+Down'],
        action: 'Add lines to the selection',
        where: 'Trial Balance, Group Summary, Balance Sheet, P&L.',
        how: ['Selects the line and moves up / down, so you can select a block of lines.'],
      },
      {
        keys: ['Ctrl+Space'],
        action: 'Select all (again: deselect all)',
        how: ['Selects every line. Pressed again when all are selected, it clears the selection.'],
      },
      {
        keys: ['Ctrl+Alt+I'],
        action: 'Invert the selection',
        where: 'Day Book, registers and account books.',
        how: ['Selected lines become unselected and the others selected.'],
      },
      {
        keys: ['Ctrl+R'],
        label: 'Ctrl+R (report)',
        action: 'Hide the line (remove from view)',
        tags: 'remove hide',
        how: [
          'Hides the selected lines, or the highlighted line. Nothing is deleted; the totals stay the same.',
        ],
      },
      {
        keys: ['Ctrl+U'],
        action: 'Bring back the last hidden line',
        tags: 'restore unhide',
        how: ['Shows the line hidden last. Press again for the one before.'],
      },
      {
        keys: ['Alt+U'],
        action: 'Bring back all hidden lines',
        tags: 'restore unhide',
        how: ['Shows every hidden line again.'],
      },
    ],
  },
  {
    id: 'report-vouchers',
    title: 'Reports: vouchers in a list',
    contexts: ['report'],
    screens: VOUCHER_LISTS,
    where: 'Day Book, voucher registers, Optional / Cancelled / Post-Dated vouchers.',
    items: [
      {
        keys: ['Alt+A'],
        label: 'Alt+A (Day Book)',
        action: 'Add a voucher',
        how: [
          'Opens a new voucher of the highlighted voucher’s type and date (or the chosen type and the period end).',
        ],
      },
      {
        keys: ['Alt+2'],
        label: 'Alt+2 (Day Book)',
        action: 'Duplicate the highlighted voucher',
        how: ['Opens a new voucher filled with a copy of the highlighted one.'],
      },
      {
        keys: ['Alt+I'],
        label: 'Alt+I (Day Book)',
        action: 'Insert a voucher before the highlighted one',
        how: ['Opens a new voucher that takes its place before the highlighted voucher.'],
      },
      {
        keys: ['Alt+D'],
        label: 'Alt+D (Day Book)',
        action: 'Delete the selected vouchers',
        tags: 'remove',
        how: [
          'Deletes the selected vouchers (or the highlighted one) after “Delete?” — the highlight starts on No.',
        ],
      },
      {
        keys: ['Alt+X'],
        label: 'Alt+X (Day Book)',
        action: 'Cancel the selected vouchers',
        how: [
          'Cancels the selected vouchers (or the highlighted one): they keep their numbers but lose their amounts.',
        ],
      },
    ],
  },
  {
    id: 'report-columns',
    title: 'Reports: columns (Stock Summary)',
    contexts: ['report'],
    screens: STOCK_SUMMARIES,
    where: 'Stock Summary, Godown Summary and Stock Category Summary.',
    items: [
      {
        keys: ['Alt+C'],
        label: 'Alt+C (column)',
        action: 'Add a column (another period)',
        how: ['Asks for a period and adds its figures as a new column next to the current one, to compare.'],
      },
      {
        keys: ['Alt+N'],
        action: 'Automatic columns',
        how: ['Adds a column for each month, quarter, half-year or godown in one step.'],
      },
      {
        keys: ['Alt+A'],
        label: 'Alt+A (column)',
        action: 'Alter a column',
        how: ['Changes the period of an added column. Works once a column has been added.'],
      },
      {
        keys: ['Alt+D'],
        label: 'Alt+D (column)',
        action: 'Delete a column',
        how: ['Removes one added column, or all of them.'],
      },
    ],
  },
  {
    id: 'statutory',
    title: 'GST, TDS, payroll and stock screens',
    contexts: ['report'],
    screens: [
      'report.gst*',
      'report.cmp08',
      'gst.*',
      'report.einvoice',
      'report.eway-bill',
      'report.itc04',
      'report.tds*',
      'report.pay*',
      'report.pf-monthly',
      'report.esi-monthly',
      'report.form-*',
      'report.stock-query',
    ],
    where: 'GST returns, e-Invoice, e-Way Bill, TDS and payroll reports, Stock Query.',
    items: [
      {
        keys: ['Alt+J'],
        label: 'Alt+J (GST)',
        action: 'Export the return as JSON for the GST portal',
        where: 'GSTR-1, GSTR-3B and GST Returns – Export JSON.',
        tags: 'gst portal upload json',
        how: ['Makes the JSON file of the return for the period. Upload it on the GST portal.'],
      },
      {
        keys: ['Alt+E'],
        label: 'Alt+E (e-Invoice, e-Way Bill)',
        action: 'Export JSON of pending documents',
        where: 'e-Invoice, e-Way Bill, ITC-04, CMP-08, GSTR-4.',
        tags: 'einvoice eway irn json cmp08 gstr4 composition',
        how: [
          'Checks the selected (or all shown) pending invoices for missing details, then downloads the JSON for the portal.',
          'ITC-04: Alt+E exports the JSON and Alt+X an Excel file.',
          'CMP-08 and GSTR-4: lists any problems first and asks, then downloads the return JSON.',
        ],
      },
      {
        keys: ['Alt+O'],
        label: 'Alt+O (GSTR-2A/2B)',
        action: 'Import the portal file and reconcile',
        where: 'GSTR-2A and GSTR-2B.',
        tags: 'gstr2a gstr2b import reconcile itc',
        how: [
          'Choose the JSON downloaded from the GST portal. Each supplier invoice is matched with your purchases.',
          'Alt+D deletes the imported portal data of the period (it asks first).',
        ],
      },
      {
        keys: ['Alt+S'],
        label: 'Alt+S (rate setup, Stock Query)',
        action: 'GST Rate Setup: set HSN and rate for a whole group',
        where: 'GST Rate Setup; Stock Query.',
        tags: 'hsn gst rate',
        how: [
          'GST Rate Setup: Enter edits the HSN and rate of a line, Alt+S sets them for every item under the group, Ctrl+A saves.',
          'Stock Query: F4 or Alt+S chooses another item; Enter opens a voucher.',
        ],
      },
      {
        keys: ['Ctrl+P'],
        label: 'Ctrl+P (pay slip)',
        action: 'Print the pay slip or certificate',
        where: 'Pay Slip, Form 16A / 27D.',
        tags: 'payslip salary',
        how: ['Prints the pay slip or TDS certificate of the employee or party on screen.'],
      },
      {
        keys: ['F12'],
        label: 'F12 (composition)',
        action: 'Composition category (sets the tax rate)',
        where: 'CMP-08 and GSTR-4.',
        tags: 'composition dealer rate',
        screens: ['report.cmp08', 'report.gstr4'],
        how: [
          'Choose the composition category of the company (manufacturer, trader, restaurant …); it sets the rate used.',
          'F4 on CMP-08 picks the quarter. A company that is not a composition dealer sees a notice; Enter opens its GST details.',
        ],
      },
      {
        keys: ['Alt+R'],
        label: 'Alt+R (composition)',
        action: 'Reverse charge on / off for the purchase',
        where: 'CMP-08 / GSTR-4, the reverse-charge voucher list.',
        tags: 'rcm reverse charge',
        screens: ['report.cmp08', 'report.gstr4'],
        how: [
          'On the list of purchases under reverse charge, Alt+R switches reverse charge on or off for the highlighted voucher.',
        ],
      },
    ],
  },
  {
    id: 'credit',
    title: 'Credit limits and reminder letters',
    contexts: ['report'],
    screens: ['report.credit-limits', 'report.outstanding'],
    where: 'Credit Limits and Receivables Outstandings.',
    items: [
      {
        keys: ['F8'],
        label: 'F8 (credit limits)',
        action: 'Credit Limits: all debtors ↔ only those with a limit',
        where: 'Credit Limits.',
        screens: ['report.credit-limits'],
        how: [
          'Shows every Sundry Debtor, or only parties that have a credit limit.',
          'Enter opens the party’s outstanding bills; Ctrl+Enter alters the ledger to change its limit. F2 sets the date.',
        ],
      },
      {
        keys: ['F9'],
        label: 'F9 (outstandings)',
        action: 'Reminder letter for overdue bills',
        where: 'Receivables Outstandings.',
        tags: 'reminder dunning overdue letter',
        screens: ['report.outstanding'],
        how: [
          'Makes reminder letters for the selected parties (or the party shown) listing their overdue bills. Ctrl+P → Reminder Letters does the same.',
          'In the letter preview: P prints, D saves a PDF, M (Ctrl+M) e-mails and W (Ctrl+Alt+W) sends it on WhatsApp.',
        ],
      },
    ],
  },
  {
    id: 'dashboard',
    title: 'Dashboard',
    contexts: ['report'],
    screens: ['report.dashboard'],
    where: 'Dashboard (Gateway → O).',
    items: [
      {
        keys: ['Left', 'Right', 'Up', 'Down'],
        label: 'Arrow keys (Dashboard)',
        action: 'Move between tiles',
        how: [
          'Right / Tab: next tile; Left / Shift+Tab: previous; Up / Down: one row of tiles. Ctrl+Down / Ctrl+Up also move.',
          'Home / End: first / last tile.',
        ],
      },
      {
        keys: ['Enter'],
        label: 'Enter (Dashboard)',
        action: 'Open the tile’s report',
        how: [
          'Opens the full report behind the highlighted tile. F2 / Alt+F2 change the period of all tiles.',
        ],
      },
    ],
  },
];
