# Shivasha SQL Migration — Phase 0 Dependency Inventory (Search-Based)

**Status:** Initial inventory; not a complete AST audit  
**Date:** 2026-12-11  
**Repository examined:** `devops-saurabhpandey/shivasha`, default branch `main`  
**Related documents:** `docs/SHIVASHA_SQL_MIGRATION_AUDIT.md`, `docs/SHIVASHA_SQL_ENGINE_ARCHITECTURE.md`

## 1. Scope and evidence limits

This inventory uses GitHub code search against the repository default branch. Search results are evidence of matching files, not a complete parse of the codebase. Search indexing can omit matches, and one file can contain multiple schemas or query patterns. Counts below are **matching files/results**, not authoritative counts of runtime models, collections, or individual operations. A follow-up local AST-assisted scan and test-backed review is required before declaring Phase 0 complete.

No production database, code path, deployment, or data was changed by this inventory.

## 2. Initial search findings

| Search pattern | Matching files/results | What it indicates |
|---|---:|---|
| `mongoose.model` | 47 | Model registration or model lookup usage; includes model files and route-level definitions/lookups |
| `new mongoose.Schema` | 45 | Schema declarations; includes inline schemas in route files |
| `.populate(` | 14 | Relationship hydration and nested population dependencies |
| `.aggregate(` | 9 | Aggregation pipelines requiring query-plan translation |
| `findOneAndUpdate` | 18 | Atomic read/modify/write patterns |
| `findByIdAndUpdate` | 5 | ID-based atomic update patterns |
| `updateMany` | 4 | Multi-row update semantics |
| `bulkWrite` | 1 | Bulk mutation path in a migration script |
| `$lookup` | 1 | Aggregation join usage |
| `$unwind` | 1 | Array expansion in aggregation |
| `startSession transaction` | 0 | No match for this literal search; not proof transactions are absent |
| `session:` | 0 | No match for this literal search; not proof sessions are absent |

### 2.1 Schema declaration files found

The `new mongoose.Schema` search returned these 45 files:

- `server/models/HR.js`
- `server/routes/ads.js`
- `server/models/Post.js`
- `server/models/Task.js`
- `server/models/User.js`
- `server/routes/admin.js`
- `server/models/Report.js`
- `server/models/Prompt.js`
- `server/models/Content.js`
- `server/models/Message.js`
- `server/models/Company.js`
- `server/routes/business.js`
- `server/models/LiveVideo.js`
- `server/models/RTORecord.js`
- `server/models/Conversation.js`
- `server/models/LearningSale.js`
- `server/models/PromptReview.js`
- `server/models/Notification.js`
- `server/models/PromptReport.js`
- `server/routes/subscriptions.js`
- `server/models/LearningOrder.js`
- `server/models/DailyPageView.js`
- `server/models/YouTubeProject.js`
- `server/models/LearningReview.js`
- `server/models/PromptFavorite.js`
- `server/models/LearningCourse.js`
- `server/models/AffiliateEvent.js`
- `server/models/PromptCategory.js`
- `server/models/EducationAttempt.js`
- `server/models/PromptCollection.js`
- `server/models/AffiliatePartner.js`
- `server/routes/businessPlatform.js`
- `server/models/CinematicVideoJob.js`
- `server/models/CompanyMembership.js`
- `server/models/EducationQuestion.js`
- `server/models/EducationResource.js`
- `server/models/LearningEnrollment.js`
- `server/models/EducationStudyPlan.js`
- `server/models/CreatorFinanceEntry.js`
- `server/models/AffiliateCommission.js`
- `server/models/EnterpriseAuditEvent.js`
- `server/models/EducationGuardianLink.js`
- `server/models/CreatorFinanceSettings.js`
- `server/models/EducationStudentProfile.js`
- `server/models/AffiliateCommissionAudit.js`

There are model definitions embedded in route files; these must be moved behind a data-access boundary before a database engine swap. Do not count the above file count as the final model count.

## 3. Query and compatibility implications

### 3.1 Relationship and document features
The current code uses ObjectId references, arrays of references, embedded/nested structures, and Mongoose `populate`, including nested populate. The relational mapping must explicitly define primary keys, foreign keys, join tables, JSON/array representation where justified, and referential actions. API response shape must remain compatible during migration.

### 3.2 Aggregation
Observed pipeline operators include `$match`, `$group`, `$sum`, `$avg`, `$cond`, `$eq`, `$sample`, `$project`, `$lookup`, and `$unwind`. This list is based on returned excerpts and must be expanded from full-file review. SQL translation must preserve null handling, numeric precision, grouping, sampling semantics, and array behavior.

### 3.3 Atomic writes
The presence of `findOneAndUpdate`, `findByIdAndUpdate`, and `updateMany` means the SQL adapter must define transaction boundaries and affected-row semantics. Do not translate these into separate SELECT then UPDATE operations without a transaction and concurrency-safe predicate.

### 3.4 Index and constraint behavior
Search excerpts show unique compound indexes, sparse unique indexes, compound sort/filter indexes, and indexes over array fields. The migration must document uniqueness with nullable/optional values, collation/case normalization, multikey behavior, and query sort requirements. A plain one-to-one index translation is not always equivalent.

### 3.5 Validation and hooks
Search excerpts show enums, defaults, min/max/length constraints, timestamps, immutable fields, `strict: "throw"`, and a pre-validation hook. These behaviors currently may live in Mongoose rather than the database. They must be assigned deliberately to SQL constraints, application validation, or both.

## 4. High-priority files for detailed review

1. `server/models/HR.js` and `server/routes/hr.js` — multi-entity HR domain, tenant/company ownership, audit outbox, attendance and leave.
2. `server/models/Company.js`, `server/models/CompanyMembership.js`, `server/models/EnterpriseAuditEvent.js`, `server/routes/enterprise.js` — tenant boundary and audit history.
3. `server/models/User.js`, `server/models/Post.js`, `server/models/Conversation.js`, `server/models/Message.js`, and their routes — core identity/social relationships and nested population.
4. `server/models/Learning*`, `server/routes/learningAcademy.js` — commerce-like enrollment, payment verification, aggregation and join pipeline.
5. `server/models/Affiliate*`, `server/routes/affiliates.js`, `server/routes/affiliateRiskReview.js` — financial ledger/audit semantics and nested population.
6. `server/routes/businessPlatform.js` — a Mixed document containing multiple arrays; requires deliberate normalization and migration mapping.
7. `server/scripts/migrateHR*` and `server/scripts/migrateEducation*` — existing migration assumptions and index changes.

## 5. Required follow-up to close Phase 0

- [ ] Enumerate all model registrations, collection names, schema definitions, inline schemas, and dynamically looked-up models.
- [ ] Parse every schema field and nested path, including type, required, default, enum, validation, immutable, timestamps, and version-key behavior.
- [ ] Export all index definitions and compare them with actual deployed indexes (read-only inspection).
- [ ] Inventory all query methods and operators, including projections, sort, pagination, upserts, array filters, positional updates, deletes, and count semantics.
- [ ] Expand aggregation inventory from complete source files, including every pipeline stage and expression.
- [ ] Trace each populate/ref relationship and classify one-to-one, one-to-many, many-to-many, embedded, and polymorphic relationships.
- [ ] Inspect all session/transaction APIs using AST search and full source review; literal GitHub search with `startSession transaction` returned no matches only.
- [ ] Map each route to app/module, tenant scope, data classification, and API response contract.
- [ ] Establish baseline automated tests and synthetic fixtures before changing persistence adapters.
- [ ] Verify backup and restore of the current MongoDB deployment without modifying source data.

## 6. Current gate

**Phase 0 is in progress, not complete.** The search-based inventory establishes substantial compatibility scope, but it does not justify implementing a replacement engine or migrating production. Continue read-only source inspection and build the canonical schema/query matrix first.
