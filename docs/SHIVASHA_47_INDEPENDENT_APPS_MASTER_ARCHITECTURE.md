# Shivasha Global — 47 Independent Apps Master Architecture

**Status:** Product architecture approved by owner; implementation is not complete.
**Decision:** Each of the 47 existing menu entries is a separate, independently usable Shivasha App.
**Platform:** Shivasha Global Core (shared platform services; not an end-user app).
**Database target:** Shivasha SQL on Shivasha-owned infrastructure.

## 1. Product principle

A customer should be able to use only the app they need. A customer who needs HR uses Shivasha HR; they are not required to buy, install, log into, or operate the other 46 apps.

Each of the 47 apps must have:
- Its own product identity, purpose, navigation and responsive UI.
- Its own repository and independent build, test, release and rollback lifecycle.
- Its own planned URL and independently configurable authentication policy.
- A clear product boundary, feature scope, data ownership and permissions.
- Independent operation. Shared services and integrations are optional dependencies, not a reason to make all apps fail together.

A customer may subscribe to one app or selectively add more apps later. Pricing and packaging are separate product decisions and must not be assumed from this architecture.

## 2. Categories are organization, not bundled apps

The seven former category repositories are **not seven final customer-facing suites**. The seven categories below are organizational groupings for the 47 independent products. They must not force customers to use a bundle.

## 3. The 47 independent apps

The names below preserve the 47 menu entries from the approved inventory. Slugs and URL paths are proposed identifiers and may be refined during product design. Each row represents a distinct app, not a module inside a mandatory suite.

### Category A — Social & Community (10 apps)

| # | Independent app | Proposed repo | Proposed URL |
|---|---|---|---|
| 1 | Shivasha Home & Community | `shivasha-home-community` | `home.shivasha.com` |
| 2 | Shivasha Discover People | `shivasha-discover-people` | `discover.shivasha.com` |
| 3 | Shivasha Create Post | `shivasha-create-post` | `create.shivasha.com` |
| 4 | Shivasha Messages | `shivasha-messages` | `messages.shivasha.com` |
| 5 | Shivasha Saved Posts | `shivasha-saved-posts` | `saved.shivasha.com` |
| 6 | Shivasha My Profile | `shivasha-profile` | `profile.shivasha.com` |
| 7 | Shivasha Live Video | `shivasha-live-video` | `live.shivasha.com` |
| 8 | Shivasha Content Studio | `shivasha-content-studio` | `content.shivasha.com` |
| 9 | Shivasha Cinematic AI Video Studio | `shivasha-cinematic-video` | `cinematic.shivasha.com` |
| 10 | Shivasha YouTube Automation | `shivasha-youtube-automation` | `youtube.shivasha.com` |

### Category B — Business & Operations (9 apps)

| # | Independent app | Proposed repo | Proposed URL |
|---|---|---|---|
| 11 | Shivasha Marketing & Sales Platform | `shivasha-marketing-sales` | `sales.shivasha.com` |
| 12 | Shivasha AI Sales Agent | `shivasha-ai-sales-agent` | `sales-agent.shivasha.com` |
| 13 | Advertise on Shivasha | `shivasha-advertising` | `advertise.shivasha.com` |
| 14 | Shivasha HR | `shivasha-hr` | `hr.shivasha.com` |
| 15 | Shivasha CRM & Customer Leads | `shivasha-crm` | `crm.shivasha.com` |
| 16 | Shivasha MIS Reports | `shivasha-mis` | `mis.shivasha.com` |
| 17 | Shivasha Products & Services | `shivasha-products-services` | `products.shivasha.com` |
| 18 | Shivasha Business & Law AI | `shivasha-business-law-ai` | `business-law.shivasha.com` |
| 19 | Shivasha Admin & Company Tools | `shivasha-admin-tools` | `admin.shivasha.com` |

### Category C — Marketing & Design (4 apps)

| # | Independent app | Proposed repo | Proposed URL |
|---|---|---|---|
| 20 | Shivasha Marketing | `shivasha-marketing` | `marketing.shivasha.com` |
| 21 | Shivasha AI Customer Finder | `shivasha-customer-finder` | `customer-finder.shivasha.com` |
| 22 | Shivasha Visitors Attractor AI | `shivasha-visitors-attractor` | `visitors.shivasha.com` |
| 23 | Shivasha UI/UX Designer | `shivasha-ui-ux-designer` | `design.shivasha.com` |

### Category D — Education & Learning (7 apps)

| # | Independent app | Proposed repo | Proposed URL |
|---|---|---|---|
| 24 | Shivasha Education & 12 Houses | `shivasha-education-12-houses` | `12houses.shivasha.com` |
| 25 | Shivasha Science Learning | `shivasha-science-learning` | `science.shivasha.com` |
| 26 | Shivasha Technology Learning | `shivasha-technology-learning` | `technology.shivasha.com` |
| 27 | Shivasha Current Affairs | `shivasha-current-affairs` | `current.shivasha.com` |
| 28 | Shivasha World Degree Courses | `shivasha-degree-courses` | `degrees.shivasha.com` |
| 29 | Shivasha Learning Academy | `shivasha-learning-academy` | `academy.shivasha.com` |
| 30 | Shivasha Software & Learning Directory | `shivasha-learning-directory` | `directory.shivasha.com` |

### Category E — Finance & Enterprise (5 apps)

| # | Independent app | Proposed repo | Proposed URL |
|---|---|---|---|
| 31 | Shivasha Tax & Professional Calculators | `shivasha-tax-calculators` | `calculators.shivasha.com` |
| 32 | Shivasha Money Management | `shivasha-money-management` | `money.shivasha.com` |
| 33 | Shivasha Creator Earnings | `shivasha-creator-earnings` | `earnings.shivasha.com` |
| 34 | Shivasha Affiliate Partner Centre | `shivasha-affiliate-centre` | `partners.shivasha.com` |
| 35 | Shivasha Membership & Plans | `shivasha-membership` | `membership.shivasha.com` |

### Category F — AI & Wellness (5 apps)

| # | Independent app | Proposed repo | Proposed URL |
|---|---|---|---|
| 36 | Shivasha AI Prompt Library | `shivasha-prompt-library` | `prompts.shivasha.com` |
| 37 | Shivasha AI Assistant | `shivasha-ai-assistant` | `assistant.shivasha.com` |
| 38 | Shivasha AI Ayurvedic Help | `shivasha-ayurvedic-help` | `ayurveda.shivasha.com` |
| 39 | Shivasha AI Business Assistance | `shivasha-business-assistance` | `business-assistant.shivasha.com` |
| 40 | Shivasha AI Career Guide | `shivasha-career-guide` | `career.shivasha.com` |

### Category G — Spiritual & Knowledge (7 apps)

| # | Independent app | Proposed repo | Proposed URL |
|---|---|---|---|
| 41 | Shivasha Daily Wisdom | `shivasha-daily-wisdom` | `wisdom.shivasha.com` |
| 42 | Shivasha Japanese Wisdom | `shivasha-japanese-wisdom` | `japan-wisdom.shivasha.com` |
| 43 | Shivasha Daily Dev Stuti | `shivasha-daily-dev-stuti` | `devstuti.shivasha.com` |
| 44 | Shivasha Daily Motivation | `shivasha-daily-motivation` | `motivation.shivasha.com` |
| 45 | Shivasha Pooja Book | `shivasha-pooja-book` | `pooja.shivasha.com` |
| 46 | Shivasha Hindu Calendar | `shivasha-hindu-calendar` | `calendar.shivasha.com` |
| 47 | Shivasha Government Schemes & Knowledge | `shivasha-government-knowledge` | `schemes.shivasha.com` |

**Inventory count: 10 + 9 + 4 + 7 + 5 + 5 + 7 = 47 independent apps.**

## 4. Customer access, accounts and subscriptions

- A customer can access one app without subscribing to the other 46.
- Each app owns its own onboarding, app-level terms, permissions and access policy.
- A shared Shivasha Account or SSO may be offered as an opt-in convenience only. App-local authentication or a no-login model may be used where appropriate.
- Shared identity, membership, billing or notifications must not become a central availability dependency for apps that do not opt in.
- Subscription, trial, free tier, organization licensing and app bundles are product/pricing choices; do not implement or advertise a price without separate approval.
- Cross-app navigation and integration are optional. The customer must be able to use the selected app without opening a central launcher.

## 5. Shivasha Global Core — shared platform, not app 48

Shivasha Global Core provides optional, versioned platform services:
- Shivasha SQL and a controlled database gateway.
- API gateway, service discovery and app registry.
- Optional identity/CIAM and app-scoped authorization.
- Tenant isolation, roles, permissions and audit trails.
- Shared files/media, notifications, search and integration contracts.
- Secrets, encryption/key management, monitoring, backup and recovery.
- Shivasha-owned compute, network, storage, control plane and operations.

Core is not an end-user product and must not be counted as the 48th app. Apps must not receive unrestricted shared-database access. Each data domain has a canonical owner and is exposed through authenticated, authorized, versioned APIs.

## 6. Infrastructure and data constraints

1. All new Shivasha products target Shivasha-owned infrastructure and Shivasha SQL.
2. Do not introduce PostgreSQL, MongoDB or an external hosted database as the new canonical Shivasha data store.
3. Existing legacy repositories and prototypes must be audited and migrated deliberately; preserve working functionality during migration.
4. No paid cloud or public deployment without explicit owner approval and security validation.
5. No secrets in source control. Enforce server-side authorization, tenant isolation, auditability, backup and recovery.
6. Apps should remain independently buildable, testable, releasable and operable.

## 7. Existing repository audit — initial findings

The initial GitHub inventory found seven category-level repositories:
- `shivasha-social`
- `shivasha-business`
- `shivasha-marketing`
- `shivasha-edutech`
- `shivasha-enterprise`
- `shivasha-ai-wellness`
- `shivasha-spiritual`

The seven repositories currently inspected have React 19 + Vite package manifests and basic dev/build/preview scripts. Their existence and successful frontend builds do **not** prove 47 separate apps, complete product functionality, backend readiness, Shivasha SQL integration, production security or deployment.

The existing seven-app master architecture is now a historical category-level plan and must be superseded by this 47-app decision after review. Do not delete or rename existing repositories as part of this documentation change. Treat them as migration sources/category shells until a separate inventory maps their code, routes, workflows, open PRs, data and dependencies to the 47 product repositories.

Some of the 47 entries may be narrow companion utilities. They still remain separately accessible products per the owner's decision, but their scope, minimum useful standalone experience, shared APIs and cost-to-operate must be designed before implementation. Do not create empty repositories just to inflate a count.

## 8. Controlled implementation sequence

### Stage 1 — Inventory and mapping
- Audit all seven current category repositories, existing legacy repositories, branches, open PRs, workflows, routes, dependencies and current deployments.
- Map every existing code feature to exactly one canonical app owner.
- Identify overlaps and shared capabilities; define API boundaries rather than duplicate data or business logic.
- Produce a migration matrix: existing source repo/path → target app → retained/shared/retired decision.

### Stage 2 — Product specifications
- Write a one-page product specification for each of the 47 apps: target customer, primary job, MVP features, data owner, permissions, integrations, acceptance tests and non-goals.
- Validate that each app provides a useful standalone experience.
- Define subscription and packaging only as a separate approved commercial workstream.

### Stage 3 — Platform foundation
- Audit existing Shivasha Core, CIAM, secure-cloud and Shivasha SQL work before building new services.
- Establish app registry, service contracts, observability, secrets, security controls and Shivasha SQL migration plan.
- Keep identity/SSO and cross-app integrations optional.

### Stage 4 — App-by-app delivery
- Build one app at a time using reusable UI and API standards without merging separate products into one mandatory suite.
- Each app gets its own repository, tests, CI, release and rollback.
- Preserve the ability to buy/use one app independently.

### Stage 5 — Security and release gates
- Verify server-side authorization, tenant isolation, data ownership, secrets, encryption, audit trails, backup, recovery and incident handling.
- Release each app independently only after its own acceptance criteria pass.
- Do not merge PRs or deploy without explicit approval.

## 9. Definition of done

The 47-app ecosystem is complete only when:
- All 47 products have a defined standalone purpose and working user journey.
- Each app has its own repository, UI, URL, build/test/release lifecycle and access policy.
- Customers can use and pay for only the app(s) they choose.
- Optional shared services do not create a cross-app outage dependency.
- All persisted data uses approved Shivasha SQL services on Shivasha-owned infrastructure.
- Each app passes its own security, reliability, backup/recovery and acceptance tests.
- Production readiness is evidenced per app; a successful frontend build alone is insufficient.

**Final architecture decision:** 47 independent customer-facing apps, grouped into seven organizational categories, supported by one Shivasha Global Core platform. The customer chooses only the app(s) they need.
