/**
 * Every red-flag rule, in the order the help page lists them (grouped by area). To add a rule: create
 * lib/insights/flags/rules/<id>.ts exporting a `FlagRule`, import it here, add its unit tests
 * (tests/unit/insights-flags-*.test.ts, a positive and a negative case), and add a row to
 * docs/modules/insights.md (id, severity, threshold, one-line meaning).
 */
import { alteredAfterCreation } from './rules/altered-after-creation';
import { alteredAfterGstFiled } from './rules/altered-after-gst-filed';
import { alteredAfterPayment } from './rules/altered-after-payment';
import { backDatedEntry } from './rules/back-dated-entry';
import { bankUnreconciled } from './rules/bank-unreconciled';
import { cancelledBills } from './rules/cancelled-bills';
import { cashLoanLimit } from './rules/cash-loan-limit';
import { cashPaymentLimit } from './rules/cash-payment-limit';
import { cashReceiptLimit } from './rules/cash-receipt-limit';
import { cashSalesNotDeposited } from './rules/cash-sales-not-deposited';
import { closedPeriodChange } from './rules/closed-period-change';
import { creditNoteAfterSale } from './rules/credit-note-after-sale';
import { deletedBills } from './rules/deleted-bills';
import { deletedMasters } from './rules/deleted-masters';
import { duplicateBillNumber } from './rules/duplicate-bill-number';
import { duplicatePayment } from './rules/duplicate-payment';
import { editBurst } from './rules/edit-burst';
import { editLogTampering } from './rules/edit-log-tampering';
import { employeeAddedAndPaid } from './rules/employee-added-and-paid-same-month';
import { expenseSpike } from './rules/expense-spike';
import { futureDatedEntry } from './rules/future-dated-entry';
import { journalMovesCash } from './rules/journal-moves-cash';
import { journalWriteOff } from './rules/journal-write-off';
import { largeDiscount } from './rules/large-discount';
import { manyCancellations } from './rules/many-cancellations';
import { negativeCash } from './rules/negative-cash';
import { negativeStock } from './rules/negative-stock';
import { newPartyLargeFirstPayment } from './rules/new-party-large-first-payment';
import { newPartyPaidSameDay } from './rules/new-party-paid-same-day';
import { openingBalanceChanged } from './rules/opening-balance-changed';
import { roundAmountPayments } from './rules/round-amount-payments';
import { salaryOutsidePayroll } from './rules/salary-outside-payroll';
import { saleBelowCost } from './rules/sale-below-cost';
import { splitUnderLimit } from './rules/split-under-limit';
import { stockWrittenOff } from './rules/stock-written-off';
import { supplierAdvanceUnadjusted } from './rules/supplier-advance-unadjusted';
import { supplierBankChanged } from './rules/supplier-bank-changed';
import { suspenseUsage } from './rules/suspense-usage';
import { unadjustedOnAccount } from './rules/unadjusted-on-account';
import { unusualHours } from './rules/unusual-hours';
import type { FlagRule } from './types';

export const FLAG_RULES: readonly FlagRule[] = [
  // Changes and deletions
  deletedBills,
  cancelledBills,
  alteredAfterCreation,
  alteredAfterPayment,
  alteredAfterGstFiled,
  backDatedEntry,
  futureDatedEntry,
  openingBalanceChanged,
  closedPeriodChange,
  editLogTampering,
  editBurst,
  manyCancellations,
  unusualHours,
  // Cash and payments
  cashPaymentLimit,
  cashReceiptLimit,
  cashLoanLimit,
  splitUnderLimit,
  duplicatePayment,
  roundAmountPayments,
  journalMovesCash,
  negativeCash,
  cashSalesNotDeposited,
  // Customers and suppliers
  supplierBankChanged,
  newPartyPaidSameDay,
  newPartyLargeFirstPayment,
  deletedMasters,
  journalWriteOff,
  unadjustedOnAccount,
  supplierAdvanceUnadjusted,
  // Bills
  duplicateBillNumber,
  largeDiscount,
  saleBelowCost,
  creditNoteAfterSale,
  suspenseUsage,
  expenseSpike,
  // Stock
  negativeStock,
  stockWrittenOff,
  // Salaries
  salaryOutsidePayroll,
  employeeAddedAndPaid,
  // Bank
  bankUnreconciled,
];

export function ruleById(id: string): FlagRule | undefined {
  return FLAG_RULES.find((r) => r.id === id);
}
