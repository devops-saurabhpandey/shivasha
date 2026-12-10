# Shivasha Global Technology Super App
## Legacy Product Taxonomy Reference — 12 Houses, 15 Modules, 7 Phases

> This document predates the approved seven-app architecture. Retain its Purushartha/12-house taxonomy and roadmap ideas as product reference only. It does not define the current app count, repository boundaries, database target or deployment architecture. The canonical architecture is [SHIVASHA_SEVEN_APP_MASTER_ARCHITECTURE.md](./SHIVASHA_SEVEN_APP_MASTER_ARCHITECTURE.md).

**Company:** Shivasha Software Company  
**Flagship product:** Shivasha Global Technology Super App  
**Product principle:** The four Purusharthas — Dharma, Artha, Kaam and Moksh — are the app's top-level category/navigation framework. The 12 Jyotish houses are subcategories grouped under them. The 15 modules are product capabilities mapped into those houses. The 7 phases are the delivery roadmap. Software engineering, AI, security, and shared platform services power the entire ecosystem.

> The house taxonomy is a modern product organization inspired by traditional Jyotish house themes. It is not a claim that software features are traditional astrological rules.

## 1. Four Main Categories: Purusharthas

The top-level navigation is organized into four main categories. The 12 Jyotish houses remain as subcategories within these categories, using the traditional Purushartha grouping:

| Main category | Houses | Product organization |
|---|---|---|
| **Dharma (धर्म)** | 1, 5, 9 | Self & Identity; Education & Creativity; Knowledge & Philosophy |
| **Artha (अर्थ)** | 2, 6, 10 | Wealth & Finance; Services & Wellbeing; Career & Profession |
| **Kaam (काम)** | 3, 7, 11 | Skills & Communication; Business & Partnerships; Networks & Growth |
| **Moksh (मोक्ष)** | 4, 8, 12 | Home & Property; Research & Transformation; Inner Growth & Global Reach |

## 2. The 12 Houses

| House | Category | Primary purpose | Primary module mapping |
|---|---|---|---|
| 1 — First | Self & Identity | Digital identity, personal profiles, self-development | M1 Social |
| 2 — Second | Wealth & Finance | Commerce, financial tools, payment integrations | M4 Marketplace, M7 Payments, M12 Business OS |
| 3 — Third | Skills & Communication | Communication, developer tools, software creation | M9 Developers, M10 Software Solutions |
| 4 — Fourth | Home & Property | Property listings, home services, property tools | M6 Services |
| 5 — Fifth | Education & Creativity | CBSE/ICSE school learning, books, courses, creators and creative tools | M11 Edutech, M14 Creator Platform |
| 6 — Sixth | Services & Wellbeing | Local services, productivity, wellbeing resources | M6 Services |
| 7 — Seventh | Business & Partnerships | Business profiles, customer acquisition, B2B | M2 Business, M4 Marketplace |
| 8 — Eighth | Research & Transformation | AI, cloud integrations, security, risk tools | M3 AI, M8 Cloud |
| 9 — Ninth | Knowledge & Philosophy | Higher learning, philosophy, spirituality, culture | M11 Edutech, M13 Community |
| 10 — Tenth | Career & Profession | Jobs, professional growth, enterprise work | M5 Jobs, M10 Software Solutions, M12 Business OS |
| 11 — Eleventh | Networks & Growth | Communities, discovery, business growth | M13 Community, M15 Enterprise, M2 Business |
| 12 — Twelfth | Inner Growth & Global Reach | Reflection, multilingual communities, global collaboration | M13 Community, M3 AI, M15 Enterprise |

Modules can appear in more than one House when useful for discovery, but every module should have a documented primary House to avoid duplicated implementations.

## 3. The 15 Product Modules

1. **M1 — Shivasha Social:** profiles, feed, posts, follows, messaging, notifications, communities.
2. **M2 — Shivasha Business:** business registration, profiles, products/services, inquiries, leads, reviews, analytics.
3. **M3 — Shivasha AI:** assistant, natural-language search, recommendations, AI business discovery, workflow assistance.
4. **M4 — Shivasha Marketplace:** catalogue, seller tools, carts, orders, offers, returns.
5. **M5 — Shivasha Jobs:** jobs, candidate profiles, resumes, applications, freelance opportunities.
6. **M6 — Shivasha Services:** local service listings, provider discovery, bookings/inquiries and service support.
7. **M7 — Shivasha Payments:** authorized payment-gateway integration, payment status, refunds and reconciliation.
8. **M8 — Shivasha Cloud:** integrations for deployment, monitoring, logs, backups and CI/CD.
9. **M9 — Shivasha Developers:** developer portal, API docs, API keys, SDKs, webhooks and sandbox.
10. **M10 — Shivasha Software Solutions:** websites, web/mobile apps, custom software, API development and maintenance.
11. **M11 — Shivasha Edutech:** courses, lessons, quizzes, learning progress and training.
12. **M12 — Shivasha Business OS:** CRM, sales pipeline, invoices, inventory, team workflows and reports.
13. **M13 — Shivasha Community:** interest-based, educational and spiritual communities, events and moderation.
14. **M14 — Shivasha Creator Platform:** creator profiles, publishing, audience analytics and future monetization.
15. **M15 — Shivasha Enterprise:** organization accounts, access controls, audit logs, integrations and enterprise support.

## 4. Seven Development Phases

### Phase 1 — Foundation
- Audit the current codebase and preserve existing working features.
- Validate authentication, authorization, API configuration, database connectivity and deployment.
- Establish responsive 12-House navigation and shared UI conventions.
- Add baseline tests, logging, backups, secret handling and error states.

**Exit criteria:** critical user journeys are tested; frontend/backend connectivity is documented; deployment and rollback steps are known.

### Phase 2 — Business Super App
- Business profile and onboarding.
- Product/service listings and search.
- Customer inquiries, messaging and lead tracking.
- Admin moderation and abuse reporting.

**Exit criteria:** a business can publish a profile/listing and a customer can discover it and send an inquiry end to end.

### Phase 3 — AI Super App
- AI assistant and natural-language search.
- Business discovery grounded in available listings.
- Recommendations with clear explanations and privacy controls.
- Cost limits, safety checks, observability and human confirmation for consequential actions.

**Exit criteria:** AI results are grounded in stored/available data, failures are handled, and usage/cost can be monitored.

### Phase 4 — Marketplace & Careers
- Jobs and professional profiles.
- Service listings and inquiry/booking workflow.
- Marketplace orders and seller tools.
- Payment-gateway integration only after the commerce flow and legal requirements are reviewed.

**Exit criteria:** order/job/service journeys have authorization, validation, auditability and end-to-end tests.

### Phase 5 — Developer Platform
- API documentation and versioning.
- Scoped API credentials and rotation/revocation.
- Webhooks, usage limits, sandbox and SDKs.
- Developer support and change policy.

**Exit criteria:** a test developer can authenticate, use a documented API in a sandbox and inspect usage/errors.

### Phase 6 — AI Agents & Business OS
- CRM, sales pipeline and business analytics.
- Workflow automation with narrowly scoped permissions.
- Human approval for sensitive/external actions.
- Audit trails, retries, idempotency and failure recovery.

**Exit criteria:** each automation has permissions, logs, an approval model and a tested recovery path.

### Phase 7 — Global Expansion
- Internationalization and accessible UI.
- Language and region-aware discovery.
- Regional provider integrations and localization.
- Country-by-country privacy, consumer, payments and data-retention review.
- Load testing, disaster recovery and support readiness.

**Exit criteria:** a specific target market has a documented compliance review, operational support plan and measurable launch criteria.

## 5. Shared technical foundation

The current repository uses React/Vite on the frontend and Node.js/Express with MongoDB/Mongoose on the API. Prefer a **modular monolith** initially: separate modules by domain without prematurely splitting into microservices.

Shared platform capabilities:
- Authentication and role-based authorization.
- User/business identity and profile management.
- Search and discovery.
- Messaging and notifications.
- Media/object storage.
- Audit logging, rate limits and abuse controls.
- Central error reporting, backups and monitoring.
- API contracts, tests and CI/CD.
- Data export/deletion and privacy controls.

Potential later integrations (AI providers, payment gateways, cloud services) should be provider-agnostic where practical. Never commit secrets or place private API keys in frontend code.

## 6. Recommended implementation order

1. Audit repository and deployed environment; record current behavior and known gaps.
2. Implement and test the 12-House navigation shell (current first UI milestone).
3. Complete Phase 1 stability/security work.
4. Build Phase 2 business profiles, listings and inquiries end to end.
5. Add AI discovery after useful, moderated business data exists.
6. Expand to commerce, jobs and services.
7. Open developer APIs only after authentication, rate limits, versioning and observability are ready.
8. Expand globally only with real usage evidence and market-specific reviews.

## 7. Product metrics

- **Consumer:** active users, retention, successful sign-ups, meaningful conversations, abuse/report rate.
- **Business:** active profiles, listing completeness, inquiries, response rate, qualified leads and lead conversion.
- **Technical:** API error rate, latency, availability, failed deploys, recovery time and security incidents.
- **Financial:** paying business retention, revenue, support/hosting cost, gross margin and acquisition cost.

Set numeric targets only after collecting a reliable baseline.

## 7. Current implementation status

The 12-House Explorer is a **navigation/product-mapping foundation**. The cards describe planned capabilities and roadmap mappings; they do not imply that every listed service is already implemented, connected to a backend, or enabled in production.

The current social application should remain intact while the new framework is added incrementally. Use a feature branch and pull request for review before merging changes into the live deployment.


## 8. Unified Content Platform (new prototype milestone)

The Content Studio UI provides a shared discovery surface for these planned formats:
- Long-form video
- Vertical short video / Reels
- Articles
- Images and galleries
- Courses and lessons
- Live events and streaming
- Business product/service videos linked to inquiries

The current UI is a **front-end prototype with clearly labelled example cards**. Its type tabs, text search and 12-House filter work locally in the browser. Example cards are not published user content, and the prototype does not yet upload or persist media, play hosted videos, enroll learners, track course progress, host live streams, or create business leads.

### Implementation sequence to production
1. Define a shared content model and authenticated API with House, creator, format, status, visibility, tags and media metadata.
2. Add secure media storage/video hosting with upload validation, size/type limits, processing state and signed/private access where needed.
3. Build creator publishing workflow: draft, preview, thumbnail, captions, alt text, moderation status and publish/unpublish.
4. Implement format-specific experiences: video player and playlists, vertical feed, article reader, image galleries, course lessons/progress, live provider integration, and business inquiry actions.
5. Add reporting/moderation, quotas, accessibility, analytics, retention/deletion controls and end-to-end tests.

Do not describe this prototype as a working video hosting, course or live-streaming service until the corresponding backend and provider flows are implemented and tested.


## 9. Education House — CBSE, ICSE and Books

The Fifth House (Education & Creativity) should include a school-education area inside Shivasha Edutech.

### Board directories
- **CBSE:** Classes 1–12; link to the official CBSE website and the NCERT textbook portal for relevant textbooks and curriculum resources.
- **ICSE / ISC (CISCE):** ICSE school resources for Classes 1–10 and ISC resources for Classes 11–12; link to the official CISCE website.
- Provide class and subject filters, language, academic year, syllabus/curriculum version and resource type.
- Clearly distinguish official free resources, publisher/catalogue entries, user-created notes and third-party seller links.

### Related book catalogue
- Textbooks and prescribed reading.
- Workbooks, chapter exercises and worksheets.
- Subject reference books for Mathematics, Science, English, Social Science and languages.
- Sample/specimen papers, revision guides and exam practice.
- Teacher resources and parent/student study guides.
- Digital resources, syllabus documents and learning-outcome guides.

### Book listing fields
Each entry should support: board, class/grade, subject, language, title, author, publisher, edition/publication year, ISBN where available, cover image, resource type, syllabus match, source URL, price/availability if supplied by an authorized seller, and copyright/permission status.

### User experience and safeguards
- Let a student choose board → class → subject → resource type.
- Display a reminder to verify the latest board syllabus and prescribed book list for the current academic year.
- Do not host or distribute copyrighted textbooks without permission. Prefer official/legal sources, publisher pages and authorized sellers.
- The Education House frontend sends board, class, subject and resource-type filters to the authenticated `/api/education/resources` endpoint. MongoDB-backed catalogue records support title, author, publisher, edition, language, academic year, ISBN, source URL, optional price/currency, copyright status and verification state.
- Education catalogue API supports filtered reads, admin-only record creation, admin verification toggles and admin deletion. New entries start unverified and should be reviewed before being labelled verified.
- The database catalogue is empty until an administrator adds records; the UI still links to official resource portals as a fallback. Pricing/seller availability integrations and the student quiz bank remain future work.


### Related educational video discovery
- Add board, class and subject filters for lesson explanations, concept animations, revision, practical demonstrations and exam preparation.
- Search results should match the selected CBSE, ICSE or ISC board and class wherever possible.
- The Education House prototype opens YouTube search results for the selected board/class/subject. It does not yet curate, verify or embed individual videos.
- A client-side Quick Practice Test prototype is also present with subject selection, answer feedback and explanations. Questions are demonstration examples, not board-specific or grade-calibrated; persistence, question banks, timers, analytics and student progress tracking remain future work.
- Before featuring specific videos in-app, review source reliability, syllabus match, age appropriateness, accessibility/captions and usage permissions. Later versions may use approved video links or a supported player integration.


### Student quiz data foundation (in progress)
- Added MongoDB schemas for a reviewed Education Question Bank (`EducationQuestion`) and Student Test Attempts (`EducationAttempt`).
- These schemas define board/class/subject/chapter questions, answer options, explanations, publish state and per-student score history.
- Important: the corresponding question-bank and attempt API routes, admin authoring workflow, frontend integration and tests are not yet complete. Do not treat quiz persistence as production-ready until those steps are implemented and verified.


### Quiz API and frontend status (2026-10-20)
- Quiz API router added at `/api/education/quiz` and registered in `server/index.js`.
- Authenticated endpoints cover published question listing, admin-only draft question creation/publish/delete, student attempt submission, and the current student's recent attempt history.
- House 5 Edutech now includes a live question-bank test panel and saved score history.
- No questions are preloaded; an administrator must create and publish reviewed questions. A dedicated admin authoring screen, automated tests, production build, and live deployment verification remain outstanding.

### Education House admin editing and student progress (2026-10-20)
- Added an admin-only question listing endpoint that returns the correct-answer index only to authorized administrators.
- Added draft editing through PATCH /api/education/quiz/questions/:id; published questions are intentionally not editable through this endpoint.
- The Education Admin Panel now supports editing drafts, publishing reviewed questions, and deleting questions.
- Student quiz history now includes completed-test count, average score, and best score cards based on the user's most recent 50 stored attempts.
- Still required: verify actual admin account role, add content, run build/API tests, and confirm the Render deployment. These have not been claimed as verified.

### Edutech admin workflow and continuous integration (2026-10-20)
- Repaired the EducationAdminPanel source to remove malformed inserted escape sequences and keep newline-separated answer options working.
- Admins can move a published question back to Draft, then edit it, republish it, or delete it.
- Added GitHub Actions workflow `.github/workflows/ci.yml`: frontend production build and backend JavaScript syntax checks on pushes, pull requests, and manual dispatch.
- The workflow has been committed but has not yet run in GitHub Actions; its status must be checked after GitHub starts the job.


### Education House daily study goals (2026-10-21)
- Added a configurable daily question target (5, 10, 15, or 20 questions) to the student practice dashboard.
- Shows today's saved question attempts and progress toward the target for the selected board, class, and subject.
- Goal preference is stored in the current browser's local storage; it is not synced across devices or accounts.
- Progress depends on saved test attempts. Build, browser verification, and live deployment remain unverified.


### Education House personalized study planner (2026-10-21)
- Added a daily three-task checklist: revise the weakest recorded chapter (when available), solve practice questions, and review mistakes.
- Chapter revision suggestion is based on saved answer accuracy for the currently selected board, class, and subject; if no chapter data exists, it suggests reviewing the current subject's lesson.
- Checklist completion is saved in the current browser for the current date and selection; it is not yet synced to a student account or across devices.
- Recommendations are learning aids, not a guarantee of curriculum coverage. Build and live deployment remain unverified.


### Account-linked study plan persistence (2026-10-21)
- Added an EducationStudyPlan model scoped to the authenticated student, board, grade, subject and local calendar date.
- Added authenticated GET/PUT endpoints for retrieving and saving the daily checklist. The API accepts only the three expected task IDs and stores completion server-side.
- Updated the Edutech checklist to load and save through the authenticated API instead of browser local storage.
- The checklist is now account-linked when the API/database are configured. Parent/guardian access is not implemented; do not expose another student's progress without an explicit relationship and authorization model.
- Build, database integration and live deployment remain unverified.


### Student weekly progress dashboard (2026-10-21)
- Added a last-seven-days summary for completed tests, questions answered and average score, plus a suggestion to focus on the lowest-average subject represented in recent history.
- The report uses the signed-in student's latest 50 attempts returned by the existing self-only history API; it is not a complete all-time analytics report.
- Parent/guardian access remains out of scope until a verified relationship and authorization flow is implemented.
- Frontend build and live deployment remain unverified.


## Education API validation hardening (2026-10-21)

- Study-plan GET/PUT endpoints now validate that the supplied date is a real calendar date, not merely a string matching YYYY-MM-DD (for example, invalid month/day values are rejected).
- Education quiz route errors are logged server-side and return a generic client-facing message rather than exposing the underlying exception message.
- These are source-level changes only. Automated tests, database integration and live deployment have not yet been verified.


## Student-approved guardian access (2026-10-21)

- Added `EducationGuardianLink` records and authenticated endpoints to create a 24-hour invitation code, redeem it from a separate account, review pending requests, approve/reject/revoke a link, and retrieve a guardian's approved children's recent education progress.
- Invitation codes are stored as SHA-256 hashes; a redeemed request does not expose progress until the student explicitly approves it.
- Guardian progress is queried only through approved links belonging to the authenticated guardian. Returned reports are limited to the latest 50 attempts per student and include a last-seven-days summary.
- A responsive Parent & Guardian Dashboard UI is now connected in `src/HouseExplorer.jsx` and styled in `src/house-explorer.css`; it supports code generation, code redemption, student approval/rejection, and viewing approved children’s recent progress.
- Invitation redemption uses a conditional atomic database update to reduce the risk of a code being redeemed by two accounts concurrently.
- Added `server/tests/educationGuardianLink.test.js` with model-validation and index-definition regression checks, and configured the backend CI job to run `npm test`.
- Added `server/scripts/migrateEducationGuardianLinkIndex.js` and the `npm run migrate:guardian-index` command for an explicitly run database index migration. It preflights duplicate student/guardian pairs for both `pending` and `approved` states, creates replacement unique indexes before dropping the legacy unique index, and stops before index changes if duplicate pairs are found. Back up production and review current indexes before running it.
- Added partial unique indexes for both approved and pending student/guardian pairs. Guardian invitation redemption now converts duplicate-key conflicts into a clear HTTP 409 response instead of an unhandled server error.
- GitHub Actions passed for commit `c51f6ef5bbba7c08be2187962828f5b04b8a48a1` (CI, Super App Build Verification, business-module validation and Deploy SHIVASHA workflow). This confirms the repository workflows, not Render/backend runtime health or production MongoDB index state.
- MongoDB index migration and live database integration remain unverified. Product/legal review of guardian consent and child-data handling is required before production use.
- Added `GET /api/ready` as a database-aware readiness endpoint: it returns HTTP 200 only when Mongoose reports a connected database, otherwise HTTP 503. Existing `/api/health` remains the liveness/status endpoint for backward compatibility. Render or another platform can use `/api/ready` for readiness checks after verifying the configured MongoDB connection.
- Added `npm run migrate:guardian-index:check` as a dry-run preflight that connects to the configured database, checks duplicate active pairs, reports intended index changes, and does not modify indexes. Migration planning/reporting helpers have unit tests; these are not substitutes for live MongoDB integration tests.
