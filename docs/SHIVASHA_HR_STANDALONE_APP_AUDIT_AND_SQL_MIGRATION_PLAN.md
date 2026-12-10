# Shivasha HR — Standalone App Source Audit and SQL Migration Plan

**Audit date:** 2026-12-11  
**Status:** Read-only source audit; planning only. No HR code was modified, no repository was created, no PR was merged, no database migration was run, and no deployment was performed.

## 1. Executive verdict

**Source maturity: substantial prototype / migration candidate. Standalone release readiness: not established.**

The legacy `shivasha` repository contains a real HR domain rather than only a menu shell. The current feature surface includes employee records, attendance, leave, payroll preparation and snapshots, payroll status approvals, PF/ESI challans, company memberships, role permissions, and an audit outbox.

The existing code is nevertheless coupled to the legacy monolith and MongoDB/Mongoose. It does not yet satisfy the approved standalone-app and Shivasha SQL architecture. The current HR screen reuses the main app's browser token and links back to its index page; it is not an independent customer app yet.

## 2. Existing HR source inventory

### Backend
- `server/routes/hr.js` — 19 route handlers across employees, attendance, leaves, challans, payroll attendance summary, payroll runs, register generation and payroll status transitions.
- `server/models/HR.js` — employee, attendance, leave, challan and payroll-run schemas.
- `server/models/Company.js` and `server/models/CompanyMembership.js` — company profile and tenant membership.
- `server/enterprise/companyConfig.js` — company roles and permission catalogue.
- `server/enterprise/hrAuthorization.js` — database-backed company membership authorization.
- `server/enterprise/payrollWorkflow.js` — maker-checker status transition rules.
- `server/enterprise/hrAuditOutbox.js` and `server/models/EnterpriseAuditEvent.js` — durable audit intent and central immutable audit events.
- `src/hrPayrollRegister.js` and `src/roleCalculatorMath.js` — attendance-based payroll calculations and register snapshots.
- `server/scripts/migrateHRIndexes.js` and `server/scripts/migrateHRCompanyOwnership.js` — guarded index and legacy ownership migration scripts.

### Existing test evidence
- Authorization unit tests cover route permission mapping, active membership, company selection, role separation and maker-checker constraints.
- `hrTenantIsolation.integration.test.js` provisions two companies and tests tenant isolation for employee, attendance, leave, challan and payroll records; pagination, filters, payroll estimates, audit outbox retry, and migration dry-run safety.
- Payroll register and attendance payroll calculation tests exist.
- The integration suite requires an explicitly isolated MongoDB database whose name ends in `_test`; it refuses to use the configured application database.
- The migration scripts default to dry-run, reject non-test databases unless an explicit override is provided, and require explicit apply approval. Legacy tenant ownership is not guessed.

## 3. Existing HR pull request and CI status

Existing draft PR: [#85 — HR employee pagination and search](https://github.com/devops-saurabhpandey/shivasha/pull/85)

- Head branch: `feature/hr-employee-pagination-search`
- Audited head SHA: `2ad5095f87a2f0f4ab03af06614222dd9386e99d`
- State: open, draft, unmerged.
- Changed files: Android workflow/configuration, HR page, HR model, HR route, HR index migration script and tenant-isolation integration test.
- Features described in the PR: employee search/filter/pagination; paginated attendance and leave; payroll estimate aggregation; searchable employee selectors; department summary; CSV export on explicit user action.
- Pagination defaults to 25 rows and caps a request at 100 rows for paginated endpoints.
- Existing unpaginated compatibility behavior remains on several list routes when pagination/query parameters are omitted. The employee compatibility path returns all matching employees; attendance, leave and challan compatibility paths can return up to 1,000 records. New clients must always request bounded pagination.
- CSV export intentionally walks all pages after an explicit export action; very large exports can consume browser memory.

Four workflows were observed completed successfully on the exact PR head:
1. Shivasha CI — frontend production build and backend tests/MongoDB integration/syntax check.
2. SHIVASHA Docker validation — Compose and image validation.
3. Super App Build Verification — frontend build.
4. Validate SHIVASHA business modules — backend syntax and frontend build.

Green CI proves those workflow checks passed on that commit. It does **not** prove independent-app authentication, Shivasha SQL migration, production security, live database capacity, or production deployment readiness.

Other relevant open draft PRs observed:
- [#77 — HR payroll modules in Docker API image](https://github.com/devops-saurabhpandey/shivasha/pull/77)
- [#85 — HR employee pagination and search](https://github.com/devops-saurabhpandey/shivasha/pull/85)

Neither was merged or changed during this audit.

## 4. Findings and gaps

### Finding HR-01 — Sensitive employee fields are returned under broad employee-read permission
**Severity: High | Confidence: High | Status: Confirmed in source**

The employee list handlers return full Mongoose documents using `.lean()` without an explicit field projection or response DTO. The employee model contains salary fields, annual CTC, UAN, PF/ESI wages and contribution flags, alongside ordinary directory information. The `auditor` and `read_only` roles currently include `hr.employee.read`; that same permission gates the employee list endpoint.

**Risk:** Users who only need a directory/audit view may receive payroll and statutory identifiers they do not need. This violates least-privilege data minimization.

**Required direction:** Split permissions and response shapes, for example `hr.employee.directory.read`, `hr.employee.personal.read`, and `hr.compensation.read`. Return a safe directory DTO by default; retrieve salary/UAN/compensation only through narrowly authorized endpoints. Add tests proving auditor/read-only roles cannot retrieve UAN, salary, PF/ESI wage fields or sensitive employee documents unless explicitly granted.

### Finding HR-02 — The HR browser experience is not standalone
**Severity: High for product architecture | Confidence: High | Status: Confirmed in source**

The current `public/hr.html`:
- reads the `shivasha_auth` token from browser localStorage;
- links users back to `./index.html`;
- expects a manually configured API base URL and stores it under the shared `shivasha_ads_api_base` key;
- uses the shared `shivasha_active_company_id` browser key.

**Risk:** A customer cannot install/use HR as an independent product without relying on the legacy app's login/browser storage conventions. The API-base setting is also coupled to a key named for another product.

**Required direction:** Create an independent HR app shell and app-scoped session/token handling. Shared Shivasha identity may be an optional federation adapter, not a required runtime dependency. Give HR its own configuration namespace and API endpoint. The HR app must still work for a customer who subscribes only to HR.

### Finding HR-03 — Persistence violates the target Shivasha SQL requirement
**Severity: Critical architecture blocker | Confidence: High | Status: Confirmed in source**

The HR models, company membership, audit events and migration scripts use Mongoose/MongoDB. The audit outbox explicitly relies on a single-document MongoDB write to atomically save the business mutation and audit intent.

**Risk:** Copying the current backend unchanged would create a new dependency on a database platform that is not the approved Shivasha SQL target.

**Required direction:** Design the SQL schema and transaction boundaries first. Preserve atomic business mutation + audit event using a Shivasha SQL transaction and transactional outbox table. Port model constraints, uniqueness, soft deletion, indexes and row-level tenant authorization. Do not copy Mongoose schemas or introduce MongoDB as an HR runtime fallback.

### Finding HR-04 — Compatibility list endpoints are not always bounded
**Severity: Medium | Confidence: High | Status: Confirmed in source**

Several list endpoints preserve legacy behavior when pagination parameters are absent. The employee route can return all active employee rows; attendance, leave and challan list routes can return up to 1,000 rows. The new UI uses paginated queries, but API callers can omit pagination.

**Required direction:** New HR API version should always be bounded, with an explicit maximum page size and cursor/keyset pagination for deep traversal. Keep legacy compatibility only behind a time-limited adapter and telemetry; do not allow new clients to depend on unbounded list behavior.

### Finding HR-05 — Payroll and statutory calculations are estimates, not compliance output
**Severity: High release-scope blocker for statutory payroll | Confidence: High | Status: Confirmed in source and PR description**

The payroll UI and PR notes explicitly describe PF/ESIC as configurable estimates. The current employee model has manual PF/ESI applicability and wage fields. Effective-dated eligibility, wage ceilings, statutory rounding, exclusions, contribution periods and compliance filing are not fully implemented.

**Required direction:** Label estimates clearly. Before enabling statutory payroll/payslip/challan filing, add jurisdiction- and effective-date-versioned rules, validated source references, maker-checker approval, regression fixtures, reconciliation and professional compliance review. Never present estimate data as a filed statutory return.

### Finding HR-06 — Independent infrastructure and capacity remain unverified
**Severity: High release blocker | Confidence: High | Status: Not yet evidenced**

The current code uses MongoDB and the main server. No evidence in this PR establishes that HR has been deployed to Shivasha-owned compute/network/storage, backed by Shivasha SQL, or load-tested at the required scale.

**Required direction:** Verify Shivasha-owned runtime, identity boundary, SQL backup/restore, encryption/key ownership, audit retention, monitoring, recovery objectives, and realistic HR workload benchmarks before a production readiness decision.

## 5. Proposed Shivasha SQL domain model

Use tenant-scoped, normalized tables. Exact columns, types and constraints must be finalized against the Shivasha SQL engine's actual capabilities.

| Table | Purpose | Important integrity rules |
|---|---|---|
| `hr.companies` | HR tenant/company profile | Stable company ID, status, timezone, currency |
| `hr.company_memberships` | User-company membership and role | Unique company + user; active/suspended status |
| `hr.employees` | Employee master and directory fields | Unique company + employee code; soft-delete metadata |
| `hr.employee_private_data` | UAN and sensitive personal identifiers | Separate permission and encryption policy |
| `hr.compensation_profiles` | Salary components and CTC | Effective-from/to dates; compensation-read permission |
| `hr.attendance_records` | Daily employee attendance | Unique company + employee + date |
| `hr.leave_requests` | Leave applications and approvals | Valid date range; reviewer and decision audit |
| `hr.payroll_runs` | Monthly payroll status and totals | Unique company + payroll month |
| `hr.payroll_lines` | Immutable employee payroll snapshots | Unique payroll run + employee; preserve historical snapshot |
| `hr.payroll_adjustments` | Approved additions/deductions | Maker/checker and reason/reference required |
| `hr.statutory_rule_sets` | Effective-dated PF/ESI and other rules | Jurisdiction, source, effective dates, version |
| `hr.statutory_contributions` | Employee/employer contribution calculation | Link to payroll line and rule-set version |
| `hr.statutory_challans` | PF/ESI challan preparation/payment tracking | Company, period, type, amount and reference |
| `hr.audit_events` | Immutable HR audit trail | Actor, tenant, action, resource, timestamp |
| `hr.audit_outbox` | Transactional audit delivery queue | Commit with business write; idempotent event ID |
| `hr.employee_documents` | Optional employee documents | Private storage references, access logs, retention policy |

### Data ownership rules
- HR owns employee, attendance, leave, compensation and payroll records.
- Shivasha Global Core owns identity and platform-level account primitives, not HR payroll data.
- The company/tenant identity must be validated server-side; a client-supplied company ID is only a selector, never proof of authorization.
- Other Apps must access HR data through explicit HR APIs, not direct SQL table reads.
- Store currency amounts in an exact decimal representation supported by Shivasha SQL; do not use floating-point for authoritative money.
- Payroll lines must preserve immutable calculation inputs, rule versions, approvals and resulting amounts so historical payroll can be reconciled.
- Audit data and payroll evidence must not be silently deleted when an employee is archived.

## 6. Standalone HR App acceptance gates

1. Independent HR repository exists only after repository inventory and product spec are approved.
2. HR-only sign-up/login or optional Shivasha identity federation works without opening another Shivasha app.
3. HR has its own product URL, UI, app-scoped configuration, session handling and release workflow.
4. Tenant isolation is enforced by trusted server-side identity and SQL row-level/data-access policy.
5. Directory, private identity, compensation and payroll permissions are separated and tested.
6. Employee, attendance, leave, payroll and audit APIs are bounded and versioned.
7. Payroll maker-checker, approval, payment release and immutable snapshots pass integration tests.
8. SQL migrations, backups, restore, audit outbox and idempotent retry are verified on Shivasha-owned infrastructure.
9. PF/ESI calculations are explicitly marked estimates until effective-dated statutory rules and professional review are complete.
10. Load, security, accessibility, browser/mobile and failure-recovery tests pass before a release decision.

## 7. Recommended next sequence

1. Preserve PR #85 and #77 as drafts; do not merge them during the architecture migration.
2. Resolve HR-01 data exposure and define the field-level permission matrix before production use.
3. Approve the standalone HR product contract and SQL schema.
4. Inventory the existing `shivasha-hr` repository name before creating anything; no dedicated `shivasha-hr` repository was found in the 30 repositories returned in the current owner inventory.
5. Build the SQL-backed HR API behind tests, then migrate one domain at a time with reconciliation and rollback.
6. Build the independent HR UI/session boundary, retaining the existing UI only as a migration reference.
7. Release HR independently only after all acceptance gates pass.

## 8. Final assessment

- **Feature source availability:** Substantial.
- **Tenant isolation and payroll workflow design:** Good foundations, with integration-test evidence on the legacy MongoDB implementation.
- **Sensitive-data least privilege:** Needs correction before broad customer use.
- **Independent customer-facing HR App:** Not yet achieved.
- **Shivasha SQL compatibility:** Not achieved by the legacy implementation.
- **Production readiness:** Not established.

This audit is a source-based engineering assessment, not a claim that the HR app is deployed, compliant, or ready for customer payroll.


## 9. Shivasha Cloud / Shivasha SQL platform readiness check

The existing `shivasha-secure-cloud-server` repository was also inspected because HR cannot be migrated safely without a verified target data platform.

Its current README and implementation describe **Shivasha Lite**, an encrypted-optional, append-only JSONL journal backed by a local file and in-memory `Map`. The API uses one global bearer token and has no tenant isolation or per-app authorization. The README explicitly calls it an early single-process prototype and says it is not a production customer-hosting service. Its roadmap still lists secure single-node operations, the control plane, developer platform and customer-ready tenant isolation as incomplete phases.

The inspected implementation confirms:
- `server/index.js` instantiates `ShivashaLite` against a journal file.
- `server/shivasha-lite.js` replays JSONL events into an in-memory `Map`, appends file records and exposes basic collection/document operations.
- It is not a relational SQL engine and does not currently provide relational constraints, SQL transactions, tenant-scoped row security or a transactional outbox.

**New finding HR-07 — Shivasha SQL target is not yet evidenced as implemented.**  
**Severity: Critical architecture blocker | Confidence: High | Status: Confirmed from the inspected Cloud repository.**

The target Shivasha SQL platform cannot be treated as an available migration destination based on the current Shivasha Cloud prototype. HR migration must not be started by pretending the JSONL journal is SQL or by adding MongoDB/PostgreSQL/SQLite as a temporary production fallback.

**Required platform sequence before HR data migration:**
1. Define the Shivasha SQL engine contract and supported SQL/data types, constraints, indexes, transactions, isolation and migration semantics.
2. Implement the SQL storage engine/API within Shivasha-owned infrastructure and add authentication, per-app authorization, tenant isolation, auditability and backups.
3. Prove transaction behavior, crash recovery, concurrency, backup/restore and query/index performance with repeatable tests.
4. Publish a versioned, least-privilege HR data-access adapter; HR must not connect directly to a global owner-token endpoint.
5. Only then finalize HR DDL, migration tooling, reconciliation and rollback.

Until that platform gate is met, the SQL schema in section 5 is a **logical target model only**, not an executable migration plan.
