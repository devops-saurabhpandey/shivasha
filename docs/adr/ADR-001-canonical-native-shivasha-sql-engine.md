# ADR-001: Canonical Native Shivasha SQL Engine and Runtime Boundary

- **Status:** Proposed decision / implementation gate (2026-12-22)
- **Decision owner:** Shivasha architecture
- **Related:** `SHIVASHA_SQL_ENGINE_AUDIT_AND_WORKOS_MEMBERSHIP_CONTRACT.md`, SQL repository `SHARED_STORAGE_ADAPTER_V1.md`, WorkOS Master Architecture
- **Scope:** Native SQL source ownership, runtime boundary, storage compatibility and staged implementation.

## 1. Context

Two independently evolving Rust codebases currently contain different storage implementations:

- `devops-saurabhpandey/shivasha-sql`: 4 KiB page format, fixed-page file store and append-only WAL framing. The core crate explicitly says it is not yet a database engine and has no transaction commit semantics, page recovery or multi-process locking.
- `devops-saurabhpandey/shivasha-secure-cloud-server`: 8 KiB page format, catalog/DDL and typed row work, plus a bounded single-process page-image WAL transaction and redo-recovery prototype. M3.8 is Draft/unmerged and excludes indexes, unique constraints, MVCC, concurrent writers and backup/restore.

The binary formats are incompatible. The SQL repository has a format-neutral shared page acceptance contract; the SQL candidate passes PAGE-COMMON-001, while the Cloud adapter and cross-candidate comparison are pending.

WorkOS needs one dependable Native SQL service. It must not accidentally create two competing databases, copy page formats between projects, or use an external database as a temporary production substitute.

## 2. Decision

### 2.1 Target architecture — one logical engine, one runtime

Shivasha will operate **one canonical Native Shivasha SQL engine** behind a versioned, authenticated internal service/API boundary.

- One repository will own the canonical SQL engine source, storage format, catalog, transaction manager, WAL/recovery, query execution, schema migrations and release version.
- The owned-cloud server will host or embed that engine through a documented adapter/runtime boundary. It will not independently fork or reimplement SQL storage.
- WorkOS and other apps will use typed server-side domain repositories and registered SQL operations. They will never connect to storage files or submit arbitrary model-generated SQL.
- GitHub is source/review/CI only; production compute, storage, keys, identity and backups remain Shivasha-controlled.
- No external DB is an approved production persistence fallback.

### 2.2 Repository selection — intentionally not finalized yet

This ADR does **not** declare either current repository production-canonical today. Current evidence is insufficient to make that choice safely.

The candidate decision will be made only after both candidates are assessed against the same logical acceptance contracts. The assessment must include correctness, transactions, crash recovery, concurrency, constraints/indexes, operational recovery and maintainability—not just which candidate currently has more features.

The selected repository will become the sole canonical source. The other repository will be retired from engine development or reduced to a non-authoritative adapter/host/integration role by a separately reviewed migration plan. No automatic source copy, history rewrite, binary format conversion or destructive cleanup is authorized by this ADR.

### 2.3 Storage compatibility

- 4 KiB and 8 KiB formats remain separate and independently versioned during evaluation.
- Never open one candidate's files using the other's reader.
- Never import page encoders, WAL frame formats or on-disk structures across repositories as a shortcut.
- Shared contracts compare observable logical behavior only.
- Any future format migration requires explicit versioning, backup, offline validation, rollback and restore tests.

## 3. Alternatives considered

| Option | Benefits | Risks / decision |
|---|---|---|
| Make `shivasha-sql` canonical immediately | Dedicated SQL repository; shared acceptance crate and cleaner engine ownership boundary | Current core has no integrated commit/recovery/transaction engine; too early to claim durable relational storage. **Deferred.** |
| Make Cloud SQL implementation canonical immediately | Existing cloud service integration and more advanced prototype row/WAL/recovery path | M3.8 is unmerged; bounded single-process prototype; no indexes/unique constraints/MVCC/backup restore; risks coupling engine ownership to server repository. **Deferred.** |
| Keep both engines active as peers | Parallel experimentation | Duplicate schemas, incompatible formats, divergent bug fixes and operational ambiguity. **Rejected as target architecture.** |
| Use PostgreSQL/MongoDB/hosted DB for WorkOS | Faster short-term CRUD | Violates approved Native Shivasha SQL and owned-infrastructure target. **Rejected for production persistence.** |
| One canonical engine with a staged candidate evaluation | Preserves work while preventing duplicate engines and unsupported production claims | Requires a deliberate comparison milestone before selecting the source repository. **Selected.** |

## 4. Canonical selection scorecard

Both candidates must be evaluated on the same contracts and exact commit SHAs.

| Area | Required evidence | Gate |
|---|---|---|
| Page/storage | Shared page contract, checksums, allocation bounds, reopen | Required |
| WAL | Monotonic LSN, framing, incomplete-tail vs corruption behavior, bounded growth/rotation | Required |
| Transactions | Atomic commit/abort, uniqueness race behavior, multi-page atomicity | Required |
| Recovery | Fault injection around commit/data writes, idempotent redo, damaged metadata recovery | Required |
| Relational correctness | Primary/unique constraints, NOT NULL, type enforcement, indexes and schema evolution | Required |
| Concurrency | Documented isolation/locking, competing process tests, no lost updates | Required |
| Backup/restore | Consistent backup, integrity verification, isolated restore and rollback evidence | Required |
| Security | Tenant-safe repository boundary, authenticated service, authorization not bypassable by SQL caller | Required |
| Operations | WAL rotation, disk-full behavior, stale-lock recovery, monitoring, key handling | Required |
| Maintainability | CI on exact head, dependency review, reproducible build, clear ownership | Required |

A candidate that fails a required gate cannot be declared production-ready. Scores may guide engineering prioritization but do not waive a failed gate.

## 5. Runtime and security boundary

Target request path:

`Mobile/PWA → WorkOS API → verified CIAM identity → tenant membership repository → domain policy → typed SQL repository → canonical SQL runtime → owned storage`

Rules:

1. The API verifies issuer, audience, signature, expiry and required claims before constructing a trusted subject.
2. Tenant/company/branch/department scope is loaded from the authoritative membership repository; client-supplied scope is not authority.
3. Domain repositories pass explicit scope to every read and write.
4. SQL engine access is private to trusted server processes; no public database listener.
5. AI receives only registered typed tools. It cannot access storage files, secrets, arbitrary SQL execution or unrestricted admin methods.
6. Every write is validated, risk-classified, authorized and audited. Sensitive/external actions require approval.
7. Membership and audit mutation must be atomic. If the chosen engine cannot guarantee this, that workflow remains disabled.
8. KTL remains a separate company tenant with explicit membership and data isolation. No automatic access from Shivasha membership.

## 6. Implementation milestones

### M0 — Freeze and evidence baseline
- Keep SQL PR #6/#7 and Cloud PR #22/#23 Draft; do not merge solely to advance the roadmap.
- Record exact candidate commit SHAs, dependency graph and CI evidence.
- Confirm no hidden third SQL runtime is used by current WorkOS prototype.
- Output: reproducible candidate inventory and CI matrix.

### M1 — Complete shared acceptance contracts
- Keep existing `PAGE-COMMON-001`.
- Implement `WAL-COMMON-001`: append/reopen valid logical Begin/Commit sequence with increasing LSN.
- Implement `WAL-COMMON-002`: distinguish incomplete final frame from complete-frame corruption; fail closed on complete corruption.
- Implement `RECOVERY-COMMON-001`: committed page-image transaction survives reopen; redo is idempotent; uncommitted changes are not published.
- Implement `LOCK-COMMON-001` where a candidate claims multi-process writer exclusion.
- Add explicit unsupported capability reporting; adapters cannot skip assertions.
- Output: identical logical contract report for both candidates.

### M2 — Relational correctness
- Define typed schema/catalog evolution and stable identifiers.
- Implement primary and unique constraints with race-safe enforcement.
- Add indexes and indexed lookup with consistency checks against table scans.
- Add multi-page heap growth, row update/delete semantics and crash-safe catalog changes.
- Add transaction isolation/locking policy and adversarial concurrent tests.
- Output: relational correctness report on the selected candidate.

### M3 — Recovery and operations
- Add crash/fault-injection tests at each WAL/data publication boundary.
- Add WAL checkpoint, rotation/compaction and disk-full behavior.
- Specify stale-lock detection and explicit operator recovery with audit trail.
- Build encrypted consistent backup, integrity verification and isolated restore.
- Test restore and recovery objectives; document rollback and format upgrade.
- Output: verified recovery/operations runbook and evidence.

### M4 — Canonical engine selection and integration
- Apply scorecard to exact SHAs; publish final ADR decision selecting one repository.
- Move/retire noncanonical code only via separately reviewed, non-destructive PRs.
- Expose private authenticated SQL service boundary and typed repository API.
- Add schema migration tooling, observability and service-level tests.
- Output: one canonical SQL engine and one supported runtime.

### M5 — WorkOS membership persistence
- Implement `company_memberships` and append-only audit relation in canonical SQL.
- Enforce unique `(subject_id, tenant_id, company_id)` active membership semantics.
- Implement atomic create/revoke/role/scope changes with optimistic versioning.
- Connect verified CIAM identity adapter; never trust client membership fields.
- Run cross-tenant/company/branch/department isolation tests through actual API routes.
- Output: secure synthetic-tenant end-to-end slice, then separately reviewed real-data gate.

### M6 — WorkOS domain expansion
- Add Company/Employee and department domain repositories after membership gate.
- Add HR, CRM, Finance, Inventory, Procurement, Operations and MIS incrementally.
- Use typed tools, approval levels, append-only audit and natural-language workflows.
- Keep production data onboarding disabled until all infrastructure, restore, identity and security gates pass.

## 7. Explicit non-goals and prohibitions

This ADR does not:
- select a production-ready candidate today;
- authorize PR merges, production deployment or public exposure;
- authorize KTL or other live data migration;
- authorize a second SQL engine or cross-format file conversion;
- claim ACID, serializable isolation, power-loss durability or production backup/restore until demonstrated;
- authorize PostgreSQL, MongoDB, MySQL, SQLite, Render or another hosted database for production WorkOS persistence;
- authorize arbitrary model-generated SQL or direct AI-to-database access.

## 8. Review triggers

Revisit this ADR if candidate contract evidence changes materially, the engine is split into a separately versioned service, the storage format changes, or the owned infrastructure topology requires a different runtime boundary.

**Current state:** target architecture selected (one canonical engine and one runtime); repository selection remains gated; all production readiness claims remain unapproved pending M0–M4 evidence.
