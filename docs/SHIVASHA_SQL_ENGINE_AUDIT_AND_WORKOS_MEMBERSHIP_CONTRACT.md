# Native Shivasha SQL Audit and WorkOS Membership Storage Contract

**Status:** Audit evidence and proposed integration contract; not a production-readiness approval.  
**Date:** 2026-12-22

## 1. Executive finding

There are currently two distinct Rust storage/SQL code lines:

1. `devops-saurabhpandey/shivasha-sql`: a 4 KiB page format, file-backed fixed-page store, and append-only WAL framing. Its current core crate explicitly describes itself as early primitives, not yet a database engine. It does not implement transaction commit semantics, page application, crash recovery, or multi-process locking.
2. `devops-saurabhpandey/shivasha-secure-cloud-server`: a separate 8 KiB page/WAL implementation with a narrow CREATE TABLE path and a bounded, single-process redo-only page-image transaction prototype. M3.8 adds one heap page per table and typed INSERT/SELECT APIs, but not a complete relational engine.

These are not interchangeable formats or one proven canonical runtime. Do not copy database files between them, combine their binary formats, or build a second parallel SQL engine. A formal source/runtime ownership decision is required before WorkOS persistence integration.

## 2. Evidence-based capability matrix

| Capability | `shivasha-sql` 4 KiB candidate | Cloud repository SQL/storage 8 KiB candidate |
|---|---|---|
| Page format | Versioned, checksummed 4 KiB pages | Versioned, checksummed 8 KiB pages |
| File-backed page I/O | Yes; fixed-page file store | Yes; database file and typed pages |
| WAL | File-backed append-only checksummed frames; each append syncs data | Append-only checksummed WAL with transaction/page/superblock records |
| Commit semantics | Not implemented; WAL records are framing primitives | Bounded page-image transaction prototype; commit record is persisted before data-page writes |
| Recovery | Not implemented in the SQL core | Redo recovery for committed page images; reopen/recovery tests exist |
| DDL / relational rows | Parser/planner foundation; no complete database execution engine | Narrow CREATE TABLE plus typed INSERT and full-page SELECT scan in M3.8 |
| Constraints / indexes | Not established as implemented | NOT NULL and scalar type checks only; no indexes, unique/FK/check constraints |
| Multi-process writer control | Explicitly unsupported by `FilePageStore` | Sidecar exclusive writer lock, including a subprocess exclusion test |
| Concurrent transactions / MVCC | Not implemented | Not implemented; single-process bounded prototype |
| Heap growth / DML | No relational heap layer established | One heap page per table; no page chain, UPDATE or DELETE |
| Backup / restore | No verified backup/restore contract | Explicitly excluded from M3.8 |
| Production qualification | Not certified | Not certified |

### Important details

- The SQL repository's `FilePageStore` and `FileWal` are separate primitives. The page-store module states that it has no WAL, transactions, atomic page replacement, crash recovery, or multi-process locking. The WAL module states that it does not implement transaction commit semantics, page application, checkpoints, concurrency control, or database crash recovery.
- The SQL repository's shared storage adapter PR #6 adds only `PAGE-COMMON-001`: page allocation, read/write, explicit sync, reopen persistence, and out-of-range rejection. Its own contract explicitly says this does not prove crash or power-loss safety. SQL adapter CI passed on the documented adapter commit; the Cloud adapter and cross-candidate comparison remain pending.
- Cloud SQL PR #23 (M3.8) is Draft and unmerged, based on PR #22 (M3.7). It adds catalog v2 heap-page references, atomic WAL publication of a new heap page plus catalog/superblock images, typed row insertion, and full-page scans. It explicitly excludes page chaining, UPDATE/DELETE, indexes, joins, MVCC, multi-writer concurrency, tenant authorization, backup/restore and production deployment.
- Cloud WAL has a 64 MiB prototype cap and 128-page transaction cap, with no WAL truncation or rotation. The writer lock is a sidecar created with exclusive file creation; a process crash intentionally leaves a stale lock requiring explicit operator recovery. This is fail-closed but still needs operational lock-recovery design and fault-injection testing.
- Cloud recovery is redo-only and the implementation describes itself as a bounded single-process prototype, not a general transaction manager. Successful local tests or page-store sync must not be interpreted as power-loss durability or production readiness.
- SQL PR #6 and SQL PR #7 remain Draft/unmerged. PR #7 is a proposed distribution ADR only; it does not authorize copying a contract snapshot into Cloud.

## 3. WorkOS decision

**Do not connect WorkOS directly to either current storage implementation yet.**

The integration target remains a single Native Shivasha SQL service, owned and operated inside Shivasha infrastructure. The architecture decision must identify one canonical SQL source repository, one runtime/service boundary, one versioned storage format, and a reviewed migration path. The other repository may contribute reviewed modules or tests only through an explicit ADR and normal PR review; no implicit cross-repository code reuse.

Until that decision and the required gates pass:
- WorkOS continues with synthetic fixtures only.
- No Company, Employee, HR, Finance, CRM or KTL production records are persisted through Shivasha Lite, browser localStorage, MongoDB, PostgreSQL, MySQL, SQLite or an external hosted database as a substitute.
- No live company data import, schema migration, public deployment or production onboarding.
- The WorkOS authorization utility remains a pure policy foundation and must not be treated as route-level enforcement.

## 4. Company membership repository contract (proposed)

This is a logical contract, not a claim that SQL tables or persistence already exist.

### Logical relation

`company_memberships`:

| Field | Type / rule |
|---|---|
| `membership_id` | Stable primary identifier |
| `subject_id` | Verified CIAM subject; required |
| `tenant_id` | Required tenant boundary |
| `company_id` | Required company boundary |
| `status` | Enumerated state, initially `active`, `suspended`, or `revoked` |
| `role` | Enumerated server-controlled role: `company_admin`, `manager`, `employee`, `auditor` |
| `branch_scope` | Explicit branch IDs; empty means no branch access, not unrestricted |
| `department_scope` | Explicit department IDs; empty means no department access, not unrestricted |
| `created_at`, `updated_at` | Server-generated timestamps |
| `created_by`, `updated_by` | Verified actor subject IDs |
| `version` | Monotonic revision for safe concurrent updates |

### Required invariants

1. Unique active membership identity for the tuple `(subject_id, tenant_id, company_id)`; define explicit reactivation/history behavior before implementation.
2. Every read and write is scoped by exact `tenant_id` and `company_id`; branch and department scopes are checked server-side on every operation.
3. Client-supplied roles, permission lists, tenant IDs, company IDs or expanded scopes are never trusted as authorization evidence.
4. The trusted subject comes only from a verified CIAM token/session adapter. Membership is resolved from the Native SQL repository, not from client request bodies or legacy app-scoped SSO membership.
5. Membership changes, role changes, branch/department scope changes, and revocation must be atomic with their audit event. If the engine cannot guarantee this, do not implement the write path.
6. Revoked or suspended memberships fail closed. Company-admin access remains confined to the exact tenant and company.
7. Branch/department scope updates use optimistic version checks or an equivalent concurrency-safe mechanism.
8. Audit records are append-only, actor-attributed, timestamped, and do not contain credentials or tokens.

### Repository operations required

- `resolve_active_membership(subject_id, tenant_id, company_id)`
- `create_membership(...)` with uniqueness enforcement
- `change_membership_status(..., expected_version)`
- `change_role(..., expected_version)`
- `replace_branch_scope(..., expected_version)`
- `replace_department_scope(..., expected_version)`
- `list_memberships(tenant_id, company_id, filters, cursor)` with mandatory scope
- Atomic audit-event append for every successful mutation

No implementation of these operations is approved until the selected engine demonstrates the required atomic transactions, unique constraints, durable commit/recovery, and concurrency behavior.

## 5. Acceptance gates before WorkOS persistence

1. **Canonical ownership:** approved ADR identifies the one canonical SQL repository, runtime, format and upgrade policy.
2. **Relational correctness:** primary/unique constraints and indexed lookup are implemented and tested; uniqueness races are tested with competing writers.
3. **Atomicity:** membership + audit writes commit together or neither becomes visible.
4. **Durability/recovery:** crash/fault-injection tests cover interrupted writes before and after commit, torn WAL tails, complete-frame corruption, redo idempotence, and damaged metadata.
5. **Concurrency:** documented locking/transaction isolation and multi-process tests; no unsupported concurrent writes.
6. **Backup/restore:** encrypted backup, integrity verification, restore into an isolated environment, and recovery-point/recovery-time objectives tested.
7. **Tenant isolation:** adversarial cross-tenant/company/branch/department API tests against real route middleware and the repository layer.
8. **Operational controls:** WAL growth/rotation, disk-full handling, stale-lock recovery, monitoring, key management, and rollback procedures.
9. **Independent review:** code, dependency, threat-model and CI review on exact commit SHAs.

## 6. Next implementation sequence

1. Freeze feature development against both SQL lines while performing the canonical ownership ADR.
2. Add shared logical acceptance contracts in the canonical repository for WAL, transaction recovery, uniqueness/constraints, concurrency, and backup/restore. Do not copy or vendor contracts cross-repository without the ADR's explicit approval.
3. Close the known Cloud M3.8 CI/log evidence gap and obtain reproducible exact-head results; keep M3.7/M3.8 stacked in dependency order.
4. Extend the chosen engine only after the canonical decision; then implement membership persistence and trusted CIAM adapter.
5. Integrate WorkOS routes and domain tools only after the gates above pass.

**Current result:** architecture and logical membership contract are defined; canonical engine selection, membership persistence, production transaction guarantees, backup/restore, and WorkOS database integration are **not yet implemented or certified**.
