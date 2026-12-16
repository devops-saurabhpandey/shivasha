# Shivasha Global — Seven-App Master Architecture

**Status:** Approved product architecture; implementation and production readiness are tracked separately.
**Owner:** Shivasha
**Repository:** `devops-saurabhpandey/shivasha`

## 1. Product definition

Shivasha is **not one app**. Shivasha Global is an ecosystem of seven independent applications connected through one shared platform foundation.

Each app has its own:
- Product identity, navigation and responsive UI.
- Repository, build/test workflow and release lifecycle.
- App-specific permissions and configuration.
- Planned independent website URL.
- Independent operation; no other app or central login service is required for its basic availability.

The apps may use approved shared APIs and data services through Shivasha Global Core. A shared account or SSO may be added later as an optional convenience, but neither is a dependency for an app to run. Shared Core is a platform service, not an eighth end-user app.

## 2. The seven applications

| # | Application | Repository | Planned URL | Primary ownership |
|---|---|---|---|---|
| 1 | Shivasha Social & Community | `shivasha-social` | `social.shivasha.com` | Social network, content and community |
| 2 | Shivasha Business Suite | `shivasha-business` | `business.shivasha.com` | Business operations, sales, CRM, HR and MIS |
| 3 | Shivasha Marketing | `shivasha-marketing` | `marketing.shivasha.com` | Marketing intelligence, acquisition and creative execution |
| 4 | Shivasha Edutech | `shivasha-edutech` | `edutech.shivasha.com` | Education, courses and learning resources |
| 5 | Shivasha Finance & Enterprise | `shivasha-enterprise` | `enterprise.shivasha.com` | Finance, earnings, membership and enterprise controls |
| 6 | Shivasha AI & Wellness | `shivasha-ai-wellness` | `ai.shivasha.com` | AI assistance, prompt tools and wellness guidance |
| 7 | Shivasha Spiritual | `shivasha-spiritual` | `spiritual.shivasha.com` | Spiritual learning, devotional resources and knowledge |

These are planned hostnames, not evidence that DNS, hosting or production deployment exists.

## 3. Complete 47-entry module allocation

Preserve all 47 menu entries and their names. The counts below are menu-entry counts, not a claim that every feature is implemented.

### App 1 — Shivasha Social & Community (7)

1. Home / Community
2. Discover People
3. Create Post
4. Messages
5. Saved Posts
6. My Profile
7. Live Video

### App 2 — Shivasha Business Suite (9)

1. Marketing + Sales Platform
2. AI Sales Agent
3. Advertise on Shivasha
4. HR & People Management
5. CRM & Customer Leads
6. MIS Reports
7. Products & Services
8. Business & Law AI
9. Admin / Company Tools

### App 3 — Shivasha Marketing (7)

1. SHIVASHA Marketing — includes MarketMind as its marketing-intelligence module
2. AI Customer Finder
3. Visitors Attractor AI
4. UI/UX Designer
5. Daily Video Content Studio
6. Cinematic AI Video Studio
7. YouTube Automation

**Ownership rule:** Daily Video Content Studio, cinematic video creation and YouTube publishing are Marketing capabilities under MarketMind—not separate apps and not Social app modules. YouTube Automation is the publishing capability of the Daily Video Content Studio.

### App 4 — Shivasha Edutech (7)

1. Education & 12 Houses
2. Science Learning
3. Technology Learning
4. Current Affairs
5. All World Degree Courses
6. Learning Academy
7. Software & Learning Directory

### App 5 — Shivasha Finance & Enterprise (5)

1. Tax & Professional Calculators
2. Money Management
3. Creator Earnings
4. Affiliate Partner Centre
5. Membership & Plans

### App 6 — Shivasha AI & Wellness (5)

1. AI Prompt Library
2. SHIVASHA AI Assistant
3. AI Ayurvedic Help
4. AI Business Assistance
5. AI Career Guide

### App 7 — Shivasha Spiritual (7)

1. Daily Wisdom
2. Japanese Wisdom
3. Daily Dev Stuti
4. Daily Motivation
5. Pooja Book
6. Hindu Calendar
7. Government Schemes & Knowledge

**Total: 47 menu entries across 7 apps.** Keep the app allocation above as the canonical ownership map. The three video/content entries previously listed under Social are reallocated to Marketing; no new top-level menu entries are added. MarketMind is the marketing-intelligence module inside SHIVASHA Marketing, not a separate app. Daily Video Content Studio owns script-to-video preparation, preview and approval; YouTube Automation is its publishing capability. If a capability is surfaced in another app, link to its owning app or call its approved shared API; do not create a second implementation or duplicate source of truth. A prior route audit identified a duplicate route-key collision involving **Business & Law AI** and **AI Business Assistance**; keep these as distinct menu entries under their respective owning apps and resolve the route-key collision during implementation.

## 4. Shared Shivasha Global Core

Shared Core provides platform capabilities to all seven apps:

- **Optional identity services:** a future Shivasha Account/CIAM service may provide shared accounts or SSO through app-specific OIDC clients. This is opt-in per app, not mandatory. Each app must be able to retain its own authentication or operate without login where appropriate.
- **Authorization:** server-enforced roles, permissions, app membership and tenant boundaries. Frontend-only role checks are never sufficient.
- **Shivasha SQL:** the intended canonical database engine and data platform. Use a controlled DB gateway and documented domain schemas.
- **Shared APIs:** versioned, authenticated contracts for profile, membership, files/media, notifications, search and cross-app workflows.
- **Security & audit:** secrets management, TLS, key rotation, rate limits, audit trails, abuse controls, backup and recovery.
- **Owned infrastructure:** Shivasha-controlled compute, network, storage, identity, control plane and operations.

Shared Core is not permission to make every app share unrestricted database access. Apps use authenticated, authorized APIs and domain-scoped access. Each data domain has one canonical owner.

## 5. Data and integration rules

1. Shivasha SQL is the target and required database platform for the Shivasha ecosystem.
2. Do not introduce PostgreSQL, MongoDB or an external hosted database as the new canonical Shivasha data store.
3. Existing MongoDB-based code and deployments are legacy/current-state assets to audit and migrate deliberately; do not silently treat them as the approved target.
4. Do not copy user, business, course, payment, HR or content records into separate app databases without an approved domain/data design.
5. Use stable IDs, explicit API contracts, schema migrations, validation, audit logs and tenant isolation.
6. Sensitive operations require server-side authorization and appropriate human approval.
7. Do not commit secrets, credentials, private keys or production tokens.
8. Do not enable paid cloud or public deployment without the user's explicit approval and security validation.
9. Prefer GitHub and GitHub Actions for development and verification; use local laptop/Termux work only when necessary.

## 6. Repository and delivery rules

- Keep the seven app repositories separate; do not create duplicate app repositories.
- Keep shared platform services in their existing dedicated repositories; inspect them before adding new Core services.
- Each app must have its own build and test workflow.
- Shared contracts and app ownership must be documented before cross-app integration.
- Do not merge draft PRs, change production infrastructure, or deploy without explicit approval.
- A successful frontend build proves only that the build completed; it does not prove login, APIs, database connectivity, authorization or production readiness.

## 7. Current repository and implementation reality

The seven app repositories have been identified:
- `shivasha-social`
- `shivasha-business`
- `shivasha-marketing`
- `shivasha-edutech`
- `shivasha-enterprise`
- `shivasha-ai-wellness`
- `shivasha-spiritual`

The Marketing, AI & Wellness and Spiritual repositories contain initial React + Vite shells and CI workflows. Their module cards are planning placeholders. Their initial build checks have passed.

The Social, Business, Edutech and Enterprise repositories pre-date the three new shells and contain their own existing app code. Their full feature parity, tests, security and runtime state must be audited before calling them ready.

CIAM and Shared Core settings shown in app configuration examples are placeholders until real Shivasha-controlled services are provisioned and verified. Planned URLs are not deployed URLs.

The main `shivasha` repository contains an older single-app React/Express/MongoDB implementation and a legacy public frontend deployment reference. Treat this as existing legacy code to preserve and audit—not as the final seven-app architecture or approved Shivasha-owned production infrastructure. Do not remove working features during the transition.

## 8. Implementation sequence

### Stage 1 — Architecture and inventory
- Keep this seven-app map as the canonical product architecture.
- Inventory all seven repositories, their existing features, routes, dependencies, workflows and open PRs.
- Map every existing module to exactly one owning app.
- Identify duplicate route keys, overlapping capabilities and shared-service dependencies without deleting features.

### Stage 2 — Shared Core audit and design
- Inspect existing CIAM, secure-cloud and backend repositories before creating anything new.
- Define app-local authentication first, then document optional shared-account/SSO contracts, authorization, API contracts and Shivasha SQL requirements.
- Document the migration path from legacy persistence to Shivasha SQL.

### Stage 3 — App foundation and feature parity
- Standardize app-level configuration, accessibility, responsive navigation, error handling and tests.
- Preserve existing app functionality and implement each app's owned modules.
- Add integration tests against controlled Shared Core test services.

### Stage 4 — Security and owned infrastructure
- Validate tenant isolation, role enforcement, secrets, TLS, auditability, backup and recovery.
- Provision only Shivasha-controlled infrastructure after architecture and security review.
- Do not deploy publicly or use paid cloud without explicit approval.

### Stage 5 — Controlled release
- Release each app independently after its own acceptance criteria pass.
- Verify each app's own authentication (if required), API permissions, Shivasha SQL persistence, monitoring and rollback. Test optional SSO only for apps that explicitly enable it.
- Report app-by-app readiness honestly: planned, shell, in development, tested, or production-ready.

## 9. Definition of done

The seven-app architecture is implemented only when:
- All 47 entries have a documented owner and working destination or feature.
- Each app has a distinct UI and independent release lifecycle.
- Each app works independently with its own authentication policy; optional shared account/SSO works only where enabled and must not become a cross-app availability dependency.
- Authorization is enforced server-side.
- Data access is through approved Shared Core contracts and Shivasha SQL.
- Security, migration, backup, recovery and operational tests pass.
- Each app meets its own acceptance criteria.

**Architecture decision:** Shivasha Global consists of seven independent applications supported by Shivasha Global Core. Shared account and SSO are optional integrations, not mandatory architecture dependencies. This supersedes the former single-app and four-app planning descriptions.


## 4A. Canonical frontend route plan

The following route paths are the planned destinations for the 47 menu entries. They are route specifications, **not claims that these routes are implemented or currently navigable**. Keep paths app-local because each app has its own website origin.

| App | Menu entry | Planned path |
|---|---|---|
| Social | Home / Community | `/` |
| Social | Discover People | `/discover` |
| Social | Create Post | `/create` |
| Social | Messages | `/messages` |
| Social | Saved Posts | `/saved` |
| Social | My Profile | `/profile` |
| Social | Live Video | `/live` |
| Social | Content Studio | `/content-studio` |
| Social | Cinematic AI Video Studio | `/cinematic-video` |
| Social | YouTube Automation | `/youtube-automation` |
| Business | Marketing + Sales Platform | `/marketing-sales` |
| Business | AI Sales Agent | `/ai-sales-agent` |
| Business | Advertise on Shivasha | `/advertising` |
| Business | HR & People Management | `/hr` |
| Business | CRM & Customer Leads | `/crm` |
| Business | MIS Reports | `/mis-reports` |
| Business | Products & Services | `/products-services` |
| Business | Business & Law AI | `/business-law-ai` |
| Business | Admin / Company Tools | `/admin` |
| Marketing | SHIVASHA Marketing | `/` |
| Marketing | AI Customer Finder | `/customer-finder` |
| Marketing | Visitors Attractor AI | `/visitor-attractor` |
| Marketing | UI/UX Designer | `/ui-ux-designer` |
| Edutech | Education & 12 Houses | `/education-12-houses` |
| Edutech | Science Learning | `/science` |
| Edutech | Technology Learning | `/technology` |
| Edutech | Current Affairs | `/current-affairs` |
| Edutech | All World Degree Courses | `/degree-courses` |
| Edutech | Learning Academy | `/academy` |
| Edutech | Software & Learning Directory | `/directory` |
| Finance & Enterprise | Tax & Professional Calculators | `/calculators` |
| Finance & Enterprise | Money Management | `/money-management` |
| Finance & Enterprise | Creator Earnings | `/creator-earnings` |
| Finance & Enterprise | Affiliate Partner Centre | `/affiliate-centre` |
| Finance & Enterprise | Membership & Plans | `/membership` |
| AI & Wellness | AI Prompt Library | `/prompt-library` |
| AI & Wellness | SHIVASHA AI Assistant | `/assistant` |
| AI & Wellness | AI Ayurvedic Help | `/ayurvedic-help` |
| AI & Wellness | AI Business Assistance | `/business-assistance` |
| AI & Wellness | AI Career Guide | `/career-guide` |
| Spiritual | Daily Wisdom | `/daily-wisdom` |
| Spiritual | Japanese Wisdom | `/japanese-wisdom` |
| Spiritual | Daily Dev Stuti | `/daily-dev-stuti` |
| Spiritual | Daily Motivation | `/daily-motivation` |
| Spiritual | Pooja Book | `/pooja-book` |
| Spiritual | Hindu Calendar | `/hindu-calendar` |
| Spiritual | Government Schemes & Knowledge | `/government-knowledge` |

The separate paths `/business-law-ai` and `/business-assistance` intentionally prevent the earlier duplicate route-key collision. Add a real route only when its owning module page exists; otherwise show a clearly labelled planned/coming-soon state rather than a dead link.

