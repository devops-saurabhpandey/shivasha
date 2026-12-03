# Shivasha DB Migration Gate — Business OS

Status: BLOCKED — do not merge or deploy the Business OS finance persistence in its current form.

## Non-negotiable storage architecture

Business OS must persist application data through the Shivasha-owned stack:

Business OS API → authenticated Shivasha DB gateway → Shivasha DB API v1 → Shivasha Lite journal

Shivasha SQL is the supported query interface for bounded, parameterized reads and writes. MongoDB, Mongoose, PostgreSQL, and SQLite must not be introduced as application persistence dependencies.

## Current verified state

- Business OS PR #76 currently contains Mongoose models and MongoDB persistence in `server/routes/businessPlatform.js`, including the new FinanceEntry collection.
- The Finance UI calls the Business OS API for ledger reads and writes; it does not call Shivasha DB.
- Cloud PR #3 contains the initial Shivasha DB API v1, Shivasha SQL v0.1, signed user-context enforcement, and CIAM token-verification helper modules.
- Cloud PR #3 is still Draft and unmerged. Its documented server binding is loopback-only. Keycloak verification and CIAM membership lookup are not yet wired into a live gateway request path.
- The current DB SQL implementation is a bounded prototype, not a general ACID database or production multi-node service.

## Required integration sequence

1. Complete and review the Cloud DB service contract and service credential scopes.
2. Wire a trusted Cloud/CIAM gateway that verifies the end-user access token, checks active Business app membership, and signs the short-lived DB user context. Never trust user ID, app slug, or role supplied by the browser.
3. Add and test the Business database schemas and collection allowlists in Shivasha DB. The Business service must have access only to the Business database and approved collections/operations.
4. Add a server-side Business persistence adapter that calls only the versioned internal DB API. Keep DB service credentials and context-signing secrets server-side.
5. Add contract/integration tests for CRUD, SQL, idempotency, account isolation, cross-app denial, expired/forged context, duplicate keys, unavailable DB, and recovery.
6. Migrate Business Platform data additively with counts, checksums, and reconciliation. Preserve source records and rollback until verification is complete.
7. Replace the legacy Mongoose persistence for Business Platform and Finance only after parity and migration tests pass. Do not silently fall back to browser localStorage or another database when Shivasha DB is unavailable.

## Finance-specific acceptance criteria

- Journal entries are append-only and double-entry balanced.
- Idempotency is enforced atomically by Shivasha DB, not only in the browser.
- All journal reads and writes are scoped to the verified subject and Business app context.
- Corrections use reversal entries; no update/delete endpoint is exposed for posted journal entries.
- Ledger summaries are derived from the full journal history and reconciled against the returned entries.
- No FinanceEntry Mongoose model, MongoDB index, or Mongoose persistence route remains after migration.

## Merge and release gate

PR #76 must remain Draft until the Finance module and the rest of the Business Platform persistence covered by this work use the authenticated Shivasha DB boundary, all relevant CI and contract tests pass on the latest heads, and the migration/rollback plan is reviewed.

No PR is merged, no production database is changed, and no deployment is performed by this document.
