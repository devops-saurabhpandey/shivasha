# SHIVASHA SQL Migration Audit

**Status:** Discovery only — no database engine, application code, production data, or deployment has been changed.

## Executive finding

The current `shivasha` application does **not** contain an implementation of a first-party SHIVASHA SQL engine in the inspected repository files. The backend uses MongoDB through Mongoose. The self-hosting Compose stack runs `mongo:8` as the `shivasha-database` service and persists it in the `shivasha_mongo_data` volume.

The user's platform requirement is a Shivasha-owned database and SQL engine, not PostgreSQL or a third-party managed database. Therefore, this audit does not treat PostgreSQL as an acceptable target and does not propose a connection-string-only database swap.

## Evidence inspected

- `server/package.json`: Mongoose is a backend dependency.
- `server/index.js`: imports Mongoose, connects through `MONGODB_URI`, and uses Mongoose readiness state.
- `docker-compose.yml`: starts `mongo:8`; the API connects to the private Compose service.
- `docs/SHIVASHA_INFRASTRUCTURE.md`, `docs/SELF_HOSTING.md`, and `docs/ANDROID_ONLY_SETUP.md`: describe the self-hosted MongoDB setup and warn that a database-engine migration requires model/query conversion and tests.
- Repository code search found 40 files under `server/models/` matching Mongoose model declarations, plus seven route files with inline Mongoose model declarations or direct model access. This is a search-based inventory, not a complete AST-derived dependency count.
- Searches for an existing SHIVASHA SQL engine in `shivasha`, `shivasha-secure-cloud-server`, `shivasha-master-dashboard`, `shivasha-ciam-cloud-security`, and `github-server-platform` did not locate an implementation. Search coverage is not proof that no unindexed code exists.

## Main migration risks

1. **Data model semantics:** MongoDB ObjectIds, embedded/nested documents, arrays, optional fields, schema validation, timestamps, sparse/partial/compound indexes, and Mongoose middleware need explicit relational or equivalent representations.
2. **Query semantics:** `find`, `findById`, `populate`, aggregation, atomic updates, upserts, sorting/pagination, and uniqueness constraints need equivalent tested behavior.
3. **Identity and authorization:** user IDs, company memberships, tenant boundaries, role checks, audit records, and child/guardian access must preserve existing isolation rules.
4. **Operational behavior:** backup/restore, migrations, crash recovery, concurrency, durability, index management, health/readiness, and observability need defined contracts.
5. **Compatibility:** all existing API routes and frontend journeys must continue to work while data is migrated and verified.

## Safe implementation sequence

### Phase A — complete inventory (no production changes)
- Enumerate every model, inline model, route, query operator, aggregation, index, middleware hook, and migration script.
- Map entities and relationships, including ownership/tenant boundaries.
- Capture existing test coverage and baseline API behavior.
- Identify data volumes and obtain a verified, restorable backup before any migration experiment.

### Phase B — define SHIVASHA SQL requirements
- Define the engine boundary, SQL dialect, parser/planner, type system, constraints, indexes, transactions/concurrency model, storage format, WAL/recovery, authentication/authorization, and backup format.
- Decide whether the engine is a new Shivasha-owned implementation or an existing Shivasha-owned codebase to be extended. Do not assume an unverified repository is the engine.
- Produce architecture decision records and threat model before implementation.

### Phase C — isolated prototype
- Build the engine separately from production application traffic.
- Add deterministic unit, property, fuzz, crash-recovery, concurrency, and compatibility tests.
- Use synthetic data only; never connect the prototype to production data.

### Phase D — compatibility/data migration
- Build an explicit Mongoose-to-SHIVASHA-SQL mapping and reversible export/import tooling.
- Run shadow reads and consistency comparisons on synthetic/staging copies.
- Validate row counts, relationships, constraints, authorization, and business invariants.
- Keep rollback to the existing database possible until sign-off.

### Phase E — controlled cutover
- Require a verified backup, restore drill, migration report, security review, load test, and explicit approval.
- Cut over only after all critical journeys and data checks pass.
- Do not delete the old database or its backups until the retention and rollback window has expired.

## Non-goals / guardrails

- No PostgreSQL substitution.
- No managed external database or paid infrastructure without explicit approval.
- No production schema changes, migrations, writes, or cutover during discovery.
- No deletion of the current MongoDB volume or existing records.
- No claim that SHIVASHA SQL exists or is production-ready until source code, tests, and operational evidence prove it.

## Next audit tasks

1. Generate a complete model/query dependency inventory from the repository, beyond search snippets.
2. Inspect the other Shivasha infrastructure repositories for any unindexed storage-engine source.
3. Draft a formal SHIVASHA SQL architecture decision record with explicit requirements and unresolved choices.
4. Keep the existing application branch and production deployment unchanged until the migration plan is reviewed.
