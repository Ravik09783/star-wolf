/**
 * Keyboard Shortcuts data: forms, masters, voucher types, voucher entry and alteration,
 * other entry screens and the voucher print preview.
 */
import type { Shortcut, ShortcutGroup } from './types';

/** F4–F10 voucher type keys (SPEC §4.4; vouchers/accounting/Editor.tsx SWITCH_KEYS). */
function typeKey(combo: string, type: string, note?: string): Shortcut {
  return {
    keys: [combo],
    action: type,
    how: [
      'Open voucher entry first (Gateway → V: Vouchers, or Alt+G → the voucher name).',
      `While entering a new voucher, ${combo} switches it to ${type}. If several active voucher types share it, a list asks which one.`,
      'If you already typed something it asks “Quit this voucher?” first. An existing voucher cannot change its type.',
      ...(note ? [note] : []),
    ],
  };
}

const VOUCHER_SCREENS = ['voucher.entry'];

export const ENTRY_GROUPS: ShortcutGroup[] = [
  {
    id: 'forms',
    title: 'Forms: moving between fields',
    contexts: ['form', 'master', 'voucher', 'company'],
    where: 'Every form: vouchers, masters, company, Features (F11), Configure (F12), dialog boxes.',
    items: [
      {
        keys: ['Enter', 'Tab'],
        action: 'Next field',
        how: [
          'Checks the field and moves to the next one.',
          'On the last field it asks “Accept?”: Yes (Y or Enter) saves.',
        ],
      },
      {
        keys: ['Down'],
        action: 'Next field (in a list field: move the highlight)',
        how: ['Works like Enter. In a field with a pop-up list it moves the highlight in the list instead.'],
      },
      {
        keys: ['Up', 'Shift+Tab'],
        action: 'Previous field',
        how: [
          'Goes back to the previous field without checking the current one. In a list field Up moves the highlight.',
        ],
      },
      {
        keys: ['Backspace'],
        action: 'Delete text; on an empty field go back',
        how: ['Deletes typed text. When the field is already empty it goes back to the previous field.'],
      },
      {
        keys: ['Esc'],
        action: 'Undo the field, then quit the form',
        how: [
          'First Esc: if you typed in the field, it puts back what the field held before.',
          'Next Esc: leaves the form. With changes it asks “Quit?” (Yes throws the changes away).',
        ],
      },
      {
        keys: ['Ctrl+A'],
        action: 'Save the form now',
        how: ['Checks every field and saves at once. A wrong field gets the cursor and a message.'],
      },
      {
        keys: ['y', 'n', 'Space'],
        action: 'Yes / No fields',
        how: ['In a Yes / No field, Y sets Yes, N sets No and Space switches between them.'],
      },
      {
        keys: ['Enter'],
        label: 'Enter (address)',
        action: 'Add a line in an address field',
        how: [
          'On a filled last line Enter adds a new line (up to 6).',
          'Enter on an empty last line removes it and moves to the next field.',
        ],
      },
    ],
  },
  {
    id: 'masters',
    title: 'Masters (ledgers, groups, items, employees …)',
    contexts: ['master'],
    where: 'Master creation, alteration and display screens.',
    items: [
      {
        keys: ['Alt+D'],
        action: 'Delete the master',
        where: 'Master alteration.',
        tags: 'remove',
        how: [
          'Asks “Delete?” (the highlight starts on No).',
          'A master that is used in vouchers or by other masters cannot be deleted; you get a message saying why.',
        ],
      },
      {
        keys: ['PageUp', 'PageDown'],
        action: 'Previous / next master',
        where: 'Master alteration and display.',
        how: [
          'Opens the previous / next master of the same kind, in name order.',
          'If you changed something it asks “Quit?” first.',
        ],
      },
      {
        keys: ['F10'],
        action: 'Other masters',
        where: 'Accounting, payroll and TDS master forms.',
        how: [
          'Closes this form and shows the List of Masters, so you can create or alter another kind of master.',
        ],
      },
      {
        keys: ['Ctrl+Enter'],
        action: 'Display → alteration',
        where: 'Display of inventory, payroll and TDS masters; payroll and TDS lists.',
        how: [
          'On a master opened for display, switches to alteration so you can change it.',
          'In payroll and TDS lists, Ctrl+Enter opens the highlighted master for display.',
        ],
      },
      {
        keys: ['Alt+C'],
        action: 'Create a missing master from a field',
        how: [
          'In a field like “Under” or “Units”, Alt+C creates the master you need without leaving the form.',
          'What you typed becomes its name.',
        ],
      },
      {
        keys: ['Alt+L'],
        action: 'Ledger: validate GSTIN and fill GST details',
        where: 'Ledger creation and alteration.',
        tags: 'gstin gst pan state',
        how: [
          'Opens the GSTIN check. On a valid GSTIN it fills GSTIN, State and PAN and sets the registration type to Regular.',
        ],
      },
      {
        keys: ['Enter'],
        label: 'Enter (opening balance)',
        action: 'Ledger: bill-wise opening balance',
        where: 'Ledger with bill-wise details, Opening Balance field.',
        how: [
          'When bill-wise details are on and the opening balance is not zero, Enter opens the bill-wise breakup of it.',
        ],
      },
      {
        keys: ['Alt+Q'],
        action: 'Edit Log of this master',
        where: 'Master alteration (when Edit Log is on, or the master already has log entries).',
        how: ['Opens the list of earlier versions of this master: who changed it and when.'],
      },
      {
        keys: ['F12'],
        action: 'Stock Item: which fields to show',
        where: 'Stock Item creation and alteration.',
        how: [
          'Opens the Stock Item configuration (aliases, part numbers, standard rates, MRP …) instead of the company Configure.',
        ],
      },
      {
        keys: ['Ctrl+D'],
        action: 'Remove the line under the cursor',
        where: 'Bill of Materials, Salary Details, Users, User Roles, Group Company.',
        tags: 'delete line',
        how: ['Removes the line the cursor is on.'],
      },
      {
        keys: ['Alt+N'],
        action: 'Salary Details: new effective date',
        where: 'Salary Details.',
        tags: 'payroll salary',
        how: [
          'Adds a new “effective from” date with a copy of the current pay head lines.',
          'The date is today, or the day after the last date. Alt+R removes a date (it asks first). PgUp / PgDn move between dates.',
        ],
      },
      {
        keys: [],
        label: 'Letters G, L, I …',
        action: 'List of Masters: open a master by its letter',
        where: 'Create / Alter / Chart of Accounts lists (before you type).',
        how: [
          'G Group, L Ledger, R Currency, V Voucher Type, Y Cost Category, N Cost Centre, B Budget, E Scenario.',
          'K Stock Group, T Stock Category, I Stock Item, U Unit, O Godown.',
          'P Employee Group, M Employee, H Pay Head, A Attendance Type, D TDS Nature, S TCS Nature.',
          'Each letter works only when its feature is on (F11).',
        ],
      },
      {
        keys: ['Enter', 'Alt+C', 'Alt+D'],
        label: 'Enter / Alt+C / Alt+D (lists)',
        action: 'Lists of masters: alter, create, delete',
        where: 'Chart of Accounts, inventory, payroll and TDS master lists.',
        how: [
          'Enter alters the highlighted master. Alt+C creates a new one (what you typed becomes the name).',
          'Alt+D deletes the highlighted master in inventory, payroll and TDS lists (it asks first).',
        ],
      },
    ],
  },
  {
    id: 'voucher-type',
    title: 'Voucher types (inside voucher entry)',
    contexts: ['voucher'],
    screens: VOUCHER_SCREENS,
    where:
      'Voucher entry (Gateway → V), while entering a new voucher; and the F10 Other Vouchers list. Not on the Gateway.',
    items: [
      typeKey('F4', 'Contra', 'Contra: money moved between cash and bank, or between two banks.'),
      typeKey('F5', 'Payment', 'Payment: money paid out by cash or bank.'),
      typeKey('F6', 'Receipt', 'Receipt: money received in cash or bank.'),
      typeKey('F7', 'Journal', 'Journal: adjustments that are not cash or bank.'),
      typeKey('F8', 'Sales'),
      typeKey('F9', 'Purchase'),
      typeKey('Alt+F5', 'Debit Note'),
      typeKey('Alt+F6', 'Credit Note'),
      typeKey('Alt+F7', 'Stock Journal'),
      typeKey('Alt+F8', 'Delivery Note'),
      typeKey('Alt+F9', 'Receipt Note'),
      typeKey('Ctrl+F4', 'Payroll', 'Needs Maintain Payroll (F11). Not available inside inventory vouchers.'),
      typeKey('Ctrl+F5', 'Rejections Out'),
      typeKey('Ctrl+F6', 'Rejections In'),
      typeKey('Ctrl+F7', 'Physical Stock'),
      typeKey('Ctrl+F8', 'Sales Order'),
      typeKey('Ctrl+F9', 'Purchase Order'),
      {
        keys: ['F10'],
        action: 'Other vouchers list',
        how: [
          'Shows every voucher type: type to filter, Enter opens it (an inactive type offers to activate itself).',
          'In that list Ctrl+F10 opens a Memorandum voucher, Alt+C creates a voucher type and Ctrl+I shows inactive types.',
        ],
      },
    ],
  },
  {
    id: 'voucher',
    title: 'Voucher entry',
    contexts: ['voucher'],
    screens: VOUCHER_SCREENS,
    where: 'Voucher creation and alteration.',
    items: [
      {
        keys: ['F2'],
        action: 'Change the voucher date',
        how: [
          'Opens “Change Voucher Date”. Only this voucher’s date changes; dates before the books begin are refused.',
          'In a new inventory voucher it also changes the current date.',
        ],
      },
      {
        keys: ['Ctrl+H'],
        action: 'Change mode (Item / Accounting Invoice, As Voucher, Single / Double entry)',
        tags: 'invoice mode single double entry',
        how: [
          'Opens the “Change Mode” list of the modes this voucher type allows.',
          'It warns (highlight on No) if item details would be lost, and remembers the mode for this voucher type.',
        ],
      },
      {
        keys: ['Ctrl+I'],
        action: 'More details (party and dispatch)',
        where: 'Sales / purchase vouchers in invoice mode.',
        how: ['Opens Party Details: buyer / supplier address, GSTIN, dispatch and order details.'],
      },
      {
        keys: ['Enter'],
        label: 'Enter (amount)',
        action: 'Open bill-wise, cost centre, bank and TDS details',
        tags: 'bill wise allocation',
        how: [
          'Enter on a ledger amount opens, only when that ledger needs it: forex bill settlement, Bill-wise Details, Cost Allocation, Bank Allocation (cheque details) and TDS / TCS Details.',
          'In double entry, once Dr equals Cr, Enter jumps to Narration.',
        ],
      },
      {
        keys: [],
        label: '♦ End of List',
        action: 'Finish the item or ledger lines',
        how: [
          'Pick “♦ End of List” (or press Enter on an empty line) to end the list of items or ledgers.',
          'After items, the GST lines are added and the cursor moves to the ledger lines; after ledgers it goes to Narration.',
        ],
      },
      {
        keys: ['d', 'c', 'Space'],
        label: 'D / C (or B / T), Space',
        action: 'Set Dr or Cr in the Dr/Cr column',
        where: 'The Dr/Cr (By/To) column, in double entry mode.',
        how: ['D or B sets Dr (By), C or T sets Cr (To), Space switches. Other letters are ignored.'],
      },
      {
        keys: ['Ctrl+D'],
        action: 'Remove the current item / ledger line',
        tags: 'delete line',
        how: ['Removes the line the cursor is on. An empty line always stays for the next entry.'],
      },
      {
        keys: ['Ctrl+R'],
        action: 'Repeat the narration of the previous voucher of this type',
        tags: 'narration copy',
        how: ['Copies the narration of the last voucher of this type and moves to Narration.'],
      },
      {
        keys: ['Alt+R'],
        action: 'Repeat the last narration used for this party',
        tags: 'narration copy',
        how: ['Choose the party first; Alt+R copies the narration of the last voucher with that party.'],
      },
      {
        keys: ['Ctrl+L'],
        action: 'Make the voucher Optional (press again: Regular)',
        tags: 'optional memo',
        how: [
          'An optional voucher is saved but does not change the books. Use it for drafts and estimates.',
          'Optional vouchers are listed in Display More Reports → Exception Reports → Optional Vouchers.',
        ],
      },
      {
        keys: ['Ctrl+T'],
        action: 'Make the voucher Post-Dated (press again: Regular)',
        where: 'Accounting vouchers (Payment, Receipt, Contra, Journal, Sales, Purchase …).',
        tags: 'post dated cheque pdc',
        how: [
          'A post-dated voucher counts in the books only from its date. Use it for future-dated cheques.',
          'See them in Banking → Post-Dated Summary.',
        ],
      },
      {
        keys: ['Ctrl+Enter'],
        action: 'Alter the master in the current field',
        how: [
          'With the cursor on a ledger, party, stock item or godown field that holds a name, the alteration screen of that master opens.',
          'Save it (Ctrl+A) and you come back to the voucher.',
        ],
      },
      {
        keys: ['Alt+A'],
        action: 'GST tax analysis',
        where: 'A new voucher with GST, in invoice mode.',
        tags: 'gst tax',
        how: ['Shows the GST worked out for each item and rate. Esc, Enter or Ctrl+A closes it.'],
      },
      {
        keys: ['Alt+S'],
        action: 'Stock Query of the item',
        tags: 'stock balance item',
        how: [
          'Shows the stock, rates and recent vouchers of the item on the current line (or asks which item).',
        ],
      },
      {
        keys: ['Alt+V'],
        action: 'Manufacturing details from the Bill of Materials',
        where: 'Stock Journal.',
        tags: 'bom manufacture production',
        how: [
          'Takes the Destination item and quantity, reads its Bill of Materials and fills the Source (consumed) lines.',
        ],
      },
      {
        keys: ['Ctrl+F'],
        action: 'Autofill (statutory payment, payroll)',
        tags: 'stat payment autofill pf esi tds gst',
        how: [
          'Payment voucher: Stat Payment autofill — pick the tax (GST, TDS, PF, ESI …) and period, and the dues are filled in.',
          'Payroll / Attendance voucher: Auto Fill — pick the employees and the pay heads are filled in.',
        ],
      },
      {
        keys: ['Alt+J'],
        action: 'Stat adjustment details',
        where: 'Journal voucher.',
        tags: 'gst adjustment',
        how: ['Opens the statutory adjustment details (type of adjustment) for this journal.'],
      },
      {
        keys: ['Ctrl+P'],
        label: 'Ctrl+P (voucher)',
        action: 'Print preview of this voucher',
        how: [
          'Shows the voucher as it will print, saved or not. See “Print preview” for its keys.',
          'In a Payment from a bank with cheque printing on, it first asks: print the Voucher or the Cheque.',
        ],
      },
      {
        keys: [],
        label: 'Credit Limit Exceeded',
        action: 'The party is over its credit limit',
        where: 'Saving a voucher for a Sundry Debtor that has a credit limit.',
        tags: 'credit limit debtor',
        how: [
          'The box shows the party, its limit and the new balance. The voucher is not saved yet.',
          'Enter or Esc goes back to the voucher. Only when F12 “Allow saving vouchers beyond credit limit” is Yes, Y saves anyway (N goes back).',
        ],
      },
      {
        keys: [],
        label: 'Amount like $1,000@83.25',
        action: 'Foreign currency amount',
        where: 'Amount fields, when multiple currencies are on (F11).',
        tags: 'forex currency dollar',
        how: ['Type the currency symbol, the amount, @ and the rate. The rupee value is worked out for you.'],
      },
    ],
  },
  {
    id: 'voucher-alter',
    title: 'Voucher alteration (an existing voucher)',
    contexts: ['voucher'],
    screens: VOUCHER_SCREENS,
    where: 'An existing voucher opened from Day Book or any report (Enter on the voucher).',
    items: [
      {
        keys: ['Alt+D'],
        action: 'Delete the voucher',
        tags: 'remove',
        how: ['Asks “Delete?” (the highlight starts on No). Yes deletes the voucher and closes it.'],
      },
      {
        keys: ['Alt+X'],
        action: 'Cancel the voucher',
        how: [
          'Asks “Cancel this voucher?”. A cancelled voucher keeps its number but has no amounts.',
          'Cancelled vouchers are listed in Exception Reports → Cancelled Vouchers.',
        ],
      },
      {
        keys: ['Alt+2'],
        action: 'Duplicate this voucher',
        tags: 'copy',
        how: ['Opens a new voucher filled with a copy of this one. Change what you need and save.'],
      },
      {
        keys: ['Alt+I'],
        action: 'Insert a new voucher before this one',
        how: ['Opens a new voucher of the same type and date, numbered before this one.'],
      },
      {
        keys: ['Alt+A'],
        label: 'Alt+A (alteration)',
        action: 'Add a new voucher of the same type and date',
        how: [
          'Asks “Quit this voucher?” if you changed it, then opens a fresh voucher of the same type and date.',
        ],
      },
      {
        keys: ['PageUp', 'PageDown'],
        action: 'Previous / next voucher',
        how: [
          'Opens the previous / next voucher. It asks “Quit this voucher?” first if you changed something.',
          'In inventory vouchers they work in a new voucher too (PgUp opens the latest voucher).',
        ],
      },
      {
        keys: ['Alt+Q'],
        action: 'Edit Log of this voucher',
        where: 'Voucher alteration (when Edit Log is on, or the voucher already has log entries).',
        how: ['Opens the list of earlier versions of this voucher: who changed it, when and what.'],
      },
    ],
  },
  {
    id: 'entry-other',
    title: 'Other entry screens',
    contexts: ['voucher'],
    screens: ['voucher.pos', 'voucher.entry'],
    where: 'POS invoices, batches, bill-wise and cost allocation, the F10 list.',
    items: [
      {
        keys: ['Ctrl+A'],
        label: 'Ctrl+A (allocation)',
        action: 'Bill-wise / cost allocation: accept when fully allocated',
        where: 'Bill-wise Details, Cost Allocation and forex bill screens.',
        how: [
          'Ctrl+A is refused with “Amount not fully allocated” until the lines add up to the amount. Ctrl+D removes a line.',
        ],
      },
      {
        keys: [],
        label: 'Batch field',
        action: 'Choose or create a batch',
        where: 'The Batch field of batch-wise stock items.',
        tags: 'batch lot expiry',
        how: [
          'Up / Down choose a batch, Enter takes it. On an inward line a new name creates a new batch.',
          'On an outward line an unknown batch shows “has no stock”. Esc clears the typed text.',
        ],
      },
      {
        keys: ['Ctrl+P'],
        label: 'Ctrl+P (POS)',
        action: 'POS: print the receipt',
        where: 'POS Invoice.',
        tags: 'pos receipt',
        screens: ['voucher.pos'],
        how: [
          'Prints the receipt of the current (or last saved) bill.',
          'In the receipt preview, P or Enter prints and D saves a PDF.',
        ],
      },
      {
        keys: ['Ctrl+I'],
        label: 'Ctrl+I (F10 list)',
        action: 'Other Vouchers list: show inactive types',
        where: 'The F10 Other Vouchers list.',
        how: ['Shows voucher types that are switched off; Enter on one offers to activate it.'],
      },
    ],
  },
  {
    id: 'preview',
    title: 'Print preview',
    contexts: ['voucher'],
    where: 'Voucher print preview (Ctrl+P in a voucher).',
    items: [
      {
        keys: ['Enter', 'p'],
        label: 'Enter / P',
        action: 'Print',
        how: ['Prints through the browser’s print dialog (Ctrl+P and Alt+P do the same).'],
      },
      { keys: ['s'], action: 'Save as PDF', how: ['Downloads the voucher as a PDF file.'] },
      {
        keys: ['Ctrl+M', 'Ctrl+Alt+W'],
        action: 'E-mail / WhatsApp the PDF',
        how: ['Shares the voucher PDF by e-mail (Ctrl+M) or WhatsApp (Ctrl+Alt+W).'],
      },
      {
        keys: ['Up', 'Down', 'PageUp', 'PageDown'],
        action: 'Scroll the preview',
        how: [
          'Up / Down scroll a little, PgUp / PgDn a page; Home / End go to the top / bottom. Esc closes.',
        ],
      },
    ],
  },
];
