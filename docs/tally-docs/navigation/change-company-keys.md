---
title: F3, Alt+F3 and Ctrl+F3: companies by key
description: Switch between loaded companies with F3, load another with Alt+F3, close one with Ctrl+F3, from any screen.
order: 70
keywords: [f3, alt+f3, ctrl+f3, change company, select company, shut company, switch, load, close]
screens: [company.select, company.change, company.shut]
keys: [F3, Alt+F3, Ctrl+F3, Enter, Esc]
---

Several companies can be **loaded** at once, as in TallyPrime: the factory and the shop, or last year's books and
this year's. One of them is the **current** company, whose name sits in the title strip. Three keys manage them
from any screen.

> **Why:** Comparing two companies or entering a bill in the other one should not mean closing everything first.

## The three keys

| Key       | Name           | Does                                                                                                                                                                                    |
| --------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `F3`      | Change Company | With more than one company loaded, shows the **List of Loaded Companies**; `Enter` makes the chosen one current. With only one loaded it opens Select Company instead.                  |
| `Alt+F3`  | Select Company | Shows **every** company in this browser or account. `Enter` loads the chosen one and makes it current; the others stay loaded.                                                          |
| `Ctrl+F3` | Shut Company   | With several loaded, a list asks which one to shut. With one loaded, shuts it at once (asking **Quit?** first if a screen holds unsaved input) and shows the Gateway's no-company menu. |

Shutting only closes the company for this session; nothing is deleted.

## Steps: work with two companies

1. On the Gateway press `Alt+F3`. The **Select Company** list opens with columns **Data Path/Name**, **Number** and
   **Period**. Type part of a name and press `Enter`. That company loads and becomes current.
2. Press `Alt+F3` again and pick the second company. Both now appear on the Gateway's left panel, the current one
   first.
3. Press `F3`. The **Change Company** list shows only the loaded ones. `Enter` switches. (You can also click the
   other company's line on the Gateway.)
4. When you are done with one, press `Ctrl+F3` and pick it. The other stays open.

![Change Company listing the loaded companies](/tally-doc/shots/navigation-change-company.webp)

> **Good to know:** The button bar on the Gateway shows `F3: Company`; on the Select, Change and Shut screens it
> shows the other two keys so you can hop between them. `Alt+K` → `S` / `G` / `H` are the same three actions from
> the menu.

## If something goes wrong

- **`F3` opened Select Company, not a list of loaded ones.** Only one company is loaded. Load another with
  `Alt+F3` first.
- **"No company is loaded — Select Company (Alt+F3)."** Nothing is loaded; press `Alt+F3`.
- **A company is marked "Encrypted Company … (TallyVault)".** It needs its TallyVault password; `Enter` asks for
  it. See [TallyVault](/tally/doc/company/tallyvault).

## Next steps

- [Select, change and shut companies](/tally/doc/company/select-change-shut) — The three screens in detail.
- [Create, alter and delete a company](/tally/doc/company/create-company) — Making and removing companies.
- [Keys that work everywhere](/tally/doc/navigation/keys-everywhere) — The rest of the general keys.
