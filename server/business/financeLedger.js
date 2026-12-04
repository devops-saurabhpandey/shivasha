const PAYMENT_MODES = ["Cash", "UPI", "Bank Transfer", "Card", "Cheque", "Other"];
const TRANSACTION_TYPES = [
  "Sales Invoice", "Customer Receipt", "Supplier Bill", "Supplier Payment",
  "Operating Expense", "Brokerage Income", "Brokerage Expense",
  "Brokerage Received", "Brokerage Paid", "Bank Transfer", "Sales Refund", "Purchase Return", "Opening Balance"
];

const cleanText = (value, max = 160) => typeof value === "string" ? value.trim().slice(0, max) : "";
const roundMoney = value => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
const cashAccount = mode => mode === "Cash" ? "Cash" : "Bank";

export function buildFinanceJournal(input = {}) {
  const type = TRANSACTION_TYPES.includes(input.type) ? input.type : "";
  const amount = roundMoney(Number(input.amount));
  const mode = PAYMENT_MODES.includes(input.mode) ? input.mode : "";
  if (!type || !Number.isFinite(amount) || amount <= 0 || amount > 100000000000 || !mode) return null;
  if (type === "Bank Transfer" && !["Cash", "Bank Transfer"].includes(mode)) return null;

  const liquid = cashAccount(mode);
  let debitAccount = "";
  let creditAccount = "";
  switch (type) {
    case "Sales Invoice": debitAccount = "Accounts Receivable"; creditAccount = "Sales Revenue"; break;
    case "Customer Receipt": debitAccount = liquid; creditAccount = "Accounts Receivable"; break;
    case "Supplier Bill": debitAccount = "Inventory Asset"; creditAccount = "Accounts Payable"; break;
    case "Supplier Payment": debitAccount = "Accounts Payable"; creditAccount = liquid; break;
    case "Operating Expense": debitAccount = "Operating Expenses"; creditAccount = liquid; break;
    case "Brokerage Income": debitAccount = "Brokerage Receivable"; creditAccount = "Brokerage Income"; break;
    case "Brokerage Expense": debitAccount = "Brokerage Expense"; creditAccount = "Brokerage Payable"; break;
    case "Brokerage Received": debitAccount = liquid; creditAccount = "Brokerage Receivable"; break;
    case "Brokerage Paid": debitAccount = "Brokerage Payable"; creditAccount = liquid; break;
    case "Bank Transfer":
      if (mode === "Cash") { debitAccount = "Bank"; creditAccount = "Cash"; }
      else { debitAccount = "Cash"; creditAccount = "Bank"; }
      break;
    case "Sales Refund": debitAccount = "Sales Returns"; creditAccount = liquid; break;
    case "Purchase Return": debitAccount = "Accounts Payable"; creditAccount = "Inventory Asset"; break;
    case "Opening Balance": debitAccount = liquid; creditAccount = "Opening Balance Equity"; break;
    default: return null;
  }

  return {
    type, amount, mode,
    entries: [
      { account: debitAccount, debit: amount, credit: 0 },
      { account: creditAccount, debit: 0, credit: amount }
    ]
  };
}

export function sanitizeFinanceEntry(input = {}, ownerId = "") {
  const journal = buildFinanceJournal(input);
  const idempotencyKey = cleanText(input.idempotencyKey, 100);
  const date = typeof input.date === "string" && Number.isFinite(Date.parse(input.date))
    ? new Date(input.date).toISOString() : "";
  if (!journal || !idempotencyKey || idempotencyKey.length < 8 || !date || !ownerId) return null;
  return {
    owner: ownerId,
    idempotencyKey,
    transactionId: cleanText(input.transactionId, 100) || idempotencyKey,
    date,
    type: journal.type,
    amount: journal.amount,
    mode: journal.mode,
    counterparty: cleanText(input.counterparty, 160),
    reference: cleanText(input.reference, 100),
    memo: cleanText(input.memo, 500),
    entries: journal.entries
  };
}

export function summarizeFinanceLedger(entries = []) {
  const balances = {};
  let totalDebits = 0;
  let totalCredits = 0;
  for (const transaction of Array.isArray(entries) ? entries : []) {
    for (const entry of Array.isArray(transaction.entries) ? transaction.entries : []) {
      const debit = roundMoney(Number(entry.debit) || 0);
      const credit = roundMoney(Number(entry.credit) || 0);
      balances[entry.account] = roundMoney((balances[entry.account] || 0) + debit - credit);
      totalDebits = roundMoney(totalDebits + debit);
      totalCredits = roundMoney(totalCredits + credit);
    }
  }
  const balance = account => roundMoney(balances[account] || 0);
  return {
    balances,
    totalDebits,
    totalCredits,
    balanced: Math.abs(totalDebits - totalCredits) < 0.01,
    cash: balance("Cash"),
    bank: balance("Bank"),
    receivables: balance("Accounts Receivable") + balance("Brokerage Receivable"),
    payables: -balance("Accounts Payable") - balance("Brokerage Payable"),
    salesRevenue: -balance("Sales Revenue"),
    salesReturns: balance("Sales Returns"),
    netSalesRevenue: roundMoney(-balance("Sales Revenue") - balance("Sales Returns")),
    operatingExpenses: balance("Operating Expenses"),
    brokerageIncome: -balance("Brokerage Income"),
    brokerageExpense: balance("Brokerage Expense")
  };
}

export const FINANCE_TRANSACTION_TYPES = TRANSACTION_TYPES;
