# Shivasha 47-App Technical Migration Matrix — Phase 1

**Status:** Evidence-based initial technical mapping from current GitHub main-branch source files.
**Scope:** Current category shells and legacy monolith only. This is a planning artifact, not a code migration or release approval.

## 1. Current technical baseline

### Seven category repositories
The seven category repositories have React 19 + Vite frontend foundations. Four contain an `app.config.js` with feature metadata; three have a minimal early-access shell. Their current module navigation is not proof of independent application functionality.

### Legacy monolith: `devops-saurabhpandey/shivasha`
The legacy server package currently declares:
- Node.js ES modules, Express 5, Mongoose 8, JWT authentication, bcrypt, Socket.IO, Multer and Cloudinary.
- MongoDB/Mongoose is the current persistence layer in this legacy code.
- Razorpay is explicitly configured in test mode for subscription checkout in the inspected route.
- Calendar proxy calls an external panchang provider.
- News route reads public RSS feeds and has a YouTube API-key-dependent search path.
- UI/UX AI route calls an externally configured OpenAI-compatible API key.
- Cinematic video route reports prototype capabilities, external Cloudinary upload configuration and planned AI effects.

**Architecture implication:** The legacy monolith is a code source, not the approved target platform. Do not copy its Mongoose models or assume MongoDB data compatibility into new apps. The target remains Shivasha SQL on Shivasha-owned infrastructure. External providers must be replaced, self-hosted, or explicitly approved as optional adapters after security and dependency review.

## 2. Per-app repository and source disposition

The proposed target repository slugs below are planning identifiers. Before creating a repository, verify whether a dedicated repository already exists and whether its code is canonical. The current seven category repositories remain migration sources until each feature is extracted and tested.

| # | Independent app | Proposed target repository | Source evidence / initial disposition |
|---:|---|---|---|
| 1 | Home & Community | `shivasha-home-community` | `routes/posts.js`, `models/Post.js`, `models/Notification.js`; extract community feed and moderation boundary |
| 2 | Discover People | `shivasha-discover-people` | `routes/users.js`, `models/User.js`; define privacy-safe discovery API, no broad user-table access |
| 3 | Create Post | `shivasha-create-post` | `routes/posts.js`, `models/Content.js`; separate authoring UI/API from feed delivery |
| 4 | Messages | `shivasha-messages` | `routes/messages.js`, `models/Message.js`, `models/Conversation.js`; isolate realtime messaging and abuse controls |
| 5 | Saved Posts | `shivasha-saved-posts` | No dedicated saved-post route/model confirmed in inspected tree; define saved-item schema/API |
| 6 | My Profile | `shivasha-profile` | `routes/users.js`, `models/User.js`; expose app-scoped profile APIs, protect account data |
| 7 | Live Video | `shivasha-live-video` | `routes/liveVideos.js`, `models/LiveVideo.js`; media delivery/streaming infrastructure not confirmed |
| 8 | Content Studio | `shivasha-content-studio` | `routes/content.js`, `models/Content.js`; extract content lifecycle and creator permissions |
| 9 | Cinematic AI Video Studio | `shivasha-cinematic-video` | `routes/cinematicVideo.js`, `models/CinematicVideoJob.js`, worker scripts; current route labels editor prototype and AI effects planned |
| 10 | YouTube Automation | `shivasha-youtube-automation` | `routes/youtubeAutomation.js`, `models/YouTubeProject.js`, worker scripts; external YouTube API and secret isolation required |
| 11 | Marketing & Sales Platform | `shivasha-marketing-sales` | `routes/businessPlatform.js`, `routes/business.js`; define lead, campaign and sales domain boundaries |
| 12 | AI Sales Agent | `shivasha-ai-sales-agent` | `routes/salesAgent.js`; isolate prompts, approval controls, tool permissions and audit events |
| 13 | Advertise on Shivasha | `shivasha-advertising` | `routes/ads.js`, ad network docs; advertiser/placement/moderation boundaries required |
| 14 | HR | `shivasha-hr` | `routes/hr.js`, `models/HR.js`, `enterprise/hrAuthorization.js`, payroll workflow and audit outbox; preserve existing HR PR and tests |
| 15 | CRM & Customer Leads | `shivasha-crm` | Business routes contain partial candidates; dedicated lead/contact/opportunity schema and workflow inventory required |
| 16 | MIS Reports | `shivasha-mis` | `routes/analytics.js`, `routes/enterprise.js`, `models/Report.js`; separate operational analytics from business report definitions |
| 17 | Products & Services | `shivasha-products-services` | Business routes are partial candidates; product catalogue, variants, pricing and offer schema must be specified |
| 18 | Business & Law AI | `shivasha-business-law-ai` | `routes/businessAI.js`; legal information guardrails, citations and jurisdiction boundaries required |
| 19 | Admin & Company Tools | `shivasha-admin-tools` | `routes/admin.js`, company models, permission middleware; platform-admin and tenant-admin roles must be separated |
| 20 | Marketing | `shivasha-marketing` | Existing category shell plus MarketMind planning docs; define standalone marketing intelligence/execution scope |
| 21 | AI Customer Finder | `shivasha-customer-finder` | No dedicated route confirmed; source, lawful acquisition, consent and data provenance design required |
| 22 | Visitors Attractor AI | `shivasha-visitors-attractor` | `models/DailyPageView.js`, `routes/analytics.js` are only aggregate analytics candidates; attraction/SEO workflows not confirmed |
| 23 | UI/UX Designer | `shivasha-ui-ux-designer` | `routes/uiuxDesignerAI.js`, design module docs; inspected route uses externally configured OpenAI API and in-memory rate limiting |
| 24 | Education & 12 Houses | `shivasha-education-12-houses` | Education routes/models; 12-house domain behavior needs separate requirements and validation |
| 25 | Science Learning | `shivasha-science-learning` | Education resources/questions are reusable source candidates; science taxonomy/content and independent learner journey required |
| 26 | Technology Learning | `shivasha-technology-learning` | Education resources/questions are reusable source candidates; technology taxonomy/content and independent learner journey required |
| 27 | Current Affairs | `shivasha-current-affairs` | `routes/news.js` includes RSS sources for PIB, UN and RBI; freshness, attribution, source availability and editorial moderation required |
| 28 | World Degree Courses | `shivasha-degree-courses` | Education/learning code and affiliate marketplace docs; verified institutional catalogue and content licensing required |
| 29 | Learning Academy | `shivasha-learning-academy` | `routes/learningAcademy.js`, course/enrollment/order/review/sale models; protect payment, lesson access and instructor earnings |
| 30 | Software & Learning Directory | `shivasha-learning-directory` | No dedicated standalone route confirmed; directory taxonomy, verification and listing ownership required |
| 31 | Tax & Professional Calculators | `shivasha-tax-calculators` | Enterprise HR/Finance requirements doc only; formula catalogue, jurisdiction, effective dates and review evidence required |
| 32 | Money Management | `shivasha-money-management` | Creator finance models are not a general personal/business ledger; design a separate ledger and privacy model |
| 33 | Creator Earnings | `shivasha-creator-earnings` | `routes/creatorFinance.js`, creator finance models; current summary explicitly describes itself as illustrative and requires accounting verification |
| 34 | Affiliate Partner Centre | `shivasha-affiliate-centre` | `routes/affiliates.js`, partner/event/commission/audit models and tests; preserve fraud and commission audit trail |
| 35 | Membership & Plans | `shivasha-membership` | `routes/subscriptions.js`; inspected checkout path is test-mode Razorpay and must not be treated as production billing |
| 36 | AI Prompt Library | `shivasha-prompt-library` | `routes/prompts.js`, prompt models and seed scripts; content safety, ownership and moderation required |
| 37 | AI Assistant | `shivasha-ai-assistant` | `routes/aiAssistant.js` and tests; provider abstraction and self-hosted model option required |
| 38 | AI Ayurvedic Help | `shivasha-ayurvedic-help` | `routes/ayurvedaAI.js`; non-diagnostic safety, evidence and clinician escalation boundaries required |
| 39 | AI Business Assistance | `shivasha-business-assistance` | Separate product from #18; scope is not yet isolated in source. Do not reuse #18's product identity or route |
| 40 | AI Career Guide | `shivasha-career-guide` | No dedicated route confirmed; career content, job data sources and privacy requirements needed |
| 41 | Daily Wisdom | `shivasha-daily-wisdom` | No dedicated route confirmed; curated content source and editorial workflow needed |
| 42 | Japanese Wisdom | `shivasha-japanese-wisdom` | No dedicated route confirmed; original/authorized translations, attribution and localization workflow needed |
| 43 | Daily Dev Stuti | `shivasha-daily-dev-stuti` | No dedicated route confirmed; source text provenance, rights and transliteration required |
| 44 | Daily Motivation | `shivasha-daily-motivation` | No dedicated route confirmed; content curation and moderation required |
| 45 | Pooja Book | `shivasha-pooja-book` | No dedicated route confirmed; source provenance, regional variations and localization required |
| 46 | Hindu Calendar | `shivasha-hindu-calendar` | `routes/calendar.js`; currently proxies an external panchang provider; own calculation/source validation required |
| 47 | Government Schemes & Knowledge | `shivasha-government-knowledge` | No dedicated route confirmed; official-source registry, eligibility disclaimers and dated updates required |

## 3. Shared platform services — APIs, not a mandatory app bundle

The following should be platform services in Shivasha Global Core, not forced into a single customer-facing app:
- Account/identity service (optional per app), app-scoped authorization and tenant directory.
- Shivasha SQL gateway, migrations, backups and schema ownership.
- File/media service with per-app access controls and quotas.
- Notifications, email/SMS adapters and delivery audit.
- Search/indexing service with per-app data boundaries.
- AI inference gateway with model/provider policy, quotas and audit.
- Billing/entitlement service only where a customer opts into paid plans.
- Observability, incident management, secrets/key management and release metadata.

A Core outage must not disable apps that do not require the affected optional service. Shared service APIs must be versioned and backward-compatible. Each app should have its own health checks and graceful degradation behavior.

## 4. Data ownership and migration rules

- Every business entity has exactly one canonical owning app/domain.
- Other apps read/write through authenticated versioned APIs, not direct database table access.
- App-specific schemas/tables are isolated by namespace and tenant boundaries in Shivasha SQL.
- Cross-app identifiers use stable IDs; avoid copying customer, employee, payment or content records into multiple databases.
- Migrations must be idempotent, observable, reversible where feasible, and tested against representative anonymized fixtures.
- Keep an auditable source-to-target mapping for every migrated record.
- No live migration or destructive cleanup until backup, reconciliation, rollback and owner approval are documented.

## 5. Priority order for implementation planning

Priority here is sequencing guidance only, not permission to create repositories or deploy:
1. Shivasha HR — existing detailed domain, authorization and tests; standalone customer need is clear.
2. Shivasha CRM and Business & Sales — define customer, lead, opportunity and company boundaries.
3. Shivasha MIS — define report catalog and authorized data sources.
4. Shivasha Marketing — define MarketMind as the marketing product; keep AI Customer Finder and Visitors Attractor as separate products.
5. Remaining apps grouped by their existing source maturity, data risk and customer value.

Before starting each app, produce a product spec, dependency contract, data model, threat model, acceptance tests and migration/rollback plan.

## 6. Gate before creating each new repository

Create a new repository only after all of these are true:
- No existing canonical repository already owns that app.
- Product purpose and MVP scope are approved.
- Existing source paths and PRs are mapped.
- Shared API dependencies and data owner are documented.
- Shivasha SQL schema plan and access controls are reviewed.
- CI, tests, secrets scanning and security checks are defined.
- App can be built and released independently.

## 7. Current audit conclusion

The 47 products have different maturity levels. Some have substantial legacy route/model/test sources; others have only a menu concept or partial source. The current monolith's Mongoose/third-party dependencies conflict with the intended Shivasha-owned SQL/infrastructure target and require a deliberate migration. The seven category shells are not the final product boundaries. Continue with app-by-app specs and evidence-based extraction; do not mass-create empty repositories or claim production readiness from frontend builds.
