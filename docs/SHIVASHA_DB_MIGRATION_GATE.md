# Shivasha DB Migration Gate — Business OS

Status: BLOCKED — Finance writes are now fail-closed; Business Platform persistence is still awaiting Shivasha DB integration.

## Non-negotiable storage architecture

Business OS must persist application data through the Shivasha-owned stack:

Business OS API → authenticated Shivasha DB gateway → Shivasha DB API v1 → Shivasha Lite journal

Shivasha SQL is the supported query interface for bounded, parameterized reads and writes. MongoDB, Mongoose, PostgreSQL, and SQLite must not be introduced as application persistence dependencies.

## Current verified state

- Business OS CRM/MIS and other Business Platform records still use the legacy Mongoose/MongoDB `Record` store in `server/routes/businessPlatform.js`.
- Corrective change on the current PR branch: the FinanceEntry Mongoose model and MongoDB-backed finance read/write handlers have been removed. Both `/finance/ledger` and `/finance/entries` now return HTTP 503 with `SHIVASHA_DB_NOT_READY`; finance data is not silently written to MongoDB while the Shivasha DB gateway is unavailable.
- The Finance UI still calls the Business OS API. Until the authenticated Shivasha DB adapter is implemented, its finance endpoints fail closed and no new journal entries can be posted.
- Cloud PR #3 contains the initial Shivasha DB API v1, Shivasha SQL v0.1, signed user-context enforcement, and CIAM token-verification helper modules.
- Cloud PR #3 now also defines `business.business_records` and `business.finance_journal` schemas, journal-replayed unique indexes, balanced double-entry validation, owner-scoped idempotency, and DB-level append-only Finance enforcement. These are schema/API foundations only; no Business service credential or live gateway is configured.
- Cloud PR #3 is still Draft and unmerged. Its server binding remains loopback-only. A private app gateway route is now wired in code for Keycloak RS256 verification, requested-app/client binding, active CIAM membership lookup, signed DB context, and app-scoped service credentials; however, runtime URLs/secrets are not configured and no real end-to-end request has been verified.
- The current DB SQL implementation is a bounded prototype, not a general ACID database or production multi-node service.

## Required integration sequence

1. Complete and review the Cloud DB service contract and service credential scopes.
2. Configure and end-to-end test the trusted Cloud/CIAM gateway already wired in code. It must verify the end-user access token, check active Business app membership, and sign the short-lived DB user context. Never trust user ID, app slug, or role supplied by the browser.
3. Add and test the Business database schemas and collection allowlists in Shivasha DB. The Business service must have access only to the Business database and approved collections/operations.
4. Add a server-side Business persistence adapter that calls only the versioned internal DB API. Keep DB service credentials and context-signing secrets server-side. The adapter must receive a verified Keycloak subject and app membership from the trusted CIAM gateway; do not sign the current local app user ID as a substitute.
5. Add contract/integration tests for CRUD, SQL, idempotency, account isolation, cross-app denial, expired/forged context, duplicate keys, unavailable DB, and recovery. Add route tests proving finance endpoints return the fail-closed 503 response until the adapter is ready.
6. Migrate Business Platform data additively with counts, checksums, and reconciliation. Preserve source records and rollback until verification is complete.
7. Replace the legacy Mongoose persistence for Business Platform and Finance only after parity and migration tests pass. Do not silently fall back to browser localStorage or another database when Shivasha DB is unavailable.

## Finance-specific acceptance criteria

- Journal entries are append-only and double-entry balanced.
- Idempotency is enforced atomically by Shivasha DB, not only in the browser.
- All journal reads and writes are scoped to the verified subject and Business app context.
- Corrections use reversal entries; no update/delete endpoint is exposed for posted journal entries.
- Ledger summaries are derived from the full journal history and reconciled against the returned entries.
- Interim safeguard: no FinanceEntry Mongoose model, MongoDB index, or MongoDB-backed finance route remains on this PR branch.
- Final acceptance: finance reads/writes must use the authenticated Shivasha DB adapter and the `business.finance_journal` schema; the current 503 is a temporary safety block, not a completed integration.

## Merge and release gate

PR #76 must remain Draft until the Finance module and the rest of the Business Platform persistence covered by this work use the authenticated Shivasha DB boundary, all relevant CI and contract tests pass on the latest heads, and the migration/rollback plan is reviewed.

No PR is merged, no production database is changed, and no deployment is performed by this document.
