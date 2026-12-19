---
title: PF and ESI
description: How the app works out EPF, EPS, EDLI, admin charges and ESI, the PF Monthly Statement with the ECR file, and the ESI contribution with the MC file.
order: 110
keywords: [pf, epf, eps, edli, provident fund, ecr, ecr file, uan, epfo, wage ceiling, 25000, labour codes, esi, esic, mc template, ip number, employee state insurance, 21000]
goto: [PF Monthly Statement, PF ECR File, ESI Monthly Contribution]
screens: [report.pf-monthly, report.esi-monthly]
keys: [Alt+G, F2, F8, Enter, Ctrl+E, Ctrl+P, Esc]
---

**PF** (Provident Fund, run by EPFO) and **ESI** (Employee State Insurance, run by ESIC) are cut from the salary
every month, and you add your own share. With _Enable Payroll Statutory_ on, the PF and ESI pay heads follow the
rules below by themselves; you only check the statements and upload the files.

> **Why:** EPFO wants an **ECR** text file and ESIC a monthly **MC** sheet. The app makes both from the month's
> payroll voucher with one key, `F8`, so nothing is typed twice.

## How PF is worked out

| Step | Rule the app uses (by the wage month)                                                                                                                                                    |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **PF wages** = the pay heads in the PF head's formula (Basic Pay + DA).                                                                                                                  |
| 2    | **Labour Codes, from 21-Nov-2025**: if Basic + DA is less than half the month's gross earnings, PF wages are raised to half the gross (November 2025 is counted from the 21st, by days). |
| 3    | **Wage ceiling**: ₹15,000 up to 16-Sep-2026, ₹25,000 from 17-Sep-2026. September 2026 is split: 1–16 Sep at ₹15,000, 17–30 Sep at ₹25,000, in one ECR.                                   |
| 4    | **Employee's PF** (A/c 1) = 12% of EPF wages.                                                                                                                                            |
| 5    | **Employer's EPS** (A/c 10) = 8.33% of wages up to the ceiling (₹1,250 at most before 17-Sep-2026, ₹2,083 after). Nil after the employee turns 58, or when _EPS applicable_ is No.       |
| 6    | **Employer's EPF** (A/c 1) = employer's 12% − EPS.                                                                                                                                       |
| 7    | **EDLI** (A/c 21) = 0.5% of wages up to the ceiling (₹75 / ₹125 at most). **EDLI admin** (A/c 22) is nil.                                                                                |
| 8    | **Admin charges** (A/c 2) = 0.5% of EPF wages, at least ₹500 a month for the establishment.                                                                                              |
| 9    | Every amount is rounded to the nearest rupee.                                                                                                                                            |

Worked examples the app produces:

| Month          | PF wages                                                  | Employee PF |   EPS | Employer EPF | EDLI |
| -------------- | --------------------------------------------------------- | ----------: | ----: | -----------: | ---: |
| October 2026   | ₹30,000 basic → capped at ₹25,000                         |       3,000 | 2,083 |          917 |  125 |
| September 2026 | ₹20,000 basic → 17,333 after the split                    |       2,080 | 1,444 |          636 |   87 |
| December 2025  | Basic ₹10,000 of ₹30,000 gross → ₹15,000 (half the gross) |       1,800 | 1,250 |          550 |   75 |

## PF Monthly Statement and the ECR file

1. `Alt+G` → **PF Monthly Statement** (or **PF ECR File**, which opens the same report). Or Payroll Reports → `U`
   Statutory Reports → `P`.
2. The month of the current date opens. Press `F2` to pick another month.
3. Check the columns: Name of Employee, UAN, Gross Wages, EPF / EPS / EDLI Wages, EPF (employee's), EPS (A/c 10),
   EPF-EPS (employer's), NCP Days, EDLI (A/c 21) and Admin (A/c 2). The foot shows the account totals and the
   **Total challan**.
4. Press `F8` (**ECR File**). The browser downloads `ECR_<establishment code>_<YYYYMM>.txt`.
5. Upload it on the EPFO unified portal (ECR upload), then pay the challan and note the **TRRN**.

`Enter` on a row opens that employee's [pay slip](/tally/doc/payroll/pay-slip).

![PF Monthly Statement with its columns and the F8 ECR File button](/tally-doc/shots/payroll-pf-monthly.webp)

The ECR file has one line per member with a UAN, 11 fields joined by `#~#`, whole rupees, no header: UAN, member
name in capitals, gross wages, EPF wages, EPS wages, EDLI wages, EPF contribution, EPS contribution, EPF−EPS
difference, NCP days (days not paid), refund of advances. November 2026 of the
[garment unit example](/tally/doc/payroll/garment-factory-example):

```text filename="ECR_MHBAN0012345000_202611.txt"
100200300403#~#PRIYA NAIR#~#108000#~#25000#~#25000#~#25000#~#3000#~#2083#~#917#~#0#~#0
100200300402#~#RAMESH YADAV#~#26400#~#22000#~#22000#~#22000#~#2640#~#1833#~#807#~#0#~#0
100200300401#~#SUNITA DEVI#~#20000#~#14000#~#14000#~#14000#~#1680#~#1166#~#514#~#2#~#0
```

Its challan: A/c 1 ₹9,558 + A/c 2 ₹500 (the ₹305 of admin charges raised to the minimum) + A/c 10 ₹5,082 + A/c 21
₹305 + A/c 22 ₹0 = **₹15,445**.

> **Good to know:** A member without a **UAN** is left out of the ECR file. Enter the UAN on the
> [employee](/tally/doc/payroll/employees) and press `F8` again.

## How ESI is worked out

| Rule                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An employee whose gross wages for the month are **up to ₹21,000** is covered.                                                                                                               |
| Employee pays **0.75%**, employer **3.25%** of the gross wages, each rounded **up** to the next rupee.                                                                                      |
| No employee share when the average daily wage (gross ÷ days paid) is **₹176 or less**; the employer still pays 3.25%.                                                                       |
| Contribution periods are **April–September** and **October–March**. Someone covered in the first month of a period stays covered to its end, even if a raise takes the gross above ₹21,000. |
| ESI is on the earnings above the ESI line in Salary Details (Basic, HRA, piece rate, overtime).                                                                                             |

Example: Sunita's November gross is ₹20,000 → employee ₹150, employer ₹650.

## ESI Monthly Contribution and the MC file

1. `Alt+G` → **ESI Monthly Contribution** (or Statutory Reports → `E`). `F2` changes the month.
2. Columns: Name of Employee, IP Number, Days Paid, Total Monthly Wages, Employee's Contribution, Employer's
   Contribution, Total, Reason Code, Last Working Day.
3. Press `F8` (**MC Template**). The browser downloads `ESI_MC_<employer code>_<YYYYMM>.csv` with ESIC's six
   columns: IP Number, IP Name, No of Days for which wages paid, Total Monthly Wages, Reason Code for Zero working
   days, Last Working Day.
4. Upload it on the ESIC portal (monthly contribution upload) and pay the challan.

```text filename="ESI_MC_31000123450000999_202611.csv"
IP Number (10 Digits),IP Name ( Only alphabets and space ),No of Days for which wages paid/payable during the month,Total Monthly Wages,Reason Code for Zero workings days(numeric only; provide 0 for all other reasons- Click on the link for reference),Last Working Day( Format DD/MM/YYYY  or DD-MM-YYYY)
3100123456,Sunita Devi,28,20000,0,
```

## If something goes wrong

- **"No PF contributions in this period."** No payroll voucher in that month, or the pay heads have no statutory
  type. Press `F2` or check the [pay heads](/tally/doc/payroll/pay-heads).
- **PF is on the full basic above the ceiling.** _Restrict contribution to ceiling_ is `No` in
  [Payroll Statutory Details](/tally/doc/payroll/statutory-details).
- **EPS is zero for one person.** The date of birth makes him 58 or older, or _EPS applicable_ is `No`.
- **ESI is zero for someone earning ₹16,000.** The ESI line sits above Basic Pay in Salary Details, so it saw no
  earnings. Move the earnings up.

## Next steps

- [Pay PF, ESI, PT and TDS](/tally/doc/payroll/statutory-payments) — Pay the challan from the books.
- [Payroll Statutory Details](/tally/doc/payroll/statutory-details) — Codes, rates and the ceiling.
- [Professional tax](/tally/doc/payroll/professional-tax) — The other monthly deduction.
