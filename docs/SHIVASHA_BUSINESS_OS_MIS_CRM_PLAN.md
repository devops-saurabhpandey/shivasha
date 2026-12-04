# SHIVASHA Business OS — Integrated MIS, CRM & Operations Plan

## Decision
Extend the existing SHIVASHA Business Platform. Do not create a duplicate CRM, MIS app, repository, or disconnected database. Reuse the authenticated account context, existing Business Platform navigation, existing business-platform API, and account-level MIS entry point.

## Pilot and product direction
- Pilot: KTL Pvt. Ltd. (vehicle/dealer operations).
- Product: a configurable multi-business SaaS suite for later onboarding of other small and medium businesses.
- Architecture: Shared Core identity, tenant/account-scoped data, role-based access, audit trail, and a common API.
- Existing code remains the compatibility baseline. Migrate incrementally; do not discard existing CRM leads, campaigns, sales, or workflows.

## Product modules
1. CRM: contacts, companies, leads, lead source, consent, owner, pipeline stage, notes, tasks, reminders, activity timeline, duplicate checks.
2. Sales: quotations, orders, invoices/receipts references, payment status, returns/cancellations, sales attribution.
3. MIS: KPI dashboard, daily/monthly summaries, employee-wise and source-wise performance, funnel conversion, exportable reports.
4. Finance: income, expense, receivables, payables, cash/bank ledger references, commission payable/receivable, profit reports based only on verified entries.
5. Demand & Supply: demand requests, required item/service, quantity, location, target price, required-by date; supplier offers, available quantity, offered price, delivery terms, match status.
6. Brokerage: deal record linking buyer demand and supplier offer, broker/agent, agreed brokerage type (fixed or percentage), rate, payer, due event, earned/paid/outstanding status, evidence and audit history.
7. Inventory & Purchase: item catalogue, stock movements, purchase orders, supplier records, reorder alerts. Avoid negative stock unless explicitly authorized.
8. HRM: employee directory, role assignment, attendance and payroll summaries; sensitive payroll access restricted by role.
9. Master Dashboard: cross-module KPIs scoped to the signed-in tenant and permitted role.

## Core data relationships
- Tenant/account owns all business records.
- A contact/company can have multiple leads and deals.
- A lead can convert into a quotation/order without losing its activity history.
- Demand records can be matched to one or more supplier offers.
- A brokerage record must reference a deal and define who pays, when it is earned, and whether it is settled.
- Every financial amount stores currency (INR by default for the pilot), amount, status, transaction date, and source reference.
- Store timestamps in UTC and render in the user's local timezone.
- Use stable server-generated IDs; do not rely on browser timestamps as permanent identifiers.

## Delivery sequence
### Phase 0 — Baseline and safety
- Confirm branch, current routes, existing models, and current frontend navigation.
- Preserve existing CRM/MIS functionality and existing account data.
- Establish tests and migration/rollback notes before schema changes.

### Phase 1 — CRM + MIS foundation
- Make server persistence authoritative; local storage may be a temporary cache only.
- Add CRM owner, follow-up date, consent/opt-out, activity timeline, and task support.
- Expand MIS from current leads/products/orders to accurate account-scoped KPIs.
- Provide CSV export and empty/error/loading states.

### Phase 2 — KTL sales operations
- Configure vehicle/dealer fields without hard-coding KTL-specific assumptions into the shared core.
- Add enquiry → qualified → quotation → order → completed/lost workflow.
- Track vehicle/item, dealership/outlet, customer, assigned employee, sale amount, and verified payment status.

### Phase 3 — Demand & Supply
- Add demand and supplier-offer records, matching, negotiation status, fulfilment status, and reports.
- Support manual matching first; automated recommendations only after data quality is validated.

### Phase 4 — Brokerage + Finance
- Calculate fixed or percentage brokerage with explicit payer and agreed basis.
- Separate quoted, earned, invoiced, paid, reversed, and outstanding amounts.
- Prevent duplicate commission settlement; keep immutable audit events for financial state changes.
- Do not label gross sales as profit. Profit requires verified revenue, expenses, refunds, and applicable adjustments.

### Phase 5 — ERP extensions
- Inventory, purchase, HRM, permissions, notifications, and management reporting.
- Introduce module-level permissions and field-level restrictions for payroll and financial records.

### Phase 6 — Commercial SaaS readiness
- Tenant isolation tests, onboarding, configurable fields, plan limits, backups, retention controls, observability, and support process.
- Pricing and payment gateway remain undecided; do not activate paid checkout without explicit approval.

## Security and governance
- Enforce tenant scoping and authorization on every backend read/write.
- Validate all inputs server-side; never trust frontend totals or status transitions.
- Keep secrets server-side; use official provider APIs and verified webhooks for integrations.
- Maintain audit history for financial and permission changes.
- Require human approval for external messages and sensitive actions.
- No public deployment, paid service, or payment gateway activation without explicit approval and security validation.

## Phase 1 acceptance criteria
- Existing signed-in users can still access their existing CRM/business data.
- A user can create, assign, update, and follow up a lead; the server persists every change.
- MIS totals reconcile with the underlying persisted records and clearly define each metric.
- Users cannot read or modify another tenant's records.
- Unauthorized roles cannot access restricted financial or payroll fields.
- CSV export matches the filtered report.
- Automated tests cover validation, authorization, tenant isolation, and key calculations.

## Current implementation observations
- The branch already contains src/BusinessPlatform.jsx, server/routes/businessPlatform.js, and an existing business automation plan.
- The frontend currently keeps a local-storage copy and sends a whole data object to the API; the backend stores account-scoped mixed data and sanitizes selected collections.
- The current MIS view reports CRM leads, products, and orders, and explicitly does not represent a complete accounting ledger.
- Therefore the next coding step should be a focused Phase 1 data/API design and tests, not another standalone CRM/MIS interface.


## Stock, Wholesale & Product Variant report foundation (2026-12-04)
- Added pure server-side sanitizers for generic inventory products, product variants, and wholesale transactions in `server/business/businessPlatformData.js`.
- Added a report builder for on-hand/reserved/available stock, low/out-of-stock rows, wholesale sales/purchases and outstanding summaries, and variant sales with gross profit only where cost data is complete.
- Added unit tests in `server/business/businessPlatformInventory.test.js` for sanitization, transaction totals, stock arithmetic, returns, outstanding summaries, and missing-cost behavior.
- This is a calculation/domain foundation only. It is not yet wired to a persistent Shivasha DB repository, authenticated inventory API, frontend report tabs, or CSV/XLSX export.
- Existing business-platform persistence remains fail-closed. Do not write these records to Mongoose/MongoDB or browser localStorage as a workaround.
- Next gate: complete and verify the Shivasha DB adapter plus tenant/app authorization; then add additive migrations, API routes, UI, export, and end-to-end tests. Do not claim stock/wholesale/variant reporting is live until those gates pass.

## CI and Shivasha DB integration gate — 2026-12-04

- Verified GitHub Actions on commit `c63b554a1a25768884b7d46be8665ef40e91301d`: both Shivasha CI and Four-app foundation tests completed successfully.
- Backend test suite: 295 passed, 0 failed. The inventory suite's four tests were discovered and passed, including stock reconciliation, wholesale outstanding, variant gross profit and incomplete-cost handling.
- Frontend production build and all four application entry-point builds passed.
- Repository review of `shivasha-secure-cloud-server` confirms Shivasha Lite is an append-only JSONL single-process prototype. Its current API exposes owner-token protected document CRUD and backup operations; it does not expose a Shivasha SQL query/transaction endpoint or app-user/tenant membership enforcement.
- The mandatory infrastructure standard explicitly says Shivasha Lite and Shivasha SQL v0.1 are not production-ready, and app data must go through an authenticated Shivasha DB API rather than accessing journal files directly.
- Therefore inventory writes remain fail-closed. Do not wire this app to the current owner-token-only CRUD API, do not access the journal directly, and do not use MongoDB/Mongoose or browser localStorage as a fallback.
- Required next platform gate: implement and security-test the authenticated Shivasha DB + Shivasha SQL API contract with app-scoped SSO identity, tenant isolation, validated schema, atomic/idempotent writes, and explicit concurrency/recovery guarantees. Then integrate the Business inventory repository and only afterward enable routes, report UI and exports.
