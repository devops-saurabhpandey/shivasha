# Shivasha SQL — Domain Schema Mapping (Draft v1)

**Status:** Draft mapping from source review; not approved for implementation  
**Date:** 2026-12-11  
**Source:** `devops-saurabhpandey/shivasha` default branch `main`  
**Purpose:** Convert important MongoDB/Mongoose domains into a relational model proposal without changing the current application.

## 1. Mapping principles

- Preserve current application identifiers through an explicit migration mapping. Do not assume MongoDB ObjectIds can be silently converted to integers.
- Use stable 128-bit IDs (or another explicitly specified stable ID type) for new records; retain legacy ObjectId values in a migration/legacy-ID mapping until all references are reconciled.
- Store money as fixed-precision DECIMAL, never binary floating point. Define currency and rounding rules per ledger.
- Put tenant/company ownership into every applicable business row and enforce it in service authorization and database constraints.
- Use explicit foreign keys for relationships; use join tables for many-to-many relationships and arrays of references.
- Preserve audit history, soft-delete fields, timestamps, status transitions, idempotency keys, and API response shape.
- Nested snapshots and flexible metadata may remain JSON only where they are immutable snapshots or genuinely variable payloads—not as a shortcut for core entities.
- The table names below are proposed names, not existing tables.

## 2. Enterprise and company membership

| Current Mongoose source | Proposed SQL table | Key mapping |
|---|---|---|
| `EnterpriseCompany` (`Company.js`) | `enterprise_companies` | id, name, legal_name, entity_type, country_code, functional_currency, reporting_currency, fiscal_year_start_month, time_zone, status, configuration_version, created_by, timestamps |
| `EnterpriseCompanyMembership` | `company_memberships` | id, company_id FK, user_id FK, role, status, invited_by FK, joined_at, timestamps |
| `EnterpriseAuditEvent` | `enterprise_audit_events` | immutable event ID, company_id FK, actor_user_id FK, action, resource_type, resource_id, details JSON, occurred_at |

**Constraints/indexes**
- Unique `(company_id, user_id)` on memberships.
- Index `(user_id, status, created_at)` and `(company_id, status)`.
- Company currency, fiscal-month, timezone, country and entity-type validations must be preserved.
- Audit events are append-only at the application/DB permission layer; index `(company_id, occurred_at, id)` and `(company_id, resource_type, resource_id, occurred_at)`.
- The audit event's `details` can remain JSON initially, with size limits and sensitive-field policy.

## 3. HR

| Current Mongoose source | Proposed SQL table | Key mapping |
|---|---|---|
| `HREmployee` | `hr_employees` | id, company_id FK, employee_code, name, department, job_title, work_email, joining_date, statutory identifiers, salary components, PF/ESI flags, status, created_by FK, deleted_at/by, timestamps |
| `HRAttendance` | `hr_attendance` | id, company_id FK, employee_id FK, work_date, status, note, recorded_by FK, deleted_at/by, timestamps |
| `HRLeave` | `hr_leaves` | id, company_id FK, employee_id FK, leave_type, from_date, to_date, reason, status, requested_by/reviewed_by FKs, reviewed_at, soft-delete fields, timestamps |
| `HRChallan` | `hr_challans` | id, company_id FK, payroll_month, challan_type, amount DECIMAL, status, reference, notes, created_by FK, soft-delete fields, timestamps |
| `HRPayrollRun` | `hr_payroll_runs` | id, company_id FK, payroll_month, status, employee_count, summary totals DECIMAL, created/approved/paid actor IDs and timestamps, soft-delete fields, timestamps |
| Embedded payroll `records[]` | `hr_payroll_run_lines` | id, payroll_run_id FK, employee_id nullable FK, employee snapshot fields, attendance snapshot, salary snapshot, statutory calculations, net_pay DECIMAL |
| Embedded `auditOutbox[]` | `hr_audit_outbox` | event_id idempotency key, company_id, actor_user_id, action, resource_type/id, details JSON, occurred_at, delivery status/attempt metadata |

**Important constraints**
- Unique `(company_id, employee_code)` for tenant-owned employees. Legacy rows with null company_id require a separate migration rule; do not collapse them into one shared uniqueness namespace.
- Unique `(company_id, employee_id, work_date)` for attendance.
- Unique `(company_id, payroll_month)` for payroll runs.
- Index HR tables by company and common list/filter dates; every query must be tenant-scoped.
- Use DATE for real calendar dates; current source stores some date values as strings, so validate/normalize formats before conversion.
- Use DECIMAL for salary, wages, challan and payroll amounts.
- Payroll line rows are historical snapshots. Do not recompute old payroll from current employee salary data.
- Preserve status transitions and reviewer/approver identity.
- Preserve soft delete and actor fields; do not physically delete historical payroll/audit records by default.

**Audit outbox transaction requirement**
Current code embeds audit intent in the same HR document write, then drains it to the central audit collection and only removes an outbox event after durable insert and idempotency verification. In SQL, the business-row mutation and outbox insert must occur in the *same database transaction*. The outbox worker then writes the immutable central audit event idempotently and marks the outbox item delivered in a later transaction. This behavior is a critical acceptance test.

## 4. Identity and social relationships

| Current source | Proposed SQL table | Key mapping |
|---|---|---|
| `User` | `users` | id, name, normalized unique email, password_hash, bio, avatar_url, business profile fields, role, moderation_blocked, timestamps |
| `User.followers[]` / `following[]` | `user_follows` | follower_user_id FK, followed_user_id FK, created_at |
| `User.savedPosts[]` | `user_saved_posts` | user_id FK, post_id FK, created_at |
| `User.blockedUsers[]` | `user_blocks` | blocker_user_id FK, blocked_user_id FK, created_at |
| `Post` | `posts` | author, content, visibility/status, timestamps (full field audit required) |
| `Conversation` | `conversations` | conversation identity and metadata (full field audit required) |
| `Message` | `messages` | conversation_id, sender_id, body/content, created_at and delivery metadata (full field audit required) |

**Constraints**
- Unique normalized email; define normalization/collation rules explicitly.
- Unique `(follower_user_id, followed_user_id)`, prevent self-follow.
- Unique `(user_id, post_id)` for saved posts.
- Unique `(blocker_user_id, blocked_user_id)`, prevent self-block.
- Add indexes for feed, conversation membership, message chronology and user lookups after query-pattern inventory.
- Authentication identity ownership must align with Shivasha's chosen identity service; do not create a second user directory.

## 5. Learning marketplace and course sales

| Current source | Proposed SQL table | Key mapping |
|---|---|---|
| `LearningCourse` | `learning_courses` | id, instructor_id FK, title, description, category, language, level, price DECIMAL, currency, thumbnail, status, review fields, timestamps |
| Embedded `lessons[]` | `learning_lessons` | id, course_id FK, title, description, video_url, duration_minutes, display_order |
| `LearningEnrollment` | `learning_enrollments` | id, student_id FK, course_id FK, payment_status, access_revoked, transaction_reference, amount_paid DECIMAL, certificate_id, completed_at, timestamps |
| Embedded `progress[]` | `learning_lesson_progress` | enrollment_id FK, lesson_id FK, completed_at |
| `LearningOrder` | `learning_orders` | id, order_reference, student_id/course_id FKs, amount DECIMAL, currency, status, provider, transaction_reference, verification/refund fields |
| `LearningSale` | `learning_sales` | id, enrollment_id FK, course_id/instructor_id/buyer_id FKs, transaction_reference, currency, gross_amount, rates, split amounts DECIMAL, affiliate_partner_id nullable FK, status, verified_by/at, timestamps |
| `LearningReview` | `learning_reviews` | learner/course relationship, rating/review content (full field audit required) |

**Constraints and semantics**
- Unique `(student_id, course_id)` for enrollment.
- Unique enrollment and transaction reference in learning sales.
- Unique order reference and non-null transaction reference; nullable uniqueness must match current sparse-index semantics.
- Unique certificate ID only when present.
- Course lessons and progress become child rows with stable lesson IDs.
- A verified sale must reconcile exactly: gross = instructor + affiliate + platform amounts, with currency-aware decimal rounding.
- Enrollment, order, sale, affiliate commission and financial audit writes need explicit idempotency and transaction boundaries.
- Do not infer that current payment provider integration is configured; schema migration preserves existing status/data only.

## 6. Affiliate and creator finance

| Current source | Proposed SQL table | Key mapping |
|---|---|---|
| `AffiliatePartner` | `affiliate_partners` | id, user_id FK, unique referral code, status, accepted_policy_version, accepted_at, timestamps |
| `AffiliateEvent` | `affiliate_events` | id, partner_id FK, code, event_type, nullable visitor_user_id FK, created_at |
| `AffiliateCommission` | `affiliate_commissions` | id, partner_id/user_id FKs, unique transaction_reference, gross_amount, rate_percent, commission_amount DECIMAL, status, product description, verification/review fields |
| `AffiliateCommissionAudit` | `affiliate_commission_audits` | id, commission_id FK, actor_user_id FK, action, previous/new status, note, timestamps |
| `CreatorFinanceEntry` | `creator_finance_entries` | id, entry_type, amount DECIMAL, currency, nullable creator_id FK, description, reference, created_by FK, timestamps |

**Constraints**
- Unique affiliate partner per user and unique normalized referral code.
- Unique commission transaction reference.
- Commission approval/reversal must be auditable and idempotent.
- Creator finance entries should be append-only ledger records; corrections should be compensating entries rather than destructive edits.
- Define currency precision and rounding centrally. No binary float money storage.

## 7. Business Platform flexible document

The route `server/routes/businessPlatform.js` defines `ShivashaBusinessPlatformData` inline. It stores one `Mixed` JSON document per owner, with arrays for leads, campaigns, sales, workflows, workflow runs, tasks, notifications, activities and message drafts.

**Recommended normalization**
- `business_platform_accounts` (owner_user_id unique, timestamps)
- `crm_leads`
- `marketing_campaigns`
- `business_sales`
- `business_workflows`
- `business_workflow_runs`
- `business_tasks`
- `business_notifications`
- `business_activities`
- `business_message_drafts`

Every child row must have account/tenant ownership and stable IDs. Define cross-record references (lead_id, workflow_id) as foreign keys where applicable. The present document-level PUT contract accepts arrays and may replace the document, so migration must first define merge/upsert/delete semantics and backward-compatible API behavior. Preserve a JSON import/export envelope during transition.

## 8. Cross-cutting SQL type and key decisions

| Mongo/Mongoose concept | SQL target rule |
|---|---|
| ObjectId | Stable ID type plus explicit legacy-ID map |
| String date | Validated DATE where calendar semantics apply; otherwise preserve original text until normalized |
| Number used for money | DECIMAL with currency precision and explicit rounding |
| Enum | CHECK constraint or referenced lookup table, plus application validation |
| Array of ObjectId refs | Join table with FK and unique pair |
| Embedded child with independent lifecycle | Child table with FK |
| Immutable nested snapshot | Snapshot columns or bounded JSON snapshot |
| Mixed | JSON only for bounded variable metadata; normalize core business entities |
| Sparse unique index | Filtered/partial unique index or equivalent NULL-aware constraint, tested against exact legacy cases |
| Soft delete | deleted_at/deleted_by plus default query scope and explicit restore policy |
| Timestamps | UTC instants; define created_at/updated_at generation authority |
| Mongoose pre-validation hook | Explicit application validator and/or database constraint with parity tests |

## 9. Unresolved details — do not guess

- Complete schema fields for Post, Conversation, Message, HR payroll workflow, LearningReview, and all remaining models.
- Full query inventory for every route, especially positional/array updates, upserts, pagination and aggregation expressions.
- Actual deployed index definitions and duplicate/null data profile.
- Existing production document counts, data quality, orphan references and tenant ownership anomalies (read-only audit only).
- Exact user/tenant model across all seven apps.
- Existing API clients' reliance on ObjectId strings, nested populate output, and Mixed document replacement behavior.

## 10. Gate

This is a proposed mapping, not a migration script or implementation specification. Phase 0 remains open until every schema and query is mapped, actual indexes/data quality are verified read-only, and baseline tests are captured. No production data access or migration is authorized by this document.
