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


## Verified authentication blocker — Dec 3, 2026

The current Business OS authentication middleware is not yet a Keycloak/CIAM access-token boundary:

- `server/middleware/auth.js` obtains the existing app token through `getRequestAuthToken(req)`, verifies it with the local `JWT_SECRET`, and assigns the decoded local claims to `req.user`.
- It then loads the local Mongoose `User` by `req.user.id` and checks the local moderation flag. This proves only the existing local app session; it does not verify a Keycloak RS256 signature, Keycloak issuer/audience, `azp` client mapping, immutable Keycloak `sub`, or active Business membership in CIAM.
- `server/routes/businessPlatform.js` applies this local `requireAuth` middleware to all Business Platform routes and scopes the legacy record by `req.user.id`. That local ID must not be copied into the DB user context as if it were a Keycloak subject.
- The Cloud gateway accepts a Bearer Keycloak access token, verifies it against configured JWKS/issuer/audience/client mapping, checks active CIAM membership, and only then signs the short-lived DB context. The gateway's expected identity is the Keycloak `sub`, not the local MongoDB user ID.

Therefore, a Business DB adapter cannot safely be wired to the current `req.user` object. The next integration prerequisite is a reviewed server-side SSO/session bridge that exposes a verified Keycloak access token (or a separately verified, short-lived assertion with equivalent claims) to the Business API without trusting browser-supplied identity fields. Until that exists and the private CIAM endpoint/configuration is live, keep Finance fail-closed and do not route CRM/MIS writes through a fabricated identity. Existing CRM/MIS records remain in the legacy store and must be preserved for the later additive migration.

### Authentication bridge acceptance tests

- Local legacy JWT alone is insufficient to authorize Shivasha DB access.
- Missing, expired, wrong-issuer, wrong-audience, wrong-client, or invalid-signature Keycloak token is denied.
- A token whose `azp` maps to Social, Edutech, or Enterprise cannot access Business data.
- Missing, pending, suspended, or unavailable CIAM membership is denied.
- The DB context subject equals the verified Keycloak `sub`; it is never copied from `req.user.id` or a request body.
- The service credential remains server-side and is scoped only to the Business database and approved operations.


## Legacy cookie login is not Keycloak SSO

A further auth review confirms that `AUTH_COOKIE_SSO=true` only places the existing locally signed `JWT_SECRET` token into the HttpOnly `shivasha_sso` cookie. The login route still authenticates against the local Mongoose User model; `requireAuth` verifies the local JWT and reloads the local user. The shared session endpoint reads local ProductMembership records. None of these steps verifies a Keycloak token or CIAM Shared Core membership.

Do not treat the cookie name, the `AUTH_COOKIE_SSO` flag, the `/api/auth/session` response, or local ProductMembership as proof of Keycloak identity. The local `req.user.id` must never be substituted for Keycloak `sub`.

The target OIDC Authorization Code + PKCE, opaque HttpOnly session, server-side token storage, and Cloud gateway flow is specified in [BUSINESS_OIDC_SESSION_BRIDGE.md](BUSINESS_OIDC_SESSION_BRIDGE.md). It is design-only and not implemented. CIAM PR #1 now contains a Shivasha DB HTTP repository adapter for Shared Core profile/membership data and removes PostgreSQL from the CIAM application-data runtime. Its latest observed API test check passed, but the PR remains Draft and no private DB endpoint, service credential, verified migration, or live end-to-end request is configured. Keycloak itself still uses PostgreSQL for its own realm/credential/MFA/SSO-session persistence; that is a separate identity-provider dependency and has not been replaced.


## CIAM and Cloud cross-repository status — Dec 4, 2026

- `shivasha-ciam-cloud-security` PR #1 is Draft. Its reviewed head `eb5bcf8d0e8ef8cc0617ffddbf0c6d0f6e754251` has a passing `api-tests` check. CIAM Shared Core profile/membership application data is designed to use the Shivasha DB HTTP adapter only; startup is gated on an explicit migration-verification flag. No live private DB connection or migration is configured.
- Keycloak remains a separate OIDC identity provider and still relies on PostgreSQL for its internal persistence. Do not claim the entire identity stack is PostgreSQL-free or Shivasha-native yet. Do not delete or recreate its existing volume.
- Cloud PR #3 has the gateway and Keycloak verification helpers in code, but live issuer/audience/client mappings, CIAM URL, app service credentials, context-signing secret, private HTTPS transport, and end-to-end tests are not configured.
- The Business OIDC session bridge remains design-only. Business local JWT sessions do not prove Keycloak identity or CIAM membership.
- The only safe current behavior is to keep Finance endpoints fail-closed and preserve CRM/MIS source records until the verified OIDC bridge and Shivasha DB adapter are implemented.


## Business CRM/MIS write safety gate — Dec 4, 2026

- Added an interim fail-closed guard ahead of the legacy `POST /workflows/trigger` and `PUT /data` handlers. Both return HTTP 503 with `SHIVASHA_DB_NOT_READY` until the verified Keycloak/CIAM identity bridge and authenticated Shivasha DB adapter exist.
- This prevents new CRM/MIS, demand/supply, brokerage, dealer/customer, purchase, inventory, workflow and related Business Platform data from being written to the legacy MongoDB store through these aggregate endpoints.
- Existing legacy records are preserved and the existing read endpoints remain available for inspection/export. They are still legacy reads, not Shivasha DB-backed reads; do not describe the Business Platform as migrated.
- Added router regression tests for both blocked write endpoints. The gate is temporary and intentionally makes these write operations unavailable rather than silently persisting to a non-Shivasha database.

## Finance route safety regression tests — Dec 4, 2026

- Added `server/routes/businessPlatformFinanceGate.test.js` to inspect the mounted Business Platform router and invoke both Finance handlers directly.
- The tests assert router-level `requireAuth` remains in front of the routes and that both `GET /finance/ledger` and `POST /finance/entries` return HTTP 503 with `SHIVASHA_DB_NOT_READY` and explicitly report that no finance data was saved.
- This is a regression guard for the temporary fail-closed state, not evidence that Finance has been integrated with Shivasha DB. The normal backend CI run must execute the test; the new commit's workflow result is not yet available.

## Cross-application storage inventory — Dec 4, 2026

A route-level inventory was added at [SHIVASHA_APPLICATION_STORAGE_INVENTORY.md](SHIVASHA_APPLICATION_STORAGE_INVENTORY.md). It records the observed legacy Mongoose persistence across Business CRM/products/orders, Enterprise company and HR/payroll, Edutech resources/learning, Creator Finance, subscriptions, and core identity/social. It also distinguishes the Business Platform routes already fail-closed from legacy MongoDB reads that remain available. This is a verified partial route inventory, not proof that every application route has been exhaustively audited or migrated. The same OIDC/CIAM subject-binding gate applies to every product; do not pass local Mongo user IDs to Shivasha DB as Keycloak subjects.
