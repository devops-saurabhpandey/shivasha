import test from "node:test";
import assert from "node:assert/strict";
import { buildFinanceJournal, sanitizeFinanceEntry, summarizeFinanceLedger } from "../business/financeLedger.js";

test("finance journal creates balanced double entries for each transaction type", () => {
  const types = ["Sales Invoice","Customer Receipt","Supplier Bill","Supplier Payment","Operating Expense","Brokerage Income","Brokerage Expense","Brokerage Received","Brokerage Paid","Bank Transfer","Sales Refund","Purchase Return","Opening Balance"];
  for (const type of types) {
    const journal = buildFinanceJournal({ type, amount: 1234.56, mode: "Cash" });
    assert.ok(journal, type);
    assert.equal(journal.entries.reduce((sum, entry) => sum + entry.debit, 0), 1234.56);
    assert.equal(journal.entries.reduce((sum, entry) => sum + entry.credit, 0), 1234.56);
  }
});

test("finance journal rejects invalid type, mode and non-positive amount", () => {
  assert.equal(buildFinanceJournal({ type: "Random", amount: 10, mode: "Cash" }), null);
  assert.equal(buildFinanceJournal({ type: "Customer Receipt", amount: 0, mode: "Cash" }), null);
  assert.equal(buildFinanceJournal({ type: "Customer Receipt", amount: 10, mode: "Crypto" }), null);
  assert.equal(buildFinanceJournal({ type: "Bank Transfer", amount: 10, mode: "UPI" }), null);
});

test("finance entries require an idempotency key and valid date", () => {
  const valid = sanitizeFinanceEntry({ type: "Customer Receipt", amount: "500", mode: "UPI", idempotencyKey: "receipt-1234", date: "2026-12-03", counterparty: "Customer" }, "user-1");
  assert.equal(valid.amount, 500);
  assert.equal(valid.entries[0].account, "Bank");
  assert.equal(valid.entries[1].account, "Accounts Receivable");
  assert.equal(sanitizeFinanceEntry({ type: "Customer Receipt", amount: 500, mode: "Cash", date: "2026-12-03" }, "user-1"), null);
  assert.equal(sanitizeFinanceEntry({ type: "Customer Receipt", amount: 500, mode: "Cash", idempotencyKey: "duplicate", date: "bad-date" }, "user-1"), null);
});

test("ledger summary reports cash, bank, receivables and payables from journal balances", () => {
  const entries = [
    sanitizeFinanceEntry({ type: "Sales Invoice", amount: 1000, mode: "Other", idempotencyKey: "invoice-001", date: "2026-12-01" }, "user-1"),
    sanitizeFinanceEntry({ type: "Customer Receipt", amount: 400, mode: "Cash", idempotencyKey: "receipt-001", date: "2026-12-02" }, "user-1"),
    sanitizeFinanceEntry({ type: "Supplier Bill", amount: 300, mode: "Other", idempotencyKey: "bill-0001", date: "2026-12-02" }, "user-1"),
    sanitizeFinanceEntry({ type: "Operating Expense", amount: 100, mode: "UPI", idempotencyKey: "expense-001", date: "2026-12-03" }, "user-1")
  ];
  const summary = summarizeFinanceLedger(entries);
  assert.equal(summary.cash, 400);
  assert.equal(summary.bank, -100);
  assert.equal(summary.receivables, 600);
  assert.equal(summary.payables, 300);
  assert.equal(summary.totalDebits, summary.totalCredits);
  assert.equal(summary.balanced, true);
});


test("net sales deduct sales refunds from posted sales revenue", () => {
  const invoice = sanitizeFinanceEntry({ type: "Sales Invoice", amount: 1000, mode: "Other", idempotencyKey: "invoice-net-1", date: "2026-12-01" }, "user-1");
  const refund = sanitizeFinanceEntry({ type: "Sales Refund", amount: 150, mode: "Cash", idempotencyKey: "refund-net-1", date: "2026-12-02" }, "user-1");
  const summary = summarizeFinanceLedger([invoice, refund]);
  assert.equal(summary.salesRevenue, 1000);
  assert.equal(summary.salesReturns, 150);
  assert.equal(summary.netSalesRevenue, 850);
});
