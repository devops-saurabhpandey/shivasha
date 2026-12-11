# Shivasha SQL Engine — Architecture Proposal (ADR Draft)

**Status:** Draft for review; not implementation approval  
**Date:** 2026-12-11  
**Scope:** Shivasha-owned relational database engine for the Shivasha platform  
**Related audit:** `docs/SHIVASHA_SQL_MIGRATION_AUDIT.md`

## 1. Decision context

The repository audit found that the main Shivasha backend currently uses Mongoose/MongoDB. The related Master Dashboard repository already documents **Shivasha DB + Shivasha Lite v1**, a self-hosted, single-process append-only JSONL document store. The Secure Cloud repository reuses the Lite journal as an early prototype. The CIAM repository contains legacy Keycloak/PostgreSQL prototype configuration; that is not the approved target architecture.

The existing Lite journal is useful prior work and must not be discarded or overwritten. It is not yet a relational SQL engine: it has no demonstrated SQL parser, relational catalog, query planner, page-based storage, transactional concurrency control, or crash-recovery protocol.

## 2. Proposed direction

Evolve the existing Shivasha DB/Lite work under a versioned engine boundary rather than creating a second competing database project.

- **Shivasha SQL** is the product/engine family and SQL interface.
- **Shivasha DB** is the database server/API service.
- **Shivasha Lite v1** remains the existing JSONL document-store prototype and compatibility/migration source.
- A future **Shivasha SQL v1** is a separate relational engine implementation behind a stable service boundary. It must not silently reinterpret or mutate Lite v1 files.

No third-party database server or managed database is the storage authority. The engine, storage format, catalog, logs, backups, keys, and operational control remain under Shivasha control. Reusable libraries may be evaluated individually, but no library may replace Shivasha ownership of the data plane or introduce an unapproved external database dependency.

## 3. Logical architecture

```text
Seven Shivasha Apps / internal services
                 |
          Shivasha Data API
     (identity, app scopes, tenant policy)
                 |
       SQL protocol / parameter API
                 |
       SQL front end and parser
                 |
       Binder + catalog + type checker
                 |
       Logical planner / optimizer
                 |
       Physical plan / executor
                 |
     Transaction + lock/MVCC manager
                 |
       Storage engine + buffer pool
          |          |          |
       WAL log    B+Tree      Page files
          |          |          |
       Recovery / checkpoints / backup
                 |
       Shivasha-controlled disks
```

The SQL engine should initially be embedded behind the Shivasha DB service boundary, not exposed directly to public networks. Apps access it through authenticated, app-scoped APIs or a private SQL protocol endpoint.

## 4. Component responsibilities

### 4.1 SQL front end
- Start with a deliberately small, documented SQL subset: CREATE TABLE, ALTER TABLE (limited safe operations), DROP TABLE, INSERT, SELECT, UPDATE, DELETE, basic JOIN, WHERE, ORDER BY, GROUP BY, LIMIT, and parameterized statements.
- Tokenizer/parser must produce an AST; never execute SQL by string concatenation.
- Reject unsupported syntax explicitly. No dynamic code evaluation.
- Bind identifiers and parameters against the catalog and enforce type checks.

### 4.2 Catalog and schema
- System catalog stores databases, schemas, tables, columns, types, constraints, indexes, sequences, and schema versions.
- Stable internal IDs; names are metadata, not physical file paths.
- Enforce NOT NULL, UNIQUE, PRIMARY KEY, FOREIGN KEY (after dependency-safe implementation), CHECK, and default rules.
- Version schema changes and make DDL crash-safe.

### 4.3 Planner and executor
- Separate logical plans from physical operators.
- Initial operators: table scan, index lookup, filter, projection, nested-loop join, sort, aggregate, insert/update/delete.
- Parameterized query plans; bounded result sizes and execution time.
- Add cost-based optimization only after correctness and statistics are measurable.

### 4.4 Storage
- Use fixed-size pages in Shivasha-owned data files, with checksums and page identifiers.
- Buffer pool with explicit pin/unpin and dirty-page handling.
- Heap/table pages for row storage; B+Tree indexes for primary and secondary indexes.
- Define row encoding, null bitmap, type representation, overflow values, page format versioning, and corruption detection before coding.
- Never treat JSONL as the permanent relational page format. Keep an explicit export/import adapter for Lite v1.

### 4.5 Transactions and recovery
- First release target: single-node ACID transactions with a conservative concurrency model.
- Write-ahead log (WAL): log records must be durable before corresponding dirty pages are written.
- Define commit records, redo/undo or an equivalent rigorously specified recovery algorithm, checkpoints, torn-page handling, fsync boundaries, and startup recovery.
- Start with strict locking and a clearly specified isolation level; do not claim MVCC or SERIALIZABLE until implemented and tested.
- Crash-injection tests at every persistence boundary are mandatory.

### 4.6 Security and tenancy
- Authentication comes from the Shivasha identity foundation; the database must not invent a second user directory.
- Authorize every request by app identity, user identity, tenant, database, schema, and table/action.
- Use parameter binding, least-privilege roles, audit records, quotas, statement timeouts, and connection limits.
- Enforce tenant isolation in the engine/service boundary, not only in UI code.
- Encrypt backups and support at-rest encryption with a documented key lifecycle and recovery procedure.

### 4.7 Operations
- Health/readiness, structured logs, metrics, slow-query reporting, disk-space alarms, backup verification, restore drills, and upgrade/rollback procedures.
- One writer process per database until a proven multi-process coordination protocol exists.
- No public database port; private network only, behind a reviewed gateway.
- Replication, sharding, multi-region consensus, and high availability are later phases, not v1 claims.

## 5. Suggested v1 boundaries

**Include:** one server process, one database instance, relational tables, typed columns, primary/unique indexes, basic secondary indexes, parameterized CRUD SQL, simple joins, explicit transactions, WAL recovery, offline backup/restore, schema migrations, app/tenant authorization.

**Defer:** distributed transactions, multi-writer clustering, cross-region consensus, sharding, stored procedures, user-defined functions, triggers, extensions, full-text search, columnar analytics, and compatibility promises for PostgreSQL wire protocol.

## 6. Compatibility and migration strategy

1. Inventory all Mongoose schemas, inline models, query operators, populate calls, aggregations, indexes, hooks, transactions, and route-level assumptions.
2. Define a canonical relational schema and explicit mapping for ObjectIds, embedded documents, arrays, optional fields, dates, decimals, and references.
3. Keep Lite v1 and MongoDB source data read-only during prototype work; use synthetic data first.
4. Build deterministic export/import tools with row counts, checksums, referential-integrity checks, and a repeatable migration report.
5. Validate shadow reads and application behavior against isolated copies before any cutover.
6. Require backup plus restore drill, security review, concurrency/crash tests, load tests, rollback plan, and explicit owner approval before production migration.

## 7. Delivery phases and gates

| Phase | Deliverable | Exit gate |
|---|---|---|
| 0 | Complete dependency and data-model inventory | All known models and query patterns mapped; gaps documented |
| 1 | Engine specification and threat model | Storage format, SQL subset, transactions, recovery, tenancy reviewed |
| 2 | Synthetic-data parser/catalog prototype | Parser, binder, type and constraint tests pass |
| 3 | Page store, indexes, WAL, recovery prototype | Crash/fault injection and consistency tests pass |
| 4 | Query executor and transaction tests | Correctness, isolation and performance baselines pass |
| 5 | Migration tools and shadow validation | Repeatable checksums, no unexplained mismatches |
| 6 | Staging and controlled cutover proposal | Restore drill, security/load review, rollback, explicit approval |

## 8. Non-goals and safety rules

- This proposal does not authorize implementation, production migration, data deletion, deployment, or infrastructure spending.
- Do not replace MongoDB with PostgreSQL or a managed external database.
- Do not delete or rewrite the existing Shivasha Lite journal or its backups.
- Do not point prototypes at production data.
- Do not claim production readiness based on a parser demo or CRUD benchmark alone.
- Preserve the existing app APIs during migration where practical; introduce versioned adapters rather than a big-bang rewrite.

## 9. Open engineering questions

- What SQL dialect subset and compatibility level should be frozen for v1?
- Which implementation language best fits the current Shivasha-owned runtime and test/verification capacity?
- Should v1 use strict two-phase locking first, with MVCC considered only after a measured need?
- What page size, row format, index format, WAL format, and durability contract should be specified?
- What is the backup retention, encryption-key custody, and disaster-recovery target?
- What tenant model must be enforced for the seven apps and their customers?

**Recommendation:** approve the architecture direction for further specification only. Do not start production code or data migration until Phase 0 and Phase 1 are complete and reviewed.
