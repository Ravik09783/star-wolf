---
title: Saving, going back and undoing
description: Ctrl+A saves a form, Esc puts back a field and then leaves, Ctrl+Q quits a screen, Ctrl+S saves everything; how to undo a mistake.
order: 100
keywords: [save, accept, ctrl+a, esc, ctrl+q, ctrl+s, back, undo, quit, mistake, galti, wapas]
keys: [Ctrl+A, Enter, Esc, Ctrl+Q, Ctrl+S, Backspace]
---

There are two kinds of saving in the app. **Accepting** a form (`Ctrl+A`) writes that one voucher, master or
setting into the books. **Save** (`Ctrl+S`, or the **S: Save** slot at the bottom) marks all changes as saved and,
in cloud mode, uploads them. Going back is always `Esc`.

> **Good to know:** Every accepted form is already written to this browser's store. You cannot lose an accepted
> voucher by closing the tab. `Ctrl+S` matters for the cloud copy and for the daily automatic backup.

## Accept a form

| Way                            | What happens                                                                                                                                          |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Ctrl+A` anywhere in the form  | Every field is checked. If one is wrong the cursor jumps to it and the message line says why. If all is fine it is saved at once, without a question. |
| `Enter` through the last field | The box **Accept ?** opens with Yes highlighted. `Y` or `Enter` saves; `N` returns to the form.                                                       |
| `A: Accept` on the button bar  | The same as `Ctrl+A` (click it).                                                                                                                      |

After saving, the message line confirms ("Ledger created", "Receipt No. 33 altered.", "Company features saved.")
and the form closes or clears for the next entry.

## Go back

| Key / press                   | What happens                                                                                                                         |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `Esc` in a field you typed in | Puts back what the field held before you typed (in a list field it clears the typed search). This is the app's **undo** for a field. |
| `Esc` again                   | Closes the screen. A form with changes asks **Quit ?** first; a report or menu closes at once.                                       |
| `Esc` on the Gateway          | Asks **Quit ?** and leaves the accounts app (in cloud mode it saves first).                                                          |
| `Ctrl+Q`                      | Closes the screen like `Esc`, but without the "put back the field" step. Asks **Quit ?** if the screen holds unsaved input.          |
| `Backspace` in an empty field | Moves back to the previous field.                                                                                                    |
| `✕` in the title strip        | The same as `Esc`.                                                                                                                   |

## Save everything (Ctrl+S)

- **Local mode**: confirms the books are saved in this browser ("Everything is already saved." when there is
  nothing to do) and clears the count on **S: Save**.
- **Cloud mode**: uploads every unsaved record now and tells you about conflicts. Changes are uploaded by
  themselves anyway, 1.5 seconds after your last edit; `Ctrl+S` just does not wait.
- The first save of the day also takes an automatic backup of each company
  ([Backup and restore](/tally/doc/company/backup-restore)).
- `Alt+Z` → `S` (Send) is the same action from the menu.

## Undo a mistake after saving

There is no "undo" button for a saved record. Instead:

1. **A wrong voucher**: open it from the Day Book (`K`, `Enter` on the line), correct it and `Ctrl+A`. `Alt+D`
   deletes it; `Alt+X` cancels it (the number stays, the amounts go).
2. **A wrong master**: Gateway → `A` (Alter), pick it, fix it, `Ctrl+A`. `Alt+D` deletes a master that is not used.
3. **A wrong setting** (`F11`, `F12`, company details): open the same screen and change it back.
4. **Many wrong entries**: restore the last backup or an automatic backup.
5. **Who changed what**: with the Edit Log on, every earlier version of a voucher or master is kept and can be
   compared with the current one ([Edit Log](/tally/doc/company/edit-log)).

## If something goes wrong

- **`Ctrl+A` jumps to a field and nothing saves.** Read the message line: that field is wrong or empty
  ("Company Name cannot be empty", "Password of Priya and its confirmation do not match").
- **`Esc` does not close the screen.** The first `Esc` only restored the field. Press it again.
- **"Quit ?" appeared and you want to keep typing.** `N`.
- **The S: Save count never reaches zero in cloud mode.** Look at the sync state: `Offline` or `Sync error`.
  See [Cloud sync](/tally/doc/company/cloud-sync).

## Next steps

- [Yes / No boxes](/tally/doc/navigation/yes-no-boxes) — Accept?, Quit? and Delete? in detail.
- [Cloud sync](/tally/doc/company/cloud-sync) — What Save does when you are signed in.
- [Edit Log](/tally/doc/company/edit-log) — The history that makes mistakes traceable.
