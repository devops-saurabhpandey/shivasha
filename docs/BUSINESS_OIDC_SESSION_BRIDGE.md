# Business OIDC Session Bridge — Shivasha DB Gateway

Status: DESIGN / NOT IMPLEMENTED. This document is a security contract, not evidence of a live Keycloak integration.

## Why the current login cannot authorize Shivasha DB

The current `POST /api/auth/login` authenticates against the local Mongoose `User` collection and signs a seven-day JWT with `JWT_SECRET`. When `AUTH_COOKIE_SSO=true`, that same local JWT is placed in the HttpOnly `shivasha_sso` cookie. The cookie flag changes browser delivery; it does not turn the token into a Keycloak token or establish cross-app OIDC SSO.

The current `requireAuth` middleware verifies that local JWT, loads the local MongoDB user by `req.user.id`, and checks the local moderation flag. The shared `/api/auth/session` endpoint also builds application membership discovery data from local Mongoose `ProductMembership` records. That response is not proof of Shared Core / CIAM membership.

Consequently:
- `req.user.id` is a local MongoDB identifier, not a verified Keycloak `sub`.
- `AUTH_COOKIE_SSO` is a legacy cookie-session mode, not a Keycloak OIDC integration.
- `ProductMembership` is not a substitute for active CIAM membership.
- No local JWT, browser-provided `sub`, app slug, role, or membership status may be forwarded as a Shivasha DB identity assertion.

## Target browser-to-database flow

1. Each of the four app frontends starts Authorization Code + PKCE against the single configured Keycloak realm, using its dedicated OIDC client: `shivasha-social`, `shivasha-business`, `shivasha-edutech`, or `shivasha-enterprise`.
2. The app's backend callback validates state and nonce, exchanges the code server-to-server, and validates the returned OIDC response. The browser never receives a client secret or DB service credential.
3. The backend creates a cryptographically random, opaque session identifier and sets it in a Secure, HttpOnly, appropriately SameSite cookie scoped to that app host. The cookie contains no access token, refresh token, user ID, role, or app membership.
4. The backend stores the session record in Shivasha DB with a short absolute/idle lifetime, app slug, verified Keycloak subject, encrypted token material needed for server-to-server calls, expiry, rotation metadata, and revocation state. Encryption keys stay outside the database and source control.
5. On an authenticated Business API request, middleware resolves the opaque cookie to a live server-side session, verifies its app binding and expiry, and obtains the server-held Keycloak access token. The local legacy JWT is not accepted as a fallback.
6. The Business backend calls the private Cloud DB gateway over private HTTPS with the server-held Keycloak access token. The gateway independently verifies RS256/JWKS, exact issuer and audience, expiry/not-before, `azp` → `business` mapping, and active CIAM Business membership.
7. Only after those checks does the gateway create the short-lived signed DB context. The DB service scopes every operation to the verified Keycloak `sub` and `business` app slug.
8. Logout, session expiry, account disablement, token revocation, and CIAM membership suspension invalidate the app session or cause the gateway to deny the next request. Membership must not be trusted solely from a long-lived browser session cache.

## Required implementation boundaries

- Use Authorization Code + PKCE; no implicit flow and no password grant.
- Validate exact issuer, audience, authorized party/client, state, nonce, signature, expiry, and not-before. Use the realm's HTTPS JWKS endpoint and safe key rotation.
- Bind every server-side session to exactly one app slug and one verified Keycloak subject.
- Use opaque random cookie values; hash session lookup identifiers where practical. Rotate session IDs after login and privilege changes.
- Store refresh/access tokens only server-side and encrypted at rest if persistence is required. Never log tokens, cookies, authorization headers, or signing secrets.
- Apply CSRF protection to cookie-authenticated unsafe methods using Origin validation plus an appropriate CSRF token strategy; SameSite alone is not the only control.
- Enforce short bounded access-token lifetimes and server-side logout/revocation. Do not silently fall back to local JWT when Keycloak or CIAM is unavailable.
- Keep Cloud DB service credentials and HMAC context-signing secrets exclusively in server-side secret configuration.
- Do not create an adapter that accepts arbitrary browser-supplied bearer tokens as proof of an authenticated app session without an explicit supported client/API contract.
- Preserve the existing local login for compatibility during migration, but clearly segregate it from Shivasha DB-authorized routes. Legacy sessions must receive 401/503 on DB-backed routes until migrated through the verified OIDC flow.

## Prerequisites before implementation can be enabled

1. CIAM PR #1 (`shivasha-ciam-cloud-security`) now contains a Shivasha DB HTTP repository adapter for profile and membership persistence, removes PostgreSQL from the CIAM application-data runtime, requires `SHIVASHA_DB_MIGRATION_VERIFIED=true`, and has a passing API test check on its reviewed head. This is code-level readiness only: no private DB endpoint, service credential, verified data migration, or live end-to-end CIAM→Cloud→DB request has been configured. Keycloak itself still uses PostgreSQL for its internal realm, credential, MFA, and SSO-session persistence; this is separate from CIAM Shared Core application data. Preserve its existing database/volume until a separately reviewed identity-provider replacement is proven.
2. The Cloud DB gateway must be configured with the real Keycloak issuer, audience, four client mappings, CIAM HTTPS base URL, service credentials, and a strong server-only context-signing secret.
3. The Business backend must have a server-side OIDC callback/session implementation and a supported private path to pass the stored access token to the Cloud gateway.
4. Shivasha DB must provide the required session collection semantics: atomic create/rotate/revoke, TTL/expiry enforcement, owner/app scoping, and encrypted sensitive fields or a documented envelope-encryption boundary.
5. Add integration tests for login, callback state/nonce, PKCE, invalid signature, wrong issuer/audience/client, cross-app session replay, expired/revoked sessions, membership pending/suspended/missing, CIAM outage, Cloud DB outage, CSRF, logout, and session rotation.
6. Test all four apps independently and verify that one app's cookie/session cannot authorize another app.

## CIAM / Cloud status correction — Dec 4, 2026

- CIAM PR #1 is Draft and its latest observed `api-tests` check on head `eb5bcf8d0e8ef8cc0617ffddbf0c6d0f6e754251` passed.
- The CIAM branch removes PostgreSQL from CIAM's Shared Core application-data path and uses the Shivasha DB HTTP adapter. It does not replace Keycloak's own PostgreSQL-backed persistence.
- Cloud PR #3 has a Keycloak RS256/JWKS verifier, active-CIAM-membership lookup, signed DB-context helper, and app DB gateway wired in code. Runtime configuration and a real end-to-end authorization test are still absent.
- Neither PR is merged or deployed. Do not describe CIAM SSO or Business DB access as live.

## Current safety state

- Business Finance endpoints remain fail-closed with HTTP 503 `SHIVASHA_DB_NOT_READY`.
- CRM/MIS, Demand-Supply, Brokerage, Dealer/Customer, Purchase and Inventory data remain in the legacy MongoDB/Mongoose store; no migration is performed by this design.
- The existing local login and cookie behavior remain unchanged until the OIDC bridge is implemented and tested.
- No production credentials, live endpoints, deployments, migrations, merges, or data deletion are authorized by this document.


## Session metadata correction — Dec 4, 2026

The legacy `GET /api/auth/session` response previously reported `sharedCore.database: true` even though it reads local Mongoose `User` and `ProductMembership` records and does not prove a Shivasha DB connection. The response now reports `sharedCore.database: false` and explicitly labels `identitySource: legacy-local-user` and `membershipSource: legacy-product-membership`. The existing session payload remains otherwise compatible. The MongoDB-backed integration test now asserts these distinctions. This prevents a legacy session response from being mistaken for proof of Shared Core/CIAM or Shivasha DB readiness.
