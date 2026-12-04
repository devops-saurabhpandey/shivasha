# Shivasha Application Storage Inventory

Date: 4 December 2026  
Branch: `architecture/four-app-shared-core`  
Scope: route-level storage review of the current `shivasha` repository. This is a verified partial inventory, not a claim that every route in every repository has been audited.

## Non-negotiable target

All Shivasha application data must use the Shivasha-owned infrastructure:

Application API → authenticated Shared Core / CIAM boundary → private Shivasha DB gateway → Shivasha DB API → Shivasha SQL.

The append-only Shivasha Lite journal is the current storage prototype beneath the DB API; it is not yet a production-grade general-purpose database. No new application persistence should be added to MongoDB/Mongoose, PostgreSQL, SQLite, browser localStorage, or a third-party cloud database as a substitute. Existing records must be preserved until an additive migration is verified.

## Status definitions

- **Legacy read/write**: route currently uses the repository's Mongoose models.
- **Write blocked**: endpoint returns `503 SHIVASHA_DB_NOT_READY` until the verified Shivasha DB adapter exists.
- **Prototype / not live**: code or schema exists, but no verified private connection or end-to-end production path exists.
- **Not yet audited**: do not infer that a route is migrated or safe merely because it is outside this inventory.

## Verified route inventory

| Product / module | Route family or data | Current persistence observed | Required next state |
|---|---|---|---|
| Business OS — CRM/MIS | `/api/business-platform/data`, `/metrics` | `ShivashaBusinessPlatformData` Mongoose collection; GET routes still read legacy MongoDB | Read through Shivasha DB; reconcile legacy records before retiring reads |
| Business OS — CRM/MIS writes | `PUT /api/business-platform/data`, `POST /api/business-platform/workflows/trigger` | **Write blocked** with 503 `SHIVASHA_DB_NOT_READY` | Implement authenticated Shivasha DB adapter and restore writes only after contract tests |
| Business OS — Finance | `GET /api/business-platform/finance/ledger`, `POST /api/business-platform/finance/entries` | **Read/write blocked** with 503; no MongoDB FinanceEntry fallback | Use `business.finance_journal` through the private Shivasha DB gateway |
| Business OS — leads/products/orders/enquiries | `/api/business/*` | Separate Mongoose models: CRM leads, business products, orders, software enquiries; CRUD routes still use legacy MongoDB | Inventory all CRUD contracts, then migrate through Shivasha DB |
| Business OS — Business AI | `/api/business-ai/ask` | Stateless request to configured AI provider; no application-record persistence observed in route | Keep secrets server-side; persist only any future conversation/history data in Shivasha DB |
| Sales agent | `/api/sales-agent/generate` | In-memory rate-limit window observed; no durable business-data model observed in this route | Re-audit any future durable job/history storage before adding it |
| Enterprise company directory | `/api/enterprise/companies/*` | Mongoose `Company`, `CompanyMembership`, `EnterpriseAuditEvent`, plus local `User` lookup | Move company/tenant/membership/audit records to Shivasha DB; use verified CIAM subject, not local Mongo user ID |
| Enterprise HR/payroll | `/api/hr/*` | Mongoose `HREmployee`, `HRAttendance`, `HRLeave`, `HRChallan`, `HRPayrollRun`; company authorization reads legacy Company/Membership | Move HR, payroll and audit-outbox persistence to Shivasha DB with tenant isolation and append-only audit |
| Edutech resources | `/api/education/resources/*` | Mongoose `EducationResource` and local `User` role lookup | Shivasha DB catalogue and moderation permissions from CIAM |
| Edutech learning | `/api/education/quiz/*` | Mongoose questions, attempts, student profiles, study plans and guardian links; local User lookup | Shivasha DB schemas, student/guardian access controls and verified subject binding |
| Creator finance | `/api/creator-finance/*` | Mongoose creator entries/settings and local User lookups | Shivasha DB ledger/accounting schemas with auditable, idempotent entries |
| Subscriptions | `/api/subscriptions/*` | Mongoose `ShivashaSubscriptionPayment`; Razorpay is an external payment processor, not the system-of-record DB | Store order/payment state in Shivasha DB; preserve provider references and verify signed webhooks |
| Core identity and social | Auth, User, posts, messages, groups, communities, memberships, realtime | Existing local JWT + Mongoose models are present in this repository; local cookie SSO is not Keycloak OIDC | Shared CIAM identity/session bridge and Shivasha DB migration per domain; never map local `req.user.id` to Keycloak `sub` |

## Important authentication boundary

The current Business and HR routes use local `requireAuth` and, in some cases, local Mongo-backed product/company membership. The local user ID is not a verified Keycloak subject. The local `shivasha_sso` cookie contains the locally signed JWT; its name does not make it OIDC SSO.

Do not connect any of these route families directly to the DB gateway using `req.user.id`. First implement and test the server-side Authorization Code + PKCE bridge and the CIAM membership verification path. The gateway must derive the subject and app/tenant context from verified tokens and active membership, never from browser-supplied fields.

## Migration order

1. Finish and contract-test Cloud DB API, Shivasha SQL and the private app gateway.
2. Finish the server-side OIDC session bridge and active CIAM membership lookup.
3. Migrate Business OS schemas first: CRM/MIS, demand/supply, brokerage, dealer/customer, purchases, inventory and double-entry finance.
4. Migrate Enterprise company/tenant/membership, HR, payroll and audit records.
5. Migrate Edutech catalogue, learning progress, quiz attempts and guardian lifecycle.
6. Migrate Social, subscriptions, creator finance and remaining Shared Core records.
7. For each domain: export legacy data, transform additively, compare counts/checksums, reconcile ownership and tenant scope, test rollback, and only then switch reads. Retain legacy source data until explicit verification and approval.

## Safety and release gates

- Do not silently fall back to MongoDB or browser storage when Shivasha DB is unavailable.
- Keep legacy reads available only as explicitly documented inspection/export paths until the corresponding migration is verified.
- Block new writes to legacy stores before enabling Shivasha DB writes; do not lose existing customer data.
- Require tenant isolation, per-app service scopes, immutable verified subject, idempotency, audit trails, backup/restore tests and outage/recovery tests.
- A passing GitHub workflow validates the tested code only. It does not prove that private secrets, private network routes, data migration, or end-to-end SSO are configured.
- No merge, destructive migration, legacy-volume deletion, or production deployment is authorized by this inventory.
