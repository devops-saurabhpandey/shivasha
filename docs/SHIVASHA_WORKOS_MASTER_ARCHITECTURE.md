# Shivasha WorkOS — Master Architecture & Existing-System Audit

**Status:** Architecture baseline / implementation gate (2026-12-22)  
**Target:** One mobile-first work operating system for all company departments, driven by natural-language instructions and permissioned AI agents.

## 1. Product definition

Shivasha WorkOS is the unified work surface for a company. A user describes an outcome in Hindi or English; WorkOS inspects permitted data, prepares a plan, executes safe steps through registered tools, and returns a verifiable result. Users should not need to memorize Excel formulas, SQL, programming syntax, or command-line instructions.

WorkOS is not an unconstrained model with unrestricted company access. Every action must pass typed input validation, identity, tenant, department, role, data-scope, risk and approval checks.

## 2. Existing repository audit

| Repository | Current documented state | WorkOS decision |
|---|---|---|
| shivasha | React 19/Vite, Node/Express, JWT, Socket.IO; legacy MongoDB/Mongoose persistence and GitHub Pages/Render deployment instructions. Existing social app and nested KTL workspaces. | Reuse product shell and useful modules; MongoDB/public deployment is not the approved target. |
| shivasha-secure-cloud-server | Early single-process Node API and optional encrypted JSONL Shivasha Lite; loopback by default; no tenant isolation, per-app authorization, replication or production deployment. | Canonical owned-cloud foundation; harden service boundaries before company data onboarding. |
| shivasha-secure-cloud-server SQL work | Open M3.7 PR adds a narrow CREATE TABLE parser/executor. Open M3.8 Draft proposes one heap page/table and typed row operations; excludes page chaining, UPDATE/DELETE, indexes, joins, MVCC, tenant authorization, backup/restore and production deployment. | Continue existing SQL milestone sequence; WorkOS data integration is blocked until SQL/security/recovery gates pass. |
| shivasha-sql | README describes a separate Rust relational engine at architecture/foundation stage, not production-ready. | Reconcile code ownership and runtime boundaries with Cloud repository before integration. |
| shivasha-ciam-cloud-security | Keycloak/OIDC four-app SSO prototype; local persistence uses PostgreSQL; migration to Shivasha identity/SQL is incomplete. | Reuse migration knowledge only; PostgreSQL/legacy Keycloak persistence is not the target. |
| shivasha-erp | Documentation-only modular ERP plan; runtime, ERP schema, live DB integration and deployment not implemented. | Reuse as domain specification; reconcile standalone-repo description with unified WorkOS surface. |
| shivasha-power-bi | React/Vite synthetic-data dashboard; no live tenant, auth, API or SQL integration. | Reuse BI requirements/UI ideas; no claim of operational BI. |
| shivasha-master-dashboard | Private dashboard plus Shivasha Lite JSONL; single process, no multi-user RBAC; task data remains in localStorage. | Reuse control-plane ideas only; not WorkOS transactional DB. |
| KTL-Daily-Tasks | Mobile tracker uses MongoDB/Render instructions and has no authentication. | Legacy workflow reference only; migrate only after secure owned-platform gates. |
| KTL-PVT-LTD- | Existing KTL CRM/MIS repository identified; full source audit pending. | Audit before reuse or migration. |

This is a documentation/metadata audit, not a line-by-line security review. It does not prove all code paths, dependencies, secrets, deployments or runtime data have been inspected.

## 3. Architecture decisions

1. **Owned infrastructure:** production compute, network, storage, identity, control plane, backups and operations remain Shivasha-controlled. GitHub is source/review/CI only.
2. **Native persistence:** Shivasha SQL is the target transactional relational engine. No MongoDB, PostgreSQL, MySQL, SQLite or hosted database as a production persistence dependency. Legacy data stays isolated until verified migration approval.
3. **One WorkOS surface, modular domains:** mobile-first React/Capacitor client and modular backend with explicit domain boundaries. Avoid premature microservices.
4. **Shared identity, strict tenancy:** server-side membership resolves tenant, company, branch, department and app scope. Every read, write, export, search, report, job and AI tool is scoped server-side.
5. **Natural-language orchestration:** request → intent → plan → typed tool calls → policy evaluation → approval when required → execution → audit → human-readable result.
6. **No direct model-to-database access:** agents use registered domain tools with validated schemas and bounded queries, never unrestricted production SQL.
7. **Formula-free UX:** natural-language operations, guided import mapping, reusable report definitions, visual workflow builder and explainable calculations. Advanced users may inspect formulas/SQL but ordinary users need not.
8. **Human approval:** read-only analysis and reversible drafts may run automatically within permissions. Destructive changes, bulk updates, payroll decisions, journal posting, payments, access changes, external messages/publication and deployments require explicit approval; dual control where configured.
9. **Auditability:** append-only events record actor, tenant, tool, input summary, affected IDs, policy, approval, result and correlation ID. Never log secrets or unnecessary sensitive payloads.
10. **AI runtime:** model provider is an adapter. Prefer self-hosted inference on Shivasha compute. No external AI API, paid cloud or customer-data transfer without explicit owner approval and privacy/security validation.
11. **Mobile-first resilience:** responsive web/PWA and Android Capacitor shell; offline mode queues non-sensitive drafts only. No offline privileged execution.
12. **Safe file handling:** inspect/preview, map columns, validate, deduplicate and show before/after summaries. Preserve originals; destructive changes require approval and recoverability.

## 4. Logical system map

```text
Mobile WorkOS (Hindi/English chat + forms + dashboards)
             |
      WorkOS API / BFF
             |
 Identity & Session -> Tenant / Company / Branch / Department Policy
             |
 Natural Language Orchestrator
   | Intent + Plan + Tool Registry + Approval Workflow
             |
 Domain Application Layer
   |-- HR & Workforce
   |-- Finance & Accounting
   |-- Sales / CRM / Marketing
   |-- Procurement / Inventory / Assets
   |-- Operations / RTO / Service Desk
   |-- Projects / Tasks / Approvals
   |-- Documents / Files / Communication
   |-- MIS / BI / Reports
   |-- IT / Development / Admin
             |
 Domain Events + Outbox + Background Job Scheduler
             |
 Shivasha SQL (after readiness gates) + Shivasha-owned file/object storage
             |
 Audit / Monitoring / Backup & Restore / Key Management
```

The diagram is a target design, not a statement that these services currently exist.

## 5. Core logical entities

- Identity: User, Credential, Session, Role, Permission, Membership.
- Organization: Tenant, Company, Branch, Department, Team, Workspace.
- Work: Task, Project, Workflow, WorkflowRun, Approval, Assignment, SLA.
- Data: ImportJob, ImportMapping, Dataset, ReportDefinition, SavedView, ExportJob.
- AI: Agent, ToolDefinition, ToolPermission, Conversation, Plan, ToolExecution, ApprovalRequest.
- Audit: AuditEvent, SecurityEvent, DataAccessEvent, ChangeSet.
- Enterprise: Employee, Attendance, Leave, PayrollRun, Account, Journal, Invoice, Contact, Lead, Opportunity, Product, Supplier, PurchaseOrder, StockMovement, ServiceCase, Document.
- Integration: Connector, CredentialReference, Webhook, OutboxEvent, ScheduledJob.

All tenant-owned records carry explicit tenant/company scope. Authorization is enforced in trusted server code and database policy boundaries, never only in the client.

## 6. Department capabilities and limits

| Department | Natural-language work | Approval boundary |
|---|---|---|
| HR | attendance, leave balances, employee directory, draft payroll variance | payroll decisions and salary release |
| Finance | expense summary, receivables ageing, draft journal, cash-flow report | journal posting and payments |
| Sales / CRM | lead qualification, follow-up list, quotation draft, pipeline report | customer contact/send after consent |
| Procurement / Inventory | reorder suggestions, stock variance, purchase request | purchase order and stock adjustment |
| Operations / RTO | RC pending list, dealer follow-ups, task aging, vehicle status | customer messages and record corrections |
| Projects | task assignment suggestions, overdue work, milestone summaries | reassignment/closure by role policy |
| Documents / Communication | search, summarize, draft internal announcement | sharing and sending |
| MIS / BI | city, branch, product and period reports | row-level access and export policy |
| IT / Admin | service health, change request, log summary | secrets, access grants, deployments, destructive actions |

## 7. Action risk classes

- **A0 Read:** permitted read-only queries and summaries within data scope.
- **A1 Draft:** private draft/preview/proposed change; no external side effect.
- **A2 Reversible write:** low-risk task/status update; idempotency key and audit required.
- **A3 Sensitive write:** payroll, finance posting, bulk edits, exports and access changes; explicit approval required.
- **A4 External/irreversible:** payment, salary release, external communication, public publication, deletion and production deployment; explicit approval and configured dual control required.

Every tool declares action class, permissions, tenant scope, schema, idempotency, side effects and audit fields. Deny by default if identity or policy context is missing.

## 8. Delivery roadmap

### Phase 0 — Audit and architecture baseline
- Complete source-level audit of app shell, cloud API, SQL engine, CIAM, ERP, BI, dashboard, KTL CRM/MIS and KTL tasks.
- Produce repository ownership map, dependency/data-flow map, API contracts, threat model and migration inventory.
- Reconcile seven-app architecture with one WorkOS operating surface and module boundaries.
- Exit: no duplicate ownership; current-vs-target boundaries documented and owner-approved.

### Phase 1 — Identity, tenancy and audit foundation
- Complete Shivasha-native identity/session and membership contracts.
- Implement tenant/company/branch/department authorization, policy evaluation and append-only audit.
- Establish request IDs, idempotency, approval records and tool registry.
- Exit: cross-tenant negative tests, privilege escalation tests and audit integrity pass.

### Phase 2 — Native data platform readiness
- Continue SQL storage/catalog/tuple/heap/query milestones.
- Add complete row CRUD, indexes/query planning, transaction/isolation contract, concurrency, tenant authorization, backup/restore, recovery drills and performance tests.
- Define authenticated Cloud-to-SQL service contract.
- Exit: repeatable CI, independent review, recovery and security gates pass. No production data before this gate.

### Phase 3 — WorkOS vertical slice
- Mobile WorkOS shell with Hindi/English assistant, task inbox, approvals and activity history.
- Read-only natural-language query over synthetic tenant data via registered tools.
- File upload preview and report builder without user-authored formulas.
- Exit: end-to-end tests prove tenant scoping, explainable output and safe failure.

### Phase 4 — Core operational modules
- Tasks/projects, CRM/sales, operations/RTO, inventory/procurement and documents.
- Migrate one workflow at a time from legacy repositories after reconciliation and rollback tests.

### Phase 5 — Finance and HR
- Finance ledger, reconciliations, payroll preparation, attendance/leave and approvals.
- Decimal-safe arithmetic, immutable posted entries, audit and dual-control release.

### Phase 6 — Agent automation
- Scheduled workflows, inbox triage, report delivery, follow-up drafts and controlled cross-module agents.
- Tool allowlists, budgets, timeouts, retries, idempotency, circuit breakers and human escalation.

### Phase 7 — Owned production rollout
- Private Shivasha host, network segmentation, TLS, key management, encrypted backups, restore drills, monitoring and incident response.
- Canary with synthetic data, then approved low-risk company workflows.
- Exit: written security and owner approval. No public exposure by default.

## 9. First implementation milestone

Build a WorkOS foundation vertical slice, not an all-at-once rewrite:
1. Add WorkOS entry point and mobile navigation to the existing Shivasha client on an isolated feature branch.
2. Implement assistant workspace with conversation, task-plan preview, approval inbox and activity timeline using synthetic fixtures only.
3. Define typed backend contracts for /api/workos/plan, /api/workos/tools, /api/workos/approvals and /api/workos/activity; fail closed until trusted identity/tenant middleware exists.
4. Add tests for plan rendering, permission-denied, approval-required and idempotent action states.
5. Do not connect legacy MongoDB, Shivasha Lite or unfinished SQL to real WorkOS company records.

## 10. Explicit blockers and exclusions

- No new parallel SQL, Cloud, identity, ERP or BI repository.
- No MongoDB/PostgreSQL migration until target schema, reconciliation report, rollback plan and approval exist.
- No paid/public cloud, Render deployment or public customer onboarding.
- No claim that every department is automated in the first release.
- No unrestricted AI SQL, autonomous money movement, automatic payroll release or unapproved external messaging.
- No production data in prototypes or synthetic demo tenants.

## 11. Audit gaps

- Full source/dependency review of each relevant repository, including current branches and open PRs.
- Confirm SQL engine code ownership between shivasha-sql and the Cloud repository Rust workspace.
- Inspect CI results and PR diffs at exact heads, not only PR descriptions.
- Inspect CIAM migration plan and current identity implementation.
- Inspect KTL-PVT-LTD- and nested KTL modules for schema overlap, personal data exposure and missing access control.
- Inspect deployment configs, GitHub Actions, secret references and backup/restore procedures.
- Confirm WorkOS is the company-work interface while the seven-app ecosystem and standalone Power BI product retain their boundaries unless explicitly revised.

## 12. Initial WorkOS UI integration review (2026-12-22)

The first UI slice is tracked separately in PR #94 and remains a draft prototype.

- `src/WorkOS.jsx` is a client-only demonstration: the task planner is a deterministic local template, and tasks, approvals and activity are held in component memory. It does not call an AI model, backend, SQL engine or external messaging service.
- The WorkOS entry is nested inside the existing authenticated `SocialApp` shell. The current shell still initializes its legacy API base (defaulting to the old Render URL when `VITE_API_URL` is absent) and sends its existing page-view request. The existing login flow also uses the legacy API. This is inherited app-shell behavior, not a WorkOS domain API, and it is not the approved owned-infrastructure target.
- Therefore PR #94 is suitable only as a visual/prototype slice. Do not onboard company users or real company data through it. Before operational use, WorkOS must be mounted behind Shivasha-native identity/session and tenant policy, and the app shell's legacy external API/telemetry path must be separated or replaced for the owned-infrastructure environment.
- The existing CI workflow runs the broad frontend build, prompt-library build and legacy MongoDB-backed server tests. The workflow branch filters were extended for architecture/feature review, but no workflow run or commit status was returned for the inspected heads at review time. Build/test status is **unverified**, not passed.
- A local build could not be run in the current execution environment because GitHub could not be reached from the build container. This is an environment limitation, not evidence of a code failure.

### Immediate next gates

1. Obtain a successful frontend build and existing CI result for PR #94.
2. Add focused WorkOS tests for local plan rendering, task/approval state and safe failure behavior.
3. Define and implement the native identity/session and tenant-scoped WorkOS API contract before connecting any data.
4. Remove or explicitly isolate legacy Render API and analytics calls from the owned-infrastructure WorkOS path.
5. Reconcile Cloud SQL M3.1–M3.8 and the Rust SQL repository's contract ownership before selecting a production SQL runtime.

## 13. Cross-repository PR and CI snapshot (2026-12-22)

The following exact-head checks were inspected; these are status observations, not approvals to merge:

- Cloud SQL PR #22 (M3.7, `bebca0c`) has a completed **successful** `Rust Storage Foundation` workflow.
- Cloud SQL PR #23 (M3.8, `3904642`) had a completed **failed** `Rust Storage Foundation` workflow. Its failed job was re-queued for a fresh attempt; the rerun also completed **failed**. Both original and rerun job-log endpoints returned missing-blob errors, so the failure cause is not established and must not be guessed.
- Cloud SQL PR #23 is stacked on PR #22's feature branch; PR #22 itself is stacked on the M3.6 branch. Review and merge order must respect that dependency chain.
- `shivasha-sql` PR #6 (shared storage acceptance adapter) has no workflow run exposed for the inspected head SHA. PR #7 (distribution ADR) is stacked on the adapter branch and remains a proposal.
- KTL Daily Tasks PR #2 (employee authentication/access controls) and PR #3 (shared customer API) had cancelled workflow runs at the inspected head SHAs. PR #3 is stacked on PR #2's feature branch.
- The inspected PRs had no submitted GitHub reviews returned by the review-list endpoint. A green CI result alone would not replace security review.

**Decision:** do not merge or consume these changes as production-ready solely because a PR is open or marked mergeable. Resolve the M3.8 failure/rerun, restore reliable CI evidence for SQL contract and KTL branches, inspect exact diffs, and perform independent authorization/recovery review before integration.

## 14. CIAM source audit snapshot (2026-12-22)

Repository: `devops-saurabhpandey/shivasha-ciam-cloud-security`, Draft PR #1, head `eb5bcf8`.

- The CIAM API application-data repository has been changed to an authenticated private Shivasha DB HTTP adapter; the PR removes the PostgreSQL driver and legacy PostgreSQL Shared Core modules from the API runtime.
- Exact inspected PR head `eb5bcf8` has a completed successful `CI` workflow (run 47085751661). This is CI evidence for the PR head, not live integration, migration, security approval or production readiness.
- Keycloak remains the active identity provider and still persists its realm, credentials, MFA and SSO sessions in PostgreSQL. The PR explicitly documents this as transitional; do not call the whole identity stack Shivasha-native.
- No live private DB endpoint, service token, verified migration, restore test, end-to-end SSO or production deployment is configured. Keep the PR draft and unmerged until its documented gates are satisfied.
- The native OIDC evaluation names `oidc-provider` only as a proof-of-concept candidate, not an installed or approved production dependency. Its storage adapter needs atomic replay-detection insert-if-absent, compare-and-consume, refresh-token reuse protection and grant-wide revocation. The current single-writer DB prototype does not yet establish those contracts.

### Source-level follow-up findings for CIAM PR #1

1. In `api/src/shared-core-http.js`, `syncIdentity` updates the stored email and username with values derived from optional token claims. If either optional claim is absent, the current `|| null` mapping can overwrite an existing non-null profile field with null. Before real user onboarding, preserve existing values when claims are absent and add regression tests for partial claims.
2. The CIAM API CORS origin callback calls `sharedCore.listApps()` for each cross-origin preflight/request. This makes browser-origin checks depend on a live database read on every such request and may add avoidable latency/load. Consider a bounded, versioned server-side cache with fail-closed expiry/invalidation before broad app rollout; do not turn DB outage into an allow-all fallback.
3. Membership and profile adapter operations use multiple SQL requests rather than a demonstrated transaction/atomic domain operation. Unique constraints and conflict handling help, but concurrent grant/update and identity-sync behavior still needs concurrency tests against the real Shivasha SQL implementation.
4. The adapter's SQL statements require SELECT/INSERT/UPDATE behavior and consistent response contracts from the private DB API. The code-level test suite uses mocked HTTP responses; it does not prove compatibility with the current native SQL engine or live API.

**Decision:** reuse this CIAM work as the identity migration path, but do not merge, connect WorkOS to it, or onboard company users until the optional-claim data-preservation case is fixed, concurrency and CORS behavior are tested, the native OIDC persistence contract is implemented, and the private DB migration/restore gates pass.

### Additional WorkOS shell exposure check

The current WorkOS navigation entry is in the existing app shell's `free` navigation list and the component renders on the `active === "workos"` route. This is acceptable for a sample-only prototype, but it is not a company-role access boundary. Before operational rollout, WorkOS access must be decided by server-verified platform/app membership and tenant policy; hiding a menu item in React is not authorization.

## 15. Follow-up implementation checkpoint (2026-12-22)

### CIAM optional-claim preservation fix

On `devops-saurabhpandey/shivasha-ciam-cloud-security`, Draft PR #1 branch `feature/shared-user-memberships`:
- Commit `4585baea0da2026e03a6ec7c967b08f499a34c8c` changes identity sync so absent/blank optional email and username claims are not written as null over existing profile values. Existing display names are preserved unless absent and a verified name/username is available.
- Commit `30707521c97581fe8571743a960cb6f4fb0c4034` adds regression tests for missing optional claims and selective updates.
- PR remains Draft and unmerged. At the time of this checkpoint, no CI run or commit status was exposed for the new head; tests are therefore **not yet verified**. The prior successful CI run belongs to the earlier head and does not validate these commits.

### M3.8 failure investigation status

- Rechecked the failed Rust Storage Foundation run for PR #23 at head `3904642a402dfff3be8a2f758614a5528b3f02cb`.
- GitHub reports the workflow/job failed, but the job-step endpoint returned no steps and the job-log download returns an Azure `BlobNotFound` 404. No compiler, formatter, Clippy or test output is available.
- Reviewed the M3.8 workflow and changed Rust source files. The workflow intends to run `cargo fmt --all -- --check`, Clippy with warnings denied, workspace check and workspace tests. Source inspection alone cannot identify which stage failed; no root cause is asserted.
- PR #23 remains open and unmerged. Do not merge it based on guesswork. Required next evidence is a fresh CI execution with retrievable logs or an equivalent reproducible Rust toolchain run.

### WorkOS status remains unchanged

PR #94 remains a Draft visual foundation, not an operational company automation system. The mobile UI still uses local demo state and inherits the existing app shell; native identity, tenant-scoped APIs, authorization, AI orchestration and real workflow execution remain unimplemented.

## 16. Existing KTL system boundary and WorkOS integration rule (2026-12-22)

Read-only review of `devops-saurabhpandey/KTL-PVT-LTD-` Draft PR #1 confirms the KTL CRM/MIS and KTL Daily Tasks are separate existing codebases with different persistence boundaries:
- KTL-PVT-LTD- CRM/MIS records are browser-local `localStorage` data; no central multi-user API is present in the inspected baseline.
- KTL Daily Tasks is a separate Express/MongoDB application. Its authentication/access-control work remains an open Draft PR and is not a production-ready shared identity layer.
- The KTL business plan explicitly keeps KTL separate from Shivasha and requires one KTL customer/vehicle/employee/outlet model, rather than copying customer records across applications.

**WorkOS integration boundary:** KTL must be represented as a separately authorized company workspace/tenant with its own customer, employee, vehicle, outlet/division data, retention and administrator policy. A WorkOS user must not gain KTL access merely by having a Shivasha account. Cross-company access requires an explicit membership grant and server-side tenant authorization on every API/tool operation. No KTL localStorage or MongoDB records are imported, copied, queried, or modified by WorkOS in the current prototype.

**Reuse rule:** treat the KTL repositories as legacy business-system sources to audit and integrate only through a reviewed, authenticated API adapter or an explicitly approved migration. Do not make Shivasha SQL the KTL production database by assumption; KTL's database/hosting decision remains separate and requires the relevant KTL authorization and migration/recovery plan.

This is an architecture boundary and audit finding, not an implemented connector or migration.

## 17. WorkOS authorization foundation implementation (2026-12-22)

A first isolated code foundation has been added in `devops-saurabhpandey/shivasha-secure-cloud-server`, Draft PR #24, branch `feature/workos-tenant-authorization-foundation`, head `09304fa5c6dcd8ab5b0eff4d384c66f676991361`.

Implemented source files:
- `server/workos/authorization.js`: fail-closed pure authorization functions for verified subject, active company membership, known role, department scope, explicit permission checks and company/department record predicates.
- `test/workos-authorization.test.js`: tests for missing identity, suspended membership, unavailable membership, unknown role/permission and cross-company/department access.

**Limitations:** these functions are not yet connected to Cloud HTTP routes, CIAM token verification, membership API, audit persistence or Shivasha SQL. They do not create users, companies, departments or employee records. They must receive membership data only from a future trusted server-side identity adapter. The PR was opened Draft; no CI run was returned for its exact head at this checkpoint. No merge, deployment, migration or real data access occurred.

**Next gates:** independently inspect and execute the tests; wire verified CIAM claims and membership resolution; add API-level negative tests for every route; implement transactional organization/employee persistence only after the canonical Native Shivasha SQL engine provides the required transactions, constraints and recovery behavior.


## 18. Authorization foundation hardening checkpoint (2026-12-22)

Cloud repository Draft PR #24 has been extended on branch `feature/workos-tenant-authorization-foundation`:
- New head: `920bf357a68f0b2f3b75ff91878828cd361a2abf`.
- Membership resolution now requires each active company membership to carry the same immutable `subject` as the server-verified identity. A membership for another subject is rejected.
- Permission decisions derive from the server-side role-to-permission map; caller-supplied `scope.permissions` is no longer trusted.
- Malformed scope objects and null/invalid inputs fail closed instead of throwing or accidentally widening record access.
- Tests now cover subject mismatch, forged permissions and malformed scopes.

**Validation evidence:** the six focused authorization tests passed in an isolated Node.js v22.16.0 run using the exact updated source and test contents. This is targeted local execution only; it does not validate the full repository test suite. GitHub Actions has not exposed a run for the new head yet. The earlier run at `09304fa5c6dcd8ab5b0eff4d384c66f676991361` failed, and its log download returned Azure `BlobNotFound`; the failure cause remains unknown.

**Compatibility requirement:** future WorkOS company-membership storage/repository must return membership records with an explicit immutable `subject` field. The existing CIAM app-membership API is app-scoped and does not yet implement this WorkOS company-membership contract. Do not wire the two together by assuming their schemas are interchangeable.

**Status:** PR #24 remains Draft/open/unmerged. Authorization code is still not wired to HTTP routes, verified CIAM JWT middleware, membership persistence, audit events or Native Shivasha SQL. No company CRUD, live data, deployment or production access is enabled.


## 19. Authorization CI follow-up (2026-12-22)

For Cloud PR #24 at head `920bf357a68f0b2f3b75ff91878828cd361a2abf`:
- GitHub Actions run #785 (run ID `51066452080`) initially completed **failed**.
- The job-step endpoint returned an empty list and the log download again returned Azure `BlobNotFound`; the failure stage/root cause is not available.
- The failed job was re-queued. At the latest check, the rerun was **queued**, so no new pass/fail result is yet available.
- The six focused authorization tests passed in isolated Node v22.16.0 execution, but this does not substitute for the full repository workflow.

**Gate:** keep PR #24 Draft. Do not merge or connect it to HTTP/CIAM/SQL until a fresh CI result has usable evidence, the subject-bound company-membership contract is implemented by a trusted adapter, and route-level negative tests exist.


## 20. Membership ambiguity hardening (2026-12-22)

Cloud Draft PR #24 now rejects ambiguous membership state:
- Multiple rows for the same verified subject and company return `AMBIGUOUS_MEMBERSHIP`; the resolver no longer selects the first active row when conflicting grants exist.
- A non-array department scope or any malformed department ID returns `INVALID_MEMBERSHIP_SCOPE`; invalid entries are not silently filtered into a potentially misleading scope.
- Tests cover duplicate/conflicting memberships and malformed department scope.

**Independent targeted validation:** the exact authorization module and test cases from head `6e8a884624fa389396be692eaa2df554f9f0d947` were executed in Node.js v22.16.0 using `node --test`: 6 tests passed, 0 failed. This is isolated targeted validation, not the repository-wide test suite.

**GitHub Actions:** run #786 for that exact head completed **failed**. The workflow job-step endpoint returned no step details and the log download returned Azure `BlobNotFound`; the failure stage and root cause remain unknown. Do not describe full CI as passed.

**Next contract boundary:** WorkOS needs a distinct company-membership repository contract (subject, company, status, role, department scope). CIAM's existing `app_memberships` are app-scoped and are not interchangeable. Do not create company/employee CRUD or connect the authorization resolver to CIAM until the canonical Shivasha SQL schema and atomic membership operations are established.


## 21. Tenant boundary added to authorization resolver (2026-12-22)

Cloud PR #24 now requires an exact **tenant + company + verified subject** match for membership resolution and record access:
- Missing or malformed tenant context returns `INVALID_TENANT`.
- A membership in another tenant does not grant access even if its company ID matches.
- Record predicates require both `tenantId` and `companyId` to match the resolved scope.
- Tests cover same-company identifiers across different tenants, cross-tenant records, company isolation, duplicate grants and malformed department scope.

**Targeted test result:** exact current authorization module and test suite were run with Node.js v22.16.0: 8 passed, 0 failed. This is local targeted verification only.

**Full GitHub CI:** run #787 at head `75734a6176e837ef09998a6c305d158d481aab98` completed failed. GitHub returned no step details and the job log download again returned `BlobNotFound`; the failure cause remains unknown. Do not treat full repository CI as passed.

**Remaining scope:** branch-level authorization and branch-scoped record predicates are not yet implemented. No API routes, CIAM company-membership adapter, persistence, audit-event integration or SQL wiring exists. Keep PR Draft and synthetic-only.


## 22. Branch-level authorization foundation (2026-12-22)

Cloud PR #24 now extends the resolved scope to tenant, company, branch and department:
- Membership records must supply valid branch and department ID arrays; malformed or missing arrays fail closed.
- A requested branch must be present in the membership unless the server-resolved role is `company_admin`.
- Non-admin record checks always enforce branch membership, even when the request filters only by department. This prevents a department-only query from crossing into an ungranted branch.
- Company-admin access remains bounded by exact tenant and company.
- Tests cover branch denial, malformed branch lists and the department-filter branch-escape case.

**Targeted validation:** 8 tests passed, 0 failed using Node.js v22.16.0 `node --test` on the current authorization module/test suite. This is not full repository CI.

**Current CI:** run #791 for head `d5476f05c65226f7e10b3b118255c57024879067` was queued at the last check; final result is not yet known.

**Not implemented:** no branch/department membership persistence schema, trusted membership repository, CIAM integration, HTTP middleware/routes, audit-event write, or SQL transaction. Keep the PR Draft and use synthetic data only.
