/**
 * Keyboard Shortcuts data: keys that work everywhere (Shell, GlobalUtilityKeys, ToolsLayer),
 * the top menu, lists and menus, Yes/No boxes, the Gateway and the Help screens.
 */
import type { ShortcutGroup } from './types';

export const GENERAL_GROUPS: ShortcutGroup[] = [
  {
    id: 'start',
    title: 'Getting around (every screen)',
    contexts: ['all'],
    where: 'Every screen, unless the screen gives the key its own meaning.',
    items: [
      {
        keys: ['Enter'],
        action: 'Accept the field, open the item, drill down',
        how: [
          'In a form: checks the field and moves to the next one. On the last field it asks “Accept?”.',
          'In a menu or list: opens the highlighted item.',
          'In a report: opens the details of the highlighted line. At the last level it opens the voucher or master itself.',
        ],
      },
      {
        keys: ['Esc'],
        action: 'Go back / close the screen',
        tags: 'back cancel undo',
        how: [
          'If you typed in a field, the first Esc puts back what the field held before (in a list field it clears the typed search).',
          'The next Esc closes the screen. A form with changes asks “Quit?” first; other screens close at once.',
          'On the Gateway, Esc asks “Quit?” and leaves the accounts app (in cloud mode it saves first).',
        ],
      },
      {
        keys: ['Ctrl+Q'],
        action: 'Quit the screen',
        how: [
          'Closes the current screen like Esc, but without the “put back the field” step.',
          'If the screen holds unsaved input it asks “Quit?” first.',
          'On the Gateway it leaves the accounts app.',
        ],
      },
      {
        keys: ['Ctrl+A'],
        action: 'Accept / save the screen',
        tags: 'save',
        how: [
          'Works in every form: vouchers, masters, company, settings and dialog boxes.',
          'It checks every field. If one is wrong, the cursor goes to it.',
          'If all are fine, the form is saved at once, without the “Accept?” question.',
        ],
      },
      {
        keys: ['Ctrl+S'],
        action: 'Save all changes (to the cloud when signed in)',
        tags: 'sync upload',
        how: [
          'Local mode: confirms the books are saved in this browser.',
          'Cloud mode: uploads every change and tells you about conflicts.',
          'The first save of the day also takes an automatic backup (Alt+Y → Restore → F6 Automatic Backups).',
          'The “S: Save” button at the bottom does the same and shows how many changes are not saved yet.',
        ],
      },
      {
        keys: ['F2'],
        action: 'Change the current date',
        tags: 'date today',
        how: [
          'Opens “Change Date”. Type the date and press Enter.',
          'New vouchers take this date.',
          'Inside a voucher F2 changes only that voucher’s date. In reports F2 changes the report period or “as on” date.',
        ],
      },
      {
        keys: ['Alt+F2'],
        action: 'Change the period (From – To)',
        tags: 'period year dates',
        how: [
          'Opens “Change Period” with a From and a To date.',
          'Reports show the figures of this period. To may not be earlier than From.',
        ],
      },
      {
        keys: ['F3'],
        action: 'Change company',
        how: [
          'With more than one company loaded: shows the loaded companies; Enter makes the chosen one current.',
          'With only one loaded: opens Select Company.',
        ],
      },
      {
        keys: ['Alt+F3'],
        action: 'Select (load) another company',
        how: [
          'Opens the list of all companies. Enter loads the one you pick and makes it current.',
          'Companies already loaded stay loaded, so F3 can switch between them.',
        ],
      },
      {
        keys: ['Ctrl+F3'],
        action: 'Shut a company',
        tags: 'close company',
        how: [
          'With several companies loaded: a list asks which one to shut.',
          'With one loaded: shuts it at once (asking “Quit?” if a screen holds unsaved input) and goes to the Gateway.',
          'Shutting only closes the company; nothing is deleted.',
        ],
      },
      {
        keys: ['F11'],
        action: 'Company Features',
        tags: 'features gst tds payroll inventory enable',
        how: [
          'Opens the features of the current company: inventory, GST, TDS, TCS, payroll, cost centres, batches, job work and more.',
          'Turn a feature on to see its masters, voucher fields and reports. Ctrl+A saves.',
          'Needs an open company.',
        ],
      },
      {
        keys: ['F12'],
        action: 'Configure (settings)',
        tags: 'settings options',
        how: [
          'Opens settings such as single entry mode, Dr/Cr instead of By/To, and the vertical Balance Sheet.',
          'On some reports (Day Book, Trial Balance, Balance Sheet, Ledger Vouchers, Stock Summary …) F12 opens that report’s own options instead.',
          'Needs an open company.',
        ],
      },
      {
        keys: ['Ctrl+F1'],
        action: 'Keyboard shortcuts (this list)',
        tags: 'help keys',
        how: [
          'Opens this list from any screen.',
          'At the top it says what the screen you came from is for (“What is this screen?”), then its keys (“Keys on this screen”), then every shortcut.',
          'Type to filter, Up / Down to move, Enter to see how a key works.',
        ],
      },
    ],
  },
  {
    id: 'menus',
    title: 'Top menu',
    contexts: ['all'],
    where: 'Every screen (the menu bar at the top).',
    items: [
      {
        keys: ['Alt+K'],
        action: 'K: Company menu',
        tags: 'create alter select shut users roles vault features configure',
        how: [
          'Create, alter, select, shut or change company; create a Group Company or a company from masters.',
          'Users and Passwords, User Roles, Change User, TallyVault.',
          'Features (F11) and Configure (F12).',
        ],
      },
      {
        keys: ['Alt+Y'],
        action: 'Y: Data menu',
        tags: 'backup restore repair split sync exceptions',
        how: [
          'Backup, Restore, Repair, Split company data and Synchronisation Status.',
          'All Exceptions, Open Tally File (XML) and Export in Tally Format (XML).',
        ],
      },
      {
        keys: ['Alt+Z'],
        action: 'Z: Exchange menu (cloud sync)',
        tags: 'send receive cloud sync',
        how: [
          'Data Synchronisation shows what is waiting to be saved and any conflicts.',
          'Send saves to the cloud (same as Ctrl+S). Receive downloads the latest data (cloud mode only).',
        ],
      },
      {
        keys: ['Alt+G'],
        action: 'G: Go To — open any report or screen',
        tags: 'search find open',
        how: [
          'Opens a search box with every report and screen.',
          'Type part of a name (for example “ledger”), move with Up / Down and press Enter.',
          'The screen opens on top of the current one; Esc brings you back.',
        ],
      },
      {
        keys: ['Ctrl+G'],
        action: 'Switch To — like Go To, closing the current screen',
        how: [
          'The same search box as Alt+G, but the new screen replaces the current one.',
          'If the current screen holds unsaved input it asks “Quit?” first.',
        ],
      },
      {
        keys: ['Alt+O'],
        action: 'O: Import menu',
        tags: 'tally xml masters transactions bank statement restore',
        how: [
          'Open Tally File (XML) from TallyPrime / Tally.ERP 9.',
          'Import masters, transactions or a bank statement; restore a backup.',
          'On Bank Reconciliation and in file fields Alt+O has its own meaning (import statement / choose file).',
        ],
      },
      {
        keys: ['Alt+E'],
        action: 'E: Export menu',
        tags: 'excel pdf csv xml',
        how: [
          'Current (Ctrl+E), Others (several reports in one go), Masters, Transactions, Tally Format (XML) and Backup.',
          'On e-Invoice, e-Way Bill and ITC-04 Alt+E exports their JSON instead.',
        ],
      },
      {
        keys: ['Alt+M'],
        action: 'M: Share menu (e-mail, WhatsApp)',
        how: ['E-mail Current (Ctrl+M) and WhatsApp Current (Ctrl+Alt+W).'],
      },
      {
        keys: ['Alt+P'],
        action: 'P: Print menu',
        how: ['Current (Ctrl+P) and Multi Voucher printing (many vouchers in one PDF).'],
      },
      {
        keys: ['F1'],
        action: 'Help menu',
        how: [
          'Learn Tally (short lessons), Keyboard Shortcuts, Feature Guide, Glossary, Troubleshooting (Repair), Settings and About.',
        ],
      },
      {
        keys: ['Left', 'Right'],
        action: 'Next / previous drop-down menu',
        where: 'While a top-menu drop-down is open.',
        how: [
          'Right opens the next drop-down, Left the previous one (it wraps around).',
          'Ctrl+Left / Ctrl+Right jump to the first / last drop-down.',
          'Esc, or the same Alt key again, closes the drop-down.',
        ],
      },
    ],
  },
  {
    id: 'output',
    title: 'Export, print and share',
    contexts: ['all'],
    where: 'Every report and voucher.',
    items: [
      {
        keys: ['Ctrl+E'],
        action: 'Export the current report (a voucher: as PDF)',
        tags: 'excel xlsx pdf csv json xml html download',
        how: [
          'On a report: opens the Export box. Choose the format (Excel, PDF, CSV, JSON, XML, HTML), file name, page orientation and detail options, then Ctrl+A downloads the file.',
          'On a voucher: saves the voucher as a PDF straight away.',
          'On a screen with nothing to export you get a message.',
        ],
      },
      {
        keys: ['Ctrl+P'],
        action: 'Print the current report or voucher',
        tags: 'printer pdf',
        how: [
          'On a report: opens the Print box. P (or Enter) prints through the browser’s print preview; S saves a PDF.',
          'On a voucher: opens the voucher print preview (see “Print preview”).',
          'Pay Slip, Form 16A / 27D and POS print their own layout directly.',
        ],
      },
      {
        keys: ['Ctrl+M'],
        action: 'E-mail the current report or voucher',
        tags: 'mail send share',
        how: [
          'Makes a PDF of the report or voucher and opens your device’s share sheet.',
          'Where sharing a file is not possible, it downloads the PDF and opens an e-mail draft.',
        ],
      },
      {
        keys: ['Ctrl+Alt+W'],
        action: 'WhatsApp the current report or voucher',
        tags: 'whatsapp share send',
        how: [
          'Makes a PDF of the report or voucher and shares it to WhatsApp.',
          'Where sharing a file is not possible, it downloads the PDF and opens WhatsApp with a message.',
        ],
      },
    ],
  },
  {
    id: 'tools',
    title: 'Tools (any screen)',
    contexts: ['all'],
    where: 'Any screen.',
    items: [
      {
        keys: ['Ctrl+N'],
        action: 'Calculator',
        tags: 'calc sum',
        how: [
          'Opens the calculator pane at the bottom of the screen.',
          'Type a sum such as 1250*12+500 and press Enter. Start a line with + − * / to go on from the last result.',
          'Up / Down bring back earlier lines.',
          'Esc clears the line, then returns to the field you were in. Ctrl+N or Ctrl+Q hides the pane.',
        ],
      },
      {
        keys: ['Alt+C'],
        action: 'Calculator from an amount or quantity field',
        where: 'An amount or quantity field (when the field has no Alt+C of its own).',
        tags: 'calc',
        how: [
          'With the cursor in an amount or quantity field, Alt+C opens the calculator.',
          'Esc returns to the same field.',
        ],
      },
      {
        keys: ['Alt+4', 'Ctrl+4'],
        action: 'Type the currency symbol (₹)',
        where: 'Any text field.',
        tags: 'rupee symbol',
        how: ['Puts the company’s currency symbol (₹ unless the company uses another) where the cursor is.'],
      },
      {
        keys: ['Ctrl+O'],
        action: 'Related reports',
        tags: 'reports ledger item group',
        how: [
          'Lists the reports related to the ledger, stock item or group of the current screen, or of the master named in the field you are in.',
          'Enter opens the chosen report. Needs an open company.',
        ],
      },
      {
        keys: ['Alt+L'],
        action: 'Validate a GSTIN',
        tags: 'gst number check pan state',
        how: [
          'Opens a box to check a GSTIN (filled in from the field if it holds one).',
          'A valid GSTIN shows its State and PAN.',
          'In the Ledger form Alt+L also fills the GSTIN, State and PAN and sets the registration type to Regular.',
          'On the Excel import screen Alt+L shows Map Columns instead.',
        ],
      },
      {
        keys: ['Ctrl+K'],
        action: 'Display language',
        tags: 'language hindi',
        how: [
          'Shows the display language list. Only English is available now; other languages say “not available”.',
        ],
      },
      {
        keys: ['Ctrl+W'],
        action: 'Data entry language',
        tags: 'language',
        how: ['Shows the data entry language list. Only English is available now.'],
      },
      {
        keys: ['Ctrl+Alt+U'],
        action: 'Voucher No. details',
        where: 'While entering a voucher.',
        tags: 'voucher number numbering unused duplicate',
        how: [
          'Shows the numbering method, last and next number, duplicates and unused numbers of this voucher type.',
          'Enter on an unused number puts it into the voucher.',
        ],
      },
      {
        keys: ['Ctrl+Alt+R'],
        action: 'Rewrite data (rebuild and check)',
        tags: 'repair rebuild integrity',
        how: [
          'Asks “Rewrite data?”. Yes rebuilds the indexes of the current company and checks it for problems.',
          'A message gives the result and a screen lists any problems found. Needs an open company.',
        ],
      },
      {
        keys: ['Ctrl+Alt+N'],
        action: 'Notifications',
        how: ['Opens the Notifications screen (messages about the app and your data).'],
      },
      {
        keys: ['Ctrl+Alt+B'],
        action: 'Build information',
        tags: 'version',
        how: [
          'Opens Build Information: version, modules, and details of this computer and the open company.',
        ],
      },
      {
        keys: ['Ctrl+Alt+T'],
        action: 'TDL & add-on details',
        how: ['Opens the TDL & Add-On Details screen (lists the built-in modules).'],
      },
    ],
  },
  {
    id: 'lists',
    title: 'Lists, menus and pickers',
    contexts: ['list'],
    where: 'Every pop-up list, picker and menu (List of Ledgers, Go To, Gateway menus …).',
    items: [
      {
        keys: [],
        label: 'Typing',
        action: 'Filter the list',
        tags: 'search find',
        how: [
          'Just type: the list shows the names that match. Names starting with the text come first, then names with a word starting with it, then names containing it.',
          'The highlight jumps to the first match.',
        ],
      },
      {
        keys: ['Up', 'Down'],
        action: 'Move the highlight one line',
        how: ['Moves the highlight up or down one entry.'],
      },
      {
        keys: ['PageUp', 'PageDown'],
        action: 'Move a page in a list; first / last in a menu',
        how: [
          'In a list field or picker: moves 15 entries (10 in bill-wise and cost-centre cells).',
          'In menus and the voucher type list: goes to the first / last item.',
        ],
      },
      {
        keys: ['Ctrl+Home', 'Ctrl+End'],
        action: 'First / last entry of a list',
        how: ['Jumps to the first or the last entry of the list.'],
      },
      {
        keys: ['Home', 'End'],
        action: 'First / last item of a menu',
        how: [
          'In menus and the F10 Other Vouchers list: first or last item.',
          'In a text field they move the text cursor instead.',
        ],
      },
      {
        keys: ['Enter'],
        action: 'Pick the highlighted entry',
        how: [
          'Puts the highlighted entry in the field (or opens it in a menu).',
          'An empty optional field takes “None”. With no match the cursor stays, except in fields that accept new text.',
        ],
      },
      {
        keys: ['Backspace'],
        action: 'Delete a typed letter; on an empty field go back',
        how: [
          'Removes the last letter you typed.',
          'In a form field that is already empty it moves back to the previous field.',
        ],
      },
      {
        keys: ['Esc'],
        action: 'Clear the typed search, then close',
        how: [
          'The first Esc clears what you typed and keeps the old value. The next Esc closes the list or goes back.',
        ],
      },
      {
        keys: ['Alt+C'],
        action: 'Create a master from a list',
        tags: 'new ledger item create',
        how: [
          'In a field that lists masters (ledgers, groups, items, units …), Alt+C opens the creation form.',
          'What you typed becomes the name. After Ctrl+A the new master is put into the field.',
        ],
      },
      {
        keys: [],
        label: 'Highlighted letter',
        action: 'Open a menu item by its letter',
        tags: 'hotkey hot key',
        how: [
          'Each menu item has one highlighted letter. Press it to open the item at once.',
          'In the List of Masters the letters work only before you start typing.',
        ],
      },
      {
        keys: ['Alt+Enter'],
        action: 'Open / close a group in Go To',
        where: 'Go To (Alt+G) and Switch To (Ctrl+G).',
        how: [
          'On a group heading, Enter opens the group and moves into it; Alt+Enter opens or closes it without moving.',
        ],
      },
      {
        keys: ['Tab', 'Shift+Tab'],
        action: 'Next / previous entry in Go To',
        where: 'Go To (Alt+G) and Switch To (Ctrl+G).',
        how: ['Work like Down and Up.'],
      },
    ],
  },
  {
    id: 'confirm',
    title: 'Yes / No boxes',
    contexts: ['all'],
    where: 'Every question box: “Accept?”, “Quit?”, “Delete?” …',
    items: [
      { keys: ['y'], action: 'Answer Yes', how: ['Answers Yes at once.'] },
      { keys: ['n', 'Esc'], action: 'Answer No', how: ['Answers No at once.'] },
      {
        keys: ['Enter', 'Space'],
        action: 'Answer the highlighted button',
        how: [
          'Answers whichever button is highlighted.',
          'It starts on Yes for “Accept?” and “Quit?”, but on No for “Delete?”, “Cancel this voucher?” and warnings, so a stray Enter never deletes anything.',
        ],
      },
      {
        keys: ['Left', 'Right'],
        action: 'Move between Yes and No',
        how: [
          'Left / Right (also Up / Down and Tab) move the highlight between Yes and No. Ctrl+A also means Yes.',
        ],
      },
    ],
  },
  {
    id: 'gateway',
    title: 'Gateway of Tally',
    contexts: ['gateway'],
    where: 'The Gateway of Tally (the main menu).',
    items: [
      {
        keys: ['c'],
        action: 'Create a master (no company: Create Company)',
        how: [
          'Opens the List of Masters to create a ledger, group, stock item …',
          'With no company open, C creates a company.',
        ],
      },
      {
        keys: ['a'],
        action: 'Alter a master',
        how: ['Opens the List of Masters to change an existing master.'],
      },
      {
        keys: ['h'],
        action: 'Chart of Accounts',
        how: ['Shows every group, ledger, voucher type, item … as a list you can open and change.'],
      },
      {
        keys: ['v'],
        action: 'Vouchers (enter transactions)',
        tags: 'entry sales purchase',
        how: [
          'Opens voucher entry with the voucher type you used last (Sales the first time).',
          'Inside, F4–F10 switch the voucher type.',
        ],
      },
      { keys: ['k'], action: 'Day Book', how: ['Every voucher of the period, newest at the bottom.'] },
      {
        keys: ['n'],
        action: 'Banking',
        how: ['Bank reconciliation, cheque register, post-dated cheques, deposit slip.'],
      },
      { keys: ['b'], action: 'Balance Sheet', how: ['What the business owns and owes on the current date.'] },
      {
        keys: ['p'],
        action: 'Profit & Loss A/c',
        how: ['Income and expenses of the period, and the profit.'],
      },
      {
        keys: ['s'],
        action: 'Stock Summary (no company: Select Company)',
        how: ['Quantity and value of every stock item.', 'With no company open, S opens Select Company.'],
      },
      {
        keys: ['r'],
        action: 'Ratio Analysis (no company: Restore Backup)',
        how: [
          'Key ratios: working capital, current ratio, gross profit % …',
          'With no company open, R restores a backup.',
        ],
      },
      {
        keys: ['d'],
        action: 'Display More Reports',
        how: [
          'Every other report: Trial Balance, account books, outstandings, GST, TDS, payroll, exceptions …',
        ],
      },
      {
        keys: ['o'],
        action: 'Dashboard',
        how: ['Tiles with the main figures; Enter on a tile opens its report.'],
      },
      {
        keys: ['l', '2'],
        action: 'Load a sample company (no company open)',
        tags: 'demo sample',
        how: ['L loads a one-year sample garment company to practise on; 2 loads a two-year sample.'],
      },
      {
        keys: ['q'],
        action: 'Quit',
        how: ['Leaves the accounts app (with a company open it asks “Quit?” first).'],
      },
    ],
  },
  {
    id: 'help',
    title: 'Help screens',
    contexts: ['help'],
    where: 'Keyboard Shortcuts, Feature Guide, Learn Tally and Glossary (F1).',
    items: [
      {
        keys: [],
        label: 'Typing',
        action: 'Filter the list',
        screens: ['help.shortcuts', 'help.features', 'help.glossary'],
        how: [
          'Type a key (“Ctrl+E”, “F5”) to find that key, or words (“bank date”, “delete”) to find what you want to do.',
          'Esc clears the text; the next Esc goes back.',
        ],
      },
      { keys: ['Up', 'Down'], action: 'Move the highlight', how: ['PgUp / PgDn move ten lines.'] },
      {
        keys: ['Enter'],
        action: 'Show how it works / open the feature',
        how: [
          'Keyboard Shortcuts: opens or closes the explanation of the highlighted key (a click does the same).',
          'Feature Guide: opens the highlighted feature’s screen.',
          'Learn Tally: starts the highlighted lesson. It stays at the bottom of the window while you work; its task is ticked by itself when you do it.',
        ],
      },
      {
        keys: ['Alt+F1'],
        action: 'Show every explanation (Detailed / Condensed)',
        screens: ['help.shortcuts'],
        how: ['Opens the explanation of every key at once; press again to close them.'],
      },
      {
        keys: ['Alt+L'],
        action: 'Open the Glossary',
        screens: ['help.learn'],
        tags: 'words meaning',
        how: ['Learn Tally: opens the Glossary, the accounting words in plain English.'],
      },
      {
        keys: ['Alt+R'],
        action: 'Start the lessons again',
        screens: ['help.learn'],
        tags: 'reset progress lessons',
        how: ['Learn Tally: asks first, then clears every ✓ and goes back to lesson 1.'],
      },
      {
        keys: ['Alt+X'],
        action: 'Close the lesson panel',
        screens: ['help.learn'],
        tags: 'close tour dock keyboard',
        how: [
          'Learn Tally, while a lesson is open at the bottom of the window: closes that panel (the same as its ✕). F1 → Learn Tally → Enter opens it again.',
        ],
      },
    ],
  },
];
