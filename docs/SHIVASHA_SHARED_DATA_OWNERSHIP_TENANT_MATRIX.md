# Shivasha Global — Shared Data Ownership & Tenant Isolation Matrix

**Status:** Architecture proposal for review; no schema or application implementation authorized  
**Date:** 2026-12-11  
**Canonical app architecture:** `docs/SHIVASHA_SEVEN_APP_MASTER_ARCHITECTURE.md`  
**Related SQL design:** `docs/SHIVASHA_SQL_ENGINE_ARCHITECTURE.md`, `docs/SHIVASHA_SQL_DOMAIN_SCHEMA_MAPPING_DRAFT.md`

## 1. Purpose and non-negotiable rules

Shivasha Global has seven independent applications and one shared platform foundation. This matrix assigns every data domain one canonical owner so that app boundaries do not create duplicate records or competing sources of truth.

1. Each domain has exactly one write owner. Other apps consume it through versioned, authenticated APIs.
2. A separate app does not imply a separate copy of the same customer, user, company, course, payment, or audit record.
3. No app receives unrestricted SQL credentials or unrestricted cross-domain table access.
4. Shivasha SQL is the intended canonical database platform. This is a logical ownership design, not a claim that the SQL engine exists or is production-ready.
5. Shared identity/SSO is optional. Apps must remain independently operable under their own authentication policy.
6. Tenant checks must be enforced server-side on every request and query; hiding UI controls is not authorization.
7. No production migration, deployment, public exposure, paid infrastructure, or destructive data operation is approved by this document.

## 2. Canonical seven-app ownership

| App | Canonical product/data domains | Examples of records it owns |
|---|---|---|
| Shivasha Social & Community | Social graph and community content | Posts, comments, conversations, messages, follows, blocks, saved-post relations, live sessions, creator content metadata |
| Shivasha Business Suite | Business operations and workforce | CRM leads, business sales pipeline, business tasks, campaigns/workflows owned by the suite, products/services catalogue, HR employees, attendance, leave, payroll inputs/reports, MIS snapshots |
| Shivasha Marketing | Marketing execution and acquisition | Customer-finder campaigns, visitor-attraction experiments, marketing creative/project records, UI/UX design projects, campaign attribution owned by Marketing |
| Shivasha Edutech | Education and learning delivery | Courses, lessons, instructors' course content, learning resources, student enrollments, lesson progress, quizzes/attempts, certificates and education directory entries |
| Shivasha Finance & Enterprise | Financial ledger and enterprise commercial account | Money-management ledger, creator earning statements, affiliate partners/commissions, membership plans/subscriptions, invoices/settlements, enterprise financial records and company membership/entitlements |
| Shivasha AI & Wellness | AI product configuration and wellness sessions | Prompt library entries, AI assistant conversations where product-owned, AI tool configuration, wellness guidance sessions, AI career/business assistance sessions |
| Shivasha Spiritual | Spiritual and knowledge content | Daily wisdom, devotional resources, pooja book content, Hindu calendar content, Japanese wisdom, spiritual learning progress/bookmarks, government-scheme knowledge content |

**Boundary note:** These are logical ownership assignments. Some menu entries may call another app's API. For example, a marketing action may create a CRM lead in Business Suite; Marketing owns the campaign execution record, while Business Suite owns the lead. A Learning Academy sale may generate a financial event, but Edutech owns the enrollment and Finance & Enterprise owns the ledger/settlement record.

## 3. Shared Core — platform-owned records

Shared Core is not an eighth end-user app. It owns platform primitives only:

| Shared domain | Canonical owner | Data / API responsibility | Explicit exclusions |
|---|---|---|---|
| App registry and app configuration | Shivasha Global Core | app_id, enabled capabilities, API client metadata, environment config references | No business module data |
| Optional identity/CIAM | Existing Shivasha identity service, if enabled | identities, credential references, OIDC clients, sessions, account recovery | No mandatory cross-app login dependency |
| Authorization policy | Shared authorization service | app roles, permissions, policy versions, service identities | App-specific business workflow state remains with app owner |
| Tenant registry | Shared Core | tenant IDs, tenant status, tenant hierarchy metadata, tenant-to-app enablement | Does not own all tenant business records |
| API/service registry | Shared Core | service contracts, versions, service-to-service identities | No unrestricted direct DB access |
| File/media metadata | Shared Core | object IDs, ownership references, content type, checksum, retention/access policy | Binary media stored in approved Shivasha-controlled object/file storage |
| Notification delivery | Shared Core | notification envelope, delivery attempts, idempotency and status | Business meaning/source event remains in source domain |
| Audit/security events | Shared Core security audit | immutable platform security/admin events and cross-service audit envelope | Domain-specific audit detail remains with the owning domain |
| Search index | Derived projection only | searchable copies with source owner, source ID, version and deletion tombstone | Never becomes the canonical source of truth |
| Observability | Shared Core operations | service logs, metrics, traces and health state | No unnecessary sensitive business payloads |

## 4. Cross-app domain contract matrix

| Producer / owner | Consumer app(s) | Contract pattern | Data returned by default |
|---|---|---|---|
| Social | Business, Marketing, AI & Wellness | Profile/content APIs with consent and scope | Minimal public/profile fields; private messages never exposed by broad profile scope |
| Business Suite | Marketing, Finance & Enterprise | Lead, product, business-account and HR reporting APIs | Only scoped records and approved aggregates; HR personal/payroll fields restricted |
| Marketing | Business Suite, Finance & Enterprise | Campaign attribution and qualified lead event APIs | Campaign IDs, attribution metadata and permitted lead reference |
| Edutech | Finance & Enterprise, Social | Enrollment/sale events and public course catalog APIs | Course public fields; financial settlement details only to authorized Finance APIs |
| Finance & Enterprise | Business Suite, Edutech, Social | Entitlement, payment status, commission and settlement APIs | Status/reference/amount only when authorized; never card/bank credentials |
| AI & Wellness | Other apps when invoked | Versioned AI capability API | Request-scoped output; no cross-app history access unless explicitly consented |
| Spiritual | Social, Edutech | Public content/catalog APIs | Published content and explicitly shared progress only |
| Shared Core | All apps | AuthN/AuthZ, file, notification, audit and service APIs | Narrow app-scoped response, never global unrestricted database access |

## 5. Tenant model

### 5.1 Distinguish tenant, app and user

- **user_id** identifies a person or service principal. It is not a tenant.
- **tenant_id** identifies the organization/account boundary that owns business data.
- **app_id** identifies the application requesting access.
- **membership_id** binds a user to a tenant and app context with a role/status.
- **resource owner** identifies the tenant or user that owns a specific row/object.

A single user may belong to multiple tenants and use multiple apps. A tenant may enable only some of the seven apps. Access in one app must not automatically grant access to another app.

### 5.2 Data tenancy classes

| Class | Examples | Required isolation |
|---|---|---|
| Platform-global | Public app registry, public published content catalogue | Public read or service-only write; no customer private data |
| User-owned | Private profile settings, saved items, personal AI history | Owner user_id + app_id scope; explicit sharing/consent |
| Organization-owned | HR, CRM, MIS, business tasks, company documents | tenant_id required; membership + permission check |
| Financial | Money ledger, creator earnings, affiliate commissions, subscriptions | tenant_id or explicit account owner; strict role separation, immutable ledger/audit, least privilege |
| Education | Courses, enrollments, progress, attempts | Course owner/institution tenant and student user scope; instructor/student permissions |
| Social | Posts, follows, messages, blocks | author/conversation membership and visibility policy; private conversation membership enforced |
| Sensitive platform/security | Credentials, sessions, keys, security audit | restricted service roles; no normal app-level read access |

### 5.3 Proposed tenant-scoped relational constraints

- For tenant-owned entities, include a non-null `tenant_id` unless a documented legacy exception is required.
- Use composite uniqueness such as `UNIQUE (tenant_id, employee_code)`, not global employee-code uniqueness.
- Use composite foreign keys where practical so a child row cannot reference a parent from another tenant (for example, `(tenant_id, employee_id)` references the same tenant's employee).
- All query APIs derive tenant scope from the authenticated server-side context, not from a client-supplied tenant ID alone.
- Client-provided tenant IDs must be checked against active membership and app permission before query execution.
- Apply tenant scope to reads, writes, exports, background jobs, search, notifications, file access and audit views.
- Cross-tenant platform support must use a separate, explicitly authorized support role, reason code, time-bounded access and audit event.
- Soft deletion, archival and restore must preserve tenant scope and audit history.

## 6. App-level access matrix

| App | Own domain writes | Shared Core access | Cross-app writes |
|---|---|---|---|
| Social | Social content/graph | Identity if enabled, media, notification, audit, search | Only through the owning app's API; no direct writes |
| Business Suite | CRM, HR, business operations | Identity if enabled, files, notifications, audit, search | Creates domain events/requests; target owner validates and commits |
| Marketing | Marketing execution | Identity if enabled, files, notifications, audit, search | Requests lead creation in Business Suite API; cannot write CRM tables |
| Edutech | Education delivery | Identity if enabled, files, notifications, audit, search | Sends sale/entitlement events; cannot write Finance ledger |
| Finance & Enterprise | Ledger, commission, subscription, enterprise finance | Identity if enabled, audit, notifications, files | Publishes payment/entitlement events; other apps consume API |
| AI & Wellness | AI configuration/session records | Identity if enabled, audit, files, notification | No direct writes to HR, finance, CRM or social domain tables |
| Spiritual | Spiritual/knowledge content | Identity if enabled, files, notifications, search | Other apps consume published content API; no cross-domain writes |

## 7. Specific overlap resolutions

1. **Business Suite CRM vs Marketing campaigns:** Marketing owns campaign execution and attribution; Business Suite owns customer/lead master records and sales pipeline. Use a stable lead reference and idempotent lead-created event.
2. **Business Suite HR vs Finance & Enterprise:** Business Suite owns employee, attendance, leave and payroll-run operational records. Finance & Enterprise may own corporate finance ledger and payment settlement. HR payroll personal data remains restricted; Finance receives only the minimum approved payable/settlement facts.
3. **Edutech sales vs Finance ledger:** Edutech owns course, enrollment, progress and order workflow state. Finance & Enterprise owns canonical financial ledger, commission and payout settlement. Use an idempotent transaction reference shared across APIs.
4. **Social creator content vs Creator Earnings:** Social owns content and creator identity/profile; Finance & Enterprise owns earning statements, commission and payout ledger.
5. **AI Business Assistance vs Business & Law AI:** Keep separate menu entries in their respective apps. Shared AI model/runtime may be a Core capability, but app product configuration, prompt policies and user sessions remain owned by their app.
6. **Search and analytics:** Cross-app search/reporting is a derived, permission-filtered projection. Source records remain in their owning app; projections carry source app, source ID, tenant ID, version and deletion state.

## 8. API and event requirements

Every cross-app contract must define:
- stable event/resource ID and source app/domain;
- tenant_id and actor/service identity;
- schema version and event timestamp;
- idempotency key and retry behavior;
- authorization scope and data classification;
- deletion/correction/tombstone behavior;
- audit correlation ID and trace ID;
- explicit field-level minimization.

Cross-app writes use owner API commands or validated events. A consumer must not connect to the producer's tables. Events are at-least-once unless a stronger guarantee is implemented; consumers must be idempotent. Do not claim exactly-once delivery.

## 9. Shivasha SQL enforcement design requirements

- Database roles separated by service/app; no shared superuser credentials in application deployments.
- Restrict each app role to its schema/API boundary; prefer stored service procedures or a controlled data gateway for sensitive operations.
- Tenant-aware constraints and indexes; consider row-level security only after the engine supports and tests it. Application checks remain mandatory even if row-level security exists.
- Parameterized SQL only; no SQL assembled from user strings.
- Separate read/reporting roles from write roles.
- Immutable audit and financial-ledger permissions; corrections via compensating entries.
- Backup/restore, key rotation and access audit must preserve tenant boundaries.
- Search indexes, caches and exports must enforce the same visibility policy as source APIs.

## 10. Open decisions before implementation

- Whether the tenant root is a company, a personal workspace, or a hierarchy supporting both; proposal: support personal workspace and organization tenant as distinct tenant types.
- Whether users can belong to multiple organizations and app-specific memberships; proposal: yes, via explicit membership records.
- Exact identity ownership and app-local authentication contract; shared SSO remains optional.
- Data retention, residency, encryption-key ownership and deletion policy by data class.
- Whether Finance & Enterprise or Business Suite owns company master data. Proposal: Finance & Enterprise owns enterprise account/plan/entitlement and legal billing profile; Business Suite owns operational business profile and CRM. Link via stable company/tenant ID, not duplicate master records.
- Exact permissions and separation-of-duties matrix for HR, payroll, finance and platform support.

## 11. Review gate

This matrix is a design proposal. It does not claim that the seven app repositories currently implement these boundaries, that tenant isolation has passed security testing, or that Shivasha SQL currently enforces these controls. Phase 0 remains open until all seven repositories and the 47 menu entries are audited against this matrix, actual data flows are traced, and threat-model/authorization tests are specified.

No application code, production data, infrastructure or deployment was changed.
