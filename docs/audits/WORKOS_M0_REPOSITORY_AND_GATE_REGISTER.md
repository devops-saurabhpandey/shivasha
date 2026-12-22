# WorkOS M0 — Repository, PR and Readiness Register

**Snapshot date:** 2026-12-22  
**Status:** Evidence register for architecture review; not a security certification, merge approval, or production-readiness declaration.

## 1. Purpose and rules

This register records the inspected repository boundaries, exact pull-request heads, and CI evidence needed before WorkOS can consume identity or company data.

- GitHub is used for source control, review, and CI only; production infrastructure remains Shivasha-owned.
- Shivasha SQL remains the target native persistence direction. No external database is approved as WorkOS production persistence.
- No legacy data is imported or connected by this register.
- A successful workflow validates only the code and checks covered by that exact run. It does not prove authorization, durability, recovery, privacy, or production readiness.
- PRs remain Draft and unmerged unless separately reviewed and explicitly approved.

## 2. Exact-head repository and PR register

| Area | Repository / PR | Exact inspected head | State / CI evidence | Current decision |
|---|---|---|---|---|
| WorkOS architecture | `shivasha` PR #93 | `7c3629d036a4b3545608a3a95fa14917459f6869` | Open Draft. `Shivasha CI` run #1240 and `Super App Build Verification` run #1335 completed successfully for this head. | Architecture baseline may be used for planning; this is not full source/security audit. |
| WorkOS mobile UI | `shivasha` PR #94 | `ed6942a9076b681041c210612c604db602eafa71` | Open Draft. `Shivasha CI` run #1208 completed successfully for this head. | Visual/client prototype only. Keep synthetic/local state; no company onboarding. |
| Native SQL M3.8 | `shivasha-secure-cloud-server` PR #23 | `3904642a402dfff3be8a2f758614a5528b3f02cb` | Open Draft, stacked on M3.7 PR #22. `Rust Storage Foundation` run #373 completed failed. Prior log/step retrieval was unavailable; failure stage is unknown. | Blocked. Do not merge or build production integration on this milestone yet. |
| WorkOS authorization utility | `shivasha-secure-cloud-server` PR #24 | `d5476f05c65226f7e10b3b118255c57024879067` | Open Draft. `Shivasha Cloud Repository Checks` run #791 completed failed. Earlier exact source/test snapshot passed 8 focused local Node tests; that is not full CI. | Isolated utility only; blocked from route/identity/SQL integration. |
| Shared page-store contract | `shivasha-sql` PR #6 | `af3382574618596093cf96834bd2d34f6704a9bb` | Open Draft, stacked on SQL parser branch. PR description records a successful CI run on earlier head `31e8d069f90ed577d12cbe2e5d7c95dbfd870c2d`; no workflow run was returned for the currently inspected head. | SQL candidate has PAGE-COMMON-001 adapter code; current-head CI evidence must be restored. |
| Contract distribution proposal | `shivasha-sql` PR #7 | Current head not re-fetched in this snapshot | Open Draft; documentation-only proposal. | No source snapshot vendoring/import until separate owner approval. |

## 3. Current capability boundaries

### 3.1 Native SQL candidates

Two distinct Rust code lines remain under evaluation; their physical formats must not be mixed.

**`shivasha-sql` candidate**
- 4 KiB page format, file-backed page store, append-only WAL framing.
- Shared `PAGE-COMMON-001` contract is implemented for the SQL adapter in PR #6.
- Current code does not establish a general transaction manager, commit atomicity, engine-wide WAL-before-data invariant, full crash recovery, multi-process coordination, backup/restore, or production durability.
- PR #6's Cloud adapter is still pending; the currently inspected PR head has no returned workflow run.

**`shivasha-secure-cloud-server` SQL candidate**
- 8 KiB page format, catalog/DDL work, bounded single-process redo-only page-image transaction prototype.
- M3.8 adds a first heap page per table and typed row insert/scan APIs.
- M3.8 explicitly excludes page chaining, UPDATE/DELETE, indexes, joins, MVCC, general concurrent writers, tenant authorization, backup/restore, and production deployment.
- PR #23 exact-head CI is failed; the failure root cause is not established.

**Decision:** neither candidate is production-qualified. Keep canonical repository/runtime selection open until both are run against the same page, WAL, recovery, lock, relational-correctness, backup/restore and operational contracts with retrievable evidence.

### 3.2 Identity and authorization

- Cloud PR #24 provides pure functions that resolve a server-side scope from a verified subject and a matching active membership, then enforce tenant, company, branch, department and role-based permission boundaries.
- The utility is not wired to HTTP routes, trusted CIAM token verification, a company-membership repository, audit persistence, or Native Shivasha SQL.
- Its input membership data must come only from a trusted server-side adapter. Never accept role, tenant, company, branch or permission grants from a client request body.
- CIAM app memberships are app-scoped and must not be treated as WorkOS company memberships.
- Keycloak/PostgreSQL-backed identity persistence remains transitional in the CIAM project; the whole identity stack is not yet Shivasha-native.

### 3.3 WorkOS user interface

- PR #94 is a client-side visual foundation. Its assistant plan is deterministic/local, and task/approval/activity state is demo state.
- The current UI is nested in the legacy SocialApp shell, which retains a legacy API base and page-view behavior. That external path must be isolated or replaced for the owned-infrastructure WorkOS environment.
- A visible navigation item is not authorization. Operational access must be controlled by verified server-side identity and tenant policy.
- The exact-head CI result is successful, but this does not turn the prototype into an operational workflow engine.

### 3.4 KTL boundary

- KTL remains a separately authorized company workspace; Shivasha membership does not grant KTL access by default.
- Existing KTL CRM/MIS browser-local storage and KTL Daily Tasks legacy persistence are not connected to WorkOS.
- KTL source audit, schema reconciliation, authenticated adapter design, and any migration/rollback plan remain separate gates.

## 4. Required exit gates

| Gate | Required evidence | Status |
|---|---|---|
| M0-A Repository inventory | Exact repository/PR heads, current-vs-target ownership, dependency/data-flow and audit-gap register | Partial: this register plus existing architecture/SQL audit documents; line-by-line review remains incomplete |
| M0-B WorkOS UI verification | Exact-head build/CI plus focused UI tests; legacy API/telemetry isolation plan | CI observed successful; focused tests and isolation implementation remain open |
| M0-C SQL candidate parity | Same logical PAGE, WAL, recovery and lock contracts run against both candidates | Blocked: Cloud adapter pending; M3.8 CI failed; current SQL PR #6 head has no run returned |
| M0-D Identity boundary | Trusted CIAM verification, distinct company-membership contract, route-level tenant negative tests, auditable membership changes | Blocked: utility is not integrated; CIAM migration incomplete |
| M0-E Operational safety | Backup/restore drills, fault injection, key management, recovery evidence, security review and owner approval | Not implemented / not verified |

## 5. Next implementation sequence

1. Restore reproducible CI evidence for Cloud SQL M3.8 and inspect the exact failed stage; do not infer a root cause from missing logs.
2. Re-run CI for the current SQL PR #6 head and implement the Cloud page-store adapter only after reviewing its native page/catalog APIs.
3. Add the shared WAL contracts (append/reopen ordering and incomplete-tail versus complete-corruption behavior) without copying or merging binary formats.
4. Add recovery and lock contracts only where the candidate exposes the required behavior; report unsupported capabilities as NOT IMPLEMENTED, not as passing.
5. Add focused WorkOS UI tests and isolate the legacy API/analytics path.
6. Only after SQL and identity contracts pass, implement trusted company-membership persistence and route-level authorization tests.
7. Keep the first WorkOS vertical slice synthetic-data-only until all relevant gates are independently reviewed.

## 6. Explicit non-actions

This snapshot did not merge or close PRs, alter production deployments, provision infrastructure, create credentials, migrate data, connect KTL records, or enable live AI/tool execution. No production database or public cloud service was introduced.
