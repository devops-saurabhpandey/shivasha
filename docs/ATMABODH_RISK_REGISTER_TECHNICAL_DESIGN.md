# Atmabodh Group Risk Register — Technical Design

**Status:** Design proposal only; no live register, API, database tables, dashboard integration or monitoring is implemented.
**Governance owner:** Atmabodh
**Operating and technical owner:** Shivasha Global
**Related documents:**
- `docs/ATMABODH_GROUP_GOVERNANCE_AND_PORTFOLIO_ARCHITECTURE.md`
- `docs/ATMABODH_GROUP_CONSTITUTION_DRAFT.md`
- `docs/SHIVASHA_SEVEN_APP_MASTER_ARCHITECTURE.md`

## 1. Audit-based decision

The current repository audit does not support deploying a production Risk Register yet:

- `shivasha-secure-cloud-server` describes itself as an early, single-process Node.js prototype using Shivasha Lite JSONL. Its README explicitly says it lacks tenant isolation, per-app authorization, TLS termination, multi-node replication and production deployment workflow. It uses one global bearer token for its data API.
- `shivasha-master-dashboard` describes Shivasha Lite as an early single-process journal store. Role-based multi-user accounts and dashboard-to-database synchronization are not implemented; task data still uses browser localStorage.
- `shivasha-sql` explicitly reports that it is not production-ready. Its roadmap still gates SQL parsing, storage durability, transaction execution, authorization, service interfaces, operations and scale. Production integration is prohibited until correctness, recovery, security and load gates pass.
- `shivasha-ciam-cloud-security` is a legacy four-client Keycloak prototype whose Compose persistence uses PostgreSQL. Its migration plan says this is not the approved Shivasha target and that optional shared CIAM is not yet approved or implemented.

These are repository-documentation findings, not proof of the current state of a physical host or running service. Do not infer host readiness from GitHub files.

**Decision:** define the model and controls now, but do not store real group risk records in the current JSONL prototype, browser localStorage, GitHub files/issues, or the legacy PostgreSQL-backed CIAM stack. Do not create a parallel database or repository.

## 2. Intended system boundary

- Atmabodh owns governance policy, risk appetite approval, oversight and escalation.
- Shivasha Global owns operational execution, remediation and technical service delivery.
- Existing Shivasha apps/business units submit only the risk information they are authorized to manage.
- The existing Master Dashboard may eventually present a permission-filtered view; it must not become a second source of truth.
- The Secure Cloud repository remains the canonical infrastructure foundation; it is not currently approved as a public/customer-hosting platform.
- Shivasha SQL is the intended canonical store only after its engineering and production acceptance gates pass.
- Atmabodh's Advaita learning PWA is not the Group Control Center and must not store business, employee, customer, finance or risk records.

## 3. Risk record model

A future versioned `Risk` record should include:

| Field | Meaning |
|---|---|
| risk_id | Immutable unique identifier |
| title, description | Concise risk statement and context |
| category, subcategory | Controlled risk taxonomy |
| scope_type, scope_id | Group, app, business unit, venture or service |
| cause, consequence | Threat/event cause and plausible impact |
| likelihood, impact | Rated values with evidence and assessment date |
| inherent_score, inherent_level | Exposure before credited controls |
| controls | Linked control IDs, owner, design and operating evidence |
| residual_score, residual_level | Exposure after tested controls |
| risk_owner, control_owner | Accountable people/roles |
| treatment | Avoid, mitigate, transfer or accept |
| actions | Mitigation tasks, owners, due dates and status |
| status | Identified, assessing, treating, accepted, monitoring, closed |
| escalation | Level, reason, recipient and timestamp |
| accepted_by, acceptance_reason | Required when formally accepted |
| accepted_until, next_review_at | Expiry and scheduled review |
| evidence_refs | Access-controlled references to supporting evidence |
| created_at, updated_at, version | Record lifecycle metadata |

A risk is not closed merely because an action is marked complete. Closure requires reassessment, evidence and an authorized decision. Unknown values remain `unknown/not_assessed`; missing data must never default to a low score.

## 4. Related entities

The eventual relational model should normalize, rather than embed an unbounded history in one row:

- `Risk`: current risk profile and lifecycle state.
- `RiskAssessment`: dated likelihood/impact assessment and rationale.
- `RiskControl`: control definition, owner, frequency and evidence requirements.
- `RiskAction`: mitigation work item, due date, owner and verification.
- `RiskAcceptance`: explicit approval, rationale, compensating controls and expiry.
- `RiskEvent`: append-only audit history for creation, edits, rating changes, assignments, escalation and closure.
- `RiskEvidence`: metadata and access-controlled reference to evidence; avoid copying sensitive evidence into the register.
- `RiskScope`: controlled mapping to group, app, service, business unit or venture.

Use stable identifiers, foreign keys, schema versioning, constrained status/category values and transaction boundaries. A risk history must be append-only or otherwise tamper-evident; ordinary users must not be able to rewrite prior approvals or audit events.

## 5. Scoring proposal — requires governance approval

A simple initial assessment can use likelihood and impact values from 1 to 5. The multiplication result is a prioritization aid, not a mathematically precise measure of risk.

| Score | Likelihood | Impact |
|---|---|---|
| 1 | Rare | Negligible |
| 2 | Unlikely | Minor |
| 3 | Possible | Moderate |
| 4 | Likely | Major |
| 5 | Almost certain | Severe |

Provisional score bands for design discussion only:
- 1–4: Low
- 5–9: Moderate
- 10–16: High
- 17–25: Critical

Before use, governance must approve definitions by domain, scoring examples, escalation thresholds, risk appetite, treatment deadlines and who may accept each level. A severe safety, legal or privacy exposure may require escalation regardless of a numeric score. Do not automate a final risk acceptance decision from the score alone.

## 6. Authorization and privacy requirements

- Enforce server-side authorization on every read, create, update, export and approval operation.
- Use distinct roles such as Group Risk Administrator, Risk Owner, Control Owner, Reviewer/Auditor and Read-only Executive; map actual people only after formal authority is defined.
- Scope access to group, app, business unit or venture; default deny and least privilege.
- Separate risk authorship, approval and audit review where practical.
- Require strong authentication and MFA for privileged access; use short-lived sessions and revocation.
- Record actor, timestamp, action, target, before/after reference and correlation ID in audit events.
- Protect sensitive incident, employee, customer, legal and security details. Keep evidence in approved restricted storage and link by reference.
- Provide correction workflows without erasing the original audit history.
- Define retention, legal hold, export, deletion and breach-response rules before operational use.
- Do not require all seven apps to adopt SSO; any shared CIAM integration remains opt-in and must preserve app independence.

## 7. API and user experience boundary

When implementation is approved, use a versioned authenticated server API; browsers and mobile apps must never receive database credentials or access Shivasha SQL directly.

Candidate operations:
- Create and submit a risk for assessment.
- Read risks within the caller's authorized scope.
- Assign owners and controls.
- Record a new assessment and supporting evidence reference.
- Create, assign and verify mitigation actions.
- Submit and decide a risk-acceptance request under delegated authority.
- Escalate a risk or incident.
- Close or reopen with rationale and evidence.
- Produce a permission-filtered report/export with audit logging.

The future dashboard should show verified data only: counts by severity/status, overdue actions, risks awaiting approval, expiring acceptances, category/app distribution and review freshness. It must display data freshness and source; no placeholder or forecast may be shown as an actual risk metric.

## 8. Implementation gates

### Gate 0 — governance definition
Approve taxonomy, risk appetite, scoring, escalation, roles, retention and review cadence. Until then, this document is a design proposal.

### Gate 1 — Shivasha SQL readiness
Complete and independently verify parser/semantic correctness, storage format, WAL and crash recovery, transaction/concurrency semantics, constraints/indexes, backup/restore, authenticated service protocol, app-level authorization, auditability and representative load tests. Meet the published Shivasha SQL roadmap acceptance criteria.

### Gate 2 — infrastructure readiness
Inspect the actual Shivasha-controlled host and verify OS updates, firewall, storage, power/network reliability, secrets handling, private network boundaries, monitoring, backup and restore drills, restart recovery and operational ownership. Do not expose services publicly.

### Gate 3 — security and data model
Threat-model the service; review schema migrations, access boundaries, audit immutability, encryption/key recovery, rate/resource limits, privacy and abuse cases. Test authorization negatives and cross-app isolation.

### Gate 4 — limited internal pilot
Use synthetic test data first. Then, only after approval, pilot a small non-sensitive internal scope. Verify backups, restores, access reviews, audit exports, incident handling and rollback.

### Gate 5 — controlled expansion
Expand scope only after documented sign-off by governance, engineering, security and operations. Public exposure, paid services, customer onboarding and regulated use require separate explicit approval and legal/security review.

## 9. Current status and prohibited assumptions

- No live Risk Register or Risk API exists by virtue of this document.
- No production Shivasha SQL database is available for this workload yet.
- No verified always-on Shivasha host or production control plane is established by this repository audit.
- No production-ready multi-user authorization or tenant isolation is demonstrated in the current Cloud/Lite prototype.
- No dashboard-to-database risk synchronization is implemented.
- No live group board, statutory director, trustee, auditor or delegated approval authority is appointed here.
- Do not store real risk data in GitHub, localStorage, the current single-process JSONL prototype or the legacy PostgreSQL-backed CIAM stack.
- Do not merge, deploy, expose publicly, provision paid infrastructure or onboard customers without the required explicit approval and verification.

**Recommended next engineering work:** complete the host inventory and the Shivasha SQL Stage 0/1 acceptance review; resolve the existing single-writer/concurrency test failure in the relevant prototype before any data-service expansion. Then revisit this design against the verified engine and infrastructure capabilities.
