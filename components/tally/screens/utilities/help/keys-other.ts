/**
 * Keyboard Shortcuts data: banking, company screens, data / sync / backup, security,
 * multi-currency and the Edit Log.
 */
import type { ShortcutGroup } from './types';

export const OTHER_GROUPS: ShortcutGroup[] = [
  {
    id: 'banking',
    title: 'Banking',
    contexts: ['banking'],
    where: 'Gateway → N: Banking.',
    items: [
      {
        keys: ['F4'],
        label: 'F4 (bank)',
        action: 'Change the bank',
        where: 'Bank Reconciliation, Cheque Register, Deposit Slip.',
        how: ['Shows your bank ledgers; Enter opens the same screen for the chosen bank.'],
      },
      {
        keys: ['Enter', 'Up', 'Down'],
        label: 'Enter / Up / Down (BRS)',
        action: 'Move between bank dates',
        where: 'Bank Reconciliation.',
        tags: 'brs reconcile',
        how: [
          'Each line has a Bank Date. Type the date the bank cleared it (typing jumps straight into the date).',
          'Enter / Down go to the next line, Up to the previous. Dates are kept but saved only with Ctrl+A.',
        ],
      },
      {
        keys: ['Alt+S'],
        label: 'Alt+S (BRS)',
        action: 'Set the bank date from the voucher / instrument date',
        where: 'Bank Reconciliation.',
        tags: 'brs bank date',
        how: [
          'Fills the bank date with the cheque (instrument) date if later, else the voucher date, and moves to the next line.',
        ],
      },
      {
        keys: ['Alt+O'],
        label: 'Alt+O (BRS)',
        action: 'Import a bank statement and match it',
        where: 'Bank Reconciliation.',
        tags: 'statement csv import auto reconcile',
        how: ['Opens Import Bank Statement for this bank. Matched lines get their bank dates filled in.'],
      },
      {
        keys: ['Ctrl+Enter'],
        label: 'Ctrl+Enter (BRS)',
        action: 'Open the voucher of the line',
        where: 'Bank Reconciliation (Cheque Register, Post-Dated Summary and Deposit Slip use Enter).',
        how: ['Opens the voucher of the highlighted line so you can check or change it.'],
      },
      {
        keys: ['F12'],
        label: 'F12 (BRS)',
        action: 'Show / hide reconciled entries',
        where: 'Bank Reconciliation.',
        how: ['Shows the entries that already have a bank date as well, or hides them again.'],
      },
      {
        keys: ['Ctrl+A'],
        label: 'Ctrl+A (BRS)',
        action: 'Save the bank dates',
        where: 'Bank Reconciliation.',
        how: ['Saves every bank date you typed. Esc with unsaved dates asks before leaving.'],
      },
      {
        keys: ['Ctrl+P'],
        label: 'Ctrl+P (deposit slip)',
        action: 'Print the deposit slip',
        where: 'Deposit Slip.',
        how: ['Prints the pay-in slip of the cheques listed for the bank.'],
      },
      {
        keys: ['Space'],
        label: 'Space (cheque printing)',
        action: 'Select cheques to print',
        where: 'Cheque Printing.',
        tags: 'cheque',
        screens: ['utility.cheque-printing'],
        how: ['Marks the highlighted cheque; print several at once.'],
      },
      {
        keys: ['Enter', 'p', 'Ctrl+P'],
        label: 'Enter / P / Ctrl+P (cheques)',
        action: 'Print the selected (or highlighted) cheque',
        where: 'Cheque Printing.',
        tags: 'cheque print',
        screens: ['utility.cheque-printing'],
        how: [
          'Opens the cheque preview in the bank’s cheque layout.',
          'In the preview P, Enter or Ctrl+P prints and D saves a PDF; either marks the cheque as printed.',
        ],
      },
      {
        keys: ['F8'],
        label: 'F8 (cheques)',
        action: 'Show unprinted / printed / all cheques',
        where: 'Cheque Printing.',
        screens: ['utility.cheque-printing'],
        how: [
          'Each press shows the next set: unprinted, printed, all. Ctrl+Enter alters the voucher; F4 changes the bank.',
        ],
      },
    ],
  },
  {
    id: 'company',
    title: 'Company screens',
    contexts: ['company'],
    where: 'Select Company, Company Creation / Alteration.',
    items: [
      {
        keys: ['Alt+C'],
        label: 'Alt+C (Select Company)',
        action: 'Create a company',
        where: 'Select Company.',
        how: ['Opens Company Creation.'],
      },
      {
        keys: ['Alt+S', 'Alt+T'],
        action: 'Load the sample company (1 year / 2 years)',
        where: 'Select Company.',
        tags: 'demo sample practise',
        how: [
          'Adds a sample garment manufacturer with masters and vouchers to practise on, opens it and goes to the Gateway.',
          'Alt+S loads one year, Alt+T two years.',
        ],
      },
      {
        keys: ['Alt+D'],
        label: 'Alt+D (company)',
        action: 'Delete the company',
        where: 'Company Alteration.',
        how: [
          'Asks “Delete company … and ALL its data?” (highlight on No). Take a backup first (Alt+Y → Backup).',
        ],
      },
      {
        keys: ['Alt+R'],
        label: 'Alt+R (company)',
        action: 'Create a Group Company',
        where: 'Company Creation.',
        tags: 'consolidate group',
        how: ['Opens Group Company creation: a company that adds up the books of its member companies.'],
      },
      {
        keys: ['Alt+X'],
        label: 'Alt+X (company)',
        action: 'Create a company from existing masters',
        where: 'Company Creation.',
        how: [
          'Makes a new company that copies the masters (ledgers, items …) of another one, without its vouchers.',
        ],
      },
    ],
  },
  {
    id: 'data',
    title: 'Data, sync and backup',
    contexts: ['data'],
    where: 'Alt+Y Data and Alt+Z Exchange screens.',
    items: [
      {
        keys: ['F7'],
        label: 'F7 (sync)',
        action: 'Get the latest data from the cloud',
        where: 'Data Synchronisation (cloud mode).',
        how: ['Downloads changes made on other computers.'],
      },
      {
        keys: ['F5', 'F6'],
        label: 'F5 / F6 (sync)',
        action: 'Keep mine / keep theirs for a conflict',
        where: 'Data Synchronisation.',
        tags: 'conflict',
        how: [
          'When the same record was changed here and on another computer, highlight the conflict line.',
          'F5 keeps your version, F6 takes the other computer’s version.',
        ],
      },
      {
        keys: ['F8'],
        label: 'F8 (sync)',
        action: 'Import the books kept in this browser',
        where: 'Data Synchronisation (cloud mode).',
        how: ['Copies the companies kept only in this browser into your cloud books.'],
      },
      {
        keys: ['m', 't'],
        label: 'M / T (conflicts)',
        action: 'Changed on another computer: keep mine / theirs',
        where: 'The “Changed on another computer” box.',
        how: ['M (or Enter) keeps your version, T keeps theirs. Alt+M / Alt+T do it for every conflict.'],
      },
      {
        keys: ['F6'],
        label: 'F6 (restore)',
        action: 'Automatic backups',
        where: 'Restore.',
        how: [
          'Shows the automatic daily backups; Enter restores the highlighted one, Alt+D deletes it, Alt+B backs up now.',
        ],
      },
      {
        keys: ['F12'],
        label: 'F12 (backup)',
        action: 'Configure automatic backups',
        where: 'Backup, Automatic Backups.',
        how: [
          'Turns the automatic daily backup on or off and sets how many days of backups to keep per company.',
        ],
      },
      {
        keys: ['Space', 'Alt+O'],
        label: 'Space / Alt+O (file field)',
        action: 'Choose a file',
        where: 'File fields in Restore and Import.',
        how: ['Opens the file picker. Enter does the same when no file is chosen yet.'],
      },
      {
        keys: ['Alt+T'],
        label: 'Alt+T (import)',
        action: 'Download a template (CSV or Excel)',
        where: 'Import Masters / Import Transactions (Alt+O → M / T), CSV or Excel format.',
        tags: 'template csv excel xlsx format',
        how: [
          'CSV: downloads an empty CSV with the right column headings.',
          'Excel (.xlsx): downloads Masters-Template.xlsx or Vouchers-Template.xlsx, with a sheet for each kind.',
          'Fill it in Excel, then choose the file and import.',
        ],
      },
      {
        keys: ['Alt+L'],
        label: 'Alt+L (import)',
        action: 'Excel import: show / hide Map Columns',
        where: 'Import Masters / Import Transactions, File format “Excel (.xlsx)”.',
        tags: 'excel xlsx map columns headings',
        how: [
          'Shows “Map Columns” for every sheet, to tell which column of your file holds which field. Press again to hide it.',
          'It opens by itself for a sheet whose headings differ from the template.',
          'Each sheet also has “Import as” (what the sheet holds) and “Rows with errors”: import the valid rows only, or nothing.',
        ],
      },
      {
        keys: ['Alt+B'],
        label: 'Alt+B (TallyVault)',
        action: 'Download an unencrypted backup',
        where: 'TallyVault.',
        how: [
          'Type the existing TallyVault password first, then Alt+B saves a backup of the company that is not encrypted.',
          'Keep that file safe: anyone can open it.',
        ],
      },
      {
        keys: ['Alt+R'],
        label: 'Alt+R (users)',
        action: 'User Roles',
        where: 'Users and Passwords.',
        how: [
          'Opens User Roles, where you decide what each role may see and do. Ctrl+D removes a user line.',
        ],
      },
      {
        keys: ['Alt+J'],
        label: 'Alt+J (forex)',
        action: 'Post the forex gain / loss journal',
        where: 'Forex Gain/Loss.',
        tags: 'currency exchange',
        how: [
          'Asks first, then posts a Journal that books the unadjusted exchange gain or loss. F6 opens Rates of Exchange.',
        ],
      },
      {
        keys: ['Alt+C'],
        label: 'Alt+C (version)',
        action: 'Edit Log: compare with the current version',
        where: 'An Edit Log version.',
        how: ['Shows the old version side by side with the current one. PgUp / PgDn move between versions.'],
      },
    ],
  },
];
