# Shivasha Finance & Accounting Engine

## Phase 1 — Double-entry journal foundation

The finance ledger is stored separately from the existing whole-document Business Platform record. This avoids using the current CRM/MIS PUT replacement flow for financial postings.

### API

- `GET /api/business-platform/finance/ledger` — returns the most recent 500 journal entries and account balances calculated from the complete account history.
- `POST /api/business-platform/finance/entries` — appends one validated journal transaction.

Both routes use the existing authenticated Business Platform router. Every journal record is scoped to `req.user.id`.

### Append-only and duplicate protection

- Every POST requires an idempotency key of at least 8 characters.
- A unique MongoDB compound index on `owner + idempotencyKey` rejects duplicate submissions.
- No update or delete endpoint is provided for journal entries.
- Corrections must be represented by a reversal and a replacement entry; the UI explicitly warns about this.
- The finance ledger is separate from the legacy business data document, so ordinary CRM data writes do not replace finance journal records.

### Double-entry transaction mapping

| Transaction | Debit | Credit |
|---|---|---|
| Opening Balance | Cash or Bank | Opening Balance Equity |
| Sales Invoice | Accounts Receivable | Sales Revenue |
| Customer Receipt | Cash or Bank | Accounts Receivable |
| Supplier Bill | Inventory Asset | Accounts Payable |
| Supplier Payment | Accounts Payable | Cash or Bank |
| Operating Expense | Operating Expenses | Cash or Bank |
| Brokerage Income | Brokerage Receivable | Brokerage Income |
| Brokerage Expense | Brokerage Expense | Brokerage Payable |
| Brokerage Received | Cash or Bank | Brokerage Receivable |
| Brokerage Paid | Brokerage Payable | Cash or Bank |
| Bank Transfer | Cash / Bank (direction selected by mode) | Bank / Cash |
| Sales Refund | Sales Returns | Cash or Bank |
| Purchase Return | Accounts Payable | Inventory Asset |

Each transaction creates equal debit and credit values. Monetary amounts are rounded to two decimal places.

### Current reports

The ledger summary derives cash, bank, receivables, payables, gross sales revenue, sales returns, net sales revenue, operating expenses, brokerage income and brokerage expense from journal account balances. The API summary uses the complete history; the UI displays the latest 500 entries.

### Important limitations / next work

- UPI, card, cheque and bank transfer are grouped under Bank until a proper bank reconciliation / clearing-account module is added.
- Receivables and payables are account-level totals; invoice-wise ageing, due dates, party subledgers and settlement allocation are next phase.
- Brokerage is not yet automatically posted from the existing Vehicle Desk brokerage register; controlled linking and duplicate prevention must be implemented next.
- Existing legacy Sales, Collections, Purchases and Expenses records are not automatically imported into this journal. Do not backfill them without an approved migration and reconciliation.
- This is an accounting foundation, not audited books, GST filing, tax advice or statutory compliance software.
- No payment gateway, external bank connection, production migration, deployment or merge is included.

## Verification

New tests cover balanced journal construction, invalid transaction rejection, idempotency/date validation, account balance summaries, and net sales after refunds. CI must pass on the latest branch head before this phase is considered verified.
